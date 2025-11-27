const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname; // serve current directory
const port = process.env.PORT ? Number(process.env.PORT) : 5502;
const host = 'localhost';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function send(res, status, headers, body) {
  const hdrs = Object.assign({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  }, headers || {});
  res.writeHead(status, hdrs);
  if (body) res.end(body); else res.end();
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    let filePath = path.join(root, urlPath);
    if (filePath.endsWith('/')) filePath += 'index.html';
    if (!path.relative(root, filePath).startsWith('')) {
      return send(res, 400, {'Content-Type': 'text/plain'}, 'Bad request');
    }
    fs.stat(filePath, (err, stat) => {
      if (err) {
        return send(res, 404, {'Content-Type': 'text/plain'}, 'Not found');
      }
      if (stat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      fs.readFile(filePath, (err2, data) => {
        if (err2) {
          return send(res, 500, {'Content-Type': 'text/plain'}, 'Server error');
        }
        const ext = path.extname(filePath).toLowerCase();
        const type = mime[ext] || 'application/octet-stream';
        send(res, 200, {'Content-Type': type}, data);
      });
    });
  } catch (e) {
    send(res, 500, {'Content-Type': 'text/plain'}, 'Server error');
  }
});

server.listen(port, host, () => {
  console.log(`Preview server running at http://${host}:${port}/`);
});