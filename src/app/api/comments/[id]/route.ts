import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await params
    const body = await request.json()
    const { content } = body

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId
    const userRole = payload.role

    // Validate required fields
    if (!content || content.trim() === '') {
      throw new ApiError(ErrorCode.BAD_REQUEST, 'Comment content is required')
    }

    // Check if comment exists and user has permission
    const existingComment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true }
    })

    if (!existingComment) {
      throw new ApiError(ErrorCode.COMMENT_NOT_FOUND)
    }

    // Allow edit if user is author or admin
    if (existingComment.authorId !== userId && userRole !== 'ADMIN') {
      throw new ApiError(ErrorCode.COMMENT_ACCESS_DENIED)
    }

    // Update comment
    const comment = await prisma.comment.update({
      where: { id: commentId },
      data: {
        content: content.trim(),
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          }
        }
      }
    })

    return createSuccessResponse(comment, 'Comment updated successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await params

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId
    const userRole = payload.role

    // Check if comment exists and user has permission
    const existingComment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true, blogId: true }
    })

    if (!existingComment) {
      throw new ApiError(ErrorCode.COMMENT_NOT_FOUND)
    }

    // Allow delete if user is author or admin
    if (existingComment.authorId !== userId && userRole !== 'ADMIN') {
      throw new ApiError(ErrorCode.COMMENT_ACCESS_DENIED)
    }

    // Soft delete comment (update status)
    await prisma.comment.update({
      where: { id: commentId },
      data: {
        status: 'DELETED'
      }
    })

    // Update blog comment count
    await prisma.blog.update({
      where: { id: existingComment.blogId },
      data: {
        commentCount: {
          decrement: 1
        }
      }
    })

    return createSuccessResponse(null, 'Comment deleted successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}