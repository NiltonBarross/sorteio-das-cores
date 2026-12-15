import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';

const types = {html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp'};
const files = {'/':'index.html','/app.js':'app.js','/style.css':'style.css','/pote.webp':'pote.webp'};
const assets = Object.fromEntries(Object.entries(files).map(([route,file]) => [route,{
  type:types[file.split('.').pop()],
  body:readFileSync('public/'+file).toString('base64')
}]));
const entry = `
import {api,d1Store} from './server.js';
const assets = ${JSON.stringify(assets)};
export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if(path.startsWith('/api/')) {
      return api(request,d1Store(env.DB),Boolean(request.headers.get('oai-authenticated-user-id')));
    }
    const asset = assets[path];
    if(!asset || !Object.hasOwn(assets,path)) return new Response('Página indisponível.',{status:404});
    return new Response(Uint8Array.from(atob(asset.body),value=>value.charCodeAt(0)),{
      headers:{'Content-Type':asset.type,'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
    });
  }
};
`;
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js',entry.replace("import {api,d1Store} from './server.js';",readFileSync('server.js','utf8')));
