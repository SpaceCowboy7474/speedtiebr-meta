// Gera as páginas de compartilhamento (s/ e p/), o sitemap.xml e o feed.xml a partir do DATA do index.html.
// Uso: node tools/build-share.js   (rodar na raiz do repositório depois de mudar o DATA)
const fs=require('fs'),path=require('path');
const ROOT='https://speedtiebr.com.br/';
const dir=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const a=html.indexOf('const DATA='),b=html.indexOf('/* ================= fim do DATA');
if(a<0||b<0)throw new Error('Bloco DATA não encontrado');
const DATA=new Function(html.slice(a,b)+';return DATA;')();
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const base=n=>n.replace(/^Mega /,'').replace(/ [XYZ]$/,'');
const slug=n=>base(n).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const NICE={'Arcanine-Hisui':'Arcanine de Hisui','Ninetales-Alola':'Ninetales de Alola','Indeedee-F':'Indeedee','Kommo-o':'Kommo-o'};
const nice=n=>NICE[n]||n;
const reg=DATA.reg||'';
const all=DATA.events.flatMap(e=>e.teams);
const cnt={};all.forEach(t=>t[4].forEach(m=>{const k=base(m);cnt[k]=(cnt[k]||0)+1}));
const page=(file,title,desc,img,target)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Speed Tie BR"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ROOT}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${ROOT}${path.relative(dir,file).split(path.sep).join('/')}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ROOT}${img}">
<meta http-equiv="refresh" content="0;url=../${target}"><script>location.replace('../${target}')</script>
<style>body{font:18px system-ui,sans-serif;background:#0d0d10;color:#fff;display:grid;place-items:center;min-height:90vh;text-align:center}a{color:#ff5a66}</style>
</head><body><p>${esc(desc)}<br><a href="../${target}">Abrir no site do Speed Tie BR</a></p></body></html>
`)};
// seções
const S=[['resumo','O que você precisa saber','Os 5 pontos que resumem o meta de Pokémon Champions agora.'],
['mudou','O que mudou no meta','Quem subiu, quem caiu e quem chegou no top 8 dos maiores torneios.'],
['md','A nova regulation','Pokémon novos, Megas novas e o patch da regulation nova.'],
['tiers','Tier list do VGC','Quem mais aparece no top 8 dos maiores torneios de Pokémon Champions.'],
['uso','Os mais usados','Uso dos Pokémon nos maiores torneios e quem tá subindo do dia 1 pro dia 2.'],
['megas','As Megas do meta','Quais Megas tão ganhando torneio e quais ainda não pegaram.'],
['ameaca','Ameaça da vez','O Pokémon que tá dando trabalho e como passar por cima dele.'],
['torneios','Top 8 dos torneios','Todos os times de top 8 dos maiores torneios, com os jogadores.'],
['teamids','Team IDs prontos','Códigos de times de torneio pra copiar e jogar no Pokémon Champions.'],
['testador','Testa seu time','Cola seu time do Showdown e vê as fraquezas contra o meta do VGC.'],
['estilos','Arquétipos do meta','Os arquétipos de time, as peças-chave e como vencer cada um.'],
['agenda','Agenda do VGC','Os próximos torneios grandes de Pokémon Champions.'],
['brasil','VGC no Brasil','Os brasileiros nos torneios grandes e onde jogar VGC no Brasil.']];
const urls=[ROOT];
S.forEach(([id,t,d])=>{const img=fs.existsSync(path.join(dir,'og',id+'.png'))?'og/'+id+'.png':'og.png';page(path.join(dir,'s',id+'.html'),`${t} | Speed Tie BR`,d,img,'#'+id);urls.push(ROOT+'s/'+id+'.html')});
// Pokémon
const mons=new Set(Object.keys(cnt));(DATA.md&&DATA.md.news||[]).forEach(n=>mons.add(base(n[0])));
const keep=new Set();
[...mons].forEach(k=>{const s=slug(k);if(!s)return;keep.add(s+'.html');const c=cnt[k]||0;
const d=c?`${nice(k)} tá em ${c} de ${all.length} times de top 8 dos maiores torneios (${DATA.statsReg||reg}). Parceiros, times, Team IDs, status e fraquezas.`:`${nice(k)} no Pokémon Champions: status, fraquezas e o que esperar dele no meta.`;
page(path.join(dir,'p',s+'.html'),`${nice(k)} no meta VGC | Speed Tie BR`,d,'og.png','#pokemon='+encodeURIComponent(k));urls.push(ROOT+'p/'+s+'.html')});
// remove páginas de Pokémon que saíram do meta? Não: links antigos continuam abrindo o site.
// sitemap
fs.writeFileSync(path.join(dir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dir,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${ROOT}sitemap.xml\n`);
// feed RSS: um item por relatório, identificado pela data
const fp=path.join(dir,'feed.xml');let items=[];
if(fs.existsSync(fp)){const old=fs.readFileSync(fp,'utf8');items=[...old.matchAll(/<item>[\s\S]*?<\/item>/g)].map(m=>m[0]).map(i=>i.split('https://spacecowboy7474.github.io/speedtiebr-meta/').join(ROOT))}
const [dd,mm,yy]=DATA.date.split('/').map(Number);const pub=new Date(Date.UTC(yy,mm-1,dd,15)).toUTCString();
const guid=`speedtiebr-${yy}-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
const title=DATA.title.replace(/\*/g,'');
const item=`<item><title>${esc(title)} · ${esc(DATA.date)}</title><link>${ROOT}#mudou</link><guid isPermaLink="false">${guid}</guid><pubDate>${pub}</pubDate><description>${esc(DATA.sub)}</description></item>`;
items=items.filter(i=>!i.includes(`>${guid}<`));items.unshift(item);items=items.slice(0,30);
fs.writeFileSync(fp,`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>Speed Tie BR · Meta de Pokémon Champions</title><link>${ROOT}</link><description>Relatório de meta do VGC de Pokémon Champions, atualizado depois de cada torneio grande.</description><language>pt-br</language><atom:link href="${ROOT}feed.xml" rel="self" type="application/rss+xml"/>\n${items.join('\n')}\n</channel></rss>\n`);
console.log(`ok: ${S.length} seções, ${keep.size} Pokémon, ${items.length} itens no feed`);
