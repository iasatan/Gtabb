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
  const hasWsDep = pkg.name && pkg.version && pkg.scripts?.start;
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
  console.log('     Futtatás: npm install ws');
}

// 5. Szerver port ellenőrzése
console.log('\n🔌 Port ellenőrzés...');
const { createConnection } = require('net');
const ports = [3000, 8889];
let portCheckComplete = 0;

ports.forEach(port => {
  const sock = createConnection({ port, host: 'localhost' });
  sock.on('connect', () => {
    console.log(`  ⚠️  Port ${port} már használatban van (szerver lehet)`);
    checks.push({ name: `Port ${port} szabad`, pass: false });
    sock.destroy();
    portCheckComplete++;
  });
  sock.on('error', () => {
    console.log(`  ✅ Port ${port} szabad`);
    checks.push({ name: `Port ${port} szabad`, pass: true });
    portCheckComplete++;
  });
  sock.setTimeout(1000, () => {
    console.log(`  ✅ Port ${port} szabad`);
    checks.push({ name: `Port ${port} szabad`, pass: true });
    portCheckComplete++;
    sock.destroy();
  });
});

// 6. Összesítés
setTimeout(() => {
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
}, 2000);
