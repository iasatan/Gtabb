# 🎯 GTABB Multiplayer Deployment - Lépésről Lépésre

## 🚀 Mit Csinálj Most?

### Opció 1: NextHub (Ajánlott) ⭐

**Előfeltételek:**
- ✅ GitHub account (meglenne)
- ✅ Email cím

**Lépések:**

1. **Nyisd meg a NextHub Dashboardot**
   ```
   https://dashboard.nexthub.hu/projects/cmy00p20rh03moh01p0rbqu8s/new
   ```

2. **New Project Gomb**
   - Kattints: "New Project" / "Új Projekt"
   - Válaszd a **Web service** típust és az ingyenes **Nano** csomagot.
   
3. **GitHub Kapcsolat**
   - "Connect GitHub" kattintás
   - Authorize NextHub app
   - Repo: `iasatan/Gtabb` válaszd
   - Branch: `main`

4. **Deployment Konfiguráció**
   - **Port:** `3000`
   - **Build parancs és gyökérkönyvtár:** hagyd üresen; a repo gyökerében lévő `Dockerfile` végzi a buildet.
   - **Environment Variables:**
     ```
     NODE_ENV=production
     PORT=3000
     ```

5. **Deploy Gomb**
   - "Deploy" vagy "Telepítés"
   - Várj 2-3 percet...
   - ✅ Kész!

6. **URL Másolása**
   - NextHub automatikusan generál: `https://gtabb-[random].nexthub.hu/`
   - Böngészőben nyisd meg
   - 🎮 Játszódj!

---

### Opció 2: Railway.app 🚂

**Leggyorsabb (automatikus GitHub sync):**

1. https://railway.app/ → Sign Up/Login
2. **New Project** → **GitHub** → `iasatan/Gtabb`
3. **Deploy** (automatikus)
4. 2-3 perc, és kész! ✅

---

### Opció 3: Render.com 🎨

1. https://render.com/ → Dashboard
2. **New +** → **Web Service**
3. Connect GitHub → `iasatan/Gtabb`
4. Konfiguráció:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. **Deploy** ✅

---

### Opció 4: Saját Szerver 🖥️

**Linux/Windows/Mac szerveren:**

```bash
# 1. SSH
ssh user@server.com

# 2. Klónozás
git clone https://github.com/iasatan/Gtabb.git
cd Gtabb

# 3. Telepítés
npm install

# 4. Indítás
npm start

# 5. Háttérben (screen)
screen -S gtabb
npm start
# Ctrl+A, D = leválasztás

# 6. Nginxvel (optional, SSL/HTTP)
# DEPLOYMENT.md → Nginx konfiguráció
```

---

## 📋 Deployment Checklist

### Pre-Deploy
- [x] Repo GitHub-on (`iasatan/Gtabb`)
- [x] server.js szintaxisa OK
- [x] multiplayer-client.js OK
- [x] package.json van
- [x] .env.example van

### Deploy
- [ ] Platform kiválasztva (NextHub/Railway/Render/Saját)
- [ ] GitHub Connected
- [ ] Deployment config beállítva
- [ ] Deploy gomb megnyomva
- [ ] 2-3 perc várakozás

### Post-Deploy
- [ ] URL elérhető (HTTP 200)
- [ ] Böngésző betölti a játékot
- [ ] WebSocket kapcsolat sikeres
- [ ] #log szekció látható
- [ ] 2+ böngésző fülön tesztelve
- [ ] Chat Enter-rel működik
- [ ] Pozíciók szinkronizálódnak

---

## 🎮 Tesztelés a Deployment után

### Single Player
1. Nyisd meg az URL-t böngészőben
2. Játszódj 1 percet
3. Ha nem összeomlik = ✅ OK

### Multiplayer
1. Nyiss meg 2+ böngésző füléket (vagy inkognitót)
2. Mindkettőn nyisd meg az URL-t
3. Mindkettőn mozogj
4. #log szekció ellenőrzés (játékosok listája)
5. Enter → Chat teszt
6. Ha szinkronizálódnak pozíciók = ✅ OK

---

## 🔧 Konfiguráció Utána

### Ha Lassú a Szerver

**Szerkeszd a .env-t** (NextHub/Railway admin panel-en):

```bash
# Csökkentett update rate
WS_UPDATE_RATE=100  # helyett 50-ből

# Kisebb chat memoria
MAX_CHAT_HISTORY=20  # helyett 50-ből
```

### Ha Nő a Játékosok Száma

**Scaling beállítások** (DEPLOYMENT.md → Scaling):
- 1-20 játékos: jelenlegi setup OK
- 20-100 játékos: Load balancer szükséges
- 100+ játékos: Teljes redesign

---

## 🆘 Troubleshooting

### "Cannot connect to server"
✅ Megoldás:
1. Ellenőrizd az URL-t
2. Töröld a browser cache-t (Ctrl+Shift+Del)
3. Nyisd meg inkognitó módban

### "WebSocket connection failed"
✅ Megoldás:
1. Böngésző (F12) → Network → WS: keresd a `/ws` kapcsolatot (várt státusz: `101`).
2. Ellenőrizd, hogy a proxy továbbítja-e a WebSocket Upgrade kérést a `3000`-es portra.

### "Port already in use"
✅ Megoldás:
```bash
# Melyik process használja
lsof -i :3000

# Leállítás
kill -9 [PID]
```

### "Module not found: ws"
✅ Megoldás:
```bash
npm ci
```

---

## 📊 Teljesítmény Vizsgálat

### Browser DevTools
1. F12 megnyitás
2. **Performance** tab
3. **Record** gomb
4. Mozgás 10 másodpercig
5. **Stop** és analízis

### Server Side
```bash
# Logs megtekintése
# NextHub: Dashboard → Logs
# Railway: Dashboard → Logs
# Saját: `pm2 logs gtabb`

# CPU/Memory
# NextHub: Dashboard → Metrics
```

---

## 🎓 Tanulsággal Jó Tudni

### Environment Variables
- `NODE_ENV=production` → Production mode
- `PORT=3000` → közös HTTP és WebSocket port
- Többit a `.env.example` fájlban

### Ports
- **3000** – a webapp és a `/ws` végpont közös portja. NextHubon a publikus HTTPS-címet használd.

### Logs
- NextHub: Dashboard → Logs tab
- Railway: Console output
- Render: Logs tab
- Saját: stdout/stderr

---

## 🎯 Következő Lépések

1. ✅ Deployment (most csinálod)
2. ⏳ Monitorozás (napi check)
3. ⏳ Scale up (ha szükséges)
4. ⏳ Új features (chat history, avatars, stb.)

---

## 📞 Támogatás

**Ha elakadsz:**

1. **QUICK_DEPLOY.md** → Rövid útmutató
2. **DEPLOYMENT.md** → Teljes dokumentáció
3. **Browser console** (F12) → Kliens hibák
4. **Platform logs** → Szerver hibák

---

## ✅ Végzet!

🎮 Gratulálunk! Az GTABB Multiplayer most élő!

Böngéssz az URL-re és hívj meg barátokat! 🚗💨

---

**Verzió:** 1.0.0 Beta  
**Utolsó frissítés:** 2024. december 23.

**🚀 Jó Deployment-et!**
