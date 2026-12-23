/**
 * Multiplayer modul - WebSocket alapú szinkronizáció
 * Kezeli: játékos szinkronizáció, chat, emotikonok
 */

class MultiplayerClient {
  constructor(gameState) {
    this.gameState = gameState;
    this.ws = null;
    this.playerId = null;
    this.remotePlayers = new Map(); // playerId -> remote player object
    this.connected = false;
    this.wsUrl = null; // Majd csatlakozáskor állítjuk be
    this.lastUpdateTime = Date.now();
    this.updateInterval = 100; // 100ms között küldjük a saját pozíciót
    this.chatVisible = false;
    this.playerList = new Map();
  }

  connect() {
    // WebSocket URL - dinamikus szerver-host alapján
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname;
    const port = 8889; // Alapértelmezett WebSocket port
    this.wsUrl = `${protocol}//${host}:${port}`;
    
    console.log('[MP] Csatlakozás szerverhez:', this.wsUrl);
    
    this.ws = new WebSocket(this.wsUrl);
    
    this.ws.onopen = () => {
      console.log('[MP] Kapcsolat létesült!');
      this.connected = true;
      this.showNotification('Multiplayer módban vagy!', 'ok');
    };
    
    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        this.handleMessage(msg);
      } catch (e) {
        console.error('[MP] Parse error:', e.message);
      }
    };
    
    this.ws.onerror = (error) => {
      console.error('[MP] WebSocket hiba:', error);
      this.showNotification('Multiplayer hiba!', null);
    };
    
    this.ws.onclose = () => {
      console.log('[MP] Kapcsolat lezárva');
      this.connected = false;
      this.showNotification('Multiplayer bontva', null);
      // Automatikus újracsatlakozás 5s múlva
      setTimeout(() => this.connect(), 5000);
    };
  }

  handleMessage(msg) {
    switch (msg.type) {
      case 'init':
        this.playerId = msg.playerId;
        console.log(`[MP] Játékos ID: ${this.playerId}`);
        // Töltsd be más játékosokat
        msg.players.forEach(p => {
          if (p.id !== this.playerId) {
            this.createRemotePlayer(p);
          }
        });
        // Chat előzmények
        msg.chatHistory.forEach(c => this.addChatMessage(c));
        break;
        
      case 'playerJoined':
        if (msg.player.id !== this.playerId) {
          this.createRemotePlayer(msg.player);
          this.showNotification(`${msg.player.name} csatlakozva`, 'ok');
        }
        break;
        
      case 'playerLeft':
        this.removeRemotePlayer(msg.playerId);
        break;
        
      case 'playerMove':
        this.updateRemotePlayerPos(msg);
        break;
        
      case 'playerDamaged':
        this.updateRemotePlayerHp(msg.playerId, msg.hp);
        break;
        
      case 'chat':
        this.addChatMessage(msg);
        break;
        
      case 'emote':
        this.showEmote(msg.playerId, msg.emote);
        break;
        
      case 'playerRenamed':
        const rp = this.remotePlayers.get(msg.playerId);
        if (rp) rp.name = msg.name;
        break;
        
      case 'positionUpdate':
        // Szerver rendszeres update (csökkentett sávszélesség)
        this.updatePositions(msg.positions);
        break;
    }
  }

  createRemotePlayer(playerData) {
    const remote = {
      id: playerData.id,
      name: playerData.name,
      x: playerData.x,
      z: playerData.z,
      angle: playerData.angle,
      hp: playerData.hp,
      anim: 'idle',
      inVehicle: playerData.inVehicle,
      vehicleId: playerData.vehicleId,
      targetX: playerData.x,
      targetZ: playerData.z,
      targetAngle: playerData.angle
    };
    this.remotePlayers.set(playerData.id, remote);
    this.playerList.set(playerData.id, playerData.name);
  }

  removeRemotePlayer(playerId) {
    this.remotePlayers.delete(playerId);
    this.playerList.delete(playerId);
  }

  updateRemotePlayerPos(msg) {
    const player = this.remotePlayers.get(msg.playerId);
    if (player) {
      player.targetX = msg.x;
      player.targetZ = msg.z;
      player.targetAngle = msg.angle;
      player.anim = msg.anim;
      player.inVehicle = msg.inVehicle;
      player.vehicleId = msg.vehicleId;
    }
  }

  updatePositions(positions) {
    positions.forEach(p => {
      const player = this.remotePlayers.get(p.id);
      if (player) {
        player.targetX = p.x;
        player.targetZ = p.z;
        player.targetAngle = p.angle;
        player.anim = p.anim;
        player.hp = p.hp;
        player.name = p.name;
      }
    });
  }

  updateRemotePlayerHp(playerId, hp) {
    const player = this.remotePlayers.get(playerId);
    if (player) player.hp = hp;
  }

  sendPlayerUpdate(x, z, angle, anim, inVehicle, vehicleId) {
    if (!this.connected || !this.ws) return;
    
    const now = Date.now();
    if (now - this.lastUpdateTime < this.updateInterval) return;
    
    this.lastUpdateTime = now;
    this.ws.send(JSON.stringify({
      type: 'move',
      x,
      z,
      angle,
      anim,
      inVehicle,
      vehicleId
    }));
  }

  sendDamage(damage) {
    if (!this.connected || !this.ws) return;
    this.ws.send(JSON.stringify({
      type: 'damage',
      damage
    }));
  }

  sendChat(text, global = true) {
    if (!this.connected || !this.ws) return;
    if (text.trim().length === 0) return;
    
    this.ws.send(JSON.stringify({
      type: 'chat',
      text: text.trim(),
      global
    }));
  }

  sendEmote(emote) {
    if (!this.connected || !this.ws) return;
    this.ws.send(JSON.stringify({
      type: 'emote',
      emote
    }));
  }

  setPlayerName(name) {
    if (!this.connected || !this.ws) return;
    if (name.trim().length === 0) return;
    
    this.ws.send(JSON.stringify({
      type: 'setName',
      name: name.trim()
    }));
  }

  addChatMessage(msg) {
    const logEl = document.getElementById('log');
    if (!logEl) return;
    
    const msgEl = document.createElement('div');
    msgEl.className = 'msg';
    if (msg.playerId === this.playerId) {
      msgEl.className += ' own';
    }
    
    const time = new Date(msg.timestamp).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
    msgEl.innerHTML = `<strong>${msg.name}</strong> <span style="font-size:0.8em;opacity:0.6">${time}</span><br>${msg.text}`;
    
    logEl.appendChild(msgEl);
    logEl.scrollTop = logEl.scrollHeight;
    
    // Max 10 üzenet megjelenítve
    while (logEl.children.length > 10) {
      logEl.firstChild.remove();
    }
  }

  showEmote(playerId, emote) {
    // Emotikonok megjelenítése a játékoson (később 3D-s bubbleként)
    console.log(`[MP] ${playerId} érzelmez: ${emote}`);
  }

  showNotification(text, type) {
    const logEl = document.getElementById('log');
    if (!logEl) return;
    
    const msgEl = document.createElement('div');
    msgEl.className = `msg ${type || ''}`;
    msgEl.textContent = text;
    msgEl.style.fontSize = '0.9em';
    msgEl.style.opacity = '0.8';
    
    logEl.appendChild(msgEl);
    logEl.scrollTop = logEl.scrollHeight;
    
    // Max 10 üzenet
    while (logEl.children.length > 10) {
      logEl.firstChild.remove();
    }
    
    setTimeout(() => msgEl.remove(), 5000);
  }

  // Remote játékosok interpolált pozíciójának lekérése (smooth mozgáshoz)
  getRemotePlayerPosition(playerId, deltaTime) {
    const player = this.remotePlayers.get(playerId);
    if (!player) return null;
    
    const speed = 15; // m/s
    const dist = Math.hypot(player.targetX - player.x, player.targetZ - player.z);
    
    if (dist < 0.1) {
      player.x = player.targetX;
      player.z = player.targetZ;
      return { x: player.x, z: player.z, angle: player.angle };
    }
    
    const movement = speed * (deltaTime / 1000);
    const ratio = Math.min(1, movement / dist);
    
    player.x += (player.targetX - player.x) * ratio;
    player.z += (player.targetZ - player.z) * ratio;
    
    if (Math.abs(player.targetAngle - player.angle) > 0.01) {
      player.angle += (player.targetAngle - player.angle) * 0.1;
    }
    
    return {
      x: player.x,
      z: player.z,
      angle: player.angle,
      anim: player.anim,
      hp: player.hp,
      name: player.name
    };
  }

  getRemotePlayersNear(x, z, range = 100) {
    const nearby = [];
    this.remotePlayers.forEach((p, id) => {
      const dist = Math.hypot(x - p.x, z - p.z);
      if (dist < range) {
        nearby.push({ ...p, distance: dist });
      }
    });
    return nearby.sort((a, b) => a.distance - b.distance);
  }

  getPlayerList() {
    return Array.from(this.playerList.entries()).map(([id, name]) => ({
      id,
      name,
      active: this.remotePlayers.has(id)
    }));
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
  }
}

// Globális export
window.MultiplayerClient = MultiplayerClient;
