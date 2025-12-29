# Pastebin-Lite Implementation Plan

## Project Overview
Build a Pastebin-like application where users can create text pastes with optional constraints (TTL and view limits) and share them via URLs.

## Technology Stack
- **Framework**: Next.js 14 (App Router) with TypeScript
- **Deployment**: Vercel (recommended)
- **Persistence**: Vercel KV (Redis-compatible) for serverless-friendly storage
- **Styling**: Tailwind CSS for modern UI

## Architecture Overview

### API Routes Structure
```
/api/healthz          → Health check endpoint
/api/pastes           → POST: Create a new paste
/api/pastes/[id]      → GET: Fetch paste data (JSON)
/p/[id]               → GET: View paste (HTML page)
```

### Data Model
```typescript
interface Paste {
  id: string;                    // Unique identifier
  content: string;               // Paste content
  createdAt: number;             // Timestamp (ms)
  expiresAt: number | null;      // Expiry timestamp (ms) or null
  maxViews: number | null;       // Max views or null
  currentViews: number;          // Current view count
}
```

## Implementation Steps

### Phase 1: Project Setup
1. Initialize Next.js project with TypeScript
2. Install dependencies (Vercel KV, Tailwind CSS)
3. Configure Vercel KV connection
4. Set up environment variables structure

### Phase 2: Core API Implementation
1. **Health Check Endpoint** (`/api/healthz`)
   - Return 200 with `{"ok": true}`
   - Check KV connection status

2. **Create Paste Endpoint** (`POST /api/pastes`)
   - Validate input (content required, ttl_seconds ≥ 1, max_views ≥ 1)
   - Generate unique ID (nanoid or crypto.randomUUID)
   - Calculate expiresAt if ttl_seconds provided
   - Store in KV with key: `paste:{id}`
   - Return `{id, url}`

3. **Fetch Paste Endpoint** (`GET /api/pastes/[id]`)
   - Retrieve from KV
   - Check if expired (using TEST_MODE time if set)
   - Check view limit
   - Increment view count
   - Return `{content, remaining_views, expires_at}`
   - Return 404 if unavailable

4. **View Paste Page** (`GET /p/[id]`)
   - Fetch paste data
   - Render HTML with sanitized content (prevent XSS)
   - Show 404 page if unavailable

### Phase 3: TEST_MODE Support
- Check `process.env.TEST_MODE === '1'`
- Read `x-test-now-ms` header for current time
- Use header time for expiry checks only
- Fall back to `Date.now()` if header absent

### Phase 4: UI Implementation
1. **Home Page** (`/`)
   - Form to create paste:
     - Textarea for content
     - Optional: TTL input (seconds)
     - Optional: Max views input
   - Submit button
   - Display shareable URL after creation

2. **Paste View Page** (`/p/[id]`)
   - Display paste content (sanitized)
   - Show metadata (expires at, remaining views)
   - Error handling for 404 cases

### Phase 5: Error Handling & Validation
- Input validation (4xx for invalid input)
- 404 for unavailable pastes
- JSON error responses
- Safe HTML rendering (DOMPurify or similar)

### Phase 6: Testing & Edge Cases
- Test view limits (1, 2, unlimited)
- Test TTL expiry
- Test combined constraints
- Test concurrent requests
- Test TEST_MODE with x-test-now-ms header

### Phase 7: Documentation
- README.md with:
  - Project description
  - Local setup instructions
  - Persistence layer explanation
  - Design decisions

## Key Design Decisions

1. **Persistence Layer: Vercel KV**
   - Serverless-friendly
   - Redis-compatible (fast, reliable)
   - No database migrations needed
   - Works seamlessly with Vercel

2. **ID Generation: nanoid**
   - URL-safe, short IDs
   - Collision-resistant
   - Better than UUID for URLs

3. **Content Sanitization: DOMPurify**
   - Prevents XSS attacks
   - Safe HTML rendering
   - Lightweight library

4. **Time Handling:**
   - Store timestamps as milliseconds
   - Use TEST_MODE header for deterministic testing
   - Calculate expiry on creation

5. **View Counting:**
   - Atomic increment in KV
   - Check before increment to prevent negative
   - Decrement remaining_views on each fetch

## File Structure
```
assignment/
├── PLAN.md
├── README.md
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── .env.local.example
├── .gitignore
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # Home page with create form
│   ├── p/
│   │   └── [id]/
│   │       └── page.tsx      # View paste page
│   └── api/
│       ├── healthz/
│       │   └── route.ts      # Health check
│       └── pastes/
│           ├── route.ts      # POST /api/pastes
│           └── [id]/
│               └── route.ts  # GET /api/pastes/[id]
├── lib/
│   ├── kv.ts                 # KV client setup
│   ├── paste.ts              # Paste utilities
│   └── validation.ts         # Input validation
└── components/
    ├── CreatePasteForm.tsx
    └── PasteView.tsx
```

## Environment Variables
```env
KV_URL=                    # Vercel KV REST API URL
KV_REST_API_URL=           # Vercel KV REST API URL
KV_REST_API_TOKEN=         # Vercel KV REST API Token
KV_REST_API_READ_ONLY_TOKEN=  # Optional read-only token
TEST_MODE=                 # Set to "1" for test mode
```

## Testing Checklist
- [ ] Health check returns 200
- [ ] Create paste returns valid id and url
- [ ] Fetch paste returns correct content
- [ ] View paste page shows HTML
- [ ] View limit works (1, 2, unlimited)
- [ ] TTL expiry works
- [ ] Combined constraints work
- [ ] Invalid input returns 4xx
- [ ] Unavailable paste returns 404
- [ ] TEST_MODE with x-test-now-ms works
- [ ] No negative view counts
- [ ] Concurrent requests handled correctly
- [ ] Content sanitization prevents XSS

## Deployment Checklist
- [ ] Deploy to Vercel
- [ ] Configure Vercel KV
- [ ] Set environment variables
- [ ] Test all endpoints on live URL
- [ ] Verify TEST_MODE works
- [ ] Check CORS and security headers

