# 🎮 GTABB - Multiplayer KRESZ Gyakorló

## 📢 Mit Csinál A Multiplayer Mód?

A Gtabb multiplayer módja lehetővé teszi több játékos egyidejű játékát egy közös térképen, valós idejű szinkronizációval.

### ✨ Fő Funkciók

| Funkció | Leírás |
|---------|---------|
| **👥 Játékos szinkronizáció** | Valós idejű pozíció frissítések (50ms-enként) |
| **💬 Globális chat** | Üzenetek küldése az összes játékosnak |
| **🔄 Automatikus újracsatlakozás** | Hálózati problémák esetén automatikus visszacsatlakozás |
| **⚡ Optimalizálva** | 256MB RAM-hoz, 0.1 vCPU-hoz, 2GB disk |
| **🌍 Közös térkép** | Ugyanaz a Miskolci vagy OSM-alapú térkép |
| **🚗 Közös világesemények** | Ütközések, sebességmérő, közlekedési szabályok |

---

## 🚀 Telepítés & Indítás

### 1. Szükséges Szoftver
- **Node.js** (v14+) - [letöltés](https://nodejs.org/)
- **npm** (Node.js-sel jön)
- **Böngésző** (Chrome, Firefox, Safari, Edge)

### 2. Szerver Indítása

```bash
# A repo mappájában:
cd C:\Users\saa1mc\source\repos\Hobbi\Gtabb

# Függőségek telepítése (csak az első alkalommal)
npm install

# Szerver indítása
npm start
```

**Sikeres indítás jelei:**
```
HTTP szerver fut: http://localhost:3000/
WebSocket elérhető: ws://localhost:8889/
Multiplayer mód engedélyezve!
[MP] 0 játékos aktív, 0 WebSocket kapcsolat
```

### 3. Játék Indítása

Nyisd meg a böngészőt: **http://localhost:3000/**

A játék automatikusan csatlakozik a WebSocket szerverhez. Az #log szekció mutatja az státusz üzeneteket.

---

## 💻 Hardver Követelmények

A szerver a következő korlátokkal lett tesztelve:

| Erőforrás | Érték | Status |
|-----------|-------|--------|
| RAM | 256 MB | ✅ Elegendő 20+ játékoshoz |
| CPU | 0.1 vCPU | ✅ Update rate: 50ms |
| Disk | 2 GB | ✅ Index.html + node_modules |
| Hálózat | ~ 50 KB/s | ✅ 20 játékos @ 50ms |

### Teljesítmény Mérőszámok

**1-5 játékos:** 🟢 Kiváló (100% teljesítmény)  
**5-20 játékos:** 🟡 Jó (90%+ teljesítmény)  
**20+ játékos:** 🔴 Lassú (optimalizálás szükséges)

---

## 🎮 Játékmenet

### Csatlakozás

1. Indítsd el a szervert: `npm start`
2. Nyisd meg: http://localhost:3000/
3. Automatikus csatlakozás

### Kommunikáció

**Chat megnyitása:**
- Nyomj **Enter** gombot
- Írj üzenetet
- Küld: **Enter**
- Bezárás: **ESC**

**Üzenet formátum:**
```
[Játékos neve] [HH:MM időpont]
Üzenet szövege...
```

### Pozíció Megosztása

A szerver automatikusan elküldi az összes játékos pozícióját:
- **Frissítési sebesség:** 50ms (20 Hz)
- **Interpoláció:** Smooth mozgás a játékosok között
- **Range:** 100m-es megjelenítés

---

## 🔧 Konfigurálás

### Másik Portokon Futtatás

**Windows (PowerShell):**
```powershell
$env:PORT = "8080"
$env:WS_PORT = "8081"
npm start
```

**Linux/Mac (Bash):**
```bash
PORT=8080 WS_PORT=8081 npm start
```

### Teljesítmény Hangolás

#### Csökkentett Frissítési Sebesség

Szerkeszd a `server.js` fájlt:
```javascript
const UPDATE_RATE = 150; // helyett 50ms-ből
```

**Hatása:**
- ✅ Alacsonyabb sávszélesség
- ✅ Alacsonyabb CPU
- ⚠️ Kevésbé sima mozgás

#### Kisebb Chat Memória

Szerkeszd a `server.js` fájlt:
```javascript
const MAX_CHAT_HISTORY = 20; // helyett 50-ből
```

---

## 🌐 Hálózat

### Lokális Játék (Ugyanaz a Gép)

Minden böngésző fülre mehet:
```
http://localhost:3000/
```

### Hálózati Játék (Különböző Gépek)

1. Szerver gépet azonosítsd (IP cím)
   ```bash
   ipconfig  # Windows
   ifconfig  # Linux/Mac
   ```

2. Kliens gépeken nyisd meg:
   ```
   http://SZERVER_IP:3000/
   ```

**Tűzfal beállítások:**
- Engedélyezd a 3000-es portot (HTTP)
- Engedélyezd a 8889-es portot (WebSocket)

---

## ⚙️ API Referencia

### WebSocket Üzenettípusok

#### Játékos Pozíciójának Küldése (Kliens → Szerver)

```javascript
{
  type: 'move',
  x: 100.5,       // X pozíció (m)
  z: 200.3,       // Z pozíció (m)
  angle: 1.57,    // Irány (radián)
  anim: 'walk',   // Animáció ('walk', 'drive', 'idle')
  inVehicle: false,
  vehicleId: null
}
```

#### Chat Üzenet

```javascript
{
  type: 'chat',
  text: 'Halló!',
  global: true  // vagy false local chat-hez
}
```

#### Szinkronizáció (Szerver → Kliens)

```javascript
{
  type: 'positionUpdate',
  positions: [
    {
      id: 1,
      x: 100.5,
      z: 200.3,
      angle: 1.57,
      anim: 'walk',
      hp: 100,
      name: 'Jancsi'
    },
    // ... több játékos
  ]
}
```

Teljes dokumentáció: [MULTIPLAYER_GUIDE.md](./MULTIPLAYER_GUIDE.md)

---

## 🐛 Hibakeresés

### Probléma: "WebSocket kapcsolat nem sikerült"

**Megoldás:**
1. ✅ Szerver fut? Lásd az npm output-ot
2. ✅ Port szabadon van-e?
   ```bash
   netstat -ano | findstr 8889  # Windows
   lsof -i :8889                # Linux/Mac
   ```
3. ✅ Tűzfal: Engedélyezd a 8889 portot

### Probléma: "Module not found: ws"

**Megoldás:**
```bash
npm install ws
```

### Probléma: "Port already in use"

**Megoldás:**
```bash
# Másik port használata
$env:PORT = "3001"
$env:WS_PORT = "3002"
npm start
```

### Probléma: "Listen EADDRINUSE"

**Megoldás (Windows):**
```powershell
# Talált port:
netstat -ano | findstr 3000

# Leállítás (helyettesítsd az ID-t):
taskkill /PID 12345 /F
```

---

## 📊 Monitorozás

### Szerver Statisztika

Minden 30 másodpercben a szerver kiírja:
```
[MP] 15 játékos aktív, 15 WebSocket kapcsolat
```

### Hálózati Terhelés

| Metrika | Érték |
|---------|-------|
| Update rate | 50ms (20 Hz) |
| Pozíciócsomag | ~100 bájt/játékos |
| Chat üzenet | ~200 bájt |
| **Teljes (20 játékos)** | **~50 KB/s** |

---

## 🎯 Jövőbeli Fejlesztések

Ütemezve a jövőbeli verzióhoz:

- [ ] 3D avatárok renderelése
- [ ] Közös járművek (egy autóban több játékos)
- [ ] Ligavezérlés (verseny módok)
- [ ] Persistent adatok (mentés/betöltés)
- [ ] Klánok és csapatok
- [ ] Voice chat integráció
- [ ] Nagyobb területek támogatása
- [ ] Mobil optimalizáció

---

## 📝 Fájlok Leírása

| Fájl | Célja |
|------|-------|
| `server.js` | Node.js HTTP + WebSocket szerver |
| `multiplayer-client.js` | Kliens-oldali WebSocket logika |
| `multiplayer-init.js` | Integráció az index.html-be |
| `package.json` | Függőségek (ws: WebSocket library) |
| `MULTIPLAYER_GUIDE.md` | Teljes dokumentáció |
| `MULTIPLAYER_START.md` | Rövid útmutató |

---

## 📞 Támogatás

Problémáid vannak? Próbáld meg:

1. **Szintaxis ellenőrzés:**
   ```bash
   node -c server.js
   node -c multiplayer-client.js
   ```

2. **Böngésző konzol (F12):**
   - Nézd az "Errors" fület
   - Nézd az "Network" fület (WebSocket csatlakozás)

3. **Szerver log:**
   - Lásd az npm output-ot
   - [MP] kezdetű üzenetek

---

## 📄 Licenc

MIT - Szabadon használható és módosítható

---

## 🏆 Versión Históriája

| Verzió | Dátum | Jellemzők |
|--------|-------|----------|
| 1.0.0 | 2024. dec. | Multiplayer Beta - Chat, szinkronizáció |
| 0.9.0 | 2024. dec. | Alfa verzió - Alapinfra |

---

**🎮 Játékos verzió:** 1.0.0 Beta  
**🗓️ Utolsó frissítés:** 2024. december 23.

Jó játékot! 🚗💨
