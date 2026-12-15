import {readFileSync, writeFileSync} from 'node:fs';

// Keep the standalone simulation synchronized with the real interface.
let html = readFileSync('public/index.html', 'utf8')
  .replace('<title>Clube das Cores · Amiga Secreta</title>', '<title>Simulação do sorteio · Clube das Cores</title>')
  .replace('<link rel="stylesheet" href="/style.css">', () => `<style>${readFileSync('public/style.css','utf8').replaceAll('/pote.webp', `data:image/webp;base64,${readFileSync('public/pote.webp').toString('base64')}`)}</style>`)
  .replace('<script type="module" src="/app.js"></script>', () => `<script type="module">${readFileSync('public/app.js','utf8').replace("const simulation = new URLSearchParams(location.search).get('modo') === 'simulacao';", 'const simulation = true;')}</script>`);
writeFileSync('simulacao-clube-das-cores.html', html);
