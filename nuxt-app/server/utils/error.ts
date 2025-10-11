export class AppError extends Error {
  public readonly statusCode: number
  public readonly isOperational: boolean

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational

    Error.captureStackTrace(this, this.constructor)
  }
}

export const createErrorResponse = (error: unknown, defaultMessage = 'Internal server error') => {
  if (error instanceof AppError) {
    return {
      success: false,
      message: error.message,
      statusCode: error.statusCode
    }
  }

  if (error instanceof Error) {
    return {
      success: false,
      message: error.message,
      statusCode: 500
    }
  }

  return {
    success: false,
    message: defaultMessage,
    statusCode: 500
  }
}

export const asyncHandler = (fn: Function) => {
  return (event: any) => {
    return Promise.resolve(fn(event)).catch((error: unknown) => {
      const errorResponse = createErrorResponse(error)
      return {
        statusCode: errorResponse.statusCode,
        body: errorResponse
      }
    })
  }
}