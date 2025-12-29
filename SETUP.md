# Setup Instructions

## Quick Setup for Local Development

The application requires Vercel KV for persistence. You have two options:

### Option 1: Use Vercel KV (Recommended for Production)

1. **Create a Vercel Account** (if you don't have one):
   - Go to [vercel.com](https://vercel.com) and sign up

2. **Create a KV Database**:
   - Go to your [Vercel Dashboard](https://vercel.com/dashboard)
   - Click on your project (or create a new one)
   - Go to **Storage** tab
   - Click **Create Database** → Select **KV**
   - Give it a name (e.g., "pastebin-kv")

3. **Get Connection Details**:
   - After creating the KV database, you'll see connection details
   - Copy the following values:
     - `KV_REST_API_URL`
     - `KV_REST_API_TOKEN`
     - `KV_REST_API_READ_ONLY_TOKEN` (optional)

4. **Update `.env.local`**:
   ```env
   KV_REST_API_URL=https://your-kv-url.vercel-storage.com
   KV_REST_API_TOKEN=your-token-here
   KV_REST_API_READ_ONLY_TOKEN=your-read-only-token-here
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   TEST_MODE=0
   ```

5. **Restart your dev server**:
   ```bash
   npm run dev
   ```

### Option 2: Use Local Redis (Alternative)

If you prefer to use a local Redis instance:

1. **Install Redis**:
   - Windows: Use WSL or Docker
   - Mac: `brew install redis`
   - Linux: `sudo apt-get install redis-server`

2. **Start Redis**:
   ```bash
   redis-server
   ```

3. **Update `.env.local`** to use Redis connection string:
   ```env
   KV_URL=redis://localhost:6379
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   TEST_MODE=0
   ```

### Option 3: Mock Storage (For Testing Only)

For quick testing without setting up KV, you can temporarily use in-memory storage. However, **this will not work in production** and is only for local development.

**Note**: The assignment requirements state that in-memory storage is insufficient for serverless deployment. Use this only for initial testing.

## Verifying Setup

After setting up your environment variables:

1. **Check health endpoint**:
   ```bash
   curl http://localhost:3000/api/healthz
   ```
   Should return: `{"ok":true}`

2. **Test creating a paste**:
   ```bash
   curl -X POST http://localhost:3000/api/pastes \
     -H "Content-Type: application/json" \
     -d '{"content": "Test paste"}'
   ```

If you see errors about missing environment variables, make sure:
- `.env.local` exists in the `assignment` folder
- All required variables are set
- You've restarted the dev server after adding variables

## Troubleshooting

### Error: "Missing required environment variables KV_REST_API_URL and KV_REST_API_TOKEN"

**Solution**: 
1. Make sure `.env.local` exists in the `assignment` folder
2. Add the required variables (see Option 1 above)
3. Restart the dev server: Stop (Ctrl+C) and run `npm run dev` again

### Error: "KV connection error"

**Solution**:
1. Verify your KV credentials are correct
2. Check that your Vercel KV database is active
3. Ensure you're using `KV_REST_API_URL` and `KV_REST_API_TOKEN` (not `KV_URL`)

### Can't access Vercel Dashboard

**Solution**:
- Sign up at [vercel.com](https://vercel.com)
- Free tier includes KV storage
- No credit card required for basic usage

