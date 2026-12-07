// Lê e grava o bloco DATA do index.html sem mexer no resto do arquivo.
//
// Como módulo (em scripts Node):
//   const {load, save} = require('./tools/data.js');
//   const D = load();            // objeto DATA
//   D.ids.mdplay.push({...});
//   save(D);                     // grava no mesmo formato (JSON com 1 espaço)
//
// Pela linha de comando (na raiz do repositório):
//   node tools/data.js keys                 lista as chaves do DATA
//   node tools/data.js get ids.mdplay.0     mostra um pedaço (caminho com pontos)
//   node tools/data.js get events.0.teams   idem
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'index.html');
const START = 'const DATA=', END = '/* ================= fim do DATA';

function bounds(html) {
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < 0) throw new Error('Bloco DATA não encontrado no index.html');
  return [a + START.length, b];
}
function load() {
  const html = fs.readFileSync(FILE, 'utf8');
  const [a, b] = bounds(html);
  return JSON.parse(html.slice(a, b).trim().replace(/;\s*$/, ''));
}
function save(D) {
  const html = fs.readFileSync(FILE, 'utf8');
  const [a, b] = bounds(html);
  fs.writeFileSync(FILE, html.slice(0, a) + JSON.stringify(D, null, 1) + ';\n' + html.slice(b));
}
function pick(obj, p) {
  return p.split('.').filter(Boolean).reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
module.exports = { load, save, pick };

if (require.main === module) {
  const [cmd, p = ''] = process.argv.slice(2);
  const D = load();
  if (cmd === 'keys') console.log(Object.keys(pick(D, p) || {}).join('\n'));
  else if (cmd === 'get') console.log(JSON.stringify(pick(D, p), null, 1));
  else console.log('Uso: node tools/data.js keys [caminho] | get <caminho>');
}
