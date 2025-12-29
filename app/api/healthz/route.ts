import { NextResponse } from 'next/server';
import { getKVClient } from '@/lib/kv';

export async function GET() {
  try {
    const kv = await getKVClient();
    await kv.ping();
    
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    // Still return 200 but indicate connection issue
    return NextResponse.json({ 
      ok: false,
      error: 'KV connection failed' 
    }, { status: 200 });
  }
}

