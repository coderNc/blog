import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: blogId } = await params

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId

    // Check if blog exists
    const blog = await prisma.blog.findUnique({
      where: { id: blogId },
      select: { id: true }
    })

    if (!blog) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND)
    }

    // Check if already liked
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_targetId_targetType: {
          userId,
          targetId: blogId,
          targetType: 'BLOG'
        }
      }
    })

    if (existingLike) {
      throw new ApiError(ErrorCode.BLOG_ALREADY_LIKED, 'You have already liked this blog')
    }

    // Create like
    await prisma.like.create({
      data: {
        userId,
        targetId: blogId,
        targetType: 'BLOG'
      }
    })

    // Update blog like count
    const updatedBlog = await prisma.blog.update({
      where: { id: blogId },
      data: {
        likeCount: {
          increment: 1
        }
      },
      select: {
        likeCount: true
      }
    })

    return createSuccessResponse({
      liked: true,
      likeCount: updatedBlog.likeCount
    }, 'Blog liked successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: blogId } = await params

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId

    // Find and delete like
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_targetId_targetType: {
          userId,
          targetId: blogId,
          targetType: 'BLOG'
        }
      }
    })

    if (!existingLike) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND, 'Like not found')
    }

    await prisma.like.delete({
      where: {
        userId_targetId_targetType: {
          userId,
          targetId: blogId,
          targetType: 'BLOG'
        }
      }
    })

    // Update blog like count
    const updatedBlog = await prisma.blog.update({
      where: { id: blogId },
      data: {
        likeCount: {
          decrement: 1
        }
      },
      select: {
        likeCount: true
      }
    })

    return createSuccessResponse({
      liked: false,
      likeCount: updatedBlog.likeCount
    }, 'Blog unliked successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}