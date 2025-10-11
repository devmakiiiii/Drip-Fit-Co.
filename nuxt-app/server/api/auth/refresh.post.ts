import { refreshTokenSchema, type RefreshTokenInput } from '../../utils/validation'
import { verifyRefreshToken, generateAccessToken, generateRefreshToken } from '../../utils/auth'
import { AppError } from '../../utils/error'
import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody<RefreshTokenInput>(event)
    const validatedData = refreshTokenSchema.parse(body)

    // Verify refresh token
    const decoded = verifyRefreshToken(validatedData.refreshToken)

    if (!decoded) {
      throw new AppError('Invalid or expired refresh token', 401)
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

    // Generate new tokens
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

    return {
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken,
        refreshToken,
        user
      }
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Token refresh failed', 500)
  }
})