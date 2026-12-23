# 🎮 Gtabb Multiplayer - Rövid Útmutató

## 🚀 Gyors Kezdés

### 1. Szerver Indítása
```bash
npm start
```

**Kimenet:**
```
HTTP szerver fut: http://localhost:3000/
WebSocket elérhető: ws://localhost:8889/
Multiplayer mód engedélyezve!
[MP] 0 játékos aktív, 0 WebSocket kapcsolat
```

### 2. Játék Megnyitása
Böngészővel nyisd meg: **http://localhost:3000/**

### 3. Többjátékos Játék
- Nyiss meg több böngészőablakot/füléket
- Minden játékos automatikusan csatlakozik
- Lásd a többi játékost az **#log** szekciót

---

## 💬 Chat Használata

**Enter** billentyűvel nyíljon meg a chat. Írj üzenetet és küldj Enter-rel.

Az összes játékos meg fogja látni az üzenetedet a világchat-en.

---

## 🎯 Támogatott Funkciók

✅ **Játékos pozíciók szinkronizálása** - Valós idejű pozíció frissítések  
✅ **Globális chat** - Üzenetek az összes játékosnak  
✅ **HP szinkronizáció** - Közös ütközés fizika  
✅ **Név kijelzés** - Játékos nevek az #log-ban  
✅ **Automatikus újracsatlakozás** - Ha bontódik, 5s után ismét próbál  

---

## ⚙️ Konfiguráció

### Másik Porton Futtatás
```bash
# Windows (PowerShell)
$env:PORT = "8080"
$env:WS_PORT = "8081"
npm start

# Linux/Mac
PORT=8080 WS_PORT=8081 npm start
```

### Teljesítmény Hangolás

**Lassú hálózat esetén:**
```javascript
// server.js - csökkentett update rate
const UPDATE_RATE = 150; // helyett 50ms-ből
```

**Kisebb chat előzmények:**
```javascript
// server.js
const MAX_CHAT_HISTORY = 20; // helyett 50-ből
```

---

## 🔧 Troubleshooting

### "WebSocket kapcsolat nem sikerült"
1. Szerver fut-e? Lásd az npm output-ot
2. Tűzfal: Engedélyezd a 8889 portot
3. Böngésző konzol (F12): Lásd a hiba üzeneteket

### "Port already in use"
Másik proceszsz használja a portot. Válts másik portra:
```bash
$env:PORT = "3001"
npm start
```

### Chat üzenetek nem jelennek meg
- Ellenőrizd az F12 Network fület
- WebSocket csatlakozás sikeres-e?
- Konzolon van-e hiba?

---

## 📊 Teljesítmény

### Erőforrás-felhasználás
- **CPU**: ~5-10% (20 játékos)
- **RAM**: ~50-80 MB
- **Hálózat**: ~50 KB/s (20 játékos @ 50ms update)

### Maximális játékosok
- 🟢 1-5: Kiváló (100%)
- 🟡 5-20: Jó (90%+)
- 🔴 20+: Lassú, optimalizálás szükséges

---

## 📚 További Info

Teljes dokumentáció: [MULTIPLAYER_GUIDE.md](./MULTIPLAYER_GUIDE.md)

---

**Játékos verzió:** 1.0.0 Beta  
**Utolsó frissítés:** 2024. december
