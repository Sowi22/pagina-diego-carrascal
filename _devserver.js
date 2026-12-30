// Servidor local que imita a Vercel: URLs limpias, 404.html y las mismas cabeceras de seguridad.
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, port = 5177;
const conf = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json')));
const sec = Object.fromEntries(conf.headers[0].headers.filter(h => h.key !== 'Strict-Transport-Security').map(h => [h.key, h.value.replace('; upgrade-insecure-requests', '')]));
const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', xml: 'application/xml', txt: 'text/plain; charset=utf-8',
  jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', woff2: 'font/woff2' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  if (!path.extname(p)) p += '.html';
  let fp = path.join(root, p), code = 200;
  if (!fp.startsWith(root + path.sep) || !fs.existsSync(fp)) { fp = path.join(root, '404.html'); code = 404; }
  const data = fs.readFileSync(fp);
  const h = { ...sec, 'Content-Type': types[path.extname(fp).slice(1)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  const r = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  if (r) { const a = +r[1], b = r[2] ? +r[2] : data.length - 1; res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${data.length}` }); return res.end(data.subarray(a, b + 1)); }
  res.writeHead(code, h); res.end(data);
}).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port));
