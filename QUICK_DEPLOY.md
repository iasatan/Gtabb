# 🚀 GTABB Deployment - Gyors Kezdés

## ⚡ 3 Perces Setup

### 1️⃣ NextHub (Ajánlott) - 2 perc

```
1. https://dashboard.nexthub.hu/ → Sign In
2. New Project
3. GitHub: iasatan/Gtabb
4. Web service → Nano → port: 3000; a build parancs maradjon üresen (Dockerfile)
5. Deploy ✅
```

**URL:** `https://gtabb-[id].nexthub.hu/`

---

### 2️⃣ Railway.app - 2 perc

```
1. https://railway.app/ → New Project
2. GitHub: iasatan/Gtabb
3. Deploy ✅ (automatikus!)
```

---

### 3️⃣ Render.com - 3 perc

```
1. https://render.com/ → Dashboard
2. New Web Service
3. GitHub: iasatan/Gtabb
4. Build: npm install
5. Start: npm start
6. Deploy ✅
```

---

## 🐳 Docker Local (Teszt)

```bash
docker-compose up
```

Böngésző: `http://localhost:3000/`

---

## 💻 Saját Szerver

```bash
# SSH-val a szerverhez
ssh user@server.com

# Klónozás
git clone https://github.com/iasatan/Gtabb.git
cd Gtabb

# Telepítés & indítás
npm install && npm start

# Háttérben (screen)
screen -S gtabb
npm start
# Ctrl+A, D = leválasztás
```

---

## 🔐 SSL/TLS (NextHub/Railway automatikus)

Saját szerveren:
```bash
# Let's Encrypt
sudo certbot certonly --standalone -d gtabb.example.com
```

---

## ✅ Post-Deploy Check

```bash
# HTTP működik?
curl http://localhost:3000/

# WebSocket működik ugyanazon a porton?
node test-multiplayer.js

# Multi-player teszt?
# 2+ böngésző fülre az URL-t
# Chat Enter-rel test
```

---

## 🆘 Problémák?

| Hiba | Megoldás |
|------|----------|
| "Port already in use" | `lsof -i :3000` → `kill -9 [PID]` |
| "Module not found" | `npm install` |
| "WebSocket failed" | A Network → WS nézetben ellenőrizd a `/ws` kapcsolatot (101) |
| "Cannot GET /" | Ellenőrizd index.html path |

---

## 📊 Teljesítmény

| Players | Status |
|---------|--------|
| 1-5 | 🟢 Perfect |
| 5-20 | 🟡 Good |
| 20+ | 🔴 Optimize |

---

## 🎯 Következő: Teljes Útmutató

Részletes: **DEPLOYMENT.md**

---

**Kész!** 🎮

Böngész az URL-re és játszódj multiplayer módban! 🚗💨
