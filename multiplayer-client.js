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
    this.remoteMeshes = new Map(); // playerId -> Three.js mesh
    this.scene = null; // A fő Three.js scene hivatkozása
  }

  connect() {
    // WebSocket URL - dinamikus szerver-host alapján
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    this.wsUrl = `${protocol}//${window.location.host}/ws`;
    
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
      x: 0,  // Az origin-nál kezdünk, nem a remote pozícióból
      z: -20, // Kicsit előre a kamera előtt
      angle: playerData.angle,
      hp: playerData.hp,
      anim: 'idle',
      inVehicle: playerData.inVehicle,
      vehicleId: playerData.vehicleId,
      targetX: playerData.x,  // Az actual target a remote pozícióból
      targetZ: playerData.z,  // Az actual target a remote pozícióból
      targetAngle: playerData.angle,
      speechBubbles: []
    };
    this.remotePlayers.set(playerData.id, remote);
    this.playerList.set(playerData.id, playerData.name);
    
    // Three.js scene-ben avatar létrehozása
    if (window.THREE && window.scene) {
      this.createAvatarMesh(playerData.id, remote);
    }
  }

  createAvatarMesh(playerId, playerData) {
    try {
      console.log(`[MP] createAvatarMesh meghívva: playerId=${playerId}, window.THREE=${!!window.THREE}, window.scene=${!!window.scene}`);
      
      if (!window.THREE || !window.scene) {
        console.error(`[MP] Nincs THREE vagy scene! THREE=${!!window.THREE}, scene=${!!window.scene}`);
        return;
      }
      
      const THREE = window.THREE;
      const group = new THREE.Group();
      group.name = `player_${playerId}`;
      
      // DEBUG: nagy piros kocka a teszthez
      const debugBoxGeo = new THREE.BoxGeometry(1, 2, 1);
      const debugBoxMat = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // Piros
      const debugBox = new THREE.Mesh(debugBoxGeo, debugBoxMat);
      debugBox.position.y = 1;
      group.add(debugBox);
      
      // Egyszerű avatar: kék gömb a fejhez, barna csatorna a testhez
      const bodyGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 8);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8b6b47 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.8;
      group.add(body);
      
      const headGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const headMat = new THREE.MeshStandardMaterial({ color: 0x3366cc });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = 1.8;
      group.add(head);
      
      // Név label
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(playerData.name || `Játékos${playerId}`, 128, 40);
      
      const texture = new THREE.CanvasTexture(canvas);
      const labelGeo = new THREE.PlaneGeometry(2, 0.5);
      const labelMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
      const label = new THREE.Mesh(labelGeo, labelMat);
      label.position.y = 2.3;
      group.add(label);
      
      group.position.set(playerData.x, 0, playerData.z);
      group.rotation.y = playerData.angle;
      
      window.scene.add(group);
      this.remoteMeshes.set(playerId, group);
      
      console.log(`[MP] Avatar létrehozva sikeresen: ${playerData.name}, pos=(${playerData.x}, ${playerData.z}), scene.children.length=${window.scene.children.length}, DEBUG: piros kocka hozzáadva`);
    } catch (e) {
      console.error('[MP] Avatar hiba:', e.message, e.stack);
    }
  }

  removeRemotePlayer(playerId) {
    // Three.js mesh eltávolítása
    if (this.remoteMeshes.has(playerId) && window.scene) {
      const mesh = this.remoteMeshes.get(playerId);
      window.scene.remove(mesh);
      this.remoteMeshes.delete(playerId);
    }
    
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
      
      // Avatar frissítése
      this.updateAvatarPosition(msg.playerId, player);
    }
  }

  updateAvatarPosition(playerId, playerData) {
    const mesh = this.remoteMeshes.get(playerId);
    if (!mesh) {
      console.log(`[MP] updateAvatarPosition: mesh nem találva playerId=${playerId}`);
      return;
    }
    
    console.log(`[MP] updateAvatarPosition: playerId=${playerId}, pos=(${playerData.x}, ${playerData.z}), mesh.position=(${mesh.position.x}, ${mesh.position.z})`);
    
    // Smooth interpoláció
    const speed = 10; // m/s
    const dist = Math.hypot(playerData.targetX - playerData.x, playerData.targetZ - playerData.z);
    
    if (dist > 0.1) {
      const ratio = Math.min(1, (speed * 0.016) / (dist || 1)); // 0.016 = 1/60fps
      playerData.x += (playerData.targetX - playerData.x) * ratio;
      playerData.z += (playerData.targetZ - playerData.z) * ratio;
    } else {
      playerData.x = playerData.targetX;
      playerData.z = playerData.targetZ;
    }
    
    mesh.position.set(playerData.x, 0, playerData.z);
    mesh.rotation.y = playerData.angle;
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

  // Szövegbuborák megjelenítése a játékoson
  showSpeechBubble(playerId, text, duration = 3000) {
    const player = this.remotePlayers.get(playerId);
    if (!player) return;
    
    // Bubble objektum hozzáadása a játékoshoz
    if (!player.speechBubbles) {
      player.speechBubbles = [];
    }
    
    const bubble = {
      text: text,
      createdAt: Date.now(),
      duration: duration,
      visible: true
    };
    
    player.speechBubbles.push(bubble);
    
    // Automatikus eltávolítás
    setTimeout(() => {
      bubble.visible = false;
      player.speechBubbles = player.speechBubbles.filter(b => b.visible);
    }, duration);
  }

  // Emotikonok megjelenítése szövegbuborásként
  showEmote(playerId, emote) {
    this.showSpeechBubble(playerId, emote, 2000);
  }

  // Chat üzenet hozzáadása és szövegbuborás megjelenítésével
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
    
    // Szövegbuborák megjelenítése a játékoson (más játékosoknak)
    if (msg.playerId !== this.playerId) {
      this.showSpeechBubble(msg.playerId, msg.text, 4000);
    }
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

  // Szövegbuborok renderelése a képernyőn
  renderSpeechBubbles() {
    const renderer = document.querySelector('canvas');
    if (!renderer || !window.P) return;
    
    // Távolíts el régi buborékokat
    const oldBubbles = document.querySelectorAll('.speech-bubble');
    oldBubbles.forEach(b => b.remove());
    
    const viewport = renderer.getBoundingClientRect();
    
    // Renderelj minden szövegbuborát
    this.remotePlayers.forEach((player, id) => {
      if (!player.speechBubbles || player.speechBubbles.length === 0) return;
      
      player.speechBubbles.forEach((bubble, bubbleIndex) => {
        if (!bubble.visible) return;
        
        // 3D pozícióból 2D képernyő pozícióba (közelítés)
        const screenX = viewport.width * 0.5 + (player.x - window.P.x) * 2;
        const screenY = viewport.height * 0.5 - (player.z - window.P.z) * 2;
        
        // Csak akkor jelenítsd meg, ha a képernyőn van
        if (screenX < 0 || screenX > viewport.width || screenY < 0 || screenY > viewport.height) return;
        
        // Buborék elem létrehozása
        const bubbleEl = document.createElement('div');
        bubbleEl.className = 'speech-bubble';
        bubbleEl.textContent = bubble.text;
        bubbleEl.style.left = (screenX - 50) + 'px';
        bubbleEl.style.top = (screenY - 60 - bubbleIndex * 30) + 'px';
        
        // Fade-out animáció
        const elapsed = Date.now() - bubble.createdAt;
        const remaining = bubble.duration - elapsed;
        if (remaining < 500) {
          bubbleEl.style.opacity = remaining / 500;
        }
        
        document.body.appendChild(bubbleEl);
      });
    });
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
