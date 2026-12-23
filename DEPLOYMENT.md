# 🚀 GTABB Multiplayer - Deployment Guide

## Deployment Options

Válassz a megoldások közül:

| Platform | Költség | Nehézség | Ajánlott |
|----------|---------|----------|----------|
| **NextHub** | Ingyenes/Fizetős | 🟢 Könnyű | ⭐ Ajánlott |
| **Railway** | $5-20/hó | 🟢 Könnyű | ⭐ Jó |
| **Render** | Ingyenes/Fizetős | 🟢 Könnyű | ⭐ Jó |
| **Heroku** | $7+/hó | 🟢 Könnyű | ⚠️ Drágább |
| **Saját szerver** | €/hó | 🟡 Közepesen nehéz | ⭐ Teljes kontrol |

---

## 🎯 Leggyorsabb: NextHub (Ajánlott)

### 1. GitHub Kapcsolat
1. Nyisd meg: https://dashboard.nexthub.hu/
2. Login GitHub-val (vagy email)
3. **New Project** gomb

### 2. Repo Kiválasztása
1. **Connect GitHub** → Authorize NextHub
2. Repository: `iasatan/Gtabb` válaszd
3. Branch: `main`

### 3. Deployment Config
1. **Environment**: Node.js
2. **Build Command**:
   ```
   npm install
   ```
3. **Start Command**:
   ```
   npm start
   ```
4. **Environment Variables**:
   ```
   NODE_ENV=production
   PORT=3000
   WS_PORT=8889
   MAX_CHAT_HISTORY=50
   ```

### 4. Deploy
1. **Deploy** gomb
2. Várj 2-3 percet
3. ✅ Kész!

**URL:** `https://gtabb-[random].nexthub.hu/`

---

## 🚂 Alternative: Railway.app

### 1. Projekt Létrehozása
```
1. railway.app → New Project
2. Repo: iasatan/Gtabb
3. Deploy
```

**Automatikus GitHub szinkronizáció!**

---

## 🎨 Alternative: Render.com

### 1. Új Web Service
1. render.com → Dashboard
2. **New +** → Web Service
3. GitHub: `iasatan/Gtabb`
4. Runtime: **Node**
5. Build command: `npm install`
6. Start command: `npm start`

---

## 🐳 Docker Deployment

### Local Testing
```bash
# Build image
docker build -t gtabb-multiplayer .

# Run container
docker run -p 3000:3000 -p 8889:8889 gtabb-multiplayer

# Or use docker-compose
docker-compose up
```

### Production (Any Server)
```bash
# Pull image
docker pull [registry]/gtabb-multiplayer:latest

# Run with environment
docker run -d \
  -p 3000:3000 \
  -p 8889:8889 \
  -e NODE_ENV=production \
  -e MAX_PLAYERS=20 \
  --name gtabb \
  --restart unless-stopped \
  gtabb-multiplayer
```

---

## 🖥️ Saját Szerver Telepítés

### Előfeltételek
- Linux/Mac/Windows szerver
- Node.js v14+
- Port 3000, 8889 nyitva

### Telepítés

```bash
# 1. Klónozás
git clone https://github.com/iasatan/Gtabb.git
cd Gtabb

# 2. Függőségek
npm install

# 3. Environment
cp .env.example .env
# Szerkeszd a .env-t szükség szerint

# 4. Elindítás
npm start

# 5. Háttérben futtatás (screen/tmux)
screen -S gtabb
npm start
# Ctrl+A, D = leválasztás

# Vagy Forever-rel
npm install -g forever
forever start server.js
```

### Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name gtabb.example.com;
    
    # HTTP → HTTPS redirect
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name gtabb.example.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # HTTP Proxy
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # WebSocket Proxy
    location /ws {
        proxy_pass ws://localhost:8889;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

## 🔐 SSL/TLS Certificate

### Let's Encrypt (Ingyenes)

```bash
# Certbot telepítés
sudo apt-get install certbot python3-certbot-nginx

# Certificate generálás
sudo certbot certonly --standalone -d gtabb.example.com

# Auto-renew
sudo certbot renew --dry-run
```

---

## 📊 Monitorozás

### PM2 (Production Process Manager)

```bash
# Telepítés
npm install -g pm2

# Start
pm2 start server.js --name "gtabb"

# Monitor
pm2 monit

# Logs
pm2 logs gtabb

# Auto-start on reboot
pm2 startup
pm2 save
```

### Logs Megtekintése

```bash
# File-ból
tail -f logs/gtabb.log

# PM2-ből
pm2 logs gtabb

# Docker-ből
docker logs gtabb -f
```

---

## 🧪 Post-Deployment Testing

```bash
# 1. HTTP elérhetőség
curl http://localhost:3000/

# 2. WebSocket port
netstat -an | grep 8889

# 3. Teljes teszt
npm run test

# 4. Load test (ha szükséges)
# Nyiss meg 5-10 böngésző füléget ugyanarra az URL-re
```

---

## 🔧 Troubleshooting

### "Port already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Linux/Mac
lsof -i :3000
kill -9 [PID]
```

### "WebSocket connection failed"
1. Ellenőrizd a 8889-es port nyitva van-e
2. Reverse proxy WebSocket supportot kell támogassa
3. Browser konzolon (F12) nézd az errorokat

### "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Out of memory"
```bash
# Nagyobb memory limit
NODE_OPTIONS=--max_old_space_size=1024 npm start
```

---

## 📈 Scaling Considerations

### 1-20 játékos
- ✅ Single server elegendő
- ✅ Shared database nem szükséges
- ✅ In-memory chat history OK

### 20-100 játékos
- ⚠️ Load balancer szükséges
- ⚠️ Redis session store
- ⚠️ Database: chat persistence
- ⚠️ Multiple server instances

### 100+ játékos
- ❌ Teljes redesign szükséges
- ❌ Microservices
- ❌ Message queue (RabbitMQ, Kafka)
- ❌ Database sharding

---

## 📝 Environment Variables

| Változó | Alapérték | Leírás |
|---------|-----------|-------|
| `NODE_ENV` | production | Node.js környezet |
| `PORT` | 3000 | HTTP port |
| `WS_PORT` | 8889 | WebSocket port |
| `MAX_CHAT_HISTORY` | 50 | Chat üzenetek max száma |
| `WS_UPDATE_RATE` | 50 | Pozíció update frekvenciája (ms) |
| `LOG_LEVEL` | info | Logging szint |

---

## ✅ Deployment Checklist

- [ ] Repo pusholva GitHub-ra
- [ ] `.env` beállítva
- [ ] `npm install` működik
- [ ] `npm test` zöld
- [ ] Platform kiválasztva
- [ ] Credentials/keys setupolva
- [ ] Deploy parancs futtatva
- [ ] 2-3 perc várakozás
- [ ] URL: HTTP 200 ✅
- [ ] URL: WebSocket 101 Upgrade ✅
- [ ] Multi-browser test: Chat működik ✅
- [ ] Multi-browser test: Position sync ✅

---

## 🆘 Support

**Problémáid vannak?**
1. Nézd meg a logs-ot
2. Ellenőrizd az environment variables-t
3. Futtasd: `npm run test`
4. Browser console (F12) ellenőrzés

---

**🚀 Gratulálunk a deployment-hez!**

Játékos verzió: 1.0.0 Beta  
Utolsó frissítés: 2024. december
