import { NextRequest, NextResponse } from 'next/server'
import { createSuccessResponse, clearAuthCookie } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  const response = createSuccessResponse(null, 'Logout successful')
  response.headers.set('Set-Cookie', clearAuthCookie())
  return response
}