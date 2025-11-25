import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, extractTokenFromRequest } from './auth'

export async function withAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromRequest(authHeader)
    const payload = verifyToken(token)

    // You can fetch user from database here if needed
    const user = {
      id: payload.userId,
      email: payload.email,
      role: payload.role,
    }

    return handler(request, user)
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized', code: 401 },
      { status: 401 }
    )
  }
}

export async function withAdminAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any) => Promise<NextResponse>
): Promise<NextResponse> {
  return withAuth(request, async (req, user) => {
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required', code: 403 },
        { status: 403 }
      )
    }
    return handler(req, user)
  })
}

export function getAuthUser(request: NextRequest): any | null {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromRequest(authHeader)
    const payload = verifyToken(token)

    return {
      id: payload.userId,
      email: payload.email,
      role: payload.role,
    }
  } catch {
    return null
  }
}