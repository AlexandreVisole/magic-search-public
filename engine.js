(function(){
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const taxonomy={
'dark ambient':['dark ambient','ambient sombrio'],'ambient':['ambient','ambiental'],'drone':['drone'],'space ambient':['space ambient'],'sleep ambient':['sleep ambient'],'classic rock':['classic rock','rock classico'],'progressive rock':['progressive rock','rock progressivo'],'hard rock':['hard rock'],'psychedelic rock':['psychedelic rock','rock psicodelico'],'alternative rock':['alternative rock','rock alternativo'],'indie rock':['indie rock'],'post-rock':['post rock','post-rock'],'folk rock':['folk rock'],'blues rock':['blues rock'],'punk rock':['punk rock'],'heavy metal':['heavy metal','metal tradicional'],'progressive metal':['progressive metal','metal progressivo'],'groove metal':['groove metal'],'death metal':['death metal'],'technical death metal':['technical death metal','death metal tecnico'],'melodic death metal':['melodic death metal','death metal melodico'],'thrash metal':['thrash metal'],'black metal':['black metal'],'doom metal':['doom metal'],'sludge metal':['sludge metal'],'post-metal':['post metal','post-metal'],'power metal':['power metal'],'symphonic metal':['symphonic metal','metal sinfonico'],'metalcore':['metalcore'],'jazz':['jazz'],'cool jazz':['cool jazz'],'modal jazz':['modal jazz'],'smooth jazz':['smooth jazz'],'bebop':['bebop'],'hard bop':['hard bop'],'free jazz':['free jazz'],'jazz fusion':['jazz fusion','fusion jazz'],'vocal jazz':['vocal jazz'],'bossa nova':['bossa nova'],'blues':['blues'],'soul':['soul'],'funk':['funk'],'hip hop':['hip hop','hip-hop','rap'],'trip hop':['trip hop','trip-hop'],'downtempo':['downtempo'],'electronica':['electronica','eletronica'],'techno':['techno'],'house':['house'],'classical':['classical','musica classica'],'minimalism':['minimalism','minimalismo']};
const aliases=Object.entries(taxonomy).flatMap(([g,a])=>a.map(v=>[g,v])).sort((a,b)=>b[1].length-a[1].length);
const has=(s,p)=>(' '+s.replace(/[^a-z0-9 -]/g,' ')+' ').includes(' '+p+' ');
const key=t=>norm(t.artist)+'|'+norm(t.title);
const legacy=t=>t.artist+'|'+t.title;
const genres=t=>[t.genre,...(t.genres||[])].map(norm);
const related={gojira:['progressive metal','groove metal','technical death metal','death metal','sludge metal','post-metal']};
function parse(q){q=norm(q);const sim=q.match(/(?:parecid[ao]s? com|similar(?:es)? a|no estilo de)\s+(.+)/);const artist=sim?.[1].trim();const genre=aliases.find(([,v])=>has(q,v))?.[0];let contexts=[];if(/\b(dormir|sono|sleep)\b/.test(q))contexts.push('sleep');if(/relax|calm[ao]/.test(q))contexts.push('relax');if(/trabalh|foco|estud/.test(q))contexts.push('focus');if(/underground|desconhecid|obscur/.test(q))contexts.push('underground');return {q,artist,genre,contexts};}
function search(q,rows,seen=[]){
 const p=parse(q);if(!p.q)return [];
 const blocked=new Set(seen.map(norm)), unique=new Set(), matches=[];
 const artistProfile=p.artist?rows.filter(t=>norm(t.artist)===p.artist).flatMap(genres):[];
 const similarity=related[p.artist]||artistProfile;
 for(const t of rows){if(!t||!t.title||!t.artist)continue;const k=key(t);if(blocked.has(norm(legacy(t)))||blocked.has(k)||unique.has(k))continue;
 const gs=genres(t),tags=t.tags||[];let score=t.verified?4:0;
 if(p.artist){if(norm(t.artist)===p.artist)continue;const direct=tags.includes(p.artist);if(!direct&&!gs.some(g=>similarity.includes(g)))continue;score+=direct?16:8;}
 else if(p.genre){if(!gs.includes(p.genre)&&!(p.genre==='jazz'&&gs.some(g=>g.endsWith(' jazz')||['bebop','hard bop','jazz fusion'].includes(g))))continue;score+=gs.includes(p.genre)?12:8;}
 else if(!p.contexts.length){if(!norm(t.artist+' '+t.title).includes(p.q))continue;score+=12;}
 if(!p.contexts.every(c=>tags.includes(c)))continue;
 if(p.contexts.some(c=>c==='sleep'||c==='relax')&&tags.some(c=>['aggressive','vocals','shrill','scary','upbeat'].includes(c)))continue;
 score+=p.contexts.length*10;unique.add(k);matches.push({t,score});
 }
 matches.sort((a,b)=>b.score-a.score||key(a.t).localeCompare(key(b.t)));
 // Diversidade por rodadas: um artista antes de repetir, sem sacrificar filtros.
 const groups=new Map();for(const {t} of matches){const a=norm(t.artist);if(!groups.has(a))groups.set(a,[]);groups.get(a).push(t);}
 const out=[];while(out.length<15&&groups.size){for(const [a,g] of groups){out.push(g.shift());if(!g.length)groups.delete(a);if(out.length===15)break;}}return out;
}
globalThis.MagicPublic={norm,key,parse,search,taxonomy};
})();
