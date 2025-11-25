import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
            bio: true,
          }
        },
        tags: {
          include: {
            tag: true
          }
        }
      }
    })

    if (!blog) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND)
    }

    // Increment view count (optional, you might want to do this asynchronously)
    await prisma.blog.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1
        }
      }
    })

    // Record page view for analytics
    const { searchParams } = new URL(request.url)
    const userAgent = request.headers.get('user-agent') || ''
    const ipAddress = request.headers.get('x-forwarded-for') ||
                     request.headers.get('x-real-ip') ||
                     '127.0.0.1'
    const referrer = request.headers.get('referer') || undefined

    try {
      await prisma.pageView.create({
        data: {
          pageUrl: `/blog/${id}`,
          ipAddress,
          userAgent,
          referrer,
        }
      })
    } catch (error) {
      // Ignore analytics errors
      console.error('Failed to record page view:', error)
    }

    const transformedBlog = {
      id: blog.id,
      title: blog.title,
      content: blog.content,
      summary: blog.summary,
      coverImage: blog.coverImage,
      status: blog.status,
      author: blog.author,
      viewCount: blog.viewCount + 1, // Include the incremented view
      likeCount: blog.likeCount,
      commentCount: blog.commentCount,
      tags: blog.tags.map(bt => bt.tag),
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
      publishedAt: blog.publishedAt,
    }

    return createSuccessResponse(transformedBlog)

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, content, summary, coverImage, status, tagIds } = body

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId

    // Check if blog exists and user has permission
    const existingBlog = await prisma.blog.findUnique({
      where: { id },
      select: { authorId: true }
    })

    if (!existingBlog) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND)
    }

    if (existingBlog.authorId !== userId) {
      throw new ApiError(ErrorCode.BLOG_ACCESS_DENIED)
    }

    // Update blog
    const updateData: any = {
      ...(title && { title }),
      ...(content && { content }),
      ...(summary !== undefined && { summary }),
      ...(coverImage !== undefined && { coverImage }),
      ...(status && { status }),
      ...(status === 'PUBLISHED' && !existingBlog.publishedAt && { publishedAt: new Date() }),
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          }
        },
        tags: {
          include: {
            tag: true
          }
        }
      }
    })

    // Update tags if provided
    if (tagIds) {
      // Remove existing tags
      await prisma.blogTag.deleteMany({
        where: { blogId: id }
      })

      // Add new tags
      if (tagIds.length > 0) {
        await prisma.blogTag.createMany({
          data: tagIds.map((tagId: string) => ({
            blogId: id,
            tagId,
          }))
        })

        // Fetch updated blog with tags
        const updatedBlog = await prisma.blog.findUnique({
          where: { id },
          include: {
            author: {
              select: {
                id: true,
                username: true,
                avatar: true,
              }
            },
            tags: {
              include: {
                tag: true
              }
            }
          }
        })

        if (updatedBlog) {
          const transformedBlog = {
            id: updatedBlog.id,
            title: updatedBlog.title,
            content: updatedBlog.content,
            summary: updatedBlog.summary,
            coverImage: updatedBlog.coverImage,
            status: updatedBlog.status,
            author: updatedBlog.author,
            viewCount: updatedBlog.viewCount,
            likeCount: updatedBlog.likeCount,
            commentCount: updatedBlog.commentCount,
            tags: updatedBlog.tags.map(bt => bt.tag),
            createdAt: updatedBlog.createdAt,
            updatedAt: updatedBlog.updatedAt,
            publishedAt: updatedBlog.publishedAt,
          }

          return createSuccessResponse(transformedBlog, 'Blog updated successfully')
        }
      }
    }

    const transformedBlog = {
      id: blog.id,
      title: blog.title,
      content: blog.content,
      summary: blog.summary,
      coverImage: blog.coverImage,
      status: blog.status,
      author: blog.author,
      viewCount: blog.viewCount,
      likeCount: blog.likeCount,
      commentCount: blog.commentCount,
      tags: blog.tags.map(bt => bt.tag),
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
      publishedAt: blog.publishedAt,
    }

    return createSuccessResponse(transformedBlog, 'Blog updated successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId
    const userRole = payload.role

    // Check if blog exists and user has permission
    const existingBlog = await prisma.blog.findUnique({
      where: { id },
      select: { authorId: true }
    })

    if (!existingBlog) {
      throw new ApiError(ErrorCode.BLOG_NOT_FOUND)
    }

    // Allow deletion if user is author or admin
    if (existingBlog.authorId !== userId && userRole !== 'ADMIN') {
      throw new ApiError(ErrorCode.BLOG_ACCESS_DENIED)
    }

    // Delete blog (cascade will handle related records)
    await prisma.blog.delete({
      where: { id }
    })

    return createSuccessResponse(null, 'Blog deleted successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}