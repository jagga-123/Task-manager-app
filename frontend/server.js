import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = __dirname;
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';
const apiUrl = process.env.TASK_API_URL || 'http://localhost:5000';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

function sendNotFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

function getContentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return mimeTypes[extension] || 'application/octet-stream';
}

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
    const filePath = path.resolve(rootDir, `.${pathname}`);

    if (!filePath.startsWith(rootDir)) {
      sendNotFound(res);
      return;
    }

    let fileContent = await readFile(filePath);

    if (pathname === '/index.html') {
      fileContent = Buffer.from(fileContent.toString('utf-8').replace('__TASK_API_URL__', apiUrl));
    }

    res.writeHead(200, {
      'Content-Type': getContentType(filePath),
    });
    res.end(fileContent);
  } catch (error) {
    if (error.code === 'ENOENT') {
      sendNotFound(res);
      return;
    }

    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal server error');
  }
});

server.listen(port, host, () => {
  console.log(`Frontend server running on http://${host}:${port}`);
});
