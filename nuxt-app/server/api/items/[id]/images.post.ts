import { requireAuth, requireRole } from '../../../middleware/auth'
import { uploadImageSchema, type UploadImageInput } from '../../../utils/validation'
import { AppError } from '../../../utils/error'
import { prisma } from '../../../utils/db'
import { createWriteStream } from 'fs'
import { join } from 'path'
import { randomUUID } from 'crypto'

// Cloudinary configuration (you'll need to add your credentials)
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || ''
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || ''
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || ''

// Check if Cloudinary is configured
const isCloudinaryConfigured = CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET

// Cloudinary upload function
const uploadToCloudinary = async (fileBuffer: Buffer, filename: string): Promise<string> => {
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary not configured')
  }

  const timestamp = Math.round(new Date().getTime() / 1000)
  const publicId = `inventory-${randomUUID()}`

  // Create signature for authentication
  const signatureString = `public_id=${publicId}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`
  const crypto = await import('crypto')
  const signature = crypto.default.createHash('sha1').update(signatureString).digest('hex')

  const formData = new FormData()
  formData.append('file', new Blob([new Uint8Array(fileBuffer)]), filename)
  formData.append('public_id', publicId)
  formData.append('timestamp', timestamp.toString())
  formData.append('api_key', CLOUDINARY_API_KEY)
  formData.append('signature', signature)

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    throw new Error('Cloudinary upload failed')
  }

  const result = await response.json()
  return result.secure_url
}

export default defineEventHandler(async (event) => {
  try {
    console.log('Image upload request received for item:', getRouterParam(event, 'id'))

    // Require admin or manager role for uploading images
    await requireRole(['admin', 'manager'])(event)
    console.log('Authentication passed')

    const itemId = getRouterParam(event, 'id')
    if (!itemId) {
      console.error('Item ID is missing from request')
      throw new AppError('Item ID is required', 400)
    }

    // Verify item exists
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    })

    if (!item) {
      console.error('Item not found:', itemId)
      throw new AppError('Item not found', 404)
    }
    console.log('Item verified:', item.name)

    // Handle multipart form data
    const formData = await readMultipartFormData(event)
    console.log('Form data received:', formData ? formData.length : 'null', 'fields:', formData?.map(f => ({ name: f.name, filename: f.filename, type: f.type, size: f.data?.length })))
    if (!formData || !formData[0]) {
      console.error('No image file provided in form data')
      throw new AppError('No image file provided', 400)
    }

    const file = formData[0]
    console.log('File details:', { filename: file.filename, type: file.type, size: file.data?.length })
    if (!file.filename || !file.data) {
      console.error('Invalid image file - missing filename or data')
      throw new AppError('Invalid image file', 400)
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!file.type || !allowedTypes.includes(file.type)) {
      console.error('Invalid file type:', file.type)
      throw new AppError('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.', 400)
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.data.length > maxSize) {
      console.error('File too large:', file.data.length, 'bytes')
      throw new AppError('File too large. Maximum size is 5MB.', 400)
    }
    console.log('File validation passed')

    let imageUrl: string

    console.log('Cloudinary configured:', isCloudinaryConfigured)

    // Try cloud storage first, fallback to local storage
    if (isCloudinaryConfigured) {
      try {
        console.log('Attempting Cloudinary upload...')
        imageUrl = await uploadToCloudinary(file.data, file.filename)
        console.log('Image uploaded to Cloudinary successfully:', imageUrl)
      } catch (cloudError) {
        console.error('Cloudinary upload failed:', cloudError)
        console.warn('Cloudinary upload failed, falling back to local storage')
        // Fallback to local storage
        const fileExtension = file.filename.split('.').pop()
        const uniqueFilename = `${randomUUID()}.${fileExtension}`
        let uploadDir: string
  
        if (isServerless) {
          uploadDir = join(baseDir, 'public', 'images', 'products')
        } else {
          uploadDir = join(process.cwd(), 'public', 'images', 'products')
        }
  
        const filePath = join(uploadDir, uniqueFilename)

        console.log('Upload directory for fallback:', uploadDir)

        // Create directory if it doesn't exist
        try {
          await import('fs').then(fs => fs.promises.mkdir(uploadDir, { recursive: true }))
          console.log('Upload directory created/verified for fallback')
        } catch (dirError) {
          console.error('Error creating upload directory for fallback:', dirError)
          throw new AppError('Failed to create upload directory', 500)
        }

        console.log('Saving to local storage:', filePath)
        // Save file to disk
        const writeStream = createWriteStream(filePath)
        writeStream.write(file.data)
        writeStream.end()

        // Wait for file to be written
        await new Promise<void>((resolve, reject) => {
          writeStream.on('finish', () => {
            console.log('File written successfully to disk')
            resolve()
          })
          writeStream.on('error', (error) => {
            console.error('Error writing file to disk:', error)
            reject(error)
          })
        })

        imageUrl = `/images/products/${uniqueFilename}`
        console.log('Image saved locally:', imageUrl)
      }
    } else {
      // Local storage only
      console.log('Cloudinary not configured, using local storage')

      // For Vercel serverless, we need to use a different approach
      // Check if we're in a serverless environment
      const isServerless = process.env.VERCEL || process.env.LAMBDA_TASK_ROOT || !process.cwd().includes('htdocs')
      const baseDir = process.cwd()
      let uploadDir: string

      if (isServerless) {
        console.log('Detected serverless environment, using alternative storage approach')
        console.log('Base directory:', baseDir)

        // Try to create the full path step by step
        const dirs = ['public', 'public/images', 'public/images/products']
        for (const dir of dirs) {
          const fullPath = join(baseDir, dir)
          try {
            await import('fs').then(fs => fs.promises.mkdir(fullPath, { recursive: true }))
            console.log(`Directory created: ${fullPath}`)
          } catch (dirError) {
            console.warn(`Could not create directory ${fullPath}:`, dirError instanceof Error ? dirError.message : String(dirError))
            // Continue trying - some directories might already exist
          }
        }

        uploadDir = join(baseDir, 'public', 'images', 'products')
        console.log('Final upload directory:', uploadDir)
      } else {
        // Local development - ensure upload directory exists
        uploadDir = join(process.cwd(), 'public', 'images', 'products')
        console.log('Upload directory:', uploadDir)

        // Create directory if it doesn't exist
        try {
          await import('fs').then(fs => fs.promises.mkdir(uploadDir, { recursive: true }))
          console.log('Upload directory created/verified')
        } catch (dirError) {
          console.error('Error creating upload directory:', dirError)
          throw new AppError('Failed to create upload directory', 500)
        }
      }

      const fileExtension = file.filename.split('.').pop()
      const uniqueFilename = `${randomUUID()}.${fileExtension}`
      const filePath = join(uploadDir, uniqueFilename)

      console.log('Saving to local storage:', filePath)
      // Save file to disk
      const writeStream = createWriteStream(filePath)
      writeStream.write(file.data)
      writeStream.end()

      // Wait for file to be written
      await new Promise<void>((resolve, reject) => {
        writeStream.on('finish', () => {
          console.log('File written successfully to disk')
          resolve()
        })
        writeStream.on('error', (error) => {
          console.error('Error writing file to disk:', error)
          reject(error)
        })
      })

      imageUrl = `/images/products/${uniqueFilename}`
      console.log('Image saved locally:', imageUrl)
    }

    // Get form data for other fields
    const altField = formData.find(f => f.name === 'alt')
    const isPrimaryField = formData.find(f => f.name === 'isPrimary')
    const sortOrderField = formData.find(f => f.name === 'sortOrder')

    console.log('Form fields found:', {
      alt: altField ? { name: altField.name, data: altField.data?.toString() } : null,
      isPrimary: isPrimaryField ? { name: isPrimaryField.name, data: isPrimaryField.data?.toString() } : null,
      sortOrder: sortOrderField ? { name: sortOrderField.name, data: sortOrderField.data?.toString() } : null
    })

    const alt = altField?.data?.toString() || item.name
    const isPrimary = isPrimaryField?.data?.toString() === 'true'
    const sortOrder = parseInt(sortOrderField?.data?.toString() || '0')

    console.log('Form data parsed:', { alt, isPrimary, sortOrder })

    // If this is set as primary, unset other primary images for this item
    if (isPrimary) {
      console.log('Setting as primary image, unsetting other primary images')
      await prisma.itemImage.updateMany({
        where: {
          itemId,
          isPrimary: true
        },
        data: { isPrimary: false }
      })
    }

    console.log('Creating image record in database')
    const image = await prisma.itemImage.create({
      data: {
        itemId,
        url: imageUrl,
        alt,
        isPrimary,
        sortOrder
      },
      select: {
        id: true,
        itemId: true,
        url: true,
        alt: true,
        isPrimary: true,
        sortOrder: true,
        createdAt: true
      }
    })

    console.log('Image upload completed successfully:', image.id)
    return {
      success: true,
      message: `Image uploaded successfully${isCloudinaryConfigured ? ' to cloud storage' : ' locally'}`,
      data: image
    }

  } catch (error) {
    console.error('Image upload failed with error:', error)
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      console.error('Zod validation error:', error)
      throw new AppError('Invalid input data', 400)
    }

    console.error('Unexpected error during image upload:', error)
    throw new AppError('Failed to upload image', 500)
  }
})