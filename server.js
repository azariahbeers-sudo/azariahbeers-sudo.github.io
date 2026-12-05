// ============================================================
//  SKY ACES — tiny web server
//
//  A web page cannot load its own files straight from disk,
//  so this little program serves them to your browser.
//
//  To start it:   node server.js
//  Then open:     http://localhost:3000
//  To stop it:    press Ctrl + C in the terminal
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1'; // only this computer can connect
const ROOT = __dirname;                       // the folder this file lives in

// Tell the browser what kind of file it is getting.
const FILE_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((request, response) => {
  // Work out which file the browser is asking for.
  let urlPath;
  try {
    urlPath = decodeURIComponent(request.url.split('?')[0]);
  } catch {
    response.writeHead(400, { 'Content-Type': 'text/plain' });
    response.end('Bad request');
    return;
  }
  if (urlPath === '/') urlPath = '/index.html';

  // Never allow anyone to read files outside this project folder.
  const filePath = path.resolve(ROOT, '.' + urlPath);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    response.writeHead(403, { 'Content-Type': 'text/plain' });
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain' });
      response.end('Not found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': FILE_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache', // always send the newest version of a file
    });
    response.end(data);
  });
});

// If something goes wrong (for example the port is already taken), say so in plain words.
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`\n  Port ${PORT} is already being used by another program.`);
    console.log('  Try a different port, like this:   PORT=3001 node server.js\n');
  } else {
    console.log('\n  The server could not start:', error.message, '\n');
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  Sky Aces is running!');
  console.log(`  Open this address in your browser:  http://localhost:${PORT}`);
  console.log('  Press Ctrl + C to stop the server.');
  console.log('');
});
