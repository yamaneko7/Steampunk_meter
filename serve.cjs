const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = {'/':'index.html','/index.html':'index.html','/app.js':'app.js','/controls.js':'controls.js','/manifest.webmanifest':'manifest.webmanifest','/background.png':'background.png'};
for (const size of [180,192,512]) files[`/icon-${size}.png`] = `icon-${size}.png`;
for (const file of ['altimeter.js','assets/altitude-panel-landscape.png','assets/altitude-panel-portrait.png','assets/drum-surface.png','layout.js','background-portrait.png','startup.js','maker-plate.png','fonts/Cinzel.ttf','fonts/OFL.txt']) files['/'+file]=file;
http.createServer((req,res) => {
  const file = files[new URL(req.url,'http://localhost').pathname];
  if (!file) { res.writeHead(404).end(); return; }
  res.setHeader('Content-Type', file.endsWith('.ttf') ? 'font/ttf' : file.endsWith('.txt') ? 'text/plain; charset=utf-8' : file.endsWith('.webmanifest') ? 'application/manifest+json; charset=utf-8' : file.endsWith('.png') ? 'image/png' : file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  fs.createReadStream(path.join(__dirname,file)).pipe(res);
}).listen(8080,'127.0.0.1',() => console.log('Preview: http://localhost:8080'));
