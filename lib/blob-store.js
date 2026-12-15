import {get, put, BlobPreconditionFailedError} from '@vercel/blob';

const pathname = id => `rooms/${id}.json`;
const options = {access:'private', addRandomSuffix:false, contentType:'application/json'};

// Always read the origin and use ETags to avoid losing concurrent changes.
// The room data, invitations and credentials must never be publicly accessible.
export function blobStore() {
  return {
    async find(id) {
      const result = await get(pathname(id), {access:'private', useCache:false});
      if (!result) return undefined;
      return {state:await new Response(result.stream).text(), revision:result.blob.etag};
    },
    async insert(room) {
      await put(pathname(room.id), JSON.stringify(room), options);
    },
    async update(room, revision) {
      try {
        await put(pathname(room.id), JSON.stringify(room), {...options, ifMatch:revision});
        return true;
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError) return false;
        throw error;
      }
    }
  };
}
