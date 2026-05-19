
const fs = require('fs');
const path = require('path');

function fixFile(filename) {
  const content = fs.readFileSync(filename, 'utf-8');
  const fixed = content.replace(/=&gt;/g, '=>');
  fs.writeFileSync(filename, fixed, 'utf-8');
  console.log(`Fixed: ${filename}`);
}

const files = [
  'main.js',
  'app.js',
  'preload.js',
  'embedding-service.js'
];

files.forEach(file => fixFile(path.join(__dirname, file)));

console.log('All files fixed!');
