import { loginSchema, type LoginInput } from '../../utils/validation'
import { verifyPassword, generateAccessToken, generateRefreshToken, type AuthUser } from '../../utils/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    console.log('[DEBUG] Login attempt started')
    console.log('[DEBUG] Current working directory:', process.cwd())
    console.log('[DEBUG] Database URL from env:', process.env.DATABASE_URL)

    const body = await readBody<LoginInput>(event)
    console.log('[DEBUG] Request body received:', { email: body.email, hasPassword: !!body.password })

    const validatedData = loginSchema.parse(body)
    console.log('[DEBUG] Input validation passed')

    // Find user by email
    console.log('[DEBUG] Attempting to find user with email:', validatedData.email)
    console.log('[DEBUG] Prisma client status:', !!prisma)
    console.log('[DEBUG] Prisma client log level:', prisma._log || 'No log config')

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

    console.log('[DEBUG] Database query result:', user ? 'User found' : 'User not found')

    if (!user) {
      throw new AppError('Invalid credentials', 401)
    }

    if (!user.isActive) {
      console.log('[DEBUG] User account is deactivated')
      throw new AppError('Account is deactivated', 401)
    }

    // Verify password
    console.log('[DEBUG] Verifying password...')
    const isPasswordValid = await verifyPassword(validatedData.password, user.password)
    console.log('[DEBUG] Password verification result:', isPasswordValid)

    if (!isPasswordValid) {
      console.log('[DEBUG] Invalid password provided')
      throw new AppError('Invalid credentials', 401)
    }

    // Generate tokens
    console.log('[DEBUG] Generating access token...')
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })
    console.log('[DEBUG] Access token generated successfully')

    console.log('[DEBUG] Generating refresh token...')
    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })
    console.log('[DEBUG] Refresh token generated successfully')

    // Remove password from response
    const { password, ...userWithoutPassword } = user

    const response: AuthUser & { accessToken: string; refreshToken: string } = {
      ...userWithoutPassword,
      accessToken,
      refreshToken
    }

    return {
      success: true,
      message: 'Login successful',
      data: response
    }

  } catch (error) {
    console.log('[DEBUG] Login error caught:', error)

    if (error instanceof AppError) {
      console.log('[DEBUG] AppError thrown:', error.message, error.statusCode)
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      console.log('[DEBUG] Zod validation error:', error.message)
      throw new AppError('Invalid input data', 400)
    }

    console.log('[DEBUG] Unexpected error in login:', error)
    throw new AppError('Login failed', 500)
  }
})