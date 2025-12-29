import { NextRequest, NextResponse } from 'next/server';
import {
  getPaste,
  isPasteExpired,
  isPasteViewLimitExceeded,
  incrementPasteViews,
  getCurrentTime,
} from '@/lib/paste';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const paste = await getPaste(id);

    if (!paste) {
      return NextResponse.json(
        { error: 'Paste not found' },
        { status: 404 }
      );
    }

    const currentTime = getCurrentTime(request.headers);

    // Check if expired
    if (isPasteExpired(paste, currentTime)) {
      return NextResponse.json(
        { error: 'Paste expired' },
        { status: 404 }
      );
    }

    // Check if view limit exceeded (before incrementing)
    if (isPasteViewLimitExceeded(paste)) {
      return NextResponse.json(
        { error: 'View limit exceeded' },
        { status: 404 }
      );
    }

    // Increment views (this will throw if limit exceeded, but we already checked)
    try {
      await incrementPasteViews(id);
    } catch (error: any) {
      if (error.message === 'View limit exceeded') {
        return NextResponse.json(
          { error: 'View limit exceeded' },
          { status: 404 }
        );
      }
      throw error;
    }

    // Get updated paste
    const updatedPaste = await getPaste(id);
    if (!updatedPaste) {
      return NextResponse.json(
        { error: 'Paste not found' },
        { status: 404 }
      );
    }

    const remainingViews =
      updatedPaste.maxViews !== null
        ? Math.max(0, updatedPaste.maxViews - updatedPaste.currentViews)
        : null;

    const expiresAt = updatedPaste.expiresAt
      ? new Date(updatedPaste.expiresAt).toISOString()
      : null;

    return NextResponse.json({
      content: updatedPaste.content,
      remaining_views: remainingViews,
      expires_at: expiresAt,
    });
  } catch (error) {
    console.error('Error fetching paste:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

