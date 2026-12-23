/**
 * Multiplayer inicializáció - Az index.html gamecode végén futtatandó
 * Ez a script integrálódik a játéklogikával
 */

(function() {
  'use strict';
  
  // Multipayer kliens inicializáció
  let multiplayer = null;
  let lastPlayerUpdate = 0;
  const PLAYER_UPDATE_INTERVAL = 100; // ms
  
  // Játékos név lekérése
  function getPlayerName() {
    // Próbáljuk meg visszaolvasni a tárolt nevet
    const savedName = localStorage.getItem('playerName');
    if (savedName) {
      return savedName;
    }
    
    // Kérdezd meg a játékostól
    let playerName = prompt('Add meg a játékos nevedet a multiplayer módhoz:', 'Játékos');
    
    // Ha mégsem kért nevet, akkor alapértelmezett
    if (!playerName || playerName.trim() === '') {
      playerName = 'Játékos' + Math.floor(Math.random() * 1000);
    }
    
    // Mentsd el a nevet
    localStorage.setItem('playerName', playerName);
    return playerName;
  }
  
  // Az index.html gamecode végéből hívódik
  window.initMultiplayer = function() {
    if (typeof MultiplayerClient === 'undefined') {
      console.warn('[MP] MultiplayerClient nem érhető el');
      return;
    }
    
    multiplayer = new MultiplayerClient({});
    multiplayer.connect();
    
    // Játékos nevének beállítása csatlakozás után
    setTimeout(() => {
      if (multiplayer.connected && multiplayer.playerId) {
        const playerName = getPlayerName();
        multiplayer.setPlayerName(playerName);
        console.log(`[MP] Játékos neve: ${playerName}`);
      }
    }, 500);
    
    console.log('[MP] Multiplayer inicializálva');
  };
  
  // Játéklogika integrációja - game loop-ból hívandó
  window.updateMultiplayer = function(gameState) {
    if (!multiplayer || !multiplayer.connected) return;
    
    const now = Date.now();
    if (now - lastPlayerUpdate < PLAYER_UPDATE_INTERVAL) return;
    lastPlayerUpdate = now;
    
    // Saját pozíció küldése (a P objektumból az index.html-ből)
    if (typeof window.P !== 'undefined') {
      const P = window.P;
      multiplayer.sendPlayerUpdate(
        P.x,
        P.z,
        P.angle || 0,
        P.inVehicle ? 'drive' : 'walk',
        !!P.inVehicle,
        null // vehicleId
      );
    }
  };
  
  // Remote játékosok renderelése
  window.renderRemotePlayers = function() {
    if (!multiplayer) return;
    
    // Szövegbubokok renderelése
    multiplayer.renderSpeechBubbles();
    
    // Az index.html Three.js scene-ből hívandó
    // Megjegyzés: Ez az alapinfra, valódi 3D renderelés szükséges
    const nearby = multiplayer.getRemotePlayersNear(
      window.P?.x || 0,
      window.P?.z || 0,
      100 // 100m range
    );
    
    nearby.forEach(player => {
      // TODO: 3D modell renderelése a térkép scene-ben
      // - Avatar mesh létrehozása
      // - HP csík kijelzése
      // - Név label megjelenítése
      // - Szövegbuborok megjelenítése
    });
  };
  
  // Chat integráció
  window.sendChatMessage = function(text) {
    if (multiplayer) {
      multiplayer.sendChat(text);
    }
  };
  
  // Chat input eseményfigyelő
  window.initChatListener = function() {
    const chatInput = document.getElementById('chatInput');
    if (!chatInput) return;
    
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && chatInput.value.trim() !== '') {
        window.sendChatMessage(chatInput.value);
        chatInput.value = '';
      }
    });
  };
  
  // Szövegbuborák renderelésének indítása
  window.startBubbleRender = function() {
    setInterval(() => {
      if (multiplayer && typeof window.renderRemotePlayers === 'function') {
        window.renderRemotePlayers();
      }
    }, 100); // 100ms-ként update
  };
  
  // Inicializálás oldalletöltéskor
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.initChatListener();
      setTimeout(window.initMultiplayer, 500);
      setTimeout(window.startBubbleRender, 1000);
    });
  } else {
    window.initChatListener();
    setTimeout(window.initMultiplayer, 500);
    setTimeout(window.startBubbleRender, 1000);
  }
  
  console.log('[MP] Multiplayer integrációs modul betöltve');
})();
