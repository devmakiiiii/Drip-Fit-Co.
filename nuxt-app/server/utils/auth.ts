import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || process.env.NUXT_JWT_SECRET || 'your-secret-key'
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.NUXT_JWT_REFRESH_SECRET || 'your-refresh-secret-key'

export interface JWTPayload {
  userId: string
  email: string
  role: string
}

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: string
  isActive: boolean
}

export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword)
}

export const generateAccessToken = (user: JWTPayload): string => {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '15m' })
}

export const generateRefreshToken = (user: JWTPayload): string => {
  return jwt.sign(user, JWT_REFRESH_SECRET, { expiresIn: '7d' })
}

export const verifyAccessToken = (token: string): JWTPayload | null => {
  try {
    console.log('verifyAccessToken: Starting verification')
    console.log('verifyAccessToken: Token length:', token.length)
    console.log('verifyAccessToken: JWT_SECRET set:', !!JWT_SECRET)
    console.log('verifyAccessToken: JWT_SECRET length:', JWT_SECRET.length)
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload
    console.log('verifyAccessToken: Verification successful')
    return decoded
  } catch (error) {
    console.error('verifyAccessToken: Verification failed')
    console.error('verifyAccessToken: Error type:', error instanceof Error ? error.constructor.name : typeof error)
    console.error('verifyAccessToken: Error message:', error instanceof Error ? error.message : String(error))
    console.error('verifyAccessToken: Token preview:', token.substring(0, 50) + '...')
    return null
  }
}

export const verifyRefreshToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as JWTPayload
  } catch (error) {
    return null
  }
}