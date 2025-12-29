import { notFound } from 'next/navigation';
import {
  getPaste,
  isPasteExpired,
  isPasteViewLimitExceeded,
  getCurrentTime,
  sanitizeContent,
} from '@/lib/paste';
import { headers } from 'next/headers';

interface PageProps {
  params: { id: string };
}

async function getPasteData(id: string) {
  const headersList = await headers();
  const headerMap = new Headers();
  headersList.forEach((value, key) => {
    headerMap.set(key, value);
  });

  const paste = await getPaste(id);
  if (!paste) {
    return null;
  }

  const currentTime = getCurrentTime(headerMap);
  if (isPasteExpired(paste, currentTime)) {
    return null;
  }

  if (isPasteViewLimitExceeded(paste)) {
    return null;
  }

  // Increment views for HTML view as well
  try {
    const { incrementPasteViews } = await import('@/lib/paste');
    await incrementPasteViews(id);
    // Get updated paste after increment
    const updatedPaste = await getPaste(id);
    return updatedPaste || paste;
  } catch (error) {
    // If increment fails (e.g., view limit exceeded), return null
    return null;
  }
}

export default async function PastePage({ params }: PageProps) {
  const paste = await getPasteData(params.id);

  if (!paste) {
    notFound();
  }

  const sanitizedContent = sanitizeContent(paste.content);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Paste Content
            </h1>
            <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
              {paste.expiresAt && (
                <p>
                  Expires: {new Date(paste.expiresAt).toLocaleString()}
                </p>
              )}
              {paste.maxViews !== null && (
                <p>
                  Views: {paste.currentViews} / {paste.maxViews}
                </p>
              )}
            </div>
          </div>
          <div
            className="prose dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />
        </div>
      </div>
    </div>
  );
}

