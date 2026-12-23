const assert=require('node:assert/strict');
require('../engine.js');require('../catalog.js');require('../imported.js');
const M=globalThis.MagicPublic, rows=globalThis.MagicCatalog;
let count=0;function test(name,f){f();console.log('PASS',name);count++}
const cases=[
 ['Heavy metal underground','heavy metal','underground'],['Dark ambient para dormir','dark ambient','sleep'],
 ['Dark ambient relaxante','dark ambient','relax'],['Rock clássico para trabalhar','classic rock','focus'],
 ['Metal progressivo','progressive metal'],['Jazz para dormir','jazz','sleep'],['Jazz desconhecido','jazz','underground']
];
for(const [q,g,tag] of cases)test(q,()=>{const a=M.search(q,rows);assert(a.length>0);assert(a.every(t=>t.genre===g&&(!tag||t.tags.includes(tag))));console.log('  ',a.length,'faixas')});
test('Gojira',()=>{const a=M.search('Músicas parecidas com Gojira',rows);assert(a.length);assert(a.every(t=>t.artist!=='Gojira'&&(/metal/.test(t.genre))));});
test('contextos cumulativos e exclusões',()=>{const fixtures=[{artist:'A',title:'a',genre:'dark ambient',tags:['sleep','relax','vocals']},{artist:'B',title:'b',genre:'dark ambient',tags:['sleep']},{artist:'C',title:'c',genre:'dark ambient',tags:['sleep','relax']}];assert.deepEqual(M.search('dark ambient relaxante para dormir',fixtures).map(t=>t.artist),['C']);});
test('sem preenchimento aleatório',()=>assert.deepEqual(M.search('abracadabra',rows),[]));
test('histórico legado e normalizado',()=>{const a=M.search('dark ambient para dormir',rows);assert(!M.search('dark ambient para dormir',rows,[a[0].artist+'|'+a[0].title,...a.slice(1).map(M.key)]).length)});
test('10.000 registros sintéticos, 15 únicos e artistas diversos',()=>{const fake=Array.from({length:10000},(_,i)=>({artist:'Teste '+(i%1000),title:'Faixa '+i,genre:'jazz',tags:['sleep']}));const a=M.search('Jazz para dormir',fake);assert.equal(a.length,15);assert.equal(new Set(a.map(t=>t.artist)).size,15);assert.equal(new Set(a.map(M.key)).size,15);});
test('taxonomia',()=>assert.equal(Object.keys(M.taxonomy).length,50));
console.log(count,'testes passaram; não medem qualidade musical.');
