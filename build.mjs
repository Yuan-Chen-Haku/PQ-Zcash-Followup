import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
import {scanWorkspace,checkText} from './privacy.mjs';
scanWorkspace();
const read=f=>fs.readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f+'.json'));
const manifest=json('data/manifest'),book=json('data/chapters'),terms=json('data/glossary'),
 relations=json('data/relations'),claims=json('data/claims'),texts=json('history/text-changes'),ideas=json('history/claim-changes');
const {versions,published}=manifest;
const url=x=>{let u=new URL(x); assert(u.protocol==='https:'&&!u.username&&!u.password);return u};
const sha=x=>/^[a-f0-9]{40}$/.test(x);
const unique=rows=>assert.equal(rows.length,new Set(rows).size,'Duplicate identifier');
assert.equal(versions.at(-1).sha,published);
assert.equal(manifest.source,'zcash/pqzcash');
unique(versions.map(v=>v.sha)); unique(book.map(p=>p.url));
for(const v of versions)assert(sha(v.sha)&&Number.isInteger(v.pr)&&/^\d\d\.\d\d/.test(v.date)&&Number.isInteger(v.year));
book.forEach((p,i)=>{
 assert.equal(p.id,i);assert(p.url.startsWith('https://zcash.github.io/pqzcash/'));
 assert(p.quote&&p.translation&&p.en&&p.answer&&p.notes.length&&p.ask);
 assert(p.related.every(n=>book[n]&&n!==i));for(const l of p.links||[])url(l.url);
});
assert(terms.every(t=>t.length===6&&t[5].every(n=>book[n])));
assert(relations.every(([a,b,label,page])=>terms[a]&&terms[b]&&label&&book[page]));
for(const list of [texts,ideas,claims])unique(list.map(e=>e.id));
unique(ideas.map(e=>e.text));
for(const c of ideas)assert(claims.find(q=>q.id===c.key)&&texts.find(t=>t.id===c.text)&&c.reason&&c.limit&&c.now&&c.old);
const changes=texts.map((t,i)=>{
 assert.equal(t.i,i,'Append new event IDs, do not renumber existing bookmarks');
 const ver=versions[t.v];assert(t.v>0&&ver.sha===t.commit&&ver.pr===t.pr&&t.ids.every(n=>book[n]));
 assert.equal(t.source,'https://github.com/zcash/pqzcash/commit/'+t.commit);
 const o=ideas.find(x=>x.text===t.id);assert(Boolean(o)!==Boolean(t.annotation),'Expected one interpretation or a text-only annotation');
 return {...t,...(o||t.annotation),textId:t.id,textOnly:!o};
});
for(const c of claims){
 const seq=changes.filter(k=>!k.textOnly&&k.key===c.id).sort((a,b)=>a.v-b.v||a.i-b.i);
 assert(seq.length&&c.chapters.every(i=>book[i]));
 assert.deepEqual(c.timeline,seq.map(x=>x.id));
 assert.equal(c.latestEvidence,seq.at(-1).commit);assert.equal(c.current,seq.at(-1).now);
}
const reports=manifest.reports.map(id=>{
 assert(/^[a-z0-9-]+$/.test(id));const r=json('history/reports/'+id);
 assert(r.id===id&&r.items.every(k=>texts.some(t=>t.id===k))&&r.title&&r.fact&&r.interpretation&&r.question);
 assert([r.from,r.to].every(sha));r.references.forEach(url);return r;
});
unique(manifest.reports);
const updates=manifest.chapterUpdates??[];
assert(Array.isArray(updates));
const links=[];
for(const u of updates){
 const report=reports.find(r=>r.id===u.report);
 assert(report&&['open','merged','closed'].includes(u.status),'Unknown report or proposal status');
 assert([u.en,u.zh].every(t=>typeof t==='string'&&t.trim()),'Expected bilingual chapter note');
 assert(Array.isArray(u.chapters)&&u.chapters.length&&Array.isArray(u.prs)&&u.prs.length);
 unique(u.chapters);unique(u.prs);
 for(const i of u.chapters){
  assert(Number.isInteger(i)&&book[i]?.id===i,'Unknown chapter in update');
  for(const n of u.prs)links.push([u.report,i,n].join('/'));
 }
 for(const n of u.prs){
  assert(Number.isSafeInteger(n)&&n>0&&report.references.some(url=>
   url.split(/[?#]/)[0]==='https://github.com/zcash/pqzcash/pull/'+n),'Missing PR evidence in report');
 }
}
unique(links);
assert(reports.length&&reports[0].to===published,'First report must document this release');
const data={book,terms,relations,versions,changes,manifest,reports,claims};
const html=read('PQZcash.html');
const start=html.indexOf('<script>const DATA='),end=html.indexOf(';\n',start);
assert(start>0&&end>start);
const output=html.slice(0,start)+'<script>const DATA='+JSON.stringify(data).replaceAll('<','\\u003c')+html.slice(end);
checkText(output);
new vm.Script(output.split('<script>')[1].split('</script>')[0]);
fs.mkdirSync('dist',{recursive:true});
for(const file of ['data/manifest.json',...manifest.files]){
 assert(/^(data|history)(\/reports)?\/[a-z0-9-]+\.json$/.test(file));
 const dest='dist/'+file;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(file,dest);
}
for(const file of ['dist/index.html','dist/PQZcash.html'])fs.writeFileSync(file,output);
if(process.argv.includes('--sync'))fs.writeFileSync('PQZcash.html',output);
else assert.equal(output===html,true,'Offline edition differs. Run node build.mjs --sync and commit PQZcash.html.');
console.log('Validated',book.length,'pages,',terms.length,'terms,',relations.length,'edges,',texts.length,'text changes,',ideas.length,'opinions,',claims.length,'questions,',reports.length,'reports.');
