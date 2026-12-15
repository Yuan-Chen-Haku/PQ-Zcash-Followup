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
 return {storage:'available',daily:{status:status(d.status),attempt:date(d.attempt),head:sha(d.head),checked:sha(d.checked),checkedAt:date(d.checkedAt),printHash:hash(d.printHash),openHash:hash(d.openHash),
 pending:Array.isArray(d.pending)?[...new Set(d.pending.map(sha).filter(Boolean))].slice(0,24):[],
 log:(Array.isArray(d.log)?d.log:[]).slice(0,14).map(x=>({at:date(x.at),status:status(x.status),sha:sha(x.sha)}))},
 weekly:{status:status(w.status),attempt:date(w.attempt),end:date(w.end),checked:sha(w.checked)}};
}
async function book(){
 const html=await read(BOOK,{},true);
 if(html.length<50000||!html.includes('Zoodles')||!html.includes('Hinoki')||!html.includes('Post-Quantum Zcash'))throw Error('invalid print edition');
 const main=html.match(/<main\b[^>]*>([\s\S]+?)<\/main>/i)?.[1]||html;
 const plain=main.replace(/<!--[\s\S]*?-->|<(script|style|nav|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 return {url:BOOK,hash:digest(plain),characters:plain.length};
}
const item=x=>({number:x.number,kind:x.pull_request?'PR':'issue',state:x.state,title:String(x.title||'').slice(0,200),updated:date(x.updated_at),url:WEB+(x.pull_request?'pull/':'issues/')+x.number});
const commit=c=>({sha:sha(c.sha),time:date(c.commit?.committer?.date),title:String(c.commit?.message||'').split('\n')[0].slice(0,200),url:WEB+'commit/'+c.sha});
async function compare(head,details){
 const url=WEB+'compare/'+published+'...'+head;
 if(head===published)return {relation:'identical',url,count:0,complete:true,commits:[],files:[]};
 const x=await gh('/compare/'+published+'...'+head);
 const complete=x.status==='ahead'&&Array.isArray(x.files)&&x.files.length<300&&x.total_commits===x.commits?.length&&x.commits.at(-1)?.sha===head;
 const output={relation:x.status,url,count:x.total_commits,complete,filesCount:x.files?.length,commits:(x.commits||[]).map(commit)};
 let budget=54000;
 if(details)output.files=(x.files||[]).map(f=>{
  const patch=(f.patch||'').slice(0,Math.min(3500,budget));budget-=patch.length;
  return {path:f.filename,change:f.status,added:f.additions,removed:f.deletions,patch,partial:!f.patch||patch.length!==f.patch.length};
 });
 return output;
}
export async function report(view){
 const now=new Date().toISOString(),since=new Date(Date.now()-9*86400000).toISOString();
 const [s,cur,pr,threads,week]=await Promise.all([
  fallback(readState(),{storage:'unavailable'}),fallback(gh('/commits/main'),null),fallback(book(),null),
  fallback(gh('/issues?per_page=100&state=open&sort=updated&direction=desc'),null),
  view==='week'?Promise.all([fallback(gh('/commits?sha=main&per_page=100&since='+since),null),fallback(gh('/issues?state=all&sort=updated&direction=desc&per_page=100&since='+since),null)]):null
 ]);
 const head=sha(cur?.sha);
 const comparison=head?await fallback(compare(head,view==='changes'),null):null;
 const rows=Array.isArray(threads)?threads.map(item):null;
 const open=rows?{complete:rows.length<100,hash:digest(JSON.stringify(rows)),items:rows}:null;
 const result={schema:1,observed:now,published,head,latest:head?commit(cur):null,compare:comparison,print:pr,open,...s};
 if(week){
  const [commits,activity]=week;
  result.week={since,complete:Boolean(commits&&activity&&commits.length<100&&activity.length<100),commits:commits?.map(commit)||null,activity:activity?.map(item)||null};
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
