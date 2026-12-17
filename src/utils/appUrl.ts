export const PUBLIC_SHARED_APP_URL = 'https://qadam-ai.ai.studio';

/**
 * Returns the public URL of the application.
 * If running inside AI Studio dev preview (ais-dev), localhost, or local dev server,
 * it always returns the public Shared App URL (ais-pre) so mobile phones scanning
 * the QR code can open the app without permissions or 403 errors.
 */
export const getPublicAppUrl = (): string => {
  if (typeof window === 'undefined') return PUBLIC_SHARED_APP_URL;
  const origin = window.location.origin;
  if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || origin.includes('ais-dev')) {
    return PUBLIC_SHARED_APP_URL;
  }
  return origin;
};
