# Pastebin-Lite

A simple Pastebin-like application built with Next.js, TypeScript, and Vercel KV for persistence. Users can create text pastes with optional time-to-live (TTL) and view count limits.

## Project Description

Pastebin-Lite allows users to:
- Create text pastes with arbitrary content
- Share pastes via unique URLs
- Set optional constraints:
  - Time-based expiry (TTL in seconds)
  - View count limits
- View pastes via web interface or API

Pastes become unavailable once any constraint is triggered (expired or view limit reached).

## How to Run Locally

### Prerequisites
- Node.js 18+ and npm
- Vercel account (for KV access) or local Redis instance

### Installation

1. Clone the repository and navigate to the assignment folder:
```bash
cd assignment
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Create a `.env.local` file in the root directory
   - Add the following variables:
```env
KV_URL=your_vercel_kv_url
KV_REST_API_URL=your_vercel_kv_rest_api_url
KV_REST_API_TOKEN=your_vercel_kv_rest_api_token
KV_REST_API_READ_ONLY_TOKEN=your_vercel_kv_read_only_token
NEXT_PUBLIC_BASE_URL=http://localhost:3000
TEST_MODE=0
```

   For local development with Vercel KV:
   - Create a KV database in your Vercel dashboard
   - Copy the connection details to your `.env.local` file

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Persistence Layer

This application uses **Vercel KV** (a Redis-compatible key-value store) as the persistence layer.

### Why Vercel KV?
- **Serverless-friendly**: Works seamlessly with Vercel's serverless functions
- **No migrations**: No database schema or migrations needed
- **Fast**: Redis-based, providing low-latency access
- **Reliable**: Managed service with high availability
- **TTL support**: Native support for key expiration, perfect for TTL-based pastes

### Data Structure
Pastes are stored with the key format: `paste:{id}`

Each paste contains:
- `id`: Unique identifier (nanoid)
- `content`: Paste content (string)
- `createdAt`: Creation timestamp (milliseconds)
- `expiresAt`: Expiry timestamp or null (milliseconds)
- `maxViews`: Maximum views or null
- `currentViews`: Current view count

### Alternative Persistence Options
If you prefer not to use Vercel KV, you can:
- Use a local Redis instance
- Use PostgreSQL with a simple schema
- Use any other key-value store with TTL support

## API Endpoints

### Health Check
```
GET /api/healthz
```
Returns `{"ok": true}` if the service is healthy and can access KV.

### Create Paste
```
POST /api/pastes
Content-Type: application/json

{
  "content": "string",
  "ttl_seconds": 60,  // optional
  "max_views": 5      // optional
}
```

Response:
```json
{
  "id": "abc123",
  "url": "https://your-app.vercel.app/p/abc123"
}
```

### Fetch Paste (API)
```
GET /api/pastes/:id
```

Response:
```json
{
  "content": "string",
  "remaining_views": 4,
  "expires_at": "2026-01-01T00:00:00.000Z"
}
```

Returns 404 if paste is unavailable (expired, view limit exceeded, or not found).

### View Paste (HTML)
```
GET /p/:id
```
Returns HTML page with the paste content. Returns 404 if unavailable.

## Testing Mode

For deterministic testing, set `TEST_MODE=1` in environment variables.

When enabled, the application will use the `x-test-now-ms` header to determine the current time for expiry checks:

```bash
curl -H "x-test-now-ms: 1609459200000" https://your-app.vercel.app/api/pastes/abc123
```

This allows automated tests to verify TTL expiry without waiting for real time to pass.

## Design Decisions

1. **ID Generation**: Using `nanoid` for short, URL-safe, collision-resistant IDs
2. **Content Sanitization**: Using DOMPurify to prevent XSS attacks while allowing basic formatting
3. **View Counting**: Atomic increment in KV to handle concurrent requests
4. **Time Handling**: Storing timestamps as milliseconds for precision
5. **Error Handling**: Consistent 404 responses for all unavailable pastes (expired, limit exceeded, not found)
6. **Validation**: Strict input validation with clear error messages

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Configure environment variables in Vercel dashboard
4. Create a Vercel KV database and link it to your project
5. Deploy

The application will automatically use the Vercel KV instance linked to your project.

## Repository Structure

```
assignment/
├── app/
│   ├── api/
│   │   ├── healthz/
│   │   │   └── route.ts
│   │   └── pastes/
│   │       ├── route.ts
│   │       └── [id]/
│   │           └── route.ts
│   ├── p/
│   │   └── [id]/
│   │       ├── page.tsx
│   │       └── not-found.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   ├── kv.ts
│   ├── paste.ts
│   └── validation.ts
├── package.json
├── tsconfig.json
├── next.config.js
└── README.md
```

## License

MIT

