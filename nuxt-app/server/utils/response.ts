export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  statusCode?: number
}

export const createSuccessResponse = <T = any>(
  data: T,
  message = 'Success',
  statusCode = 200
): ApiResponse<T> => {
  return {
    success: true,
    message,
    data,
    statusCode
  }
}


export const createPaginatedResponse = <T = any>(
  data: T[],
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  },
  message = 'Data retrieved successfully'
): ApiResponse<{ items: T[]; pagination: typeof pagination }> => {
  return {
    success: true,
    message,
    data: {
      items: data,
      pagination
    }
  }
}