const $=id=>document.getElementById(id);
function read(k){try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:[]}catch{return []}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let fav=read('magic.public.favorites'),seen=read('magic.public.seen'),lastQuery='';
const disk=new Map();for(const t of [...MagicCatalog,...(globalThis.MagicImported||[])]){const k=MagicPublic.key(t);const old=disk.get(k);disk.set(k,old&&t.mbid?{...t,tags:[...new Set([...(t.tags||[]),...(old.tags||[])])],contextEvidence:t.contextEvidence||old.contextEvidence}:t)}
const catalog=[...disk.values()];
$('catalog-status').textContent=catalog.length+' faixas · '+new Set(catalog.map(t=>t.artist)).size+' artistas · '+catalog.filter(t=>t.verified).length+' com dados factuais conferidos';
function render(rows){$('results').replaceChildren();for(const t of rows){
 const li=document.createElement('li'),name=document.createElement('strong'),meta=document.createElement('small'),b=document.createElement('button');
 name.textContent=t.artist+' — '+t.title;
 meta.textContent=t.genre+' · '+(t.verified?'Metadados conferidos':'Candidato não verificado')+((t.tags||[]).length?' · contexto editorial':'');
 b.textContent=fav.some(x=>MagicPublic.key(x)===MagicPublic.key(t))?'Remover favorito':'Favoritar';
 b.onclick=()=>{const k=MagicPublic.key(t);fav=fav.some(x=>MagicPublic.key(x)===k)?fav.filter(x=>MagicPublic.key(x)!==k):[...fav,t];save('magic.public.favorites',fav);render(rows)};
 li.append(name,meta,b);
 if(t.sourceUrl&&/^https:\/\/(musicbrainz\.org|cryochamber\.bandcamp\.com)\//.test(t.sourceUrl)){const a=document.createElement('a');a.href=t.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Fonte';li.append(a)}
 $('results').append(li);
}}
function discover(){lastQuery=$('q').value.trim();const rows=MagicPublic.search(lastQuery,catalog,seen);render(rows);seen=[...new Set([...seen,...rows.map(MagicPublic.key)])];save('magic.public.seen',seen);$('status').textContent=rows.length?rows.length+' de 15 descobertas · '+(rows.length<15?'catálogo compatível limitado':'nova rodada disponível'):'Sem novas faixas compatíveis. Tente outra busca ou reinicie o histórico.';}
$('search').onsubmit=e=>{e.preventDefault();discover()};
$('next').onclick=()=>{if(lastQuery){$('q').value=lastQuery;discover()}};
$('saved').onclick=()=>{render(fav);$('status').textContent=fav.length+' favoritos'};
$('clear').onclick=()=>{render([]);$('status').textContent='Resultados limpos. Favoritos e histórico preservados.'};
$('reset').onclick=()=>{if(confirm('Reiniciar apenas o histórico de descobertas?')){seen=[];save('magic.public.seen',seen);$('status').textContent='Histórico reiniciado. Favoritos preservados.'}};
