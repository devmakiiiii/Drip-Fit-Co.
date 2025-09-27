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

  console.log('=== AUTH MIDDLEWARE START ===')
  console.log('Auth middleware: Request URL:', event.node.req.url)
  console.log('Auth middleware: Request method:', event.node.req.method)
  console.log('Auth middleware: Authorization header present:', !!authHeader)
  console.log('Auth middleware: Authorization header value:', authHeader ? '[TOKEN PRESENT]' : '[NO TOKEN]')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('Auth middleware: Missing or invalid authorization header')
    console.error('Auth middleware: FAILED - No valid authorization header')
    console.log('=== AUTH MIDDLEWARE END (FAILED) ===')
    throw new AppError('Authorization token required', 401)
  }

  const token = authHeader.substring(7)
  console.log('Auth middleware: Extracted token length:', token.length)
  console.log('Auth middleware: Token prefix (first 20 chars):', token.substring(0, 20) + '...')

  try {
    console.log('Auth middleware: Verifying token...')
    const decoded = verifyAccessToken(token)

    if (!decoded) {
      console.log('Auth middleware: Token verification returned null')
      console.error('Auth middleware: FAILED - Token verification failed')
      console.log('=== AUTH MIDDLEWARE END (FAILED) ===')
      throw new AppError('Invalid or expired token', 401)
    }

    console.log('Auth middleware: Token verified successfully')
    console.log('Auth middleware: Decoded token userId:', decoded.userId)
    console.log('Auth middleware: Decoded token email:', decoded.email)
    console.log('Auth middleware: Decoded token role:', decoded.role)

    // Verify user still exists and is active
    console.log('Auth middleware: Checking user in database...')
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

    console.log('Auth middleware: Database query result:', user ? 'User found' : 'User not found')

    if (!user) {
      console.log('Auth middleware: User not found in database')
      console.error('Auth middleware: FAILED - User not found')
      console.log('=== AUTH MIDDLEWARE END (FAILED) ===')
      throw new AppError('User not found', 401)
    }

    if (!user.isActive) {
      console.log('Auth middleware: User found but inactive')
      console.error('Auth middleware: FAILED - Account deactivated')
      console.log('=== AUTH MIDDLEWARE END (FAILED) ===')
      throw new AppError('Account is deactivated', 401)
    }

    console.log('Auth middleware: User verified successfully')
    console.log('Auth middleware: User details:', {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive
    })

    // Add user to event context
    event.context.user = {
      ...decoded,
      ...user
    }

    console.log('Auth middleware: Authentication successful')
    console.log('=== AUTH MIDDLEWARE END (SUCCESS) ===')
    return event as AuthenticatedEvent
  } catch (error) {
    console.error('Auth middleware: Exception during token verification:', error)
    console.error('Auth middleware: Error type:', typeof error)
    console.error('Auth middleware: Error message:', error instanceof Error ? error.message : 'Unknown error')
    console.log('=== AUTH MIDDLEWARE END (FAILED) ===')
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
    console.log('=== AUTH MIDDLEWARE: PROTECTED ROUTE ===')
    console.log('Auth middleware: Protected route detected:', url)
    console.log('Auth middleware: Route type:', protectedRoutes.find(route => url.startsWith(route)))
    console.log('Auth middleware: Applying authentication...')
    await requireAuth(event)
    console.log('Auth middleware: Authentication completed, allowing request to continue')
    // Don't return here - allow the request to continue to the API endpoint
  }

  return
})