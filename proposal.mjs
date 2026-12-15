// Prepare a review from an explicitly selected set of edits. Never merge it.
import {checkText} from './privacy.mjs';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
function exec(cmd,args){
 try{return execFileSync(cmd,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()}
 catch{throw Error('Review command failed. Inspect locally before publishing.')}
}
const repo=process.env.PQZ_REPOSITORY||process.env.GITHUB_REPOSITORY;
if(repo)assert(/^[\w-]+\/PQ-Zcash-Followup$/.test(repo),'Unexpected repository');
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const m=read('data/manifest.json'),r=read('history/reports/'+m.reports[0]+'.json');
const tooling=r.kind==='baseline';
const branch=tooling?'research-tracking-v03':'review-'+r.id;
assert(/^[a-z0-9-]+$/.test(branch));
const title=tooling?'Publish structured research archives and tracking dashboard':'Review '+r.date+' · '+r.title;
const body=[tooling?'Migrate the existing bilingual edition without changing its publication baseline.':r.summary,
'','Upstream range: https://github.com/zcash/pqzcash/compare/'+r.from+'...'+r.to,'',
'### Evidence and interpretation',r.fact,'',r.interpretation,'','### Open question',r.question,'',
'### Review','- [ ] Confirm source links, scope, assumptions and translations.',
'- [ ] Check the text timeline separately from the judgment timeline.',
'- [ ] Test status, graph, search and archives on the preview.',
'','This proposal contains '+r.items.length+' source entries. Publication requires review.'].join('\n');
for(const value of [title,body,branch])checkText(value);
for(const args of [['build.mjs'],['test.mjs']])exec(process.execPath,args);
const params=new URLSearchParams({expand:'1',title,body});
const link=repo?'https://github.com/'+repo+'/compare/main...'+branch+'?'+params:null;
if(process.argv.length===2)console.log(JSON.stringify({branch,title,body,link},null,2));
else{
 assert(process.argv.length===4&&process.argv[2]==='--submit'&&process.argv[3]===r.id,'Use --submit <reviewed-report-id>');
 assert(exec('git',['branch','--show-current'])===branch,'Unexpected branch');
 assert(repo&&repo===exec('gh',['api','user','--jq','.login'])+'/PQ-Zcash-Followup');
 const origin=exec('git',['remote','get-url','--push','--all','origin']);
 assert(['git@github.com:'+repo+'.git','https://github.com/'+repo,'https://github.com/'+repo+'.git'].includes(origin),'Unexpected Git destination');
 assert(!exec('git',['status','--porcelain','--untracked-files=no']),'Commit the reviewed changes first');
 exec(process.execPath,['privacy.mjs','--range','origin/main']);
 const target='origin/main',changed=exec('git',['diff','--name-only',target+'...HEAD']).split('\n');
 const allowed=new Set(['data/manifest.json',...m.files.filter(f=>/^(data|history)(\/reports)?\/[a-z0-9-]+\.json$/.test(f)),'PQZcash.html','README.md']);
 if(tooling)for(const p of ['package.json','api/research.js','proposal.mjs','vercel.json','test.mjs','build.mjs','privacy.mjs','.gitignore'])allowed.add(p);
 assert(changed.every(f=>allowed.has(f)),'Unrelated changes detected');
 const list=JSON.parse(exec('gh',['pr','list','--repo',repo,'--head',branch,'--base','main','--state','all','--json','url,state']));
 if(list.length){console.log(list[0].url)}
 else{
  exec('git',['push','origin','HEAD:refs/heads/'+branch]);
  console.log(exec('gh',['pr','create','--draft','--repo',repo,'--base','main','--head',branch,'--title',title,'--body',body]));
 }
}
