import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'
import { getAuthUser } from '@/lib/middleware'

// Fixed authentication and Next.js 15 compatibility

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || 'PUBLISHED'
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    const tagId = searchParams.get('tagId')

    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {
      status: status as any,
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { summary: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (tagId) {
      where.tags = {
        some: {
          tag: {
            id: tagId
          }
        }
      }
    }

    // Build order clause
    const orderBy: any = {}
    orderBy[sortBy] = sortOrder

    // Fetch blogs with pagination
    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where,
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
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.blog.count({ where })
    ])

    // Transform data
    const transformedBlogs = blogs.map(blog => ({
      id: blog.id,
      title: blog.title,
      summary: blog.summary,
      coverImage: blog.coverImage,
      author: blog.author,
      viewCount: blog.viewCount,
      likeCount: blog.likeCount,
      commentCount: blog.commentCount,
      tags: blog.tags.map(bt => bt.tag),
      createdAt: blog.createdAt,
      publishedAt: blog.publishedAt,
    }))

    const totalPages = Math.ceil(total / limit)

    return createSuccessResponse({
      items: transformedBlogs,
      total,
      page,
      limit,
      totalPages,
    })

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, summary, coverImage, status, tagIds } = body

    // Get authenticated user from middleware
    const user = getAuthUser(request)
    if (!user) {
      throw new ApiError(ErrorCode.UNAUTHORIZED)
    }

    // Create blog
    const blog = await prisma.blog.create({
      data: {
        title,
        content,
        summary,
        coverImage,
        status: status || 'DRAFT',
        authorId: user.id,
        publishedAt: status === 'PUBLISHED' ? new Date() : undefined,
        tags: tagIds && tagIds.length > 0 ? {
          create: tagIds.map((tagId: string) => ({
            tag: {
              connect: { id: tagId }
            }
          }))
        } : undefined,
      },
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

    return createSuccessResponse(transformedBlog, 'Blog created successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}