# Inventory Management API

A comprehensive REST API for inventory management built with Nuxt 3, Prisma, and TypeScript.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Category Management**: Full CRUD operations for inventory categories
- **Item Management**: Complete inventory item management with filtering and search
- **Image Management**: Upload and manage item images
- **Analytics & Reporting**: Dashboard statistics and low stock alerts
- **Comprehensive Error Handling**: Consistent error responses and validation

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/api/auth/login` | User login | No | - |
| POST | `/api/auth/refresh` | Refresh access token | No | - |
| POST | `/api/auth/logout` | User logout | Yes | All |

### Categories

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| GET | `/api/categories` | List all categories | Yes | All |
| POST | `/api/categories` | Create category | Yes | Admin, Manager |
| PUT | `/api/categories/{id}` | Update category | Yes | Admin, Manager |
| DELETE | `/api/categories/{id}` | Delete category | Yes | Admin, Manager |

### Items

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| GET | `/api/items` | List items with filtering/search/pagination | Yes | All |
| POST | `/api/items` | Create item | Yes | Admin, Manager |
| GET | `/api/items/{id}` | Get item details | Yes | All |
| PUT | `/api/items/{id}` | Update item | Yes | Admin, Manager |
| DELETE | `/api/items/{id}` | Delete item | Yes | Admin, Manager |

### Images

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/api/items/{id}/images` | Upload item image | Yes | Admin, Manager |
| DELETE | `/api/images/{id}` | Delete image | Yes | Admin, Manager |

### Analytics

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| GET | `/api/dashboard/stats` | Dashboard statistics | Yes | All |
| GET | `/api/reports/low-stock` | Low stock alerts | Yes | All |

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <your_access_token>
```

### User Roles

- **admin**: Full access to all endpoints
- **manager**: Can manage categories and items, view analytics
- **user**: Read-only access to items and analytics

## Query Parameters

### Items List (`/api/items`)

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | number | Page number (default: 1) | `?page=2` |
| `limit` | number | Items per page (default: 10, max: 100) | `?limit=20` |
| `search` | string | Search in name, SKU, or description | `?search=laptop` |
| `categoryId` | string | Filter by category | `?categoryId=cat_123` |
| `isActive` | boolean | Filter by active status | `?isActive=true` |
| `sortBy` | string | Sort field | `?sortBy=name` |
| `sortOrder` | string | Sort direction | `?sortOrder=desc` |

### Low Stock Report (`/api/reports/low-stock`)

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `threshold` | number | Custom stock threshold | `?threshold=5` |
| `categoryId` | string | Filter by category | `?categoryId=cat_123` |

## Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "statusCode": 200
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation errors) |
| 401 | Unauthorized (invalid/missing token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate data) |
| 500 | Internal Server Error |

## Data Models

### User
```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "role": "admin|manager|user",
  "isActive": "boolean",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### Category
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "isActive": "boolean",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### Item
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "sku": "string",
  "barcode": "string",
  "categoryId": "string",
  "unit": "string",
  "minStock": "number",
  "maxStock": "number",
  "currentStock": "number",
  "unitCost": "number",
  "sellingPrice": "number",
  "isActive": "boolean",
  "createdAt": "datetime",
  "updatedAt": "datetime",
  "category": {...},
  "images": [...]
}
```

### Item Image
```json
{
  "id": "string",
  "itemId": "string",
  "url": "string",
  "alt": "string",
  "isPrimary": "boolean",
  "sortOrder": "number",
  "createdAt": "datetime"
}
```

## Environment Variables

```env
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_token_secret
DATABASE_URL=your_database_connection_string
```

## Development

1. Install dependencies:
```bash
npm install
```

2. Generate Prisma client:
```bash
npx prisma generate
```

3. Run database migrations:
```bash
npx prisma db push
```

4. Start development server:
```bash
npm run dev
```

## Security Features

- Password hashing with bcrypt
- JWT token expiration
- Role-based access control
- Input validation with Zod
- SQL injection protection via Prisma
- CORS configuration
- Rate limiting (recommended)

## Testing

The API includes comprehensive error handling and validation. Test endpoints using tools like:

- curl
- Postman
- Thunder Client
- REST Client (VS Code extension)

Example test request:
```bash
curl -X GET "http://localhost:3000/api/categories" \
  -H "Authorization: Bearer your_token_here"