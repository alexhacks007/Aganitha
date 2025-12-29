# Quick Start Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   - Copy `.env.local.example` to `.env.local` (if it exists) or create `.env.local`
   - Add your Vercel KV credentials:
   ```env
   KV_URL=your_vercel_kv_url
   KV_REST_API_URL=your_vercel_kv_rest_api_url
   KV_REST_API_TOKEN=your_vercel_kv_rest_api_token
   KV_REST_API_READ_ONLY_TOKEN=your_vercel_kv_read_only_token
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   TEST_MODE=0
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   - Navigate to http://localhost:3000

## Getting Vercel KV Credentials

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Create a new project or select existing one
3. Go to Storage → Create Database → KV
4. Copy the connection details to your `.env.local` file

## Testing the API

### Health Check
```bash
curl http://localhost:3000/api/healthz
```

### Create a Paste
```bash
curl -X POST http://localhost:3000/api/pastes \
  -H "Content-Type: application/json" \
  -d '{"content": "Hello World", "ttl_seconds": 3600, "max_views": 5}'
```

### Fetch a Paste
```bash
curl http://localhost:3000/api/pastes/YOUR_PASTE_ID
```

### View Paste in Browser
Open: `http://localhost:3000/p/YOUR_PASTE_ID`

## Testing with TEST_MODE

Set `TEST_MODE=1` in `.env.local`, then:

```bash
# Test expiry with custom time
curl -H "x-test-now-ms: 1609459200000" \
  http://localhost:3000/api/pastes/YOUR_PASTE_ID
```

