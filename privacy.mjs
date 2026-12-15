// Publish only checked text. Never copy matching text, paths or Git errors to logs.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {isUtf8} from 'node:buffer';

const root=path.dirname(fileURLToPath(import.meta.url));
const stop=category=>{throw Error('Publication blocked ('+category+'). Review locally.')};
function git(args,optional=false){
 const r=spawnSync('git',args,{cwd:root,maxBuffer:24*1024*1024,env:{...process.env,GIT_NO_REPLACE_OBJECTS:'1'}});
 if(r.error||r.status!==0){if(optional)return '';stop('Git inspection unavailable')}
 if(!isUtf8(r.stdout))stop('unsupported encoding');
 return r.stdout.toString();
}
const owners=[
 process.env.GITHUB_REPOSITORY_OWNER, process.env.VERCEL_GIT_REPO_OWNER,
 process.env.PQZ_REPOSITORY?.split('/')[0],
 git(['remote','get-url','origin'],true).trim().match(/github\.com[/:]([\w-]+)\/PQ-Zcash-Followup(?:\.git)?$/i)?.[1],
 ...(process.env.PQZ_PRIVATE_MARKERS||'').split('\n')
].filter(Boolean).map(x=>x.trim().toLowerCase()).filter(x=>x.length>=3);
const rules=[
 ['key material',/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----|\b(?:[xt]prv[1-9A-HJ-NP-Za-km-z]{90,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[\w-]{30,})/],
 ['token',/\b(?:gh[pousr]_[\w-]{14,}|github_pat_[\w-]{12,}|xox[a-z]-[\w-]{15,}|sk-(?:proj-)?[\w-]{16,}|(?:vercel|vcp|sk_live)_[\w-]{15,}|eyJ[\w-]{9,}\.[\w-]{8,}\.[\w-]+|bearer\s+[\w.-]{12,})/i],
 ['credentials',/(?:password|passphrase|private[_-]?key|api[_-]?key|client[_-]?secret|access[_-]?key|(?:^|[_-])(?:secret|token)|mnemonic|seed[_ -]?phrase)["'\s]*[:=]\s*["'][^\s"']{6,}|(?:^|\s)(?:TOKEN|PASSWORD|SECRET|API_KEY)=[\w+./-]{8,}/im],
 ['private link',/(?:https?|ssh|postgres(?:ql)?|redis):\/\/[^/\s]+@|[?&](?:access_token|token|x-vercel-protection-bypass|x-amz-signature|signature|key|secret|account_id|email|password|auth)=/i],
 ['service metadata',/\b(?:libfile|file|team|prj|ecfg|dpl|sbx|automation|appgprj)_[a-z0-9]{12,}|(?:chatgpt\.com\/(?:c|library|g)\/?|\.slack\.com\/|\.atlassian\.net\/|vercel\.com\/[^/\s]+\/pq-zcash-followup|(?:^|[./])[^/\s]+-projects\.vercel\.app)/i],
 ['device path',/(?:\/(?:Users|home)\/[^/\s]+\/|\/private\/var\/|\/var\/folders\/|[A-Z]:[\\/]+Users[\\/]|file:\/\/\/)/i],
 ['owner reference',/(?:github\.com[/:]|['"])[a-z0-9][\w-]*\/PQ-Zcash-Followup\b/i],
 ['contact',/(?:^|[^\w])(?:\+?86[ -]?)?1[3-9]\d{9}(?!\w)|(?:^|[^\w)])\+\d{1,3}[ -]?\d(?:[ -]?\d){7,11}(?!\d)|(?:^|\D)[1-9]\d{5}(?:19|20)\d{2}[01]\d[0-3]\d{4}[\dX](?!\d)/i],
 ['wallet or raw key',/\b0x[a-f0-9]{40}\b|\b(?:0x)?[a-f0-9]{64}\b/i],
 ['private scheduling',/(?:每天|周一|每日)\s*\d{1,2}:\d{2}|timeZone\s*:\s*['"]\w+\//i]
];
const safeMail=x=>/^(?:noreply@github\.com|[a-z0-9+.\[\]_-]+@users\.noreply\.github\.com|maintainers@pq-zcash\.invalid)$/i.test(x);
export function checkText(input){
 if(typeof input!=='string'||input.includes('\0'))stop('binary data');
 let s=input.normalize('NFKC').replace(/&#(?:64|x40);|&commat;|\\u0040/gi,'@');
 for(let i=0;i<2&&/%[\da-f]{2}/i.test(s);i++)s=s.replace(/%[\da-f]{2}/ig,t=>String.fromCharCode(parseInt(t.slice(1),16)));
 for(const email of s.match(/[a-z0-9._%+\[\]-]+@[a-z0-9.-]+\.[a-z]{2,}/ig)||[]){
  if(email!=='git@github.com'&&!safeMail(email))stop('contact email');
 }
 const lower=s.toLowerCase();
 if(owners.some(x=>lower.includes(x)))stop('private marker');
 for(const [scope,pattern] of rules)if(pattern.test(s))stop(scope);
}
function checkName(name){
 checkText(name);
 if(/(^|\/)(?:\.env(?:\.|$)|\.npmrc$|\.netrc$|\.vercel\/|\.aws\/|\.ssh\/|\.codex\/|id_(?:rsa|ed25519)|credentials(?:\.|$)|secrets?(?:\.|$)|.*\.(?:pem|key|p12|pfx|sqlite|log|zip|bak)$)/i.test(name))stop('private file');
}
export function scanWorkspace(){
 function visit(dir){
  for(const f of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
   if(!dir&&['.git','dist','.vercel','node_modules','.DS_Store'].includes(f.name))continue;
   const name=path.join(dir,f.name);
   checkName(name);
   if(f.isDirectory()){visit(name);continue}
   if(!f.isFile())stop('unsupported file');
   const b=fs.readFileSync(path.join(root,name));
   if(!isUtf8(b))stop('unsupported encoding');
   checkText(b.toString());
  }
 }
 visit('');
}
const oid=x=>{if(!/^[a-f0-9]{40}$/.test(x))stop('invalid object');return x};
const checked=new Set();
function tree(ref){
 const files=git(['ls-tree','-rz',oid(ref)]).split('\0').filter(Boolean);
 if(!files.length)stop('empty tree');
 for(const item of files){
  const entry=/^100(?:644|755) blob ([\da-f]{40})\t([^\n\r]+)$/.exec(item);
  if(!entry)stop('unsupported Git object');
  const [,hash,name]=entry;
  checkName(name);
  if(!checked.has(hash)){checkText(git(['cat-file','blob',hash]));checked.add(hash)}
 }
}
function identity(email){if(!safeMail(email))stop('Git identity')}
function staged(){
 for(const role of ['AUTHOR','COMMITTER']){
  const ident=git(['var','GIT_'+role+'_IDENT']);
  identity(ident.match(/<([^>]+)>/)?.[1]||'');
 }
 tree(git(['write-tree']).trim());
}
const resolveRef=ref=>oid(git(['rev-parse','--verify','--end-of-options',ref+'^{commit}']).trim());
function range(base,head='HEAD'){
 const to=resolveRef(head);
 const revs=git(['rev-list',to,...(base?['^'+resolveRef(base)]:[])]).trim().split('\n').filter(Boolean);
 tree(to);
 for(const id of revs){
  const [a,c,...msg]=git(['show','-s','--format=%ae%n%ce%n%B',oid(id)]).split('\n');
  identity(a);identity(c);checkText(msg.join('\n'));tree(id);
 }
}
function prePush(){
 for(const line of fs.readFileSync(0,'utf8').trim().split('\n').filter(Boolean)){
  const [local,id,remote,old]=line.split(' ');
  if(/^0{40}$/.test(id))continue;
  if(!remote?.startsWith('refs/heads/'))stop('non-branch push');
  checkText(local);checkText(remote);
  range(/^0{40}$/.test(old)?null:oid(old),oid(id));
 }
}
function install(){
 if(git(['config','--get','core.hooksPath'],true).trim())stop('custom hooks path');
 const dir=path.resolve(root,git(['rev-parse','--git-path','hooks']).trim());
 const files={'pre-commit':'--staged','pre-push':'--pre-push','commit-msg':'--message "$1"'};
 if(Object.keys(files).some(n=>fs.existsSync(path.join(dir,n))))stop('existing hooks');
 fs.mkdirSync(dir,{recursive:true});
 for(const [name,mode] of Object.entries(files)){
  fs.writeFileSync(path.join(dir,name),'#!/bin/sh\nexec node privacy.mjs '+mode+'\n',{flag:'wx',mode:0o755});
 }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [, ,mode,arg]=process.argv;
  if(!mode)scanWorkspace();
  else if(mode==='--install')install();
  else if(mode==='--staged')staged();
  else if(mode==='--range')range(arg);
  else if(mode==='--pre-push')prePush();
  else if(mode==='--message'&&arg)checkText(fs.readFileSync(arg,'utf8'));
  else stop('unknown mode');
  console.log(mode==='--install'?'Local Git privacy hooks installed.':'Privacy checks passed.');
 }catch(e){
  console.error(e.message?.startsWith('Publication blocked')?e.message:'Publication blocked (inspection failed).');
  process.exitCode=1;
 }
}
