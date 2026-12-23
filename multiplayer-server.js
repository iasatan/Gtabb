const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = process.env.PORT || 8888;
const WS_PORT = process.env.WS_PORT || 8889;

// Statikus fájl szerver
const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath);
  
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.osm': 'application/xml'
  };
  
  const contentType = mimeTypes[ext] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404: File not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`HTTP szerver fut: http://localhost:${PORT}/`);
});

// WebSocket szerver - Multiplayer logika
const wss = new WebSocket.Server({ port: WS_PORT });

const players = new Map(); // playerId -> {name, x, z, angle, hp, inVehicle, ...}
const vehicles = new Map(); // vehicleId -> {x, z, angle, speed, driver, ...}
const chatHistory = [];
const MAX_CHAT_HISTORY = 50;
const UPDATE_RATE = 50; // 50ms közönként küld pozíciófrissítéseket

let playerIdCounter = 0;

wss.on('connection', (ws) => {
  const playerId = ++playerIdCounter;
  const player = {
    id: playerId,
    name: `Játékos${playerId}`,
    x: 0,
    z: 0,
    angle: 0,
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
      
      // Pozíció broadcast-olás más játékosoknak (ők majd animálnak)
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
      // Note: ws-nek nincs playerId, szóval mindenki kap mindent
      // Kliens-oldalon lehet szűrni
      client.send(data);
    }
  });
}

// Rendszeres pozíciófrissítés küldés (LOD - csak közeli játékosok)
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

console.log(`WebSocket szerver fut: ws://localhost:${WS_PORT}/`);
console.log('Multiplayer mód engedélyezve!');
