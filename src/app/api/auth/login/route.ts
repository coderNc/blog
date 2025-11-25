import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'
import { verifyPassword, generateToken, createAuthCookie } from '@/lib/auth'
import { validateRequired, validateEmail } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validate required fields
    validateRequired(body, ['email', 'password'])
    validateEmail(email)

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      throw new ApiError(ErrorCode.USER_NOT_FOUND, 'Invalid credentials')
    }

    // Check user status
    if (user.status === 'BANNED') {
      throw new ApiError(ErrorCode.FORBIDDEN, 'Account has been banned')
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)
    if (!isValidPassword) {
      throw new ApiError(ErrorCode.INVALID_PASSWORD, 'Invalid credentials')
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })

    // Create response with user data (without password)
    const userData = {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      role: user.role,
      createdAt: user.createdAt,
    }

    const response = createSuccessResponse({ user: userData, token }, 'Login successful')

    // Set HTTP-only cookie
    response.headers.set('Set-Cookie', createAuthCookie(token))

    return response

  } catch (error) {
    return createErrorResponse(error)
  }
}