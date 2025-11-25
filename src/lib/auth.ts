import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { ErrorCode } from '@/types'
import { ApiError } from './api-response'
import { isTokenExpired } from './utils'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = '7d'

export interface JwtPayload {
  userId: string
  email: string
  role: string
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function verifyToken(token: string): JwtPayload {
  try {
    if (isTokenExpired(token)) {
      throw new ApiError(ErrorCode.TOKEN_EXPIRED)
    }
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(ErrorCode.UNAUTHORIZED, 'Invalid token')
  }
}

export function extractTokenFromRequest(authHeader?: string): string {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(ErrorCode.UNAUTHORIZED, 'Missing or invalid authorization header')
  }
  return authHeader.substring(7)
}

export function createAuthCookie(token: string): string {
  return `token=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 24 * 60 * 60}`
}

export function clearAuthCookie(): string {
  return 'token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
}