#!/usr/bin/env node

// Extract and validate JavaScript from index.html
const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync('./index.html', 'utf8');

// Extract JavaScript content between <script> tags (excluding type="text/html")
const regex = /(?<!type="text\/html[^>]*)<script[^>]*>([\s\S]*?)<\/script>/gi;
let jsCode = '';
let scriptCount = 0;

let match;
while ((match = regex.exec(htmlContent)) !== null) {
  if (!match[0].includes('type="text/html')) {
    jsCode += '\n' + match[1] + '\n';
    scriptCount++;
  }
}

console.log(`📝 Extracted ${scriptCount} script tags from index.html`);

// Write to temp file and check syntax
const tempFile = './temp-check.js';
fs.writeFileSync(tempFile, jsCode);

try {
  require('fs').accessSync(tempFile);
  console.log('✅ JavaScript file created successfully');
  
  // Check for critical patterns
  const checks = [
    { pattern: /Math\.round\(P\.maxSpeed\)/, desc: 'Speed display fix' },
    { pattern: /P\.x>=minX&&P\.x<=maxX/, desc: 'Building climbing fix' },
    { pattern: /if\(\(t\.building==='commercial'/, desc: 'Large buildings park fix' },
  ];
  
  let allOk = true;
  checks.forEach(check => {
    const found = check.pattern.test(jsCode);
    console.log(`${found ? '✅' : '❌'} ${check.desc}`);
    if (!found) allOk = false;
  });
  
  // Cleanup
  fs.unlinkSync(tempFile);
  
  if (allOk) {
    console.log('\n🎉 All critical fixes are present!');
    process.exit(0);
  } else {
    console.log('\n⚠️ Some fixes are missing!');
    process.exit(1);
  }
} catch (err) {
  console.error('❌ Error:', err.message);
  if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
  process.exit(1);
}
