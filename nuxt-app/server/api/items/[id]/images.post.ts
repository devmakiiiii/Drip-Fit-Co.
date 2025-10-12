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
    // Require admin or manager role for uploading images
    await requireRole(['admin', 'manager'])(event)

    const itemId = getRouterParam(event, 'id')
    if (!itemId) {
      throw new AppError('Item ID is required', 400)
    }

    // Verify item exists
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    })

    if (!item) {
      throw new AppError('Item not found', 404)
    }

    // Handle multipart form data
    const formData = await readMultipartFormData(event)
    if (!formData || !formData[0]) {
      throw new AppError('No image file provided', 400)
    }

    const file = formData[0]
    if (!file.filename || !file.data) {
      throw new AppError('Invalid image file', 400)
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!file.type || !allowedTypes.includes(file.type)) {
      throw new AppError('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.', 400)
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.data.length > maxSize) {
      throw new AppError('File too large. Maximum size is 5MB.', 400)
    }

    let imageUrl: string

    // Try cloud storage first, fallback to local storage
    if (isCloudinaryConfigured) {
      try {
        imageUrl = await uploadToCloudinary(file.data, file.filename)
        console.log('Image uploaded to Cloudinary successfully:', imageUrl)
      } catch (cloudError) {
        console.warn('Cloudinary upload failed, falling back to local storage:', cloudError)
        // Fallback to local storage
        const fileExtension = file.filename.split('.').pop()
        const uniqueFilename = `${randomUUID()}.${fileExtension}`
        const uploadDir = join(process.cwd(), 'public', 'images', 'products')
        const filePath = join(uploadDir, uniqueFilename)

        // Save file to disk
        const writeStream = createWriteStream(filePath)
        writeStream.write(file.data)
        writeStream.end()

        // Wait for file to be written
        await new Promise<void>((resolve, reject) => {
          writeStream.on('finish', () => resolve())
          writeStream.on('error', reject)
        })

        imageUrl = `/images/products/${uniqueFilename}`
        console.log('Image saved locally:', imageUrl)
      }
    } else {
      // Local storage only
      console.log('Cloudinary not configured, using local storage')
      const fileExtension = file.filename.split('.').pop()
      const uniqueFilename = `${randomUUID()}.${fileExtension}`
      const uploadDir = join(process.cwd(), 'public', 'images', 'products')
      const filePath = join(uploadDir, uniqueFilename)

      // Save file to disk
      const writeStream = createWriteStream(filePath)
      writeStream.write(file.data)
      writeStream.end()

      // Wait for file to be written
      await new Promise<void>((resolve, reject) => {
        writeStream.on('finish', () => resolve())
        writeStream.on('error', reject)
      })

      imageUrl = `/images/products/${uniqueFilename}`
      console.log('Image saved locally:', imageUrl)
    }

    // Get form data for other fields
    const alt = formData.find(f => f.name === 'alt')?.data?.toString() || item.name
    const isPrimary = formData.find(f => f.name === 'isPrimary')?.data?.toString() === 'true'
    const sortOrder = parseInt(formData.find(f => f.name === 'sortOrder')?.data?.toString() || '0')

    // If this is set as primary, unset other primary images for this item
    if (isPrimary) {
      await prisma.itemImage.updateMany({
        where: {
          itemId,
          isPrimary: true
        },
        data: { isPrimary: false }
      })
    }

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

    return {
      success: true,
      message: `Image uploaded successfully${isCloudinaryConfigured ? ' to cloud storage' : ' locally'}`,
      data: image
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Error && error.name === 'ZodError') {
      throw new AppError('Invalid input data', 400)
    }

    throw new AppError('Failed to upload image', 500)
  }
})