import {createServer} from 'node:http';
import {readFileSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {api,d1Store} from './server.js';

const database = new DatabaseSync(process.env.ROOM_DB || 'rooms.sqlite');
if (!database.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='rooms'").get()) {
  database.exec(readFileSync('migrations/0000_rooms.sql','utf8'));
}
const store = d1Store({
  prepare(sql) {
    const stmt = database.prepare(sql);
    return {bind: (...args) => ({
      first: () => stmt.get(...args),
      run: () => ({meta:stmt.run(...args)})
    })};
  }
});
const files = new Map([
  ['/','index.html'], ['/app.js','app.js'], ['/style.css','style.css'], ['/pote.webp','pote.webp']
]);
const types = {html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp'};

createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      const hasBody = !['GET','HEAD'].includes(req.method);
      const options = {method:req.method,headers:req.headers};
      if (hasBody) Object.assign(options,{body:req,duplex:'half'});
      const result = await api(new Request(url, options), store, true);
      res.writeHead(result.status,Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
      return;
    }
    const file = files.get(url.pathname);
    if (!file || !existsSync(resolve('public',file))) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Referrer-Policy':'no-referrer'});
    res.end(readFileSync(resolve('public',file)));
  } catch {
    res.writeHead(500).end();
  }
}).listen(Number(process.env.PORT) || 3000,'0.0.0.0');
