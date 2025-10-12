import { loginSchema, type LoginInput } from '../../utils/validation'
import { verifyPassword, generateAccessToken, generateRefreshToken, type AuthUser } from '../../utils/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    console.log('[LOGIN] Starting login attempt')
    const body = await readBody<LoginInput>(event)
    console.log('[LOGIN] Body received:', { email: body.email, hasPassword: !!body.password })

    const validatedData = loginSchema.parse(body)
    console.log('[LOGIN] Data validated for email:', validatedData.email)

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
      select: {
        id: true,
        email: true,
        password: true,
        name: true,
        role: true,
        isActive: true
      }
    })
    console.log('[LOGIN] User lookup result:', user ? { id: user.id, email: user.email, isActive: user.isActive } : 'User not found')

    if (!user) {
      throw new AppError('Invalid credentials', 401)
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 401)
    }

    // Verify password
    const isPasswordValid = await verifyPassword(validatedData.password, user.password)
    console.log('[LOGIN] Password verification result:', isPasswordValid)

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401)
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })
    console.log('[LOGIN] Access token generated successfully')

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })
    console.log('[LOGIN] Refresh token generated successfully')

    // Remove password from response
    const { password, ...userWithoutPassword } = user

    const response: AuthUser & { accessToken: string; refreshToken: string } = {
      ...userWithoutPassword,
      accessToken,
      refreshToken
    }

    console.log('[LOGIN] Login successful for user:', user.email)
    return {
      success: true,
      message: 'Login successful',
      data: response
    }

  } catch (error) {
    console.error('[LOGIN] Error during login:', error)
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Login failed', 500)
  }
})