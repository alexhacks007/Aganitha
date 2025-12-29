import { nanoid } from 'nanoid';
import { kvClient } from './kv';

export interface Paste {
  id: string;
  content: string;
  createdAt: number;
  expiresAt: number | null;
  maxViews: number | null;
  currentViews: number;
}

const PASTE_PREFIX = 'paste:';

export function generatePasteId(): string {
  return nanoid(10); // 10 character URL-safe ID
}

export async function createPaste(
  content: string,
  ttlSeconds?: number,
  maxViews?: number,
  baseUrl?: string
): Promise<{ id: string; url: string }> {
  const id = generatePasteId();
  const now = Date.now();
  const expiresAt = ttlSeconds ? now + ttlSeconds * 1000 : null;

  const paste: Paste = {
    id,
    content,
    createdAt: now,
    expiresAt,
    maxViews: maxViews ?? null,
    currentViews: 0,
  };

  const key = `${PASTE_PREFIX}${id}`;
  await kvClient.set(key, JSON.stringify(paste));

  // If TTL is set, also set expiry on the KV key
  if (ttlSeconds) {
    await kvClient.expire(key, ttlSeconds);
  }

  // Use provided baseUrl, environment variable, or default
  const urlBase = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const url = `${urlBase}/p/${id}`;

  return { id, url };
}

export async function getPaste(id: string): Promise<Paste | null> {
  const key = `${PASTE_PREFIX}${id}`;
  const data = await kvClient.get<string>(key);
  
  if (!data) {
    return null;
  }

  try {
    return JSON.parse(data) as Paste;
  } catch {
    return null;
  }
}

export function isPasteExpired(
  paste: Paste,
  currentTime: number
): boolean {
  if (!paste.expiresAt) {
    return false;
  }
  return currentTime >= paste.expiresAt;
}

export function isPasteViewLimitExceeded(paste: Paste): boolean {
  if (!paste.maxViews) {
    return false;
  }
  return paste.currentViews >= paste.maxViews;
}

export async function incrementPasteViews(id: string): Promise<number> {
  const key = `${PASTE_PREFIX}${id}`;
  
  // Use a transaction-like approach: get, check, increment, set
  // In a real production system, you'd use Redis transactions (MULTI/EXEC)
  // For now, we'll do a simple get-check-increment-set pattern
  const data = await kvClient.get<string>(key);
  
  if (!data) {
    throw new Error('Paste not found');
  }

  const paste: Paste = JSON.parse(data);
  
  // Check if already exceeded before incrementing
  if (paste.maxViews !== null && paste.currentViews >= paste.maxViews) {
    throw new Error('View limit exceeded');
  }

  // Increment and save
  paste.currentViews += 1;
  await kvClient.set(key, JSON.stringify(paste));

  return paste.currentViews;
}

export function getCurrentTime(headers: Headers): number {
  const testMode = process.env.TEST_MODE === '1';
  
  if (testMode) {
    const testNowMs = headers.get('x-test-now-ms');
    if (testNowMs) {
      const parsed = parseInt(testNowMs, 10);
      if (!isNaN(parsed)) {
        return parsed;
      }
    }
  }
  
  return Date.now();
}

export function sanitizeContent(content: string): string {
  // Use DOMPurify for server-side sanitization
  const DOMPurify = require('isomorphic-dompurify');
  return DOMPurify.sanitize(content, { 
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'code', 'pre'],
    ALLOWED_ATTR: []
  });
}

