#!/usr/bin/env node

// Gyors syntax check
const fs = require('fs');
const code = fs.readFileSync('./index.html', 'utf8');

console.log('🔍 Gtabb index.html syntax check\n');

const checks = [
  {
    name: 'Sebességmérő - Math.round',
    pattern: /\$\('lim'\)\.textContent=curV\?Math\.round\(P\.maxSpeed\)/,
  },
  {
    name: 'Épület mászása - X koordináta ellenőrzés',
    pattern: /P\.x>=minX&&P\.x<=maxX/,
  },
  {
    name: 'Épület mászása - Z koordináta ellenőrzés',
    pattern: /P\.z>=minZ&&P\.z<=maxZ/,
  },
  {
    name: 'Épület magasság beállítása',
    pattern: /P\.y=b\.h/,
  },
  {
    name: 'Nagy épületek park feldolgozása - step 1',
    pattern: /\['park','playground','pitch','garden'\]/,
  },
  {
    name: 'Nagy épületek park feldolgozása - step 2',
    pattern: /t\.building==='commercial'\|\|t\.building==='mall'\|\|t\.building==='supermarket'/,
  },
  {
    name: 'Nagy épületek park feldolgozása - area check',
    pattern: /a>500/,
  }
];

let passed = 0, failed = 0;
checks.forEach(check => {
  const result = check.pattern.test(code);
  const symbol = result ? '✅' : '❌';
  console.log(`${symbol} ${check.name}`);
  if (result) passed++;
  else failed++;
});

console.log(`\n📊 Eredmény: ${passed}/${checks.length} teszt sikeres`);
if (failed === 0) {
  console.log('🎉 Minden ellenőrzés OK!');
  process.exit(0);
} else {
  console.log(`⚠️  ${failed} probléma találva!`);
  process.exit(1);
}
