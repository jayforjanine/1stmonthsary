'use strict';

const fs = require('fs');
const path = require('path');

const root = __dirname;
const template = fs.readFileSync(path.join(root, 'index.template.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
let threeJs = fs.readFileSync(path.join(root, 'vendor', 'three.min.js'), 'utf8');

// Safeguard in case any embedded script contains literal closing script tag text
threeJs = threeJs.replace(/<\/script/gi, '<\\/script');

const scriptOrder = [
  'config.js',
  'textures.js',
  'classroom.js',
  'decorations.js',
  'characters.js',
  'audio.js',
  'dialogue.js',
  'main.js'
];

const appCode = scriptOrder
  .map((name) => {
    const code = fs.readFileSync(path.join(root, 'src', name), 'utf8');
    return `// === ${name} ===\n${code.replace(/<\/script/gi, '<\\/script')}`;
  })
  .join('\n\n');

const output = template
  .replace('/*__STYLES__*/', styles)
  .replace('/*__THREE_JS__*/', threeJs)
  .replace('/*__APP_SCRIPTS__*/', appCode);

fs.writeFileSync(path.join(root, 'index.html'), output, 'utf8');
console.log('Built index.html successfully (' + Math.round(output.length / 1024) + ' KB)');
