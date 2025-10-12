import { requireAuth } from '../../middleware/auth'
import { itemQuerySchema, type ItemQueryParams } from '../../utils/validation'
import { AppError, createErrorResponse } from '../../utils/error'
import { prisma } from '../../utils/db'
import { getQuery } from 'h3'

console.log('=== ITEMS API MODULE LOADED ===')
console.log('Items API: Module loaded successfully')
console.log('Items API: Available globals:', Object.keys(globalThis).filter(k => k.includes('get') || k.includes('query')))
console.log('Items API: getQuery function:', typeof getQuery)

console.log('=== ITEMS API MODULE LOADED ===')
console.log('Items API: Module loaded successfully')
console.log('Items API: Available globals:', Object.keys(globalThis).filter(k => k.includes('get') || k.includes('query')))

export default defineEventHandler(async (event) => {
   console.log('=== ITEMS API START ===')
   console.log('Items API: Event handler called')
   console.log('Items API: Event type:', typeof event)
   console.log('Items API: Event keys:', Object.keys(event || {}))
   console.log('Items API: Request URL:', event.node.req.url)
   console.log('Items API: Request method:', event.node.req.method)
   console.log('Items API: Request headers:', Object.keys(event.node.req.headers))
   console.log('Items API: Authorization header:', event.node.req.headers.authorization ? '[TOKEN PRESENT]' : '[NO TOKEN]')

  try {
    console.log('Items API: Event received, checking auth...')
    console.log('Items API: Request URL:', event.node.req.url)
    console.log('Items API: Request method:', event.node.req.method)
    console.log('Items API: Request headers:', Object.keys(event.node.req.headers))
    console.log('Items API: Authorization header:', event.node.req.headers.authorization ? '[TOKEN PRESENT]' : '[NO TOKEN]')

    try {
      console.log('Items API: Calling requireAuth...')
      await requireAuth(event)
      console.log('Items API: Authentication successful')
    } catch (authError) {
      console.error('=== ITEMS API AUTH ERROR ===')
      console.error('Items API: Authentication failed:', authError)
      console.error('Items API: Auth error type:', typeof authError)
      console.error('Items API: Auth error message:', authError instanceof Error ? authError.message : 'Unknown auth error')
      console.error('Items API: Auth error status:', authError instanceof Error && 'statusCode' in authError ? authError.statusCode : 'No status code')
      console.error('Items API: Auth error stack:', authError instanceof Error ? authError.stack : 'No stack trace')
      console.error('=== ITEMS API AUTH ERROR END ===')
      throw authError
    }

    // Parse and validate query parameters
    console.log('Items API: About to call getQuery...')
    console.log('Items API: Available functions:', Object.keys(globalThis).filter(k => k.includes('get')))
    console.log('Items API: Event type:', typeof event)
    console.log('Items API: Event keys:', Object.keys(event || {}))

    let query
    try {
      query = getQuery(event)
      console.log('Items API: getQuery completed')
      console.log('Items API: Raw query parameters:', query)
      console.log('Items API: Query parameter types:', Object.fromEntries(
        Object.entries(query).map(([key, value]) => [key, typeof value])
      ))
    } catch (queryError) {
      console.error('=== ITEMS API GETQUERY ERROR ===')
      console.error('Items API: getQuery failed:', queryError)
      console.error('Items API: getQuery error type:', typeof queryError)
      console.error('Items API: getQuery error message:', queryError instanceof Error ? queryError.message : 'Unknown getQuery error')
      console.error('=== ITEMS API GETQUERY ERROR END ===')
      throw queryError
    }

    let validatedQuery
    try {
      validatedQuery = itemQuerySchema.parse(query)
      console.log('Items API: Validated query parameters:', validatedQuery)
    } catch (validationError) {
      console.error('=== ITEMS API VALIDATION ERROR ===')
      console.error('Items API: Query validation failed:', validationError)
      console.error('Items API: Validation error details:', validationError instanceof Error ? validationError.message : 'Unknown validation error')
      console.error('Items API: Validation error issues:', validationError instanceof Error && 'issues' in validationError ? validationError.issues : 'No issues')
      console.error('=== ITEMS API VALIDATION ERROR END ===')
      throw validationError
    }

    const {
      page,
      limit,
      search,
      categoryId,
      categoryIds,
      stockStatus,
      priceMin,
      priceMax,
      isActive,
      sortBy,
      sortOrder
    } = validatedQuery

    // Default to showing only active items if not specified
    const activeFilter = isActive !== undefined ? isActive : true

    // Build where clause
    const where: any = {}
    console.log('Items API: Building where clause...')

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { description: { contains: search } }
      ]
      console.log('Items API: Added search conditions for:', search)
    }

    // Handle category filtering - prefer categoryIds for multiple selection, fallback to categoryId
    if (categoryIds) {
      const categoryIdArray = categoryIds.split(',').filter(id => id.trim())
      if (categoryIdArray.length > 0) {
        where.categoryId = { in: categoryIdArray }
        console.log('Items API: Added multiple category filter:', categoryIdArray)
      }
    } else if (categoryId) {
      where.categoryId = categoryId
      console.log('Items API: Added single category filter:', categoryId)
    }

    // Price range filter
    if (priceMin !== undefined || priceMax !== undefined) {
      where.sellingPrice = {}
      if (priceMin !== undefined) {
        where.sellingPrice.gte = priceMin
      }
      if (priceMax !== undefined) {
        where.sellingPrice.lte = priceMax
      }
      console.log('Items API: Added price range filter:', { min: priceMin, max: priceMax })
    }

    // Note: Stock status filtering is handled client-side since it depends on the relationship
    // between currentStock and minStock which varies per item

    // Always apply active filter (defaults to true)
    where.isActive = activeFilter
    console.log('Items API: Added active filter:', activeFilter)

    console.log('Items API: Final where clause:', where)

    // Calculate pagination
    const skip = (page - 1) * limit
    const take = limit
    console.log('Items API: Pagination - skip:', skip, 'take:', take)

    // Build order by clause
    const orderBy: any = {}
    orderBy[sortBy] = sortOrder
    console.log('Items API: Order by:', orderBy)

    // Execute queries in parallel
    console.log('Items API: Executing database queries...')
    console.log('Items API: Database where clause:', JSON.stringify(where, null, 2))
    console.log('Items API: Database orderBy:', JSON.stringify(orderBy, null, 2))
    console.log('Items API: Database skip/take:', { skip, take })

    try {
      const [items, totalCount] = await Promise.all([
        prisma.item.findMany({
          where,
          select: {
            id: true,
            name: true,
            sku: true,
            barcode: true,
            description: true,
            unit: true,
            minStock: true,
            maxStock: true,
            currentStock: true,
            unitCost: true,
            sellingPrice: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            category: {
              select: {
                id: true,
                name: true
              }
            },
            images: {
              where: { isPrimary: true },
              select: {
                id: true,
                url: true,
                alt: true
              },
              take: 1
            }
          },
          orderBy,
          skip,
          take
        }),
        prisma.item.count({ where })
      ])

      console.log('Items API: Database queries completed successfully')
      console.log('Items API: Items found:', items.length)
      console.log('Items API: Total count:', totalCount)
      console.log('Items API: First item sample:', items.length > 0 ? JSON.stringify(items[0], null, 2) : 'No items found')

      // Calculate pagination metadata
      const totalPages = Math.ceil(totalCount / limit)
      const hasNextPage = page < totalPages
      const hasPrevPage = page > 1

      console.log('Items API: Pagination metadata:', {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage,
        hasPrevPage
      })

      const response = {
        success: true,
        message: 'Items retrieved successfully',
        data: {
          items,
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages,
            hasNextPage,
            hasPrevPage
          }
        }
      }

      console.log('Items API: Final response structure:', {
        success: response.success,
        message: response.message,
        hasData: !!response.data,
        dataKeys: Object.keys(response.data || {}),
        itemsCount: response.data?.items?.length,
        paginationKeys: Object.keys(response.data?.pagination || {})
      })

      console.log('=== ITEMS API END (SUCCESS) ===')
      return response
    } catch (dbError) {
      console.error('=== ITEMS API DATABASE ERROR ===')
      console.error('Items API: Database query failed:', dbError)
      console.error('Items API: Database error type:', typeof dbError)
      console.error('Items API: Database error message:', dbError instanceof Error ? dbError.message : 'Unknown DB error')
      console.error('Items API: Database error code:', dbError instanceof Error && 'code' in dbError ? dbError.code : 'No error code')
      console.error('Items API: Database error stack:', dbError instanceof Error ? dbError.stack : 'No stack trace')
      console.error('=== ITEMS API DATABASE ERROR END ===')
      throw dbError
    }

  } catch (error) {
    console.error('=== ITEMS API ERROR ===')
    console.error('Items API: Error caught:', error)
    console.error('Items API: Error type:', typeof error)

    if (error instanceof Error) {
      console.error('Items API: Error message:', error.message)
      console.error('Items API: Error stack:', error.stack)
    }

    // Use createErrorResponse to ensure consistent error format
    const errorResponse = createErrorResponse(error, 'Failed to retrieve items')
    console.error('Items API: Returning error response:', errorResponse)
    console.log('=== ITEMS API END (ERROR) ===')

    return {
      success: errorResponse.success,
      message: errorResponse.message,
      statusCode: errorResponse.statusCode,
      data: null
    }
  }
})