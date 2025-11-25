import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: blogId } = await params

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return createErrorResponse({ success: false, message: 'Unauthorized', code: 401, statusCode: 401 })
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.userId

    // Check if liked
    const like = await prisma.like.findUnique({
      where: {
        userId_targetId_targetType: {
          userId,
          targetId: blogId,
          targetType: 'BLOG'
        }
      }
    })

    return createSuccessResponse({
      isLiked: !!like
    })

  } catch (error) {
    return createErrorResponse(error)
  }
}