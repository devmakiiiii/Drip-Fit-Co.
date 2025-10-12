import { loginSchema, type LoginInput } from '../../utils/validation'
import { verifyPassword, generateAccessToken, generateRefreshToken, type AuthUser } from '../../utils/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody<LoginInput>(event)

    const validatedData = loginSchema.parse(body)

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

    if (!user) {
      throw new AppError('Invalid credentials', 401)
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 401)
    }

    // Verify password
    const isPasswordValid = await verifyPassword(validatedData.password, user.password)

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401)
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role
    })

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
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Login failed', 500)
  }
})