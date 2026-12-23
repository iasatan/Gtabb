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
  
  // Az index.html gamecode végéből hívódik
  window.initMultiplayer = function() {
    if (typeof MultiplayerClient === 'undefined') {
      console.warn('[MP] MultiplayerClient nem érhető el');
      return;
    }
    
    multiplayer = new MultiplayerClient({});
    multiplayer.connect();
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
    });
  };
  
  // Chat integráció
  window.sendChatMessage = function(text) {
    if (multiplayer) {
      multiplayer.sendChat(text);
    }
  };
  
  // Inicializálás oldalletöltéskor
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(window.initMultiplayer, 500);
    });
  } else {
    setTimeout(window.initMultiplayer, 500);
  }
  
  console.log('[MP] Multiplayer integrációs modul betöltve');
})();
