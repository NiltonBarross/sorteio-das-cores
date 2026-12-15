import {api} from '../server.js';
import {blobStore} from '../lib/blob-store.js';

export function GET(request) { return api(request, blobStore(), true); }
export const POST = GET;
export const PATCH = GET;
