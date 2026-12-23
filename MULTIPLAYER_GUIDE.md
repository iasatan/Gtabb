# 🎮 Gtabb Multiplayer Mód

## 📋 Áttekintés

A Gtabb multiplayer módja lehetővé teszi több játékos egyidejű játékát egy közös térképen. A szerver Node.js-en futtatható minimális erőforrás-felhasználással.

### Erőforrás-korlátok
- 🖥️ **CPU**: 0.1 vCPU
- 🧠 **RAM**: 256 MB
- 💾 **Disk**: 2 GB

## ✨ Jellemzők

### 1. **Játékos Szinkronizáció**
- Valós idejű pozíció frissítések
- Interpolált mozgás (smooth animáció)
- Játékos HP, név, animáció szinkronizáció

### 2. **Chat Rendszer**
- Globális világchat
- Üzenet előzmények (max 50 üzenet)
- Játékos név kijelzés
- Timestamp minden üzenethez

### 3. **Közös Térkép**
- Ugyanaz a Miskolci vagy OSM-alapú térkép
- Közös közlekedési szabályok
- Megosztott járművek és ütközések

### 4. **Kapcsolatok**
- WebSocket alapú (gyors, hatékony)
- Automatikus újracsatlakozás (5s)
- Hálózati optimalizáció (50ms update rate)

## 🚀 Telepítés & Futtatás

### 1. **Függőségek telepítése**
```bash
npm install
```

Ez telepíti a WebSocket könyvtárat (`ws`), amely az egyetlen függőség.

### 2. **Szerver indítása**
```bash
npm start
```

vagy

```bash
node server.js
```

**Kimenet:**
```
HTTP szerver fut: http://localhost:8888/
WebSocket elérhető: ws://localhost:8889/
Multiplayer mód engedélyezve!
[MP] 1 játékos aktív, 1 WebSocket kapcsolat
```

### 3. **Kliens csatlakozás**
Nyisd meg a böngészőt: **http://localhost:8888/**

Automatikusan csatlakozik a WebSocket szerverhez. Az #log szekció megjeleníti az státusz üzeneteket.

## 📡 Architektúra

### Szerver Oldal (server.js)

```
Node.js HTTP szerver (8888)
├─ Statikus fájlok kiszolgálása
└─ WebSocket szerver (8889)
   ├─ Játékos adatok (Map)
   ├─ Chat előzmények
   ├─ Pozíció frissítések (50ms)
   └─ Szinkronizáció
```

### Kliens Oldal (multiplayer-client.js)

```
MultiplayerClient
├─ WebSocket kapcsolat
├─ Remote játékosok management
├─ Pozíció interpoláció
├─ Chat UI integráció
└─ Érzelmek & emóták
```

## 💬 Chat Parancsok

Az alábbi billentyűkombinációk:
- **Enter** - Chat megnyitása/küldése
- **ESC** - Chat bezárása
- Vagy használd az megfelelő gombot a mobil UI-n

**Chat formátum:**
```
[Játékos neve] [időpont]
Üzenet szövege...
```

## 🎯 Játékmenet

### Többjátékos Interakciók

1. **Játékosok meglátása**
   - Az `#log` szekció mutatja a közeli játékosokat
   - Névkijelzés a játékosok felett (3D-s)
   - HP/egészség csíkja

2. **Kommunikáció**
   - Globális chat (Enter gomb)
   - Emóták kijelzése (később: 🙂, 😢, 👍, stb.)

3. **Közös világban játszás**
   - Ugyanaz a térkép minden játékos számára
   - Közös közlekedési szabályok
   - Ütközések szinkronizálása

## ⚙️ Konfiguráció

###환경변量
```bash
# HTTP szerver port (alapértelmezett: 8888)
PORT=3000 npm start

# WebSocket szerver port (alapértelmezett: 8889)
WS_PORT=3001 npm start
```

### Teljesítmény Hangolás

#### Erőforrás-optimalizáció
```javascript
// server.js - UPDATE_RATE csökkentése
const UPDATE_RATE = 100; // 100ms helyett 50ms-ből
```

Ezzel:
- ✅ Csökkent sávszélesség
- ✅ Alacsonyabb CPU használat
- ⚠️ Kevésbé sima mozgás

#### MAX_CHAT_HISTORY
```javascript
const MAX_CHAT_HISTORY = 20; // Max 20 üzenet megtartása
```

## 📊 Mérőszámok

### Szerver Statisztika (minden 30 másodpercben)
```
[MP] 15 játékos aktív, 15 WebSocket kapcsolat
[MP] 10 játékos aktív, 10 WebSocket kapcsolat
```

### Hálózati terhelés

| Metrika | Érték |
|---------|-------|
| Update rate | 50ms (20 Hz) |
| Pozíciócsomag | ~100 bájt/játékos |
| Chat üzenet | ~200 bájt |
| Teljes sávszélesség | 20 játékos @ 50Kbps |

## 🔧 Troubleshooting

### Probléma: "WebSocket kapcsolat nem sikerült"

**Megoldás:**
1. Ellenőrizd, hogy a szerver fut-e: `npm start`
2. Ellenőrizd a port-okat: `netstat -an | grep 8889`
3. Tűzfal beállítások: Engedélyezd a 8888-8889 portokat

### Probléma: "Module not found: ws"

**Megoldás:**
```bash
npm install ws
```

### Probléma: "Port already in use"

**Megoldás:**
```bash
# Másik port használata
WS_PORT=3001 npm start
```

## 📝 API Referencia

### WebSocket Üzenettípusok

#### Kliens → Szerver

```javascript
// Pozíció frissítés (20x/s)
{
  type: 'move',
  x: 100.5,
  z: 200.3,
  angle: 1.57,
  anim: 'walk',
  inVehicle: false,
  vehicleId: null
}

// Chat üzenet
{
  type: 'chat',
  text: 'Halló!',
  global: true
}

// Játékos neve
{
  type: 'setName',
  name: 'Jancsi'
}

// Sérülés
{
  type: 'damage',
  damage: 10
}

// Emóta
{
  type: 'emote',
  emote: '👍'
}
```

#### Szerver → Kliens

```javascript
// Kezdeti szinkronizáció
{
  type: 'init',
  playerId: 1,
  players: [...],
  chatHistory: [...]
}

// Másik játékos csatlakozása
{
  type: 'playerJoined',
  player: { id: 2, name: 'Játékos2', ... }
}

// Másik játékos kilépése
{
  type: 'playerLeft',
  playerId: 2
}

// Pozíció frissítés
{
  type: 'positionUpdate',
  positions: [
    { id: 1, x: 100, z: 200, angle: 1.57, anim: 'walk', hp: 100, name: 'Jancsi' },
    ...
  ]
}

// Chat üzenet
{
  type: 'chat',
  playerId: 2,
  name: 'Jancsi',
  text: 'Halló!',
  timestamp: 1703001234567,
  global: true
}
```

## 🎮 Jövőbeli Fejlesztések

- [ ] Közös járművek (egy autóban több játékos)
- [ ] Ligavezérlés (verseny módok)
- [ ] Persistent adatok (mentés/betöltés)
- [ ] Klánok/csapatok
- [ ] Voice chat integráció
- [ ] Nagyobb területek támogatása
- [ ] Mobil optimalizáció

## 📄 Licenc

MIT - Szabadon használható és módosítható.

## 🤝 Közreműködés

Hibajelentéseket és javításokat GitHub issuekon keresztül fogadunk!

---

**Utolsó frissítés:** 2024. december
**Verzió:** 1.0.0 - Multiplayer Beta
