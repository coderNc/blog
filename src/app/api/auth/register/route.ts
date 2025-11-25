import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSuccessResponse, createErrorResponse, ApiError, ErrorCode } from '@/lib/api-response'
import { hashPassword, validateEmail, validatePassword } from '@/lib/auth'
import { validateRequired } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, password } = body

    // Validate required fields
    validateRequired(body, ['username', 'email', 'password'])

    // Validate email format
    validateEmail(email)

    // Validate password strength
    validatePassword(password)

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    })

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ApiError(ErrorCode.USER_ALREADY_EXISTS, 'Email already registered')
      }
      if (existingUser.username === username) {
        throw new ApiError(ErrorCode.USER_ALREADY_EXISTS, 'Username already taken')
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
      }
    })

    return createSuccessResponse(user, 'User registered successfully')

  } catch (error) {
    return createErrorResponse(error)
  }
}