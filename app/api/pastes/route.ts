import { NextRequest, NextResponse } from 'next/server';
import { createPaste } from '@/lib/paste';
import { validateCreatePasteRequest } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validateCreatePasteRequest(body);

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.errors },
        { status: 400 }
      );
    }

    // Get base URL from request
    const origin = request.headers.get('origin') || 
                   request.nextUrl.origin || 
                   process.env.NEXT_PUBLIC_BASE_URL || 
                   'http://localhost:3000';
    
    const { id, url } = await createPaste(
      body.content,
      body.ttl_seconds,
      body.max_views,
      origin
    );

    return NextResponse.json({ id, url }, { status: 201 });
  } catch (error) {
    console.error('Error creating paste:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

