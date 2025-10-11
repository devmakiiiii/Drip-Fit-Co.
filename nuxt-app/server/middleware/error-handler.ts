import { AppError, createErrorResponse } from '../utils/error'

export default defineEventHandler(async (event) => {
  // Global error handler - let Nuxt handle errors by default
  // This middleware is for custom error handling if needed
})