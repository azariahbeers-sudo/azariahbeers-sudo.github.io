// ============================================================
//  SKY ACES — tiny web server
//
//  A web page cannot load its own files straight from disk,
//  so this little program serves them to your browser.
//
//  It also runs the multiplayer game. Players connect to it with a
//  "WebSocket" (a two-way link that stays open) and the server passes
//  their messages to each other.
//
//  To start it:   node server.js
//  Then open:     http://localhost:3000
//  Other devices on the same Wi-Fi (like your phone) can open the
//  address the server prints when it starts.
//  To stop it:    press Ctrl + C in the terminal
// ============================================================

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
// Listen on every network connection, so phones and other computers on the same
// Wi-Fi can play too. To keep it private to this computer, start it like this:
//   HOST=127.0.0.1 node server.js
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname; // the folder this file lives in
// The public GitHub Pages site may use this server's WebSocket. Everything
// else must still be served by the same host, unless ALLOWED_ORIGINS says so.
const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'https://azariahbeers-sudo.github.io')
    .split(',').map((origin) => origin.trim()).filter(Boolean),
);

// The addresses other devices on the same Wi-Fi can use to reach this computer.
function networkAddresses() {
  const addresses = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const entry of list || []) {
      const isIPv4 = entry.family === 'IPv4' || entry.family === 4;
      if (isIPv4 && !entry.internal) addresses.push(entry.address);
    }
  }
  return addresses;
}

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
  // Only ordinary page requests are served.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { 'Content-Type': 'text/plain' });
    response.end('Method not allowed');
    return;
  }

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

// ============================================================
//  MULTIPLAYER
//  Every player has a "player" record here. The server keeps each
//  player's health and score, so nobody can cheat by claiming
//  "I have full health" or "I have 100 points".
// ============================================================
const PLANE_COLORS = [0xd8232a, 0xf2c12e, 0x3fae4a, 0x1e5fbf, 0xf07f1e, 0x8e44ad, 0xf2f2f2, 0x33373d];
const MAX_HEALTH = 15; // must be the same as MAX_HEALTH in game.js
const MULTIPLAYER_DAMAGE = 0.5; // half a health point: 30 bullets to shoot a plane down
const WORLD_COUNT = 4; // must be the same as WORLD_NAMES.length in game.js
const RESPAWN_SECONDS = 5; // how long a shot-down player waits before flying again
const MAX_MESSAGE_BYTES = 64 * 1024; // bigger messages are not accepted

// Start the server with DEBUG=1 to see who is joining, leaving and shooting:
//   DEBUG=1 node server.js
const DEBUG = Boolean(process.env.DEBUG);
function log(text) {
  if (DEBUG) console.log(`  [multiplayer] ${text}`);
}

const players = new Map(); // every connected player, found by their id
let nextPlayerId = 1;

function playerList() {
  return [...players.values()]
    .filter((player) => player.joined)
    .map((player) => ({ id: player.id, name: player.name, color: player.color, score: player.score }));
}

function scoreList() {
  return [...players.values()].filter((player) => player.joined).map((player) => [player.id, player.score]);
}

// ---- Sending ----
// WebSocket messages travel in "frames". This wraps a piece of text in a frame.
function textFrame(text) {
  const data = Buffer.from(text);
  let header;
  if (data.length < 126) {
    header = Buffer.from([0x81, data.length]);
  } else if (data.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(data.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(data.length), 2);
  }
  return Buffer.concat([header, data]);
}

function send(player, message) {
  if (player.socket.destroyed || !player.socket.writable) return;
  try {
    player.socket.write(textFrame(JSON.stringify(message)));
  } catch {
    // the link has just closed: nothing to do
  }
}

function broadcast(message, except = null) {
  for (const player of players.values()) {
    if (player.joined && player !== except) send(player, message);
  }
}

// News that even players still on the menu need: who is in the game.
function announce(message) {
  for (const player of players.values()) send(player, message);
}

// ---- Receiving ----
// A new player connects. The first thing that happens is the "handshake":
// the browser sends a secret key, and we send back a scrambled version of it
// to prove we speak WebSocket. After that the link stays open.
function startWebSocket(request, socket) {
  const key = request.headers['sec-websocket-key'];

  // Pages on this host and the explicitly allowed public site may connect.
  let fromAnotherSite = false;
  try {
    const origin = request.headers.origin ? new URL(request.headers.origin) : null;
    fromAnotherSite = Boolean(origin) && origin.host !== request.headers.host
      && !ALLOWED_ORIGINS.has(origin.origin);
  } catch {
    fromAnotherSite = true;
  }

  if (request.url.split('?')[0] !== '/ws' || !key || fromAnotherSite) {
    socket.end('HTTP/1.1 403 Forbidden\r\n\r\n');
    return;
  }

  const accept = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n'
    + 'Upgrade: websocket\r\n'
    + 'Connection: Upgrade\r\n'
    + `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
  );
  socket.setNoDelay(true);

  const player = {
    id: nextPlayerId++,
    socket,
    joined: false, // true once they have picked a name and a colour
    name: 'Pilot',
    color: PLANE_COLORS[0],
    health: MAX_HEALTH,
    alive: true,
    score: 0,
    respawnTimer: null,
    messagesThisSecond: 0,
    hitsThisSecond: 0,
    received: Buffer.alloc(0), // bytes that have arrived but are not a full message yet
    pieces: [], // parts of a message that arrived in several pieces
  };
  players.set(player.id, player);
  send(player, { t: 'hello', colors: PLANE_COLORS, players: playerList() });
  log(`player ${player.id} connected from ${request.socket.remoteAddress}`);

  socket.on('data', (chunk) => receive(player, chunk));
  socket.on('close', () => removePlayer(player, 'connection closed'));
  socket.on('error', (error) => removePlayer(player, `connection error: ${error.message}`));
}

// Turns the bytes that arrive into whole messages, and hands each one to handleMessage.
function receive(player, chunk) {
  player.received = Buffer.concat([player.received, chunk]);

  for (;;) {
    const data = player.received;
    if (data.length < 2) return;

    const finished = (data[0] & 0x80) !== 0;
    const kind = data[0] & 0x0f; // 1 = text, 8 = goodbye, 9 = ping, 10 = pong
    const masked = (data[1] & 0x80) !== 0;
    let length = data[1] & 0x7f;
    let offset = 2;

    if (length === 126) {
      if (data.length < 4) return;
      length = data.readUInt16BE(2);
      offset = 4;
    } else if (length === 127) {
      if (data.length < 10) return;
      const big = data.readBigUInt64BE(2);
      if (big > BigInt(MAX_MESSAGE_BYTES)) {
        log(`player ${player.id} sent a message that is far too big: link dropped`);
        player.socket.destroy(); // far too big: drop the link
        return;
      }
      length = Number(big);
      offset = 10;
    }
    if (length > MAX_MESSAGE_BYTES) {
      log(`player ${player.id} sent a message that is too big: link dropped`);
      player.socket.destroy();
      return;
    }

    const maskBytes = masked ? 4 : 0;
    const total = offset + maskBytes + length;
    if (data.length < total) return; // the rest has not arrived yet

    let payload = data.subarray(offset + maskBytes, total);
    if (masked) {
      // Browsers scramble what they send with a 4-byte key; undo that here.
      const mask = data.subarray(offset, offset + 4);
      const plain = Buffer.from(payload);
      for (let i = 0; i < plain.length; i++) plain[i] ^= mask[i & 3];
      payload = plain;
    }
    player.received = data.subarray(total);

    if (kind === 8) {
      // The other side says goodbye.
      try {
        player.socket.write(Buffer.from([0x88, 0x00]));
      } catch {
        // already closed
      }
      player.socket.end();
      return;
    }
    if (kind === 9) {
      // A ping: answer with the same bytes, so the other side knows we are still here.
      if (payload.length < 126) {
        try {
          player.socket.write(Buffer.concat([Buffer.from([0x8a, payload.length]), payload]));
        } catch {
          // already closed
        }
      }
      continue;
    }
    if (kind === 1 || kind === 0) {
      // A text message, possibly in several pieces.
      player.pieces.push(payload);
      if (finished) {
        const text = Buffer.concat(player.pieces).toString('utf8');
        player.pieces = [];
        let message = null;
        try {
          message = JSON.parse(text);
        } catch {
          // not JSON: ignore it
        }
        if (message && typeof message === 'object') handleMessage(player, message);
      }
    }
    // Other kinds (binary data, pong) are not used by the game.
  }
}

// ---- What players can ask for ----
function handleMessage(player, message) {
  if (player.messagesThisSecond >= 100) return; // someone is sending far too many messages
  player.messagesThisSecond += 1;

  if (message.t === 'join') {
    joinGame(player, message);
    return;
  }
  if (!player.joined) return; // everything else is only for players in the game

  if (message.t === 's') relayState(player, message);
  else if (message.t === 'hit') registerHit(player, message);
  else if (message.t === 'voice') relayVoice(player, message);
}

// A player picks a name and a colour and enters the game.
function joinGame(player, message) {
  if (player.joined) return;
  const usedColors = new Set(playerList().map((other) => other.color));
  if (usedColors.size >= PLANE_COLORS.length) {
    send(player, { t: 'error', message: 'The game is full. Try again in a moment.' });
    return;
  }

  // Keep the name short and plain.
  const cleanName = String(message.name ?? '')
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .trim()
    .slice(0, 12);
  player.name = cleanName || 'Pilot';

  // No two planes may have the same colour. If the wanted one is taken,
  // the player gets the first free colour instead.
  const wanted = Number(message.color);
  const colorTaken = !PLANE_COLORS.includes(wanted) || usedColors.has(wanted);
  player.color = colorTaken ? PLANE_COLORS.find((color) => !usedColors.has(color)) : wanted;
  player.joined = true;
  log(`player ${player.id} joined as "${player.name}" with colour #${player.color.toString(16)}`);

  send(player, {
    t: 'welcome',
    id: player.id,
    name: player.name,
    color: player.color,
    players: playerList(),
  });
  announce({ t: 'joined', id: player.id, name: player.name, color: player.color });
}

const isVector = (value) => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);

// A player says where their plane is. Pass it on to everyone else.
function relayState(player, message) {
  if (!isVector(message.p) || !isVector(message.u) || !isVector(message.h)) return;
  if (!Number.isFinite(message.b) || !Number.isFinite(message.c)) return;
  broadcast({
    t: 's',
    id: player.id,
    p: message.p,
    u: message.u,
    h: message.h,
    b: message.b,
    c: message.c,
    w: Number.isInteger(message.w) && message.w >= 0 && message.w < WORLD_COUNT ? message.w : 0,
    a: message.a ? 1 : 0,
  }, player);
}

// Voice audio travels directly between browsers with WebRTC. The server only
// passes the small setup messages (offers, answers and connection candidates).
function relayVoice(player, message) {
  const target = players.get(Number(message.target));
  if (!target || !target.joined || target === player) return;
  if (!message.data || typeof message.data !== 'object' || Array.isArray(message.data)) return;
  send(target, { t: 'voice', id: player.id, data: message.data });
}

// A player's bullet has hit another player.
function registerHit(player, message) {
  const target = players.get(Number(message.target));
  if (!target || !target.joined || !target.alive || target === player) return;
  if (player.hitsThisSecond >= 20) return; // someone is sending hits far too fast
  player.hitsThisSecond += 1;

  target.health = Math.max(0, target.health - MULTIPLAYER_DAMAGE);
  send(target, { t: 'hit', id: target.id, by: player.id, health: target.health });

  if (target.health > 0) return;

  // Shot down: the shooter gets a point, and the target comes back after a few seconds.
  target.alive = false;
  player.score += 1;
  log(`player ${player.id} shot down player ${target.id}`);
  broadcast({ t: 'destroyed', id: target.id, by: player.id, scores: scoreList() });
  target.respawnTimer = setTimeout(() => {
    target.respawnTimer = null;
    if (!players.has(target.id)) return; // they left in the meantime
    target.alive = true;
    target.health = MAX_HEALTH;
    log(`player ${target.id} is back`);
    broadcast({ t: 'respawn', id: target.id, health: MAX_HEALTH, scores: scoreList() });
  }, RESPAWN_SECONDS * 1000);
}

function removePlayer(player, reason) {
  if (!players.has(player.id)) return;
  players.delete(player.id);
  if (player.respawnTimer) clearTimeout(player.respawnTimer);
  log(`player ${player.id} left (${reason})`);
  announce({ t: 'left', id: player.id, color: player.color });
}

// A browser opens a WebSocket by asking to "upgrade" the normal connection.
server.on('upgrade', (request, socket) => startWebSocket(request, socket));

// Once a second: start counting messages and hits again.
// Every 30 seconds: send a ping, to check that every link is still alive.
setInterval(() => {
  for (const player of players.values()) {
    player.messagesThisSecond = 0;
    player.hitsThisSecond = 0;
  }
}, 1000);
setInterval(() => {
  for (const player of players.values()) {
    if (!player.socket.destroyed) player.socket.write(Buffer.from([0x89, 0x00]));
  }
}, 30000);

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  Sky Aces is running!');
  console.log(`  On this computer, open:   http://localhost:${PORT}`);
  const addresses = networkAddresses();
  if (addresses.length > 0) {
    console.log('  On your phone or another computer on the same Wi-Fi, open:');
    for (const address of addresses) console.log(`      http://${address}:${PORT}`);
  }
  console.log('  Press Ctrl + C to stop the server.');
  console.log('');
});
