import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { validateContact } from '../src/core/contactValidation.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 8080);
const mime = { '.woff2':'font/woff2', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/api/lead') {
      if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) {
        res.writeHead(400).end(); return;
      }
      if (!['http://127.0.0.1:'+port, 'http://localhost:'+port].includes(req.headers.origin)) {
        res.writeHead(403).end(); return;
      }
      const chunks = [];
      let size = 0;
      for await (const part of req) {
        size += part.length;
        if (size > 16384) {res.writeHead(413).end(); return;}
        chunks.push(part);
      }
      let lead;
      try {lead=JSON.parse(Buffer.concat(chunks).toString());}
      catch {res.writeHead(400).end();return;}
      const c=lead?.contacts;
      if (c?.consent!==true || typeof c.name!=='string' || !c.name.trim() || c.name.length>150 ||
          typeof c.contact!=='string' || c.contact.length>80 || !validateContact(c.contact,c.method)) {
        res.writeHead(422).end(); return;
      }
      const folder=resolve(root,'../Заявки IT-Studio');
      await mkdir(folder,{recursive:true});
      await writeFile(resolve(folder,randomUUID()+'.json'),JSON.stringify({created:new Date(),lead},null,2),{flag:'wx'});
      res.writeHead(201,{'Content-Type':'application/json'}).end('{"saved":true}');return;
    }
    if (pathname.startsWith('/_archive')) {res.writeHead(403).end();return;}
    let path = resolve(root, '.' + pathname);
    if ((path !== root && !path.startsWith(root + sep)) || pathname.split('/').some(p => p.startsWith('.'))) {
      res.writeHead(403).end('Forbidden'); return;
    }
    if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
    const data = await readFile(path);
    res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Страница не найдена');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`IT-Studio: http://127.0.0.1:${port}`));
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Порт ${port} занят. Закройте предыдущий сервер или задайте PORT.` : e.message); process.exitCode = 1; });
