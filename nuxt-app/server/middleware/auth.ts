import { verifyAccessToken, type JWTPayload } from '../utils/auth'
import { AppError } from '../utils/error'
import { prisma } from '../utils/db'
import type { H3Event } from 'h3'

export interface AuthenticatedEvent extends H3Event {
  context: {
    user: JWTPayload & {
      id: string
      email: string
      name: string | null
      role: string
      isActive: boolean
    }
  }
}

export const requireAuth = async (event: H3Event): Promise<AuthenticatedEvent> => {
  const authHeader = getHeader(event, 'authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authorization token required', 401)
  }

  const token = authHeader.substring(7)

  try {
    const decoded = verifyAccessToken(token)

    if (!decoded) {
      throw new AppError('Invalid or expired token', 401)
    }

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    })

    if (!user) {
      throw new AppError('User not found', 401)
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 401)
    }

    // Add user to event context
    event.context.user = {
      ...decoded,
      ...user
    }

    return event as AuthenticatedEvent
  } catch (error) {
    throw error
  }
}

export const requireRole = (roles: string[]) => {
  return async (event: H3Event) => {
    const authEvent = await requireAuth(event)

    if (!roles.includes(authEvent.context.user.role)) {
      throw new AppError('Insufficient permissions', 403)
    }

    return authEvent
  }
}

export const optionalAuth = async (event: H3Event): Promise<AuthenticatedEvent | null> => {
  try {
    return await requireAuth(event)
  } catch {
    return null
  }
}

// Default export for Nuxt middleware
export default defineEventHandler(async (event) => {
  const url = event.node.req.url || ''

  // Skip authentication for auth routes and frontend routes
  if (url.startsWith('/api/auth') ||
      url === '/' ||
      url.startsWith('/_nuxt') ||
      url.startsWith('/__nuxt') ||
      url.includes('.') ||
      url.startsWith('/favicon') ||
      url.startsWith('/robots')) {
    return
  }

  // Apply authentication to protected routes
  const protectedRoutes = ['/api/categories', '/api/dashboard', '/api/reports']
  // Note: /api/items routes handle their own authentication to avoid conflicts

  if (protectedRoutes.some(route => url.startsWith(route))) {
    await requireAuth(event)
    // Don't return here - allow the request to continue to the API endpoint
  }

  return
})