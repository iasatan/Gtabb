#!/bin/bash
# deployment.sh - Gtabb Multiplayer Deployment Script
# NextHub, Railway, Render, vagy saját szerver-hez

set -e

echo "🚀 GTABB Multiplayer Deployment"
echo "================================"
echo ""

# 1. Environment check
echo "1️⃣ Függőségek ellenőrzése..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js nincs telepítve!"
    echo "   Telepítés: https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js $(node -v)"

if ! command -v npm &> /dev/null; then
    echo "❌ npm nincs telepítve!"
    exit 1
fi
echo "✅ npm $(npm -v)"

# 2. Install dependencies
echo ""
echo "2️⃣ Függőségek telepítése..."
npm ci
echo "✅ Telepítés kész"

# 3. Build/validation
echo ""
echo "3️⃣ Szintaxis ellenőrzés..."
node -c server.js
node -c multiplayer-client.js
node -c multiplayer-init.js
echo "✅ Szintaxis OK"

# 4. Run tests
echo ""
echo "4️⃣ Tesztelés..."
node test-multiplayer.js
echo "✅ Tesztek lefuttak"

# 5. Environment file
echo ""
echo "5️⃣ Environment config..."
if [ ! -f .env ]; then
    cat > .env << 'EOF'
# Server Configuration
NODE_ENV=production
PORT=3000

# WebSocket Settings
WS_MAX_PLAYERS=20
WS_UPDATE_RATE=50

# Chat Settings
MAX_CHAT_HISTORY=50

# Security (NextHub/Railway/Render set these automatically)
# NODE_ENV=production will enable production mode

# Logging
LOG_LEVEL=info
EOF
    echo "✅ .env fájl létrehozva"
else
    echo "✅ .env már létezik"
fi

# 6. .gitignore
echo ""
echo "6️⃣ Git konfigurálás..."
if ! grep -q "node_modules/" .gitignore 2>/dev/null; then
    echo "node_modules/" >> .gitignore
fi
echo "✅ .gitignore config"

# 7. Final status
echo ""
echo "================================"
echo "✅ DEPLOYMENT KÉSZÍTÉS KÉSZ!"
echo "================================"
echo ""
echo "🎯 Következő lépések:"
echo ""
echo "NextHub-hoz:"
echo "  1. Kapcsolódj a NextHub dashboardhoz"
echo "  2. New Project → GitHub repo"
echo "  3. iasatan/Gtabb válaszd"
echo "  4. Web service, Dockerfile: alapértelmezett, port: 3000"
echo "  5. Build parancs: hagyd üresen; a Dockerfile végzi a buildet"
echo ""
echo "Railway.app-hez:"
echo "  1. railway.app → New Project"
echo "  2. GitHub → iasatan/Gtabb"
echo "  3. Deploy automatikus"
echo ""
echo "Render.com-hoz:"
echo "  1. render.com → New Web Service"
echo "  2. GitHub → iasatan/Gtabb"
echo "  3. Node.js runtime"
echo "  4. Build: npm install"
echo "  5. Start: npm start"
echo ""
echo "Saját szerveren:"
echo "  ssh user@server.com"
echo "  git clone https://github.com/iasatan/Gtabb.git"
echo "  cd Gtabb && npm install && npm start"
echo ""
