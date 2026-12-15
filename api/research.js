// No writes from the public Internet. Every upstream host, ref and path is fixed.
import {createHash} from 'node:crypto';
import manifest from '../data/manifest.json' with {type:'json'};
const published=manifest.published;
const GH='https://api.github.com/repos/zcash/pqzcash';
const WEB='https://github.com/zcash/pqzcash/';
const BOOK='https://zcash.github.io/pqzcash/print.html';
const sha=x=>typeof x==='string'&&/^[0-9a-f]{40}$/.test(x)?x:null;
const hash=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x)?x:null;
const digest=s=>createHash('sha256').update(s).digest('hex');
const date=x=>typeof x==='string'&&x.length<36&&Number.isFinite(Date.parse(x))?new Date(x).toISOString():null;
const day=x=>date(x)?.slice(0,10)||null;
const number=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const status=x=>['ok','partial','pending'].includes(x)?x:'pending';
async function read(url,headers={},asText=false){
 const r=await fetch(url,{headers,signal:AbortSignal.timeout(8500),redirect:'error'});
 if(!r.ok)throw Error('HTTP '+r.status);
 if(+(r.headers.get('content-length')||0)>18000000)throw Error('size');
 return asText? r.text():r.json();
}
const gh=p=>read(GH+p,{'User-Agent':'pq-zcash-followup','Accept':'application/vnd.github+json'});
const fallback=(p,v)=>p.catch(()=>v);
export async function readState(){
 const id=process.env.PQZ_RESEARCH_ID,token=process.env.PQZ_RESEARCH_READER;
 if(!/^ecfg_[a-zA-Z0-9]+$/.test(id||'')||!token)return {storage:'unconfigured'};
 const state=await read('https://edge-config.vercel.com/'+id+'/items',{Authorization:'Bearer '+token});
 const d=state.daily,w=state.weekly;
 if(!d||!w)throw Error('missing config');
 return {storage:'available',daily:{status:status(d.status),attempt:day(d.attempt),head:sha(d.head),checked:sha(d.checked),checkedAt:day(d.checkedAt),late:!!date(d.checkedAt)&&Date.now()-Date.parse(d.checkedAt)>36*3600000,printHash:hash(d.printHash),openHash:hash(d.openHash),
 pending:Array.isArray(d.pending)?[...new Set(d.pending.map(sha).filter(Boolean))].slice(0,24):[],
 log:(Array.isArray(d.log)?d.log:[]).slice(0,14).map(x=>({at:day(x.at),status:status(x.status),sha:sha(x.sha)}))},
 weekly:{status:status(w.status),attempt:day(w.attempt),end:day(w.end),checked:sha(w.checked)}};
}
async function book(){
 const html=await read(BOOK,{},true);
 if(html.length<50000||!html.includes('Zoodles')||!html.includes('Hinoki')||!html.includes('Post-Quantum Zcash'))throw Error('invalid print edition');
 const main=html.match(/<main\b[^>]*>([\s\S]+?)<\/main>/i)?.[1]||html;
 const plain=main.replace(/<!--[\s\S]*?-->|<(script|style|nav|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 return {url:BOOK,hash:digest(plain),characters:plain.length};
}
// Report source pointers. Never mirror arbitrary issue or commit text.
const item=x=>({number:number(x.number),kind:x.pull_request?'PR':'issue',state:['open','closed'].includes(x.state)?x.state:null,updated:date(x.updated_at),url:WEB+(x.pull_request?'pull/':'issues/')+number(x.number)});
const commit=c=>({sha:sha(c.sha),time:date(c.commit?.committer?.date),url:WEB+'commit/'+sha(c.sha)});
// Fetch full pages before declaring a range complete. Pinned commit refs prevent
// shifted pages. A cap or overlapping page is reported as a gap, never as success.
async function pages(path,key){
 const seen=new Set(),rows=[];
 let overlap=false;
 for(let page=1;page<=8;page++){
  const data=await fallback(gh(path+'&page='+page),null);
  if(!Array.isArray(data))return {rows,complete:false,pages:page};
  for(const row of data){
   if(!(key==='sha'?sha(row[key]):number(row[key]))||seen.has(row[key])){overlap=true;continue}
   seen.add(row[key]);rows.push(row);
  }
  if(data.length<100)return {rows,complete:!overlap,pages:page};
 }
 return {rows,complete:false,pages:8};
}
async function compare(head,details){
 const url=WEB+'compare/'+published+'...'+head;
 if(head===published)return {relation:'identical',url,count:0,complete:true,commits:[],files:[]};
 const path='/compare/'+published+'...'+head;
 const x=await gh(path+'?per_page=100&page=1');
 for(let n=2;n<=8&&x.commits.length<x.total_commits;n++){
  const next=await fallback(gh(path+'?per_page=100&page='+n),null);
  if(!next?.commits?.length)break;
  x.commits.push(...next.commits);
 }
 const complete=x.status==='ahead'&&x.commits.every(c=>sha(c.sha))&&Array.isArray(x.files)&&x.files.length<300&&new Set(x.commits.map(c=>c.sha)).size===x.total_commits&&x.total_commits===x.commits?.length&&x.commits.at(-1)?.sha===head;
 const output={relation:['ahead','behind','diverged','identical'].includes(x.status)?x.status:null,url,count:number(x.total_commits),complete,filesCount:x.files?.length,commits:(x.commits||[]).map(commit)};
 // Follow compare.url for filenames, original patches and full context.
 if(details)output.files=(x.files||[]).map(f=>({
  change:['added','removed','modified','renamed','copied','changed','unchanged'].includes(f.status)?f.status:null,
  added:number(f.additions),removed:number(f.deletions),partial:true
 }));
 return output;
}
export async function report(view){
 const now=new Date().toISOString(),since=new Date(Date.now()-9*86400000).toISOString();
 const tip=fallback(gh('/commits/main'),null);
 const [s,cur,pr,threads,week,comparison]=await Promise.all([
  fallback(readState(),{storage:'unavailable'}),tip,fallback(book(),null),
  pages('/issues?per_page=100&state=open&sort=updated&direction=desc','number'),
  view==='week'?Promise.all([tip.then(c=>sha(c?.sha)?pages('/commits?sha='+c.sha+'&per_page=100&since='+since,'sha'):{complete:false,rows:[],pages:0}),pages('/issues?state=all&sort=updated&direction=desc&per_page=100&since='+since,'number')]):null,
  tip.then(c=>sha(c?.sha)?fallback(compare(c.sha,view==='changes'),null):null)
 ]);
 const head=sha(cur?.sha);
 const rows=threads.rows.map(item);
 const open=threads.complete||rows.length?{complete:threads.complete,hash:digest(JSON.stringify(rows)),items:rows}:null;
 const result={schema:1,observed:now,published,head,latest:head?commit(cur):null,compare:comparison,print:pr,open,...s};
 if(week){
  const [commits,activity]=week;
  result.week={since,complete:commits.complete&&activity.complete,commitPages:commits.pages,issuePages:activity.pages,commits:commits.rows.map(commit),activity:activity.rows.map(item)};
 }
 result.coverage=comparison?.complete&&open?.complete&&pr&&(!week||result.week.complete)?'available':'partial';
 return result;
}
export default async function handler(req,res){
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET')return res.status(405).json({error:'GET only'});
 const view=new URL(req.url,'https://local.invalid').searchParams.get('view')||'summary';
 if(!['summary','changes','week'].includes(view))return res.status(400).json({error:'Unsupported view'});
 try{
  const x=await report(view);
  res.setHeader('Cache-Control','public, max-age=0, must-revalidate');
  res.setHeader('Vercel-CDN-Cache-Control',x.coverage==='available'?'public, s-maxage=300':'public, s-maxage=60');
  return res.status(200).json(x);
 }catch{return res.status(503).json({published,coverage:'partial',error:'Observation unavailable'});}
}
