// Confere se o DATA do index.html está consistente. Não precisa de internet.
// Uso: node tools/check.js        (sai com código 1 se achar problema)
//
// O que confere:
//  - cada torneio de `events` tem um set por time em DATA.sets, na mesma ordem
//  - os 6 Pokémon do time batem com os 6 sets; Megas do time batem com as pedras levadas
//  - 4 golpes por Pokémon, sem golpe repetido, sem item repetido no time
//  - todo Pokémon citado existe no dex.json
//  - Team IDs (DATA.ids.mdplay): código com 10 caracteres, paste com 6 Pokémon e 4 golpes,
//    os Pokémon do card batem com o paste, times de pro somam 66 pontos (máx. 32 por status)
//  - os times de `events` têm arquétipo existente em DATA.arch
//  - páginas p/ e s/: h1, canonical, data igual à do DATA, sem redirecionar e sem link interno quebrado
//  - novidades da capa (DATA.novidades): datas AAAA-MM-DD, `ate` depois de `de`, título, texto curto e link
//  - sintaxe do maior <script> do index.html
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { load } = require('./data.js');
const ROOT = path.join(__dirname, '..');
const D = load();
const dex = JSON.parse(fs.readFileSync(path.join(ROOT, 'dex.json'), 'utf8'));
const P = [];
const bad = m => P.push(m);
const key = n => n.toLowerCase().replace(/[^a-z0-9]/g, '');
const base = n => n.replace(/^Mega /, '').replace(/ [XYZ]$/, '');
// formas que o time escreve sem sufixo, mas o set do Showdown escreve com
const FORM = n => n.replace(/ \([MF]\)$/, '').replace(/-(Eternal|Droopy|Curly|Stretchy)$/, '');
const STONE = {
  Froslassite: 'Mega Froslass', Latiasite: 'Mega Latias', Latiosite: 'Mega Latios', Heatranite: 'Mega Heatran',
  Floettite: 'Mega Floette', 'Raichunite Y': 'Mega Raichu Y', 'Raichunite X': 'Mega Raichu X',
  'Charizardite Y': 'Mega Charizard Y', 'Charizardite X': 'Mega Charizard X', 'Garchompite Z': 'Mega Garchomp Z',
  Garchompite: 'Mega Garchomp', Tatsugirinite: 'Mega Tatsugiri', Salamencite: 'Mega Salamence',
  Tyranitarite: 'Mega Tyranitar', Staraptite: 'Mega Staraptor', Metagrossite: 'Mega Metagross',
  Glimmoranite: 'Mega Glimmora', Golisopite: 'Mega Golisopod', Dragoninite: 'Mega Dragonite',
  Scovillainite: 'Mega Scovillain', Cameruptite: 'Mega Camerupt', Blazikenite: 'Mega Blaziken',
  Gengarite: 'Mega Gengar', Mawilite: 'Mega Mawile', Venusaurite: 'Mega Venusaur', Blastoisinite: 'Mega Blastoise',
  Lopunnite: 'Mega Lopunny', Swampertite: 'Mega Swampert', Aerodactylite: 'Mega Aerodactyl',
  Kangaskhanite: 'Mega Kangaskhan', Gardevoirite: 'Mega Gardevoir', 'Lucarionite Z': 'Mega Lucario Z', Meganiumite: 'Mega Meganium',
  Audinite: 'Mega Audino', Delphoxite: 'Mega Delphox', Crabominite: 'Mega Crabominable', Hawluchanite: 'Mega Hawlucha'
};
const inDex = m => dex[key(m)] || dex[key(base(m))] || dex[key(FORM(m))];
const same = (a, b) => a.map(x => key(FORM(base(x)))).sort().join() === b.map(x => key(FORM(base(x)))).sort().join();

// torneios
for (const e of D.events || []) {
  const S = (D.sets || {})[e.id], T = e.teams || [];
  if (!S || S.length !== T.length) bad(`${e.id}: ${S ? S.length : 0} sets pra ${T.length} times`);
  T.forEach((t, i) => {
    const tag = `${e.id} #${t[0]} ${t[1]}`, mons = t[4] || [];
    if (mons.length !== 6) bad(`${tag}: time com ${mons.length} Pokémon`);
    if (t[3] && D.arch && !D.arch[t[3]]) bad(`${tag}: arquétipo "${t[3]}" não existe em DATA.arch`);
    mons.forEach(m => { if (!inDex(m)) bad(`${tag}: "${m}" não tá no dex.json`) });
    const set = S && S[i];
    if (!set) return;
    if (!same(mons, set.map(x => x[0]))) bad(`${tag}: time [${mons}] ≠ sets [${set.map(x => x[0])}]`);
    const exp = set.map(x => STONE[x[1]]).filter(Boolean).sort().join(), have = mons.filter(m => /^Mega /.test(m)).sort().join();
    if (exp !== have) bad(`${tag}: Megas no time [${have}] mas as pedras dão [${exp}]`);
    set.forEach(x => {
      const mv = x[4] || [];
      if (mv.length !== 4) bad(`${tag} ${x[0]}: ${mv.length} golpes`);
      if (new Set(mv).size !== mv.length) bad(`${tag} ${x[0]}: golpe repetido`);
    });
    const items = set.map(x => x[1]).filter(Boolean);
    if (new Set(items).size !== items.length) bad(`${tag}: item repetido`);
  });
}

// Team IDs
for (const d of (D.ids && D.ids.mdplay) || []) {
  const tag = `Team ID "${d.t}"`;
  if (d.c && !/^[A-Z0-9]{10}$/.test(d.c.replace(/\s/g, ''))) bad(`${tag}: código "${d.c}" não tem 10 caracteres`);
  if (d.pro && !d.u) bad(`${tag}: falta o link da fonte (u)`);
  (d.m || []).forEach(m => { if (!inDex(m)) bad(`${tag}: "${m}" não tá no dex.json`) });
  if (!d.paste) continue;
  const bl = d.paste.trim().split(/\n\s*\n/);
  if (bl.length !== 6) bad(`${tag}: paste com ${bl.length} Pokémon`);
  if (!same(d.m || [], bl.map(x => x.split(/ @|\n/)[0]))) bad(`${tag}: card [${d.m}] ≠ paste`);
  bl.forEach(x => {
    const n = x.split(/ @|\n/)[0];
    const moves = (x.match(/^- /gm) || []).length;
    if (moves !== 4) bad(`${tag} ${n}: ${moves} golpes`);
    const ev = (x.match(/EVs: (.*)/) || [])[1];
    if (!ev) { if (d.pro) bad(`${tag} ${n}: sem pontos de status (EVs)`); return }
    const parts = ev.split('/').map(p => parseInt(p, 10));
    if (parts.some(v => v > 32)) bad(`${tag} ${n}: status com mais de 32 pontos`);
    const sum = parts.reduce((s, v) => s + v, 0);
    if (d.pro && sum !== 66) bad(`${tag} ${n}: soma ${sum} pontos (tem que ser 66)`);
  });
}

// tipos de reserva (MON/MEGA_T no index.html): o site desenha os times antes do dex.json carregar.
// Pokémon sem reserva aparecia como Normal (Talonflame, Basculegion-F). Reserva tem que bater com o dex.json.
try {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const grab = re => { const m = html.match(re); return m ? Function('return ' + m[1])() : {} };
  const MON = grab(/const MON=(\{.*?\});/), MEGA_T = grab(/const MEGA_T=(\{.*?\});/);
  const pidOf = n => { let b = n.startsWith('Mega ') ? n.slice(5) : n; const suf = (b.match(/ ([XYZ])$/) || [])[1]; b = b.replace(/ [XYZ]$/, ''); let i = key(b); if (i === 'floette') i = 'floetteeternal'; if (n.startsWith('Mega ')) i = (i === 'floetteeternal' ? 'floette' : i) + 'mega' + (suf ? suf.toLowerCase() : ''); return i };
  const all = new Set();
  (D.events || []).forEach(e => e.teams.forEach(t => t[4].forEach(m => all.add(m))));
  ['mdplay', 'play', 'watch'].forEach(k => ((D.ids || {})[k] || []).forEach(t => (t.m || []).forEach(m => all.add(m))));
  ((D.br || {}).teams || []).forEach(t => t[4].forEach(m => all.add(m)));
  for (const m of all) {
    const d = dex[pidOf(m)], res = MEGA_T[m] || MON[base(m)];
    if (!d) continue;
    if (!res) bad(`"${m}" sem tipo de reserva em MON/MEGA_T no index.html (aparece como Normal até o dex.json carregar)`);
    else if (String(res) !== String(d[0])) bad(`"${m}": tipo de reserva [${res}] ≠ dex.json [${d[0]}]`);
  }
} catch (e) { bad('Não deu pra conferir os tipos de reserva: ' + e.message) }

// "Onde quebra" de cada time da M-D: texto próprio (q), curto, que só cita Pokémon do time
for (const d of (D.ids && D.ids.mdplay) || []) {
  const tag = `Team ID "${d.t}"`;
  if (!d.q) { bad(`${tag}: falta o "Onde quebra" (q)`); continue }
  if (d.q.split(/\s+/).length > 30) bad(`${tag}: "Onde quebra" com mais de 30 palavras`);
}
// pertinência: o primeiro Pokémon citado no "Onde quebra" tem que estar no time (mesma regra do site)
{
  const names = [...new Set([...(D.events || []).flatMap(e => e.teams.flatMap(t => t[4])), ...((D.ids || {}).mdplay || []).flatMap(t => t.m)].map(base))].sort((a, b) => b.length - a.length);
  const firstMon = txt => { let best = null, at = 1e9; names.forEach(n => { const i = txt.search(new RegExp('(^|[^A-Za-z])' + n.replace(/-/g, '\\-') + '(?![A-Za-z])')); if (i >= 0 && i < at) { at = i; best = n } }); return best };
  for (const d of (D.ids && D.ids.mdplay) || []) {
    const f = d.q && firstMon(d.q);
    if (f && !(d.m || []).map(base).includes(f)) bad(`Team ID "${d.t}": "Onde quebra" começa falando de ${f}, que não tá no time`);
  }
}
const qs = ((D.ids && D.ids.mdplay) || []).map(d => d.q).filter(Boolean);
if (new Set(qs).size !== qs.length) bad('Dois times com o mesmo "Onde quebra"');

// sintaxe do script principal
try {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const big = scripts.sort((a, b) => b.length - a.length)[0];
  const tmp = path.join(require('os').tmpdir(), 'stbr-check.js');
  fs.writeFileSync(tmp, big);
  execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
} catch (e) { bad('Erro de sintaxe no script do index.html: ' + String(e.stderr || e.message).split('\n').slice(0, 4).join(' ')) }

// novidades da capa: aparecem de `de` até a véspera de `ate` (padrão: 7 dias) e somem sozinhas
const DIA = /^\d{4}-\d{2}-\d{2}$/;
(D.novidades || []).forEach((n, i) => {
  const tag = `novidades.${i}`;
  if (!n || !DIA.test(n.de || '') || isNaN(Date.parse(n.de))) return bad(`${tag}: \`de\` tem que ser AAAA-MM-DD`);
  if (n.ate != null && (!DIA.test(n.ate) || n.ate <= n.de)) bad(`${tag}: \`ate\` tem que ser AAAA-MM-DD depois de \`de\``);
  if (!n.t || !String(n.t).trim()) bad(`${tag}: sem título (t)`);
  if (n.txt && String(n.txt).trim().split(/\s+/).length > 30) bad(`${tag}: texto com mais de 30 palavras`);
  if (n.link && (!Array.isArray(n.link) || !n.link[0] || !n.link[1])) bad(`${tag}: link tem que ser [rótulo, url]`);
});

// páginas de Pokémon (p/) e de seção (s/): h1, canonical, data do DATA e links internos que existem
for (const sub of ['p', 's']) {
  const pd = path.join(ROOT, sub);
  const files = fs.existsSync(pd) ? fs.readdirSync(pd).filter(f => f.endsWith('.html')) : [];
  if (sub === 'p' && !files.includes('index.html')) bad('p/index.html não existe: rode node tools/build-share.js');
  if (sub === 's' && files.length < 13) bad(`s/ tem só ${files.length} páginas: rode node tools/build-share.js`);
  for (const f of files) {
    const h = fs.readFileSync(path.join(pd, f), 'utf8'), tag = sub + '/' + f;
    if (!/<h1>[^<]+<\/h1>/.test(h)) bad(`${tag}: sem <h1>`);
    const canon = (h.match(/<link rel="canonical" href="https:\/\/speedtiebr\.com\.br\/([^"]*)"/) || [])[1];
    if (canon !== sub + '/' + (f === 'index.html' ? '' : f)) bad(`${tag}: sem canonical pra própria página`);
    if (/http-equiv="refresh"/.test(h)) bad(`${tag}: ainda redireciona (rode node tools/build-share.js)`);
    if (!h.includes('Atualizado em ' + D.date)) bad(`${tag}: data diferente do DATA (${D.date}): rode node tools/build-share.js`);
    for (const m of h.matchAll(/href="([^"#?:]+\.html)"/g)) if (!fs.existsSync(path.join(pd, m[1]))) bad(`${tag}: link quebrado ${m[1]}`);
  }
}

const nTeams =(D.events || []).reduce((s, e) => s + (e.teams || []).length, 0);
console.log(`DATA de ${D.date}: ${(D.events || []).length} torneios, ${nTeams} times, ${((D.ids || {}).mdplay || []).length} Team IDs da M-D`);
if (P.length) { console.log(`\n${P.length} problema(s):\n- ` + P.join('\n- ')); process.exit(1) }
console.log('Tudo certo.');
