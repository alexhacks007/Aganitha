import { kv } from '@vercel/kv';

export async function getKVClient() {
  try {
    // Test connection
    await kv.ping();
    return kv;
  } catch (error) {
    console.error('KV connection error:', error);
    throw error;
  }
}

export const kvClient = kv;

