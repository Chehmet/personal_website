import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolve(fileURLToPath(new URL('../docs/', import.meta.url)));
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp' };
export function serve(port=4188) {
  return createServer(async (request,response)=>{
    try {
      const url = new URL(request.url,'http://127.0.0.1');
      const path = decodeURIComponent(url.pathname).replace(/^\/sira(?=\/)/,'');
      const file = resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));
      if (!file.startsWith(root+sep)||!types[extname(file)]) return response.writeHead(404).end('Not found');
      const body = await readFile(file);
      response.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      response.end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  }).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/sira/'));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)serve(Number(process.argv[2]||4188));

