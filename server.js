const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const WebSocket = require('ws');

const PORT = Number(process.env.PORT ?? 3000);
const publicFiles = new Set([
  'index.html',
  'mission-system.js',
  'map-tiles.js',
  'models.js',
  'multiplayer-client.js',
  'multiplayer-init.js',
  'Miskolc.osm',
  'vendor/three.min.js',
  'vendor/THREE-LICENSE.txt'
]);
// a beépített térkép csempéi (tools/split-map.js): tiles/miskolc/core.json, tiles/miskolc/<i>_<j>.json
const tileFile = /^tiles\/miskolc\/(core|-?\d+_-?\d+)\.json$/;

// Statikus fájl szerver (HTTP)
const server = http.createServer((req, res) => {
  const [pathname] = req.url.split('?', 1);
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!publicFiles.has(file) && !tileFile.test(file)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404: File not found');
    return;
  }
  const filePath = path.join(__dirname, file);
  const ext = path.extname(filePath);
  
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.osm': 'application/xml',
    '.txt': 'text/plain'
  };
  
  const contentType = mimeTypes[ext] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404: File not found');
      return;
    }
    // a szöveges fájlok (főleg a térképcsempék) tömörítve mennek, ha a böngésző kéri
    if (/gzip/.test(req.headers['accept-encoding'] || '') && /^(text|application\/(javascript|json|xml))/.test(contentType)) {
      zlib.gzip(content, (zerr, gz) => {
        if (zerr) { res.writeHead(200, { 'Content-Type': contentType }); res.end(content); return; }
        res.writeHead(200, { 'Content-Type': contentType, 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding' });
        res.end(gz);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  const { port } = server.address();
  console.log(`HTTP szerver fut: http://localhost:${port}/`);
  console.log(`WebSocket elérhető: ws://localhost:${port}/ws`);
  console.log(`Multiplayer mód engedélyezve!`);
});

// WebSocket szerver - Multiplayer logika
const wss = new WebSocket.Server({ server, path: '/ws' });

const players = new Map(); // playerId -> {name, x, z, angle, hp, inVehicle, ...}
const chatHistory = [];
const MAX_CHAT_HISTORY = 50;
const UPDATE_RATE = 50; // 50ms közönként küld pozíciófrissítéseket

let playerIdCounter = 0;

wss.on('connection', (ws) => {
  const playerId = ++playerIdCounter;
  const player = {
    id: playerId,
    name: `Játékos${playerId}`,
    x: Math.random() * 1000 - 500,
    z: Math.random() * 1000 - 500,
    angle: Math.random() * Math.PI * 2,
    hp: 100,
    inVehicle: false,
    vehicleId: null,
    anim: 'idle',
    joinedAt: Date.now()
  };
  
  players.set(playerId, player);
  
  console.log(`[MP] Játékos csatlakozva: ${playerId} (${players.size} aktív)`);
  
  // Üdvözlet új játékosnak
  ws.send(JSON.stringify({
    type: 'init',
    playerId,
    players: Array.from(players.values()),
    chatHistory
  }));
  
  // Értesítés másoknak
  broadcast({
    type: 'playerJoined',
    player
  }, playerId);
  
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      handleMessage(playerId, msg, ws);
    } catch (e) {
      console.error('WebSocket parse error:', e.message);
    }
  });
  
  ws.on('close', () => {
    players.delete(playerId);
    console.log(`[MP] Játékos kilépett: ${playerId} (${players.size} aktív)`);
    broadcast({
      type: 'playerLeft',
      playerId
    });
  });
  
  ws.on('error', (err) => {
    console.error(`[MP] WebSocket hiba (${playerId}):`, err.message);
  });
});

function handleMessage(playerId, msg, ws) {
  const player = players.get(playerId);
  if (!player) return;
  
  switch (msg.type) {
    case 'setName':
      player.name = msg.name.substring(0, 20);
      broadcast({
        type: 'playerRenamed',
        playerId,
        name: player.name
      });
      break;
      
    case 'move':
      // Pozíció frissítés
      if (msg.x !== undefined) player.x = msg.x;
      if (msg.z !== undefined) player.z = msg.z;
      if (msg.angle !== undefined) player.angle = msg.angle;
      if (msg.anim !== undefined) player.anim = msg.anim;
      if (msg.inVehicle !== undefined) player.inVehicle = msg.inVehicle;
      if (msg.vehicleId !== undefined) player.vehicleId = msg.vehicleId;
      
      // Pozíció broadcast-olás más játékosoknak
      broadcast({
        type: 'playerMove',
        playerId,
        x: player.x,
        z: player.z,
        angle: player.angle,
        anim: player.anim,
        inVehicle: player.inVehicle,
        vehicleId: player.vehicleId
      }, playerId);
      break;
      
    case 'damage':
      player.hp = Math.max(0, player.hp - msg.damage);
      broadcast({
        type: 'playerDamaged',
        playerId,
        hp: player.hp,
        damage: msg.damage
      });
      break;
      
    case 'chat':
      const chatMsg = {
        playerId,
        name: player.name,
        text: msg.text.substring(0, 200),
        timestamp: Date.now(),
        global: msg.global !== false
      };
      chatHistory.push(chatMsg);
      if (chatHistory.length > MAX_CHAT_HISTORY) {
        chatHistory.shift();
      }
      broadcast({
        type: 'chat',
        ...chatMsg
      });
      break;
      
    case 'emote':
      broadcast({
        type: 'emote',
        playerId,
        emote: msg.emote
      });
      break;
  }
}

function broadcast(msg, excludePlayerId = null) {
  const data = JSON.stringify(msg);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

// Rendszeres pozíciófrissítés küldés
setInterval(() => {
  const positions = Array.from(players.values()).map(p => ({
    id: p.id,
    x: p.x,
    z: p.z,
    angle: p.angle,
    anim: p.anim,
    hp: p.hp,
    name: p.name
  }));
  
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'positionUpdate',
        positions
      }));
    }
  });
}, UPDATE_RATE);

// Statisztika
setInterval(() => {
  console.log(`[MP] ${players.size} játékos aktív, ${wss.clients.size} WebSocket kapcsolat`);
}, 30000);
