
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {checkText} from './privacy.mjs';
const privateSample=['reader','example.org'].join('@');
for(const value of [privateSample,privateSample.replace('@','%40'),['/Users','reader','book'].join('/'),
 'gh'+'p_'+'X'.repeat(24),['team','z'.repeat(21)].join('_'),['https://example.org/','?','token','=','X'].join(''),
 ['+65','8888','8888'].join(' '),['https://github.com','example','PQ-Zcash-Followup'].join('/'),
 ['-----BEGIN ','PRIVATE KEY-----'].join(''),['每'+'天','01'+'：02'].join(' ')]){
 assert.throws(()=>checkText(value),e=>e.message.startsWith('Publication blocked')&&!e.message.includes(value));
}
checkText('https://github.com/zcash/pqzcash/commit/'+'a'.repeat(40));
const html=fs.readFileSync('dist/index.html','utf-8');
let source=html.split('<script>')[1].split('</script>')[0];
let elements={},storage={};
const elem=k=>(elements[k]??={value:'',innerHTML:'',style:{},classList:{toggle(){},remove(){},add(){}},focus(){},close(){this.open=false},showModal(){this.open=true},addEventListener(){},querySelector(){return null}});
const sandbox={console,document:{getElementById:()=>null,querySelector:k=>k==='#net'?null:elem(k),querySelectorAll:()=>[],documentElement:elem('root'),addEventListener(){}},location:{protocol:'file:',hash:''},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},window:{innerHeight:950,scrollTo(){},addEventListener(){}},Path2D:class{},setTimeout(){},clearTimeout(){},assert};
vm.createContext(sandbox);
vm.runInContext(source.slice(0,source.lastIndexOf('render();')),sandbox);
vm.runInContext(`
assert(B.length>=59);
assert(T.length>=75);
assert.equal(new Set(B.map(p=>p.url)).size,B.length);
assert(home().includes("章节导读"));
for(let p of B){
 assert.equal(p.related.includes(p.id),false,p.zh);
 assert(mk(p.id).length>0,p.zh);
 assert(p.quote.split(/\s+/).length<=25,p.zh);
 for(let l of ['en','bi','zh']){mode=l;let r=reader(p.id);assert(!r.includes("undefined"),p.zh);if(l!=='zh')assert(r.includes(esc(p.quote)));if(l!=='en')assert(r.includes(esc(p.translation)))}
}
const archive=archivePage();
for(const p of B){
 const relevant=chapterUpdates.filter(u=>u.chapters.includes(p.id));
 for(mode of ['bi','en','zh']){
  const pageHTML=reader(p.id);
  assert.equal(pageHTML.includes('class="chapterNews"'),relevant.length>0);
  for(const u of relevant){
   assert.equal(pageHTML.includes(esc(u.zh)),mode!=='en');
   assert.equal(pageHTML.includes(esc(u.en)),mode!=='zh');
   assert(pageHTML.includes('href="#history/reports/'+u.report+'"'));
   assert(pageHTML.includes(updateLabels[u.status][+(mode==='en')]));
   for(const n of u.prs)assert(pageHTML.includes(git+'pull/'+n+'"'));
   const card=archive.split('id="record-'+u.report+'"')[1].split('</article>')[0];
   assert(card.includes('href="#read/'+p.id+'"'));
  }
 }
}
mode='bi';
for(const u of chapterUpdates){
 search('#'+u.prs[0]);
 assert($('#results').innerHTML.includes('href="#history/reports/'+u.report+'"'));
}
assert(about().includes(bookDate)&&home().includes(reportList[0].date));
console.log('Chapter updates, evidence, language modes, search and report backlinks passed.');
for(let [i,t] of T.entries()){
 term(i);assert(modal.innerHTML.includes(esc(t[0])));
 assert(pathTo(i,22).length>0);arg=t[0];opt=undefined;last=undefined;graphPage();renderMap();assert(!$('#mapinner').innerHTML.includes('NaN'),t[0])
}
for(let x of ['proof','security','wallet','pool']){arg=x;assert(compare().includes('<table>'))}
for(let i=1;i<V.length;i++){
 moment=i;renderMap();assert($('#mapinner').innerHTML.includes(V[i].sha));
 for(let j=0;j<i;j++)for(let h of ['view','text']){from=j;to=i;historyTab=h;showChanges();assert($('#changes').innerHTML.includes('changeCard')||$('#changes').innerHTML.includes('没有收录'))}
}
for(let c of C)assert(eventView(c).includes(V[c.v].sha));
for(let query of ['PCS','多项式承诺方案','polynomial commitment scheme','硬件钱包','Hinoki 是否已选用','[','*(','<b>']){search(query);assert(!$('#results').innerHTML.includes('<script'));if(query.includes('承诺')||query.includes('PCS')||query.includes('polynomial'))assert($('#results').innerHTML.indexOf('term:6"')<200&&$('#results').innerHTML.includes('term:6"'))}
mark('p-35');saved();assert(modal.innerHTML.includes('read/35'));
let diff=diffBlocks(['##1 Heading','The grid is constant here','Old text'],['##1 Heading','The grid is constant now','Added fragment']);assert.equal(diff.length,3);
console.log('All pages, glossary, graph nodes, 10 intervals × 2 views, source links, searches, bookmarks and text diff passed.');

const noop=()=>{},pen=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop});
Object.assign($('#art'),{clientWidth:1210,clientHeight:346,getContext:()=>pen});
for(let hash of ['#home','#read/0','#read/35','#terms','#terms/15','#map/Hinoki','#map/PCS/BEEP','#map/Hinoki//4/2','#history/0','#history/8','#compare/wallet','#compare/proof/same','#compare/proof/exp','#compare/security','#about']){
 location.hash=hash;render();assert($('#app').innerHTML.length>150,hash);assert(!$('#app').innerHTML.includes('undefined'),hash);
}
syncView();assert($('#syncPanel').innerHTML.includes('导入 HTML 快照'));
let repeats=diffBlocks(['##1 A section','Sentence that remains on the page without changing at all, moved only to a different section.'],['##1 New section','Sentence that remains on the page without changing at all, moved only to a different section.']);
assert(repeats.some(x=>x[0]==='位置变化'));
assert.throws(()=>parseBook('<main>Unrelated</main>'));
assert.equal(diffBlocks(['##1 Label','Before','After'],['##1 Label','Before','After']).length,0);
console.log('Routing and view generators passed with DOM stubs. Imported text validation passed.')

for (const hash of ['#history/status','#history/reports','#history/text/0/4','#history/view/0/4','#history/2']) {
 location.hash=hash;render();assert(!$('#app').innerHTML.includes('undefined'),hash);
}
assert.equal(C.filter(c=>c.textOnly).some(c=>c.key==='move'),true);
assert(DATA.claims.find(q=>q.id==='band').timeline.length>=2);
assert(DATA.claims.every(q=>!q.timeline.includes('txt-005')));
assert(archivePage().includes('Open question'));
assert(trackingPage().includes('持续追踪的问题'));
assert(summaryPanel(null).includes('实时数据不可用'));
const current={head:recentRelease.published,published:recentRelease.published,coverage:'available',observed:new Date().toISOString(),storage:'available',daily:{status:'ok',checked:recentRelease.published,checkedAt:new Date().toISOString()}};
assert(summaryPanel(current).includes('已核对至当前提交'));
assert(summaryPanel({...current,coverage:'partial'}).includes('上游检查不完整'));
assert(summaryPanel({...current,head:'c'.repeat(40)}).includes('有待检查提交'));
assert(!summaryPanel({...current,head:'<iframe>'}).includes('<iframe>'));
assert(summaryPanel({...current,daily:{...current.daily,checkedAt:'2022-01-01T00:00:00Z'}}).includes('检查记录已过期'));
`,sandbox);
const {default:handler,report}=await import('./api/research.js');
const base=JSON.parse(fs.readFileSync('data/manifest.json')).published;
const real=globalThis.fetch;
let overlap=false,tip=base, broken=false, truncated=false;
process.env.PQZ_RESEARCH_READER='fixture';
process.env.PQZ_RESEARCH_ID='ecfg_localtest';
globalThis.fetch=async (url,opt)=>{
 if(url.startsWith('https://edge-config.vercel.com/')){
  assert.equal(opt.headers.Authorization,'Bearer fixture');
  return Response.json({daily:{checked:base,status:'ok',attempt:'2026-12-15T00:01:01Z',checkedAt:'2026-12-15T00:02:01Z',log:[{at:'2026-12-15T00:01:01Z',status:'ok',sha:base,secret:privateSample}],privateDraft:'EXCLUDE_ME'},weekly:{status:'pending',end:'2026-12-14T00:01:01Z'}});
 }
 assert(!opt.headers.Authorization);
 if(broken)return new Response('temporary error',{status:503});
 if(url.includes('print.html'))return new Response('<main>Post-Quantum Zcash Hinoki Zoodles'+' more content'.repeat(5000)+'</main>');
 if(url.includes('/commits?')){
  const page=Number(new URL(url).searchParams.get('page'));
  return Response.json(Array.from({length:page===1?100:3},(_,i)=>({sha:(i+(page-1)*(overlap?99:100)).toString(16).padStart(40,'0')})));
 }
 if(url.endsWith('commits/main'))return Response.json({sha:tip,commit:{message:privateSample}});
 if(url.includes('/compare/'))return Response.json({status:'ahead',total_commits:truncated?2:1,commits:[{sha:tip}],files:[{filename:privateSample,patch:privateSample,additions:2,deletions:1,status:'modified'}]});
 if(url.includes('/issues?'))return Response.json([{number:1,state:'open',title:privateSample}]);
 return Response.json([]);
};
let result=await report('summary');
assert.equal(result.coverage,'available');assert.equal(result.compare.count,0);assert.equal(result.storage,'available');
assert(!JSON.stringify(result).includes('EXCLUDE_ME'));
tip='c'.repeat(40);result=await report('changes');assert.equal(result.compare.files[0].added,2);
assert(result.compare.url.includes('...'+tip));
assert(!('patch' in result.compare.files[0])&&!('path' in result.compare.files[0]));
assert.equal(result.daily.log[0].at,'2026-12-15');
assert.equal(result.weekly.end,'2026-12-14');
assert.equal(result.daily.checkedAt,'2026-12-15');
assert.equal(result.daily.attempt,'2026-12-15');
assert.equal(typeof result.daily.late,'boolean');
assert(!JSON.stringify(result).includes(privateSample));
const multi=await report('week');assert(!JSON.stringify(multi).includes(privateSample));assert(multi.week.complete);assert.equal(multi.week.commits.length,103);assert.equal(multi.week.commitPages,2);
overlap=true;const incomplete=await report('week');assert.equal(incomplete.coverage,'partial');assert.equal(incomplete.week.commits.length,102);
console.log('Multiple pages and overlapping page detection passed.');
truncated=true;assert.equal((await report('changes')).coverage,'partial');
broken=true;result=await report('summary');assert.equal(result.coverage,'partial');assert.equal(result.head,null);assert.equal(result.daily.checked,base);
const reply={status(s){this.code=s;return this},json(){return this},setHeader(){}};
assert.equal((await handler({method:'POST'},reply)).code,405);
assert.equal((await handler({method:'GET',url:'/api/research?view=other'},reply)).code,400);
globalThis.fetch=real;
console.log('Reports, separate timelines, network errors, truncation, public status and read-only endpoint checks passed.');
