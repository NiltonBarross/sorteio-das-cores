import {api} from '../server.js';
import {blobStore} from '../lib/blob-store.js';

export function GET(request) {
  // Vercel passes the rewritten URL to the function; preserve the room/action.
  const url = new URL(request.url);
  const path = url.searchParams.get('roomPath');
  if (path) url.pathname = `/api/rooms/${path}`;
  url.search = '';
  return api(new Request(url, request), blobStore(), true);
}
export const POST = GET;
export const PATCH = GET;
