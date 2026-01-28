# Pastebin Lite

A modern, lightweight pastebin application built with Next.js and Tailwind CSS. Share text pastes with optional expiry times and view limits.

## Features

- ✅ Create and share text pastes
- ✅ Optional time-based expiry (TTL)
- ✅ Optional view count limits
- ✅ Shareable URLs
- ✅ RESTful API with JSON responses
- ✅ Health check endpoint
- ✅ Deterministic time testing support
- ✅ MongoDB Atlas for persistent storage
- ✅ Responsive UI with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB Atlas (cloud-hosted MongoDB)
- **ORM**: Mongoose
- **Deployment**: Vercel recommended

## Persistence Layer

This application uses **MongoDB Atlas** for data persistence. MongoDB Atlas is a cloud-hosted MongoDB service that:

- Provides automatic backups and disaster recovery
- Scales automatically based on demand
- Supports serverless deployments (like Vercel)
- Offers a free tier for development
- Includes automatic TTL index deletion for expired pastes

### Why MongoDB Atlas?

- **Serverless Compatible**: Unlike in-memory storage, data persists across requests and deployments
- **Scalability**: Automatically handles growth without configuration
- **Reliability**: Managed service with automatic backups
- **Free Tier**: 512MB free storage for development/testing

## Setup Instructions

### Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- MongoDB Atlas account (free tier available at https://www.mongodb.com/cloud/atlas)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd pro-bin
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up MongoDB Atlas**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create a free account
   - Create a new cluster (free tier)
   - Get your connection string:
     - Click "Connect"
     - Select "Drivers"
     - Copy the connection string
     - Replace `<password>` with your database password

4. **Configure environment variables**
   - Copy `.env.local.example` to `.env.local`
   - Add your MongoDB connection string:
     ```bash
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pastebin?retryWrites=true&w=majority
     ```

5. **Run the development server**
   ```bash
   npm run dev
   ```
   - Open http://localhost:3000 in your browser
   - Create a paste and test the functionality

## API Documentation

### Health Check
```
GET /api/healthz
```
Returns the application health status and database connectivity.

**Response (200):**
```json
{ "ok": true }
```

### Create a Paste
```
POST /api/pastes
```

**Request body:**
```json
{
  "content": "Your text here",
  "ttl_seconds": 3600,
  "max_views": 5
}
```

- `content` (required): Non-empty string
- `ttl_seconds` (optional): Time-to-live in seconds (integer ≥ 1)
- `max_views` (optional): Maximum views allowed (integer ≥ 1)

**Response (201):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "url": "https://your-app.vercel.app/p/507f1f77bcf86cd799439011"
}
```

### Fetch a Paste (API)
```
GET /api/pastes/:id
```

**Response (200):**
```json
{
  "content": "Your text here",
  "remaining_views": 4,
  "expires_at": "2026-01-28T12:34:56.000Z"
}
```

- `remaining_views`: null if unlimited, otherwise decrements with each view
- `expires_at`: null if no TTL

**Errors:**
- 404: Paste not found, expired, or view limit exceeded
- 400: Invalid request
- 500: Server error

### View a Paste (HTML)
```
GET /p/:id
```

Returns HTML page displaying the paste content. Each view increments the view counter.

**Responses:**
- 200: HTML page with paste content
- 404: Paste not found, expired, or view limit exceeded

## Testing

### Manual Testing

1. **Create a paste:**
   ```bash
   curl -X POST http://localhost:3000/api/pastes \
     -H "Content-Type: application/json" \
     -d '{
       "content": "Hello, World!",
       "ttl_seconds": 60,
       "max_views": 3
     }'
   ```

2. **Fetch the paste:**
   ```bash
   curl http://localhost:3000/api/pastes/<id>
   ```

3. **View in browser:**
   - Visit: http://localhost:3000/p/<id>

### Test Mode (Deterministic Time)

For automated testing with fixed expiry times:

1. Set `TEST_MODE=1` in `.env.local`
2. Include `x-test-now-ms` header with milliseconds since epoch:
   ```bash
   curl -H "x-test-now-ms: 1704067200000" http://localhost:3000/api/pastes/<id>
   ```

## Deployment

### Deploy on Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Click "Add New Project"
   - Select your repository
   - Click "Import"

3. **Set environment variables**
   - In Vercel dashboard, go to Settings > Environment Variables
   - Add `MONGODB_URI` with your MongoDB Atlas connection string
   - Add `TEST_MODE=1` for testing (optional)

4. **Deploy**
   - Click "Deploy"
   - Your app will be live at `https://<your-project>.vercel.app`

### Environment Variables for Production

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pastebin?retryWrites=true&w=majority
NEXT_PUBLIC_BASE_URL=https://<your-domain>.vercel.app
TEST_MODE=0
```

## Design Decisions

1. **MongoDB Atlas**: Chose MongoDB for its document model flexibility and serverless compatibility. Atlas is managed, scalable, and works perfectly with Vercel.

2. **Next.js App Router**: Used the modern App Router for better performance and type safety.

3. **Mongoose for ODM**: Simplifies database interactions and provides schema validation.

4. **TTL Index**: MongoDB's TTL index automatically deletes expired pastes without application overhead.

5. **HTML escaping**: Paste content is HTML-escaped in the view route to prevent XSS attacks.

6. **View counting**: Implemented at the database level for accuracy under concurrent load.

## Project Structure

```
pro-bin/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── healthz/route.js         # Health check endpoint
│   │   │   ├── pastes/
│   │   │   │   ├── route.js             # POST create, GET by ID
│   │   │   │   └── [id]/route.js        # GET /api/pastes/:id
│   │   │   └── pastes.js                # (Legacy, replaced by route.js)
│   │   ├── p/
│   │   │   └── [id]/page.js             # HTML view route
│   │   ├── components/
│   │   │   └── CreatePaste.js           # UI component
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js                      # Home page
│   └── lib/
│       ├── db.js                        # Database connection
│       └── models/
│           └── Paste.js                 # Mongoose schema
├── .env.local.example                    # Example environment variables
├── package.json
├── next.config.mjs
├── postcss.config.mjs
├── jsconfig.json
├── eslint.config.mjs
└── README.md
```

## Error Handling

The application handles the following error scenarios:

- **Invalid input**: Returns 400 with error details
- **Missing paste**: Returns 404
- **Expired paste**: Returns 404
- **View limit exceeded**: Returns 404
- **Database errors**: Returns 500 with generic message

## Performance Considerations

1. **Database indexing**: Automatic TTL index on `expires_at` field
2. **View counting**: Atomic increment operation
3. **Connection pooling**: Mongoose manages connection pool automatically
4. **Caching**: Next.js handles response caching appropriately

## Troubleshooting

### MongoDB Connection Error
- Verify `MONGODB_URI` is correct
- Check IP whitelist in MongoDB Atlas (allow all for development)
- Ensure database user has correct password
- Check internet connectivity

### Paste not found
- Verify paste ID is correct
- Check if paste has expired
- Check if view limit has been exceeded

### Env variables not loading
- Ensure `.env.local` is in project root
- Restart development server after adding variables
- Variables should be set before `npm run dev`

## License

MIT

## Support

For issues or questions, please create an issue in the repository.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
