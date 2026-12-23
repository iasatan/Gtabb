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
    
    // Játékos nevének lekérése AZONNAL (még mielőtt csatlakozunk)
    const playerName = getPlayerName();
    console.log(`[MP] Játékos neve beállítva: ${playerName}`);
    
    multiplayer = new MultiplayerClient({});
    multiplayer.playerNameToSet = playerName; // Tárolj el a nevet
    multiplayer.connect();
    
    // Játékos nevének beállítása csatlakozás után
    setTimeout(() => {
      if (multiplayer.connected && multiplayer.playerId) {
        multiplayer.setPlayerName(playerName);
        console.log(`[MP] Játékos neve elküldve a szervernek: ${playerName}`);
      }
    }, 1000);
    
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
    
    // Avatar pozícióinak frissítése
    multiplayer.remotePlayers.forEach((player, playerId) => {
      if (window.THREE && window.scene) {
        multiplayer.updateAvatarPosition(playerId, player);
      }
    });
    
    // Szövegbubokok renderelése
    multiplayer.renderSpeechBubbles();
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
    
    // Megakadályozza, hogy a játék vezérlés benyomódjon chat közben
    chatInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      
      if (e.key === 'Enter' && chatInput.value.trim() !== '') {
        window.sendChatMessage(chatInput.value);
        chatInput.value = '';
        chatInput.blur(); // Távolítsd el a fókuszt a játékhoz
      } else if (e.key === 'Escape') {
        chatInput.value = '';
        chatInput.blur();
      }
    });
    
    // Megakadályozza a keyup eventeket is
    chatInput.addEventListener('keyup', (e) => {
      e.stopPropagation();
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
