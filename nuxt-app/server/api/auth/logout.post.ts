import { requireAuth } from '../../middleware/auth'
import { AppError } from '../../utils/error'

export default defineEventHandler(async (event) => {
  try {
    // This endpoint requires authentication but doesn't need to do anything
    // specific with the user data since we're using stateless JWT tokens
    await requireAuth(event)

    // In a stateless JWT setup, logout is typically handled on the client side
    // by removing the tokens from storage. However, we can still provide
    // a logout endpoint for consistency and potential future enhancements
    // like token blacklisting.

    return {
      success: true,
      message: 'Logged out successfully'
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('Logout failed', 500)
  }
})