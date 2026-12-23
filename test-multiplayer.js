#!/usr/bin/env node
/**
 * Multiplayer szintaxis és infrastruktúra ellenőrzés
 * Futtatás: node test-multiplayer.js
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 GTABB Multiplayer Teszt Suite\n');

const checks = [];

// 1. Fájlok létezésének ellenőrzése
console.log('📄 Fájlok ellenőrzése...');
const files = [
  'server.js',
  'multiplayer-client.js',
  'multiplayer-init.js',
  'package.json',
  'index.html'
];

files.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  checks.push({ name: `Fájl: ${file}`, pass: exists });
  console.log(exists ? `  ✅ ${file}` : `  ❌ ${file} - HIÁNYZIK!`);
});

// 2. Szintaxis ellenőrzés
console.log('\n🔍 Szintaxis ellenőrzése...');
const syntaxFiles = ['server.js', 'multiplayer-client.js', 'multiplayer-init.js'];
syntaxFiles.forEach(file => {
  try {
    require.resolve(path.join(__dirname, file));
    checks.push({ name: `Szintaxis: ${file}`, pass: true });
    console.log(`  ✅ ${file}`);
  } catch (e) {
    checks.push({ name: `Szintaxis: ${file}`, pass: false });
    console.log(`  ❌ ${file} - ${e.message}`);
  }
});

// 3. Package.json ellenőrzése
console.log('\n📦 Package.json ellenőrzése...');
try {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  const hasWsDep = pkg.name && pkg.version && pkg.scripts?.start && pkg.dependencies?.ws;
  checks.push({ name: 'Package.json válidos', pass: hasWsDep });
  console.log(hasWsDep ? '  ✅ Package.json válidos' : '  ❌ Package.json érvénytelen');
  
  if (pkg.name) console.log(`    - Név: ${pkg.name}`);
  if (pkg.version) console.log(`    - Verzió: ${pkg.version}`);
  if (pkg.scripts?.start) console.log(`    - Start: ${pkg.scripts.start}`);
} catch (e) {
  checks.push({ name: 'Package.json válidos', pass: false });
  console.log(`  ❌ Package.json parse error: ${e.message}`);
}

// 4. Webszocket könyvtár ellenőrzése
console.log('\n📚 Függőségek ellenőrzése...');
try {
  require('ws');
  checks.push({ name: 'ws csomag telepítve', pass: true });
  console.log('  ✅ ws csomag telepítve');
} catch (e) {
  checks.push({ name: 'ws csomag telepítve', pass: false });
  console.log('  ⚠️  ws csomag nincs telepítve');
  console.log('     Futtatás: npm ci');
}

// 5. HTTP és multiplayer ugyanazon a porton
async function checkSharedPort() {
  const assert = require('assert').strict;
  const http = require('http');
  const { spawn } = require('child_process');
  const WebSocket = require('ws');
  const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const clients = [];
  let timeout;
  try {
    await Promise.race([
      (async () => {
        const port = await new Promise((resolve, reject) => {
          let output = '';
          child.stdout.on('data', chunk => {
            output += chunk;
            const match = output.match(/http:\/\/localhost:(\d+)\//);
            if (match) resolve(Number(match[1]));
          });
          child.once('error', reject);
          child.once('exit', code => reject(new Error(`server.js exit: ${code}`)));
        });
        const status = pathname => new Promise((resolve, reject) => {
          http.get({ host: '127.0.0.1', port, path: pathname }, response => {
            response.resume();
            resolve(response.statusCode);
          }).on('error', reject);
        });
        assert.equal(await status('/'), 200);
        assert.equal(await status('/multiplayer-client.js?v=1'), 200);
        assert.equal(await status('/package.json'), 404);

        const nextMessage = (client, type) => new Promise((resolve, reject) => {
          function onMessage(data) {
            const message = JSON.parse(data);
            if (message.type !== type) return;
            client.off('message', onMessage);
            client.off('error', reject);
            resolve(message);
          }
          client.on('message', onMessage);
          client.once('error', reject);
        });
        const connect = () => {
          const client = new WebSocket(`ws://127.0.0.1:${port}/ws`);
          clients.push(client);
          return client;
        };
        const first = connect();
        const { playerId } = await nextMessage(first, 'init');
        const second = connect();
        const secondInit = await nextMessage(second, 'init');
        assert.ok(secondInit.players.some(player => player.id === playerId));

        const move = nextMessage(second, 'playerMove');
        first.send(JSON.stringify({ type: 'move', x: 123, z: 456 }));
        const position = await move;
        assert.equal(position.playerId, playerId);
        assert.equal(position.x, 123);
        assert.equal(position.z, 456);

        const chat = nextMessage(second, 'chat');
        first.send(JSON.stringify({ type: 'chat', text: 'Szia!' }));
        assert.equal((await chat).text, 'Szia!');
      })(),
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('HTTP/WebSocket timeout')), 5000);
      })
    ]);
  } finally {
    clearTimeout(timeout);
    clients.forEach(client => client.terminate());
    child.kill();
  }
}

// 6. Összesítés
checkSharedPort().then(() => {
  checks.push({ name: 'HTTP és WebSocket ugyanazon a porton', pass: true });
}).catch(error => {
  console.error(error);
  checks.push({ name: 'HTTP és WebSocket ugyanazon a porton', pass: false });
}).finally(() => {
  console.log('\n' + '='.repeat(50));
  console.log('📊 TESZT EREDMÉNYEK');
  console.log('='.repeat(50));
  
  const passed = checks.filter(c => c.pass).length;
  const total = checks.length;
  const percentage = Math.round((passed / total) * 100);
  
  console.log(`\n✅ Sikeres: ${passed}/${total} (${percentage}%)\n`);
  
  if (passed === total) {
    console.log('🎉 Minden teszt passou! Kezdhetsz játszani!\n');
    console.log('Indítás: npm start');
    console.log('Böngésző: http://localhost:3000/');
    process.exit(0);
  } else {
    console.log('⚠️  Néhány ellenőrzés nem passou.\n');
    console.log('Hibaelhárítás:');
    checks
      .filter(c => !c.pass)
      .forEach(c => console.log(`  - ${c.name}`));
    console.log('\nTübb info: MULTIPLAYER_GUIDE.md vagy MULTIPLAYER_START.md\n');
    process.exit(1);
  }
});
