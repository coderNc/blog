import { NextResponse } from 'next/server'
import { ApiResponse, ErrorCode } from '@/types'

// Re-export ErrorCode for convenience
export { ErrorCode }

export class ApiError extends Error {
  public readonly statusCode: number
  public readonly code: ErrorCode

  constructor(code: ErrorCode, message?: string, statusCode?: number) {
    const messageMap = {
      [ErrorCode.SUCCESS]: 'Success',
      [ErrorCode.BAD_REQUEST]: 'Bad Request',
      [ErrorCode.UNAUTHORIZED]: 'Unauthorized',
      [ErrorCode.FORBIDDEN]: 'Forbidden',
      [ErrorCode.NOT_FOUND]: 'Not Found',
      [ErrorCode.INTERNAL_ERROR]: 'Internal Server Error',
      [ErrorCode.USER_NOT_FOUND]: 'User not found',
      [ErrorCode.USER_ALREADY_EXISTS]: 'User already exists',
      [ErrorCode.INVALID_PASSWORD]: 'Invalid password',
      [ErrorCode.TOKEN_EXPIRED]: 'Token expired',
      [ErrorCode.BLOG_NOT_FOUND]: 'Blog not found',
      [ErrorCode.BLOG_ACCESS_DENIED]: 'Access denied',
      [ErrorCode.BLOG_ALREADY_LIKED]: 'Blog already liked',
      [ErrorCode.COMMENT_NOT_FOUND]: 'Comment not found',
      [ErrorCode.COMMENT_ACCESS_DENIED]: 'Comment access denied',
    }

    super(message || messageMap[code] || 'Unknown error')
    this.code = code
    this.statusCode = statusCode || getStatusCodeFromErrorCode(code)
    this.name = 'ApiError'
  }
}

function getStatusCodeFromErrorCode(code: ErrorCode): number {
  switch (code) {
    case ErrorCode.SUCCESS:
      return 200
    case ErrorCode.BAD_REQUEST:
    case ErrorCode.USER_ALREADY_EXISTS:
    case ErrorCode.INVALID_PASSWORD:
    case ErrorCode.BLOG_ALREADY_LIKED:
      return 400
    case ErrorCode.UNAUTHORIZED:
    case ErrorCode.TOKEN_EXPIRED:
      return 401
    case ErrorCode.FORBIDDEN:
    case ErrorCode.BLOG_ACCESS_DENIED:
    case ErrorCode.COMMENT_ACCESS_DENIED:
      return 403
    case ErrorCode.NOT_FOUND:
    case ErrorCode.USER_NOT_FOUND:
    case ErrorCode.BLOG_NOT_FOUND:
    case ErrorCode.COMMENT_NOT_FOUND:
      return 404
    case ErrorCode.INTERNAL_ERROR:
    default:
      return 500
  }
}

export function createSuccessResponse<T>(data?: T, message?: string): NextResponse<ApiResponse<T>> {
  return NextResponse.json({
    success: true,
    data,
    message: message || 'Success',
    timestamp: new Date().toISOString(),
  })
}

export function createErrorResponse(error: ApiError | Error | unknown): NextResponse<ApiResponse> {
  if (error === null || error === undefined) {
    console.error('Null/Undefined Error received')
    return NextResponse.json({
      success: false,
      message: 'Authentication failed',
      code: ErrorCode.UNAUTHORIZED,
      timestamp: new Date().toISOString(),
    }, { status: 401 })
  }

  if (error instanceof ApiError) {
    return NextResponse.json({
      success: false,
      message: error.message,
      code: error.code,
      timestamp: new Date().toISOString(),
    }, { status: error.statusCode })
  }

  if (error instanceof Error) {
    console.error('API Error:', error.message || error)
    return NextResponse.json({
      success: false,
      message: error.message,
      code: ErrorCode.INTERNAL_ERROR,
      timestamp: new Date().toISOString(),
    }, { status: 500 })
  }

  console.error('Unknown API Error:', error || 'undefined error')
  return NextResponse.json({
    success: false,
    message: 'Internal Server Error',
    code: ErrorCode.INTERNAL_ERROR,
    timestamp: new Date().toISOString(),
  }, { status: 500 })
}

export function handleApiError(error: unknown): never {
  if (error instanceof ApiError) {
    throw error
  }

  if (error instanceof Error) {
    throw new ApiError(ErrorCode.INTERNAL_ERROR, error.message)
  }

  throw new ApiError(ErrorCode.INTERNAL_ERROR, 'Unknown error occurred')
}

export function validateRequired(data: Record<string, any>, fields: string[]): void {
  const missingFields = fields.filter(field => !data[field] || data[field] === '')
  if (missingFields.length > 0) {
    throw new ApiError(
      ErrorCode.BAD_REQUEST,
      `Missing required fields: ${missingFields.join(', ')}`
    )
  }
}

export function validateEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    throw new ApiError(ErrorCode.BAD_REQUEST, 'Invalid email format')
  }
}

export function validatePassword(password: string): void {
  if (password.length < 8) {
    throw new ApiError(ErrorCode.BAD_REQUEST, 'Password must be at least 8 characters long')
  }
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    throw new ApiError(ErrorCode.BAD_REQUEST, 'Password must contain at least one uppercase letter, one lowercase letter, and one number')
  }
}