import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: {
        name: 'asc'
      }
    })

    return createSuccessResponse(tags)

  } catch (error) {
    return createErrorResponse(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, color } = body

    // Get authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return createErrorResponse({ success: false, message: 'Unauthorized', code: 401, statusCode: 401 })
    }

    const token = authHeader.substring(7)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userRole = payload.role

    // Only admins can create tags
    if (userRole !== 'ADMIN') {
      return createErrorResponse({ success: false, message: 'Forbidden: Admin access required', code: 403, statusCode: 403 })
    }

    // Check if tag already exists
    const existingTag = await prisma.tag.findUnique({
      where: { name }
    })

    if (existingTag) {
      return createErrorResponse({ success: false, message: 'Tag already exists', code: 400, statusCode: 400 })
    }

    const tag = await prisma.tag.create({
      data: {
        name,
        color: color || '#3b82f6'
      }
    })

    return createSuccessResponse(tag, 'Tag created successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}