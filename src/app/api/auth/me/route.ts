import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response'
import { getAuthUser } from '@/lib/middleware'

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request)

    if (!user) {
      return createErrorResponse({ success: false, message: 'Unauthorized', code: 401, statusCode: 401 })
    }

    // Fetch full user data from database
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    if (!userData) {
      return createErrorResponse({ success: false, message: 'User not found', code: 1001, statusCode: 404 })
    }

    return createSuccessResponse(userData)

  } catch (error) {
    return createErrorResponse(error)
  }
}