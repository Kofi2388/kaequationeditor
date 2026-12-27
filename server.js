// Serves the KAequationeditor task pane over https://localhost:3000 for Word.
// `node server.js --http` serves plain http://localhost:3001 instead (for testing in a browser).
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const ROUTES = [
  ['/lib/mathlive/', 'node_modules/mathlive/dist/'],
  ['/lib/mathjax/', 'node_modules/mathjax/es5/'],
  ['/assets/', 'assets/'],
  ['/', 'src/'],
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.json': 'application/json', '.xml': 'application/xml' };

function handler(req, res) {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') url = '/taskpane.html';
  const route = ROUTES.find(([p]) => url.startsWith(p));
  const file = path.normalize(path.join(ROOT, route[1], url.slice(route[0].length)));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}

(async () => {
  if (process.argv.includes('--http')) {
    http.createServer(handler).listen(3001, () => console.log('KAequationeditor at http://localhost:3001'));
    return;
  }
  const devCerts = require('office-addin-dev-certs');
  const options = await devCerts.getHttpsServerOptions();
  https.createServer(options, handler).listen(3000, () => console.log('KAequationeditor at https://localhost:3000'));
})();
