// Gera as páginas de fora do index.html a partir do DATA:
//  - p/<nome>.html: página de verdade de cada Pokémon (texto pro Google: tipos, status, torneios, parceiros, sets, Team IDs)
//  - p/index.html: lista de todos os Pokémon com página
//  - v/<seção>.html e v/p/<nome>.html: links de compartilhar, que abrem o site direto (fora do Google)
//  - s/<seção>.html: página de verdade de cada seção do relatório (texto pro Google), com link pros Pokémon
//  - sitemap.xml (com lastmod), robots.txt e feed.xml
// Uso: node tools/build-share.js   (rodar na raiz do repositório depois de mudar o DATA)
const fs=require('fs'),path=require('path');
const ROOT='https://speedtiebr.com.br/';
// Versão das imagens das seções (og/<seção>.png). Suba quando refizer as imagens, senão WhatsApp e X mostram a antiga do cache.
const OGV='?v=3';
const dir=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const a=html.indexOf('const DATA='),b=html.indexOf('/* ================= fim do DATA');
if(a<0||b<0)throw new Error('Bloco DATA não encontrado');
const DATA=new Function(html.slice(a,b)+';return DATA;')();
const DEX=JSON.parse(fs.readFileSync(path.join(dir,'dex.json'),'utf8'));
const TYm=html.match(/const TY=(\{[^\n]*?\});/);if(!TYm)throw new Error('TY não encontrado no index.html');
const TY=new Function('return '+TYm[1])();
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const base=n=>n.replace(/^Mega /,'').replace(/ [XYZ]$/,'');
const slug=n=>base(n).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const key=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
const FORM=n=>n.replace(/ \([MF]\)$/,'').replace(/-(Eternal|Droopy|Curly|Stretchy)$/,'');
const NICE={'Arcanine-Hisui':'Arcanine de Hisui','Ninetales-Alola':'Ninetales de Alola','Indeedee-F':'Indeedee','Kommo-o':'Kommo-o'};
const nice=n=>{const b=base(n);return n.replace(b,NICE[b]||b)};
// mesmo cálculo do index.html (pid e dex)
const pid=n=>{let b=n.startsWith('Mega ')?n.slice(5):n;const suf=(b.match(/ ([XYZ])$/)||[])[1];b=b.replace(/ [XYZ]$/,'');let i=b.toLowerCase().replace(/[^a-z0-9]/g,'');if(i==='floette')i='floetteeternal';if(n.startsWith('Mega '))i=(i==='floetteeternal'?'floette':i)+'mega'+(suf?suf.toLowerCase():'');return i};
const serebii=b=>'https://serebii.net/pokedex-champions/'+(b==='Kommo-o'?'kommo-o':b==='Porygon-Z'?'porygon-z':b.split('-')[0]).toLowerCase().replace(/[^a-z0-9-]/g,'');
const SPR='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/';
const reg=DATA.reg||'';
const [dd,mm,yy]=DATA.date.split('/').map(Number);
const iso=`${yy}-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
// torneio com extra:true sai na página de torneios, mas fica fora da conta da tier list e das páginas de Pokémon
const EVS=DATA.events.filter(e=>!e.extra),all=EVS.flatMap(e=>e.teams);
const cnt={};all.forEach(t=>t[4].forEach(m=>{const k=base(m);cnt[k]=(cnt[k]||0)+1}));
const PAIR={};all.forEach(t=>{const bs=[...new Set(t[4].map(base))];bs.forEach(x=>{PAIR[x]=PAIR[x]||{};bs.forEach(y=>{if(x!==y)PAIR[x][y]=(PAIR[x][y]||0)+1})})});
const rel=file=>path.relative(dir,file).split(path.sep).join('/');
const write=(file,txt)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,txt)};

// ---------- páginas que só redirecionam (s/ por enquanto, e v/ pra compartilhar) ----------
const redirect=(file,title,desc,img,target,canon,noindex)=>{const up='../'.repeat(rel(file).split('/').length-1);write(file,`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex?'\n<meta name="robots" content="noindex,follow">':''}${canon?`\n<link rel="canonical" href="${ROOT}${canon}">`:''}
<meta property="og:type" content="website"><meta property="og:site_name" content="Speed Tie BR"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ROOT}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${ROOT}${rel(file)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ROOT}${img}">
<meta http-equiv="refresh" content="0;url=${up}${target}"><script>location.replace('${up}${target}')</script>
<style>body{font:18px system-ui,sans-serif;background:#0d0d10;color:#fff;display:grid;place-items:center;min-height:90vh;text-align:center}a{color:#ff5a66}</style>
</head><body><p>${esc(desc)}<br><a href="${up}${target}">Abrir no site do Speed Tie BR</a></p></body></html>
`)};

// ---------- seções ----------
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
const urls=[[ROOT,iso]];
S.forEach(([id,t,d])=>{const img=fs.existsSync(path.join(dir,'og',id+'.png'))?'og/'+id+'.png'+OGV:'og.png?v=2';
redirect(path.join(dir,'v',id+'.html'),`${t} | Speed Tie BR`,d,img,'#'+id,'s/'+id+'.html',true);
urls.push([ROOT+'s/'+id+'.html',iso])});

// ---------- Pokémon ----------
const STAT=['HP','Ataque','Defesa','Atq. Esp.','Def. Esp.','Velocidade'];
const CSS=`@font-face{font-family:'Archivo Black';src:url(../fonts/archivo-black.woff2) format('woff2');font-display:swap}:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#0b0d12;color:#f2f2f5}
a{color:#ff7a84}header{background:#0b0d12;border-bottom:1px solid #232838}.w{max-width:760px;margin:0 auto;padding:0 16px}
.top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:12px 16px}.logo{font:400 18px 'Archivo Black',system-ui,sans-serif;color:#fff;text-decoration:none;display:inline-block;padding:8px 0}
nav{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px}nav a{color:#c9c9d3;text-decoration:none;display:inline-block;padding:9px 2px}nav a:hover{color:#fff}
.upd{color:#9a9aa6;font-size:14px;margin:18px 0 0}h1{font:400 30px/1.1 'Archivo Black',system-ui,sans-serif;margin:4px 0 14px}h2{font:400 21px/1.2 'Archivo Black',system-ui,sans-serif;margin:30px 0 10px;color:#fff}
.hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.hero img{width:96px;height:96px;background:#1d48a8;border-radius:20px}
.lead{font-size:17px;margin:0}.note{background:#2a2412;padding:12px 16px;border-radius:16px}
.chip{display:inline-block;padding:1px 10px;border-radius:99px;color:#fff;font-size:14px;font-weight:600;margin-right:4px;text-shadow:0 1px 1px #0006}
.forms{display:grid;gap:12px}.form{background:#151821;border:1px solid #232838;border-radius:20px;padding:14px 16px}.form h3{margin:0 0 6px;font-size:17px}
table{border-collapse:collapse;width:100%;font-size:15px;margin-top:8px}td,th{padding:3px 6px;text-align:left;border-bottom:1px solid #232838}td.n{text-align:right;font-variant-numeric:tabular-nums;width:3.5em}td.b{width:55%}
.bar{height:8px;border-radius:4px;background:#3d8bff;min-width:2px}ul{padding-left:20px}li{margin:3px 0;text-wrap:pretty}li>a{display:inline-block;padding:3px 0}p{text-wrap:pretty}
a:focus-visible{outline:3px solid #ffd23f;outline-offset:2px;border-radius:4px}.skip{position:absolute;left:12px;top:-80px;background:#fff;color:#000;font-weight:700;padding:10px 16px;border-radius:99px;text-decoration:none;z-index:9}.skip:focus{top:12px}main:focus{outline:none}
.sets{display:grid;gap:12px}.set{background:#151821;border:1px solid #232838;border-radius:20px;padding:14px 16px}.set h3{margin:0 0 4px;font-size:16px}
.set p{margin:2px 0;font-size:15px;color:#d8d8e0}.set small{color:#9a9aa6}.code{font:700 17px ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px;background:#000;padding:2px 10px;border-radius:8px}
.btn{display:inline-block;margin:28px 0 8px;background:#d7000f;color:#fff;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:99px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;padding:0;list-style:none}.grid li{background:#151821;border:1px solid #232838;border-radius:16px;padding:10px 12px}
.grid a{text-decoration:none;color:#fff;font-weight:600}.grid small{display:block;color:#9a9aa6}footer{margin:36px 0 0;padding:16px 0 28px;border-top:1px solid #232838;color:#9a9aa6;font-size:14px}`;
const shell=({file,title,desc,h1,body,canon,img,ld})=>{const up='../'.repeat(rel(file).split('/').length-1);write(file,`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${ROOT}${canon}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Speed Tie BR"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ROOT}${img||'og.png?v=2'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${ROOT}${canon}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ROOT}${img||'og.png?v=2'}">
<link rel="icon" href="${up}icons/icon-192.png">
<script type="application/ld+json">${JSON.stringify(Object.assign({'@context':'https://schema.org','@type':'Article',headline:h1,description:desc,inLanguage:'pt-BR',dateModified:iso,author:{'@type':'Person',name:'Lucas',url:ROOT},publisher:{'@type':'Organization',name:'Speed Tie BR',url:ROOT},mainEntityOfPage:ROOT+canon},ld||{})).replace(/</g,'\\u003c')}</script>
<style>${CSS}</style>
</head><body>
<a class="skip" href="#conteudo">Pular pro conteúdo</a>
<header><div class="w top"><a class="logo" href="${up}">Speed Tie BR</a><nav><a href="${up}?p=meta">Meta</a><a href="${up}?p=torneios">Torneios</a><a href="${up}?p=jogar">Jogar</a><a href="${up}p/">Pokémon</a></nav></div></header>
<main class="w" id="conteudo" tabindex="-1">
<p class="upd">Atualizado em ${esc(DATA.date)} · ${esc(reg)}</p>
<h1>${esc(h1)}</h1>
${body}
</main>
<footer class="w">Dado de torneio vem com a fonte do lado. Análise completa, calculadora e testador no <a href="${up}">site do Speed Tie BR</a>.</footer>
</body></html>
`)};
const ink=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(c||'').trim());if(!m)return'#fff';const L=[0,2,4].map(i=>{const v=parseInt(m[1].substr(i,2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});const l=.2126*L[0]+.7152*L[1]+.0722*L[2];return (l+.05)/.0549>1.05/(l+.05)?'#141414':'#fff'};
const chip=t=>TY[t]?`<span class="chip" style="background:${TY[t][1]};color:${ink(TY[t][1])}${ink(TY[t][1])==='#fff'?'':';text-shadow:none'}">${esc(TY[t][0])}</span>`:'';
const evById=Object.fromEntries(DATA.events.map(e=>[e.id,e]));
const srcOf=e=>(e.story.match(/href="([^"]+)"/)||[])[1]||'';
const ord=n=>n+'º';
const newsOf=k=>((DATA.md&&DATA.md.news)||[]).filter(n=>base(n[0])===k);
const pslug=new Set();
const pokePage=(k,{gone}={})=>{const s=slug(k);if(!s)return null;pslug.add(s);
const c=gone?0:(cnt[k]||0),news=newsOf(k);
const tids=gone?[]:((DATA.ids&&DATA.ids.mdplay)||[]).filter(d=>(d.m||[]).some(m=>base(m)===k));
// formas usadas (Mega primeiro se for a mais usada) + a forma das novidades
const fc={};if(!gone)all.forEach(t=>t[4].forEach(m=>{if(base(m)===k)fc[m]=(fc[m]||0)+1}));news.forEach(n=>{if(!(n[0] in fc))fc[n[0]]=0});
if(!Object.keys(fc).length)fc[k]=0;
const forms=Object.keys(fc).sort((x,y)=>fc[y]-fc[x]);
const main=forms[0];const de=DEX[pid(main)]||DEX[pid(k)];
const img=de&&de[3]?`<img src="${SPR}${de[3]}.png" alt="${esc(nice(main))}" width="96" height="96" loading="lazy" referrerpolicy="no-referrer">`:'';
const title=`${nice(k)} no meta VGC | Speed Tie BR`;
const desc=c?`${nice(k)} tá em ${c} de ${all.length} times de top 8 dos maiores torneios (${DATA.statsReg||reg}). Sets, parceiros, Team IDs, tipos e status.`:`${nice(k)} no Pokémon Champions: tipos, status base e se ele aparece no meta VGC.`;
let B=`<div class="hero">${img}<p class="lead">`;
if(c)B+=`Tá em <b>${c} de ${all.length}</b> times de top 8 dos maiores torneios (${esc(DATA.statsReg||reg)}).`;
else if(news.length)B+=`Chegou na M-D e ainda não apareceu no top 8 dos torneios que o site acompanha.`;
else if(tids.length)B+=`Não aparece no top 8 dos torneios da ${esc(reg)}, mas tá em Team ID pra jogar (lá embaixo).`;
else B+=`Não aparece no top 8 dos torneios da ${esc(reg)}. A página fica aqui pra link antigo não quebrar.`;
B+=` <a href="${serebii(k)}" target="_blank" rel="noopener">Ver na Serebii</a></p></div>`;
news.forEach(n=>{B+=`<p class="note"><b>${esc(nice(n[0]))}:</b> ${esc(n[1])}</p>`});
// tipos e status
B+=`<h2>Tipos e status base</h2><div class="forms">`;
forms.forEach(f=>{const d=DEX[pid(f)];if(!d)return;if(!d[1]){B+=`<div class="form"><h3>${esc(nice(f))}</h3>${(d[0]||[]).map(chip).join('')}<p style="margin:8px 0 0;font-size:15px">Status base ainda sem fonte confirmada.</p></div>`;return}const tot=d[1].reduce((x,y)=>x+y,0);
B+=`<div class="form"><h3>${esc(nice(f))}${fc[f]&&forms.length>1?` <small style="color:#9a9aa6;font-weight:400">· ${fc[f]} ${fc[f]>1?'times':'time'}</small>`:''}</h3>${d[0].map(chip).join('')}<table>${d[1].map((v,i)=>`<tr><th>${STAT[i]}</th><td class="n">${v}</td><td class="b"><div class="bar" style="width:${Math.min(100,Math.round(v/2))}%"></div></td></tr>`).join('')}<tr><th>Total</th><td class="n"><b>${tot}</b></td><td></td></tr></table>${d[2]&&d[2].length?`<p style="margin:8px 0 0;font-size:15px">Habilidades: ${d[2].map(esc).join(', ')}</p>`:''}</div>`});
B+=`</div>`;
if(c){
// torneios
const per=EVS.map(e=>{const ts=e.teams.filter(t=>t[4].some(m=>base(m)===k));return ts.length?`<li><a href="${esc(srcOf(e))}" target="_blank" rel="noopener">${esc(e.name)}</a> (${esc(e.meta[0])}): ${ts.map(t=>`${esc(t[1])} (${ord(t[0])})`).join(', ')}</li>`:''}).filter(Boolean);
B+=`<h2>Em quais torneios</h2><ul>${per.join('')}</ul>`;
// parceiros
const pr=Object.entries(PAIR[k]||{}).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,8);
if(pr.length)B+=`<h2>Parceiros mais comuns</h2><p style="margin:0 0 6px;color:#c9c9d3;font-size:15px">Quantos dos ${c} times dele também levam esse Pokémon.</p><ul>${pr.map(([m,v])=>`<li><a href="${slug(m)}.html">${esc(nice(m))}</a>: ${v} de ${c}</li>`).join('')}</ul>`;
// sets
const sets=[];EVS.forEach(e=>e.teams.forEach((t,ti)=>{const i=t[4].findIndex(m=>base(m)===k);if(i<0)return;const S=(DATA.sets[e.id]||[])[ti];if(!S)return;
let x=S.find(z=>key(FORM(z[0]))===key(FORM(base(t[4][i]))));if(!x)x=S[i];if(!x)return;sets.push({e,t,x,mon:t[4][i]})}));
if(sets.length)B+=`<h2>Sets dos times de top 8</h2><div class="sets">${sets.map(({e,t,x,mon})=>`<div class="set"><h3>${ord(t[0])} · ${esc(t[1])} <small>· ${esc(e.name)}</small></h3><p><b>${esc(nice(mon))}</b>${x[1]?` @ ${esc(x[1])}`:''}</p><p>Habilidade: ${esc(x[2]||'?')} · Natureza: ${esc(x[3]||'?')}</p><p>Golpes: ${(x[4]||[]).map(esc).join(', ')}</p><small>Time: ${t[4].map(m=>base(m)===k?esc(nice(m)):`<a href="${slug(m)}.html">${esc(nice(m))}</a>`).join(', ')} · <a href="${esc(srcOf(e))}" target="_blank" rel="noopener">fonte</a></small></div>`).join('')}</div>`;
}
// Team IDs (vale até pra quem não tá no top 8)
if(tids.length)B+=`<h2>Team IDs com ${esc(nice(k))}</h2><div class="sets">${tids.map(d=>`<div class="set"><h3>${esc(d.t)}</h3>${d.c?`<p>Team ID: <span class="code">${esc(d.c)}</span></p>`:''}${d.r?`<p>${esc(d.r)}</p>`:''}<small>${(d.m||[]).map(m=>base(m)===k?esc(nice(m)):`<a href="${slug(m)}.html">${esc(nice(m))}</a>`).join(', ')}${d.u?` · <a href="${esc(d.u)}" target="_blank" rel="noopener">fonte original</a>`:''}${(d.src||[]).map(z=>` · <a href="${esc(z[1])}" target="_blank" rel="noopener">${esc(z[0])}</a>`).join('')}</small></div>`).join('')}</div>`;
B+=`<a class="btn" href="../#pokemon=${encodeURIComponent(k)}">Abrir no site completo (calculadora, velocidade, testador)</a>`;
shell({file:path.join(dir,'p',s+'.html'),title,desc,h1:`${nice(k)} no meta VGC`,body:B,canon:'p/'+s+'.html',ld:{about:{'@type':'Thing',name:nice(k)}}});
redirect(path.join(dir,'v','p',s+'.html'),title,desc,'og.png?v=2','#pokemon='+encodeURIComponent(k),'p/'+s+'.html',true);
urls.push([ROOT+'p/'+s+'.html',iso]);
return {k,s,c,news:news.length>0,tid:tids.length>0,gone:!!gone}};
const mons=new Set(Object.keys(cnt));((DATA.md&&DATA.md.news)||[]).forEach(n=>mons.add(base(n[0])));((DATA.ids&&DATA.ids.mdplay)||[]).forEach(d=>(d.m||[]).forEach(m=>mons.add(base(m))));
const made=[...mons].map(k=>pokePage(k)).filter(Boolean);
// Pokémon que saiu do meta: a página antiga continua existindo, com aviso e sem sets velhos
const REV=Object.fromEntries(Object.entries(NICE).map(([x,y])=>[y,x]));
fs.readdirSync(path.join(dir,'p')).filter(f=>/\.html$/.test(f)&&f!=='index.html'&&!pslug.has(f.slice(0,-5))).forEach(f=>{
const t=(fs.readFileSync(path.join(dir,'p',f),'utf8').match(/<title>(.+?) no meta VGC/)||[])[1];if(!t)return;
const k=[REV[t],t].find(x=>x&&slug(x)===f.slice(0,-5));if(!k){console.warn('pulei p/'+f+' (nome não bate: '+t+')');return}
const r=pokePage(k,{gone:true});if(r)made.push(r)});
// índice
const live=made.filter(m=>!m.gone).sort((x,y)=>y.c-x.c||x.k.localeCompare(y.k)),gone=made.filter(m=>m.gone).sort((x,y)=>x.k.localeCompare(y.k));
const li=m=>`<li><a href="${m.s}.html">${esc(nice(m.k))}</a><small>${m.c?`${m.c} de ${all.length} times`:m.news?'novo na M-D':m.tid?'em Team ID':'fora do top 8'}</small></li>`;
shell({file:path.join(dir,'p','index.html'),title:'Pokémon do meta VGC | Speed Tie BR',desc:`Todos os Pokémon do meta de Pokémon Champions (${reg}): quantos times de top 8 usam, sets, parceiros e Team IDs.`,h1:'Pokémon do meta VGC',canon:'p/',
body:`<p class="lead">Ordem: quem mais aparece nos ${all.length} times de top 8 dos maiores torneios (${esc(DATA.statsReg||reg)}). Toca no nome pra ver sets, parceiros e Team IDs.</p><ul class="grid" style="margin-top:16px">${live.map(li).join('')}</ul>${gone.length?`<h2>Fora do top 8 da ${esc(reg)}</h2><ul class="grid">${gone.map(li).join('')}</ul>`:''}<a class="btn" href="../">Abrir o site completo</a>`});
urls.splice(1,0,[ROOT+'p/',iso]);

// ---------- páginas de seção (s/): texto de verdade, tirado do DATA ----------
const pct=v=>String(Math.round(v*10)/10).replace('.',',')+'%';
const ml=m=>pslug.has(slug(m))?`<a href="../p/${slug(m)}.html">${esc(nice(m))}</a>`:esc(nice(m)); // Pokémon com link pra página dele
const mlist=ms=>ms.map(ml).join(', ');
const tyText=t=>esc(t).replace(/\{([a-z]+)\}/g,(x,k)=>TY[k]?TY[k][0]:x); // {ground} → Terra
const ul=xs=>`<ul>${xs.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const box=x=>`<div class="set">${x}</div>`;
const facts=fs=>ul(fs.map(f=>`<b>${esc(f[0])}</b>: ${esc(f[1])}`));
const lead=t=>`<p class="lead">${esc(t)}</p>`;
const archCnt={};all.forEach(t=>archCnt[t[3]]=(archCnt[t[3]]||0)+1);
const teamLine=(t,extra)=>`<h3>${ord(t[0])} · ${esc(t[1])}${extra?` <small>· ${extra}</small>`:''}</h3><p>${mlist(t[4])}</p>`;
const SEC={
resumo:()=>lead(DATA.sub.replace(/\*/g,''))+`<h2>Os 5 pontos</h2><div class="sets">${DATA.tldr.map(x=>box(`<h3>${esc(x[0])}</h3><p>${esc(x[1])}</p>`)).join('')}</div>`+(DATA.stats&&DATA.stats.length?`<h2>Em números</h2>${facts(DATA.stats)}`:''),
// mesmos cortes da tier list do index.html (const tiers=..., S 25% / A 15% / B 7,5% / C a partir de 2 times): mudou lá, muda aqui
tiers:()=>{const NT=all.length,lo=f=>Math.max(2,Math.ceil(f*NT-1e-9));const T=[['S',lo(.25),999],['A',lo(.15),lo(.25)-1],['B',lo(.075),lo(.15)-1],['C',2,lo(.075)-1]];
return lead(DATA.tierNote)+T.map(([t,a,b])=>{const ms=Object.entries(cnt).filter(([,v])=>v>=a&&v<=b).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]));return ms.length?`<h2>Tier ${t}</h2>${ul(ms.map(([m,v])=>`${ml(m)}: ${v} de ${NT} times (${Math.round(v/NT*100)}%)`))}`:''}).join('')},
mudou:()=>{const C=DATA.changes;if(!C)return'';const nowN=all.length,prevN=C.prevTeams;const ks=new Set([...Object.keys(cnt),...Object.keys(C.prev)]);
const R=[...ks].map(k=>{const a=(C.prev[k]||0)/prevN*100,b=(cnt[k]||0)/nowN*100;return {k,a,b,d:b-a,isNew:!C.prev[k]&&cnt[k],gone:C.prev[k]&&!cnt[k]}});
const f=v=>Math.round(v)+'%',row=r=>`${ml(r.k)}: ${f(r.a)} → ${f(r.b)} dos times de top 8`;
const up=R.filter(r=>r.d>=4&&!r.isNew).sort((x,y)=>y.d-x.d).slice(0,6),dn=R.filter(r=>r.d<=-4&&!r.gone).sort((x,y)=>x.d-y.d).slice(0,6),nw=R.filter(r=>r.isNew).sort((x,y)=>y.b-x.b).slice(0,6);
const sec=(t,l,e)=>`<h2>${t}</h2>${l.length?ul(l.map(row)):`<p>${e}</p>`}`;
return lead(C.label)+sec('Subiram',up,'Ninguém subiu muito.')+sec('Caíram',dn,'Ninguém caiu muito.')+sec('Chegaram no top 8',nw,'Ninguém novo no top 8.')},
md:()=>{const M=DATA.md||{};return `<h2>${esc(M.title||'')}</h2>`+lead(M.lead||'')+(M.facts?facts(M.facts):'')+(M.news&&M.news.length?`<h2>As novidades</h2>${M.newNote?`<p>${esc(M.newNote.replace(/ Toca no emblema[^.]*\./,''))}</p>`:''}${ul(M.news.map(n=>`<b>${ml(n[0])}</b>: ${esc(n[1])}`))}`:'')},
uso:()=>(DATA.usageSets||[]).map(s=>`<h2>${esc(s.label)}</h2><p>${esc(s.note)}</p><ol>${s.rows.map(r=>`<li>${ml(r[0])}: ${pct(r[1])}</li>`).join('')}</ol>`).join(''),
megas:()=>{const mc={};all.forEach(t=>t[4].filter(m=>/^Mega /.test(m)).forEach(m=>mc[m]=(mc[m]||0)+1));
return lead(DATA.megaNote)+(Object.keys(mc).length?`<h2>Pedras levadas no top 8</h2>${ul(Object.entries(mc).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([m,v])=>`${ml(m)}: ${v} de ${all.length} times`))}`:'')+(DATA.zmegas&&DATA.zmegas.length?`<h2>As Megas novas</h2><div class="sets">${DATA.zmegas.map(z=>box(`<h3>${ml(z[0])} · ${esc(z[1])}</h3><p>${esc(z[2])}</p>`)).join('')}</div>`:'')+`<p style="margin-top:20px">Ameaça da vez: <a href="ameaca.html">${esc(nice(DATA.spotlight.mon))}</a>.</p>`},
ameaca:()=>{const p=DATA.spotlight;return `<h2>${ml(p.mon)}</h2>`+lead(p.why)+`<h2>Status base</h2><table>${p.stats.map(([k,v])=>`<tr><th>${esc(k)}</th><td class="n">${v}</td><td class="b"><div class="bar" style="width:${Math.min(100,Math.round(v/1.8))}%"></div></td></tr>`).join('')}</table>`+
(p.set?`<h2>${esc(p.setLabel||'Set')}</h2>${box(`<p>Item: ${esc(p.set.item)}</p><p>Habilidade: ${esc(p.set.ability)}</p><p>Golpes: ${p.set.moves.map(esc).join(', ')}</p>`)}`:'')+
(p.partners&&p.partners.length?`<h2>Parceiros</h2><p>${mlist(p.partners)}</p>`:'')+(p.beat&&p.beat.length?`<h2>Como vencer</h2>${ul(p.beat.map(tyText))}`:'')},
torneios:()=>(DATA.champions&&DATA.champions.length?`<h2>Campeões</h2>${ul(DATA.champions.map(c=>`<b>${esc(c[1])}</b> (${esc(c[0])}) · ${esc(c[2])}: ${mlist(c[3])}`))}`:'')+
DATA.events.map(e=>`<h2>${esc(e.name)}</h2><p>${e.meta.map(esc).join(' · ')}${srcOf(e)?` · <a href="${esc(srcOf(e))}" target="_blank" rel="noopener">resultado completo</a>`:''}</p><div class="sets">${e.teams.map(t=>box(teamLine(t,esc((DATA.arch[t[3]]||[])[0]||'')))).join('')}</div>`).join(''),
teamids:()=>{const I=DATA.ids||{};return (I.alert?`<p class="note"><b>${esc(I.alert[0])}:</b> ${esc(I.alert[1])}</p>`:'')+(I.how&&I.how.length?`<h2>Como usar um Team ID</h2><ol>${I.how.map(h=>`<li>${esc(h)}</li>`).join('')}</ol>`:'')+
(I.mdNote?`<p>${esc(I.mdNote.replace(/ Todo time do Top 8[^.]*\.[^.]*\./,''))}</p>`:'')+`<h2>Times pra jogar</h2><div class="sets">${(I.mdplay||[]).map(d=>box(`<h3>${esc(d.t)}</h3>${d.c?`<p>Team ID: <span class="code">${esc(d.c)}</span></p>`:''}${d.r?`<p>${esc(d.r)}</p>`:''}<small>${mlist(d.m||[])}${d.u?` · <a href="${esc(d.u)}" target="_blank" rel="noopener">fonte original</a>`:''}${(d.src||[]).map(z=>` · <a href="${esc(z[1])}" target="_blank" rel="noopener">${esc(z[0])}</a>`).join('')}</small>`)).join('')}</div>`},
testador:()=>lead('Cola o time no formato do Showdown e o site mostra as fraquezas dele contra o meta do VGC: quem bate super efetivo, quem é mais rápido e quais arquétipos dão mais trabalho. Nada sai do seu navegador.')+`<p>O testador é ferramenta, então roda no site completo. Toca no botão aqui embaixo.</p>`,
estilos:()=>{const ks=Object.keys(DATA.arch).sort((a,b)=>(archCnt[b]||0)-(archCnt[a]||0));
let x=lead(DATA.archNote||'')+ks.map(k=>{const a=DATA.arch[k];return `<h2>${esc(a[0])}</h2><p><b>${archCnt[k]||0} de ${all.length} times de top 8.</b> ${esc(a[2])}</p><p>Peças-chave: ${mlist(a[3])}</p><p>${esc(a[4])}</p>${a[5]&&a[5].length?`<h3>Como vencer</h3>${ul(a[5].map(tyText))}`:''}`}).join('');
const H=DATA.heatran;if(H)x+=`<h2>${esc(H.title)}</h2>${lead(H.lead)}<div class="sets">${H.rows.map(r=>box(`<h3>${esc(r[0])}</h3><p>${tyText(r[1])}</p>`)).join('')}</div>${H.note?`<p><small>${esc(H.note)}</small></p>`:''}`;return x},
agenda:()=>`<h2>Próximos torneios oficiais</h2>${ul((DATA.upcoming||[]).map(u=>`<b>${esc(u[0])}</b> · ${u[3]?'<b>':''}${esc(u[1])}${u[3]?'</b>':''}: ${esc(u[2])}`))}`+(DATA.agendaNote?`<p>${esc(DATA.agendaNote)}</p>`:''),
brasil:()=>{const B=DATA.br||{};return lead(B.lead||'')+(B.facts?facts(B.facts):'')+(B.teams&&B.teams.length?`<h2>Os times dos brasileiros</h2><div class="sets">${B.teams.map(t=>box(teamLine(t,esc(t[2]))+(t[5]||[]).map(s=>`<p><b>${esc(nice(s[0]))}</b>${s[1]?` @ ${esc(s[1])}`:''} · ${esc(s[2]||'')} · ${esc(s[3]||'')}: ${(s[4]||[]).map(esc).join(', ')}</p>`).join(''))).join('')}</div>`:'')}
};
S.forEach(([id,t,d])=>{const img=fs.existsSync(path.join(dir,'og',id+'.png'))?'og/'+id+'.png'+OGV:'og.png?v=2';
const body=(SEC[id]?SEC[id]():lead(d))+`<a class="btn" href="../#${id}">Abrir essa parte no site completo</a>`+
`<h2>Outras partes do relatório</h2><p>${S.filter(z=>z[0]!==id).map(z=>`<a href="${z[0]}.html">${esc(z[1])}</a>`).join(' · ')}</p>`;
shell({file:path.join(dir,'s',id+'.html'),title:`${t} | Speed Tie BR`,desc:d,h1:t,body,canon:'s/'+id+'.html',img})});
// sitemap
write(path.join(dir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u,d])=>`<url><loc>${esc(u)}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write(path.join(dir,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${ROOT}sitemap.xml\n`);
// feed RSS: um item por relatório, identificado pela data
const fp=path.join(dir,'feed.xml');let items=[];
if(fs.existsSync(fp)){const old=fs.readFileSync(fp,'utf8');items=[...old.matchAll(/<item>[\s\S]*?<\/item>/g)].map(m=>m[0]).map(i=>i.split('https://spacecowboy7474.github.io/speedtiebr-meta/').join(ROOT))}
const pub=new Date(Date.UTC(yy,mm-1,dd,15)).toUTCString();
const guid=`speedtiebr-${iso}`;
const title=DATA.title.replace(/\*/g,'');
const item=`<item><title>${esc(title)} · ${esc(DATA.date)}</title><link>${ROOT}#mudou</link><guid isPermaLink="false">${guid}</guid><pubDate>${pub}</pubDate><description>${esc(DATA.sub)}</description></item>`;
items=items.filter(i=>!i.includes(`>${guid}<`));items.unshift(item);items=items.slice(0,30);
write(fp,`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>Speed Tie BR · Meta de Pokémon Champions</title><link>${ROOT}</link><description>Relatório de meta do VGC de Pokémon Champions, atualizado depois de cada torneio grande.</description><language>pt-br</language><atom:link href="${ROOT}feed.xml" rel="self" type="application/rss+xml"/>\n${items.join('\n')}\n</channel></rss>\n`);
console.log(`ok: ${S.length} seções, ${live.length} Pokémon no meta + ${gone.length} fora, ${items.length} itens no feed`);
