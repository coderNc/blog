import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: blogId } = await params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const skip = (page - 1) * limit

    // Check if blog exists
    const blog = await prisma.blog.findUnique({
      where: { id: blogId },
      select: { id: true }
    })

    if (!blog) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND)
    }

    // Fetch comments with pagination
    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: {
          blogId,
          status: 'NORMAL',
          parentId: null // Only fetch top-level comments
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            }
          },
          replies: {
            where: {
              status: 'NORMAL'
            },
            include: {
              author: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                }
              }
            },
            orderBy: {
              createdAt: 'asc'
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit,
      }),
      prisma.comment.count({
        where: {
          blogId,
          status: 'NORMAL',
          parentId: null
        }
      })
    ])

    const totalPages = Math.ceil(total / limit)

    return createSuccessResponse({
      items: comments,
      total,
      page,
      limit,
      totalPages,
    })

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: blogId } = await params
    const body = await request.json()
    const { content, parentId } = body

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId

    // Validate required fields
    if (!content || content.trim() === '') {
      throw new ApiError(ErrorCode.BAD_REQUEST, 'Comment content is required')
    }

    // Check if blog exists
    const blog = await prisma.blog.findUnique({
      where: { id: blogId },
      select: { id: true }
    })

    if (!blog) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND)
    }

    // If it's a reply, check if parent comment exists
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { id: true, blogId: true }
      })

      if (!parentComment || parentComment.blogId !== blogId) {
        throw new ApiError(ErrorCode.COMMENT_NOT_FOUND, 'Parent comment not found')
      }
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        authorId: userId,
        blogId,
        parentId: parentId || null,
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

    // Update blog comment count
    await prisma.blog.update({
      where: { id: blogId },
      data: {
        commentCount: {
          increment: 1
        }
      }
    })

    // If it's a reply, update parent comment like count
    if (parentId) {
      await prisma.comment.update({
        where: { id: parentId },
        data: {
          // You might want to add a reply count field to the comment model
        }
      })
    }

    return createSuccessResponse(comment, 'Comment created successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}