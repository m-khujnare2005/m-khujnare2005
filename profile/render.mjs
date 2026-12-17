import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
const at=p=>new URL(p,import.meta.url);
const cfg=JSON.parse(await readFile(at('config.json')));
const user=cfg.username||process.env.GITHUB_REPOSITORY_OWNER||'YOUR-USERNAME';
const font=await readFile(at('../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'));
let data,sample=false;
try{data=JSON.parse(await readFile(at('data/github.json')))}catch{
 sample=true;let days=[];
 for(let i=364;i>=0;i--){const d=new Date(Date.now()-i*864e5);days.push([d.toISOString().slice(0,10),Math.max(0,(i*37+i*i*7)%11-4)])}
 data={days,total:days.reduce((a,d)=>a+d[1],0),stats:{Commits:240,PRs:18,Issues:7,Stars:12,Repos:9},
  langs:{Python:{size:70,color:'#3572A5'},'Jupyter Notebook':{size:20,color:'#DA5B0B'},'C++':{size:10,color:'#f34b7d'}}}}
let calReal=false;if(sample)try{Object.assign(data,JSON.parse(await readFile(at('data/calendar.json'))));calReal=true}catch{}
const themes={
 light:{bg:'#FBF3EC',bd:'#EAD3CC',fg:'#1E0B0C',mu:'#7A5E5A',sq:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10']},
 dark:{bg:'#140A0B',bd:'#2E1A1C',fg:'#FBF3EC',mu:'#A98F8B',sq:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E']}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let T,chars;
const text=(x,y,s,size=22,fill=T.fg,extra='')=>{for(const c of String(s))chars.add(c);return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`};
const delay=s=>`class="p" style="animation-delay:${s.toFixed(2)}s"`;
const box=(x,y,w,h,fill,d)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w,h)/5}" fill="${fill}"${d===undefined?'':' '+delay(d)}/>`;
const label=W=>sample?text(W-24,32,'Sample data',14,T.mu,'text-anchor="end"'):'';
const icon=(name,x,y,s)=>{const k=name.toLowerCase().replace('.','dot').replace(/[^a-z0-9]/g,'');
 const i=icons['si'+k[0].toUpperCase()+k.slice(1)];
 return i?`<path transform="translate(${x},${y}) scale(${s/24})" fill="${T.sq[3]}" d="${i.path}"/>`:box(x+4,y+4,s-8,s-8,T.sq[3])};
let avatar=null;
try{avatar=await sharp(await readFile(at('avatar.jpg'))).rotate().resize(40,40,{fit:'cover',position:'attention'}).greyscale().normalise().raw().toBuffer()}catch{console.log('No avatar.jpg yet: using a placeholder.')}
const GLYPH={A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 11110 10001 10001 10001 11110',C:'01111 10000 10000 10000 10000 10000 01111',D:'11110 10001 10001 10001 10001 10001 11110',E:'11111 10000 11110 10000 10000 10000 11111',F:'11111 10000 11110 10000 10000 10000 10000',G:'01111 10000 10000 10111 10001 10001 01111',H:'10001 10001 11111 10001 10001 10001 10001',I:'11111 00100 00100 00100 00100 00100 11111',J:'00111 00010 00010 00010 00010 10010 01100',K:'10001 10010 11100 10010 10001 10001 10001',L:'10000 10000 10000 10000 10000 10000 11111',M:'10001 11011 10101 10101 10001 10001 10001',N:'10001 11001 10101 10011 10001 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',P:'11110 10001 10001 11110 10000 10000 10000',Q:'01110 10001 10001 10001 10101 10010 01101',R:'11110 10001 10001 11110 10100 10010 10001',S:'01111 10000 01110 00001 00001 00001 11110',T:'11111 00100 00100 00100 00100 00100 00100',U:'10001 10001 10001 10001 10001 10001 01110',V:'10001 10001 10001 10001 10001 01010 00100',W:'10001 10001 10001 10101 10101 11011 10001',X:'10001 01010 00100 00100 00100 01010 10001',Y:'10001 01010 00100 00100 00100 00100 00100',Z:'11111 00001 00010 00100 01000 10000 11111'};
async function card(file,W,H,draw){
 for(const mode of ['light','dark']){
  T=themes[mode];chars=new Set();const body=draw(mode);
  const f=(await subsetFont(font,[...chars].join('')||' ',{targetFormat:'woff2'})).toString('base64');
  await writeFile(at(`cards/${file}-${mode}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${f}) format("woff2")}text{font-family:J,monospace}.p{animation:p 12s infinite both}@keyframes p{0%{opacity:0}4%,93%{opacity:1}98%,100%{opacity:0}}@media(prefers-reduced-motion:reduce){.p{animation:none}}</style><rect x="1" y="1" width="${W-2}" height="${H-2}" rx="18" fill="${T.bg}" stroke="${T.bd}"/>${body}</svg>`)}}
await mkdir(at('cards/'),{recursive:true});
await card('header',1280,420,mode=>{let o='';
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){let l=0;
  if(avatar){const v=avatar[y*40+x];if(v<225){const s=mode==='light'?1-v/225:v/225;l=1+Math.min(3,Math.floor(s*4))}}
  else if(Math.hypot(x-20,y-15)<9||Math.hypot((x-20)/1.4,y-39)<12)l=3;
  o+=box(40+x*9,30+y*9,8,8,T.sq[l],l?(x+y)*.025:undefined)}
 const n=cfg.name.toUpperCase().slice(0,8),step=Math.min(16,780/(n.length*6));
 for(let c=0;c<n.length*6-1;c++)for(let r=0;r<7;r++){const x=440+c*step,y=90+r*step,on=GLYPH[n[Math.floor(c/6)]]?.split(' ')[r][c%6]==='1';
  o+=box(x,y,step-3,step-3,T.sq[(c*7+r*3)%11===0?1:0]);if(on)o+=box(x,y,step-3,step-3,T.sq[3],.3+c*.05)}
 return o+text(440,260,cfg.role,22)+text(440,300,cfg.location,20,T.mu)});
await card('about',1280,90+cfg.about.length*54,()=>text(36,46,'$ git log --graph',22,T.mu)+cfg.about.map(([m,d],i)=>{const y=96+i*54,h=createHash('sha1').update(m).digest('hex').slice(0,7);
 return `<g ${delay(i*.6)}>${i?box(45,y-52,4,40,T.sq[2]):''}${box(38,y-16,18,18,T.sq[3])}${text(76,y,h,20,T.sq[3])}${text(180,y,m+(i?'':'  (HEAD -> main)'),20)}${text(1244,y,d,18,T.mu,'text-anchor="end"')}</g>`}).join(''));
await card('stack',1280,40+Math.ceil(cfg.stack.length/8)*150,()=>cfg.stack.map((s,i)=>{const x=24+(i%8)*155,y=24+Math.floor(i/8)*150;
 return `<g ${delay(i*.2)}>${box(x,y,140,136,T.sq[0])}${icon(s,x+46,y+24,48)}${text(x+70,y+108,s,15,T.fg,'text-anchor="middle"')}</g>`}).join(''));
await card('stats',630,360,()=>label(630)+Object.entries(data.stats).map(([k,v],i)=>{const n=v?Math.max(1,Math.round(Math.log10(v+1)*3)):0,x=40+i*114;
 let o='';for(let j=0;j<Math.min(n,9);j++)o+=box(x,292-j*25,90,21,T.sq[1+j%4],i*.3+j*.12);
 return o+text(x+45,280-Math.min(n,9)*25,v,22,T.fg,'text-anchor="middle"')+text(x+45,340,k,17,T.mu,'text-anchor="middle"')}).join(''));
await card('languages',630,360,()=>{const all=Object.entries(data.langs).sort((a,b)=>b[1].size-a[1].size),sum=all.reduce((a,l)=>a+l[1].size,0)||1,top=all.slice(0,5);
 const rest=sum-top.reduce((a,l)=>a+l[1].size,0);if(rest)top.push(['Other',{size:rest,color:'#888888'}]);
 let acc=0,o=label(630),k=0;top.forEach(([name,l],i)=>{acc+=l.size;const end=Math.round(acc/sum*100);
  for(;k<end;k++)o+=box(30+(k%10)*31,28+Math.floor(k/10)*31,27,27,l.color||'#888888',k*.03);
  o+=box(370,80+i*40,18,18,l.color||'#888888')+text(398,96+i*40,`${name} ${(l.size/sum*100).toFixed(1)}%`,17)});return o});
await card('streak',1280,240,()=>{let best=[],run=[];for(const d of data.days){run=d[1]?[...run,d]:[];if(run.length>best.length)best=run}
 let cur=0,i=data.days.length-1;if(!data.days[i]?.[1])i--;for(;data.days[i]?.[1];i--)cur++;
 const first=new Date(data.days[0][0]).getUTCDay();let o=calReal?'':label(1280);
 data.days.forEach(([date,c],n)=>{const p=n+first,x=30+Math.floor(p/7)*16,y=64+(p%7)*16,j=best.findIndex(b=>b[0]===date);
  o+=box(x,y,13,13,T.sq[c?Math.min(2,Math.ceil(c/3)):0]);if(j>=0)o+=box(x,y,13,13,T.sq[4],j*.2)});
 return o+[[data.total,'total contributions'],[cur,'current streak (days)'],[best.length,'longest streak (days)']].map(([v,k],n)=>text(920,66+n*56,v,30,T.sq[3])+text(1010,64+n*56,k,17,T.mu)).join('')+(best.length?text(920,220,`${best[0][0]} to ${best.at(-1)[0]}`,15,T.mu):'')});
await card('projects-title',1280,80,()=>text(36,50,'$ ls ~/projects',24));
for(const [i,p] of cfg.projects.entries())await card('project-'+i,630,220,()=>`<g ${delay(i*.4)}>${text(28,52,p.name,28)}${text(28,96,p.text,p.text.length>52?15:17,T.mu)}${box(28,136,16,16,T.sq[3])}${text(54,150,p.lang,17)}${p.tags.map((t,j)=>box(28+j*170,170,158,32,T.sq[0])+text(107+j*170,192,t,15,T.fg,'text-anchor="middle"')).join('')}</g>`);
for(const name of Object.keys(cfg.links))await card('link-'+name.toLowerCase(),300,80,()=>`<g ${delay(.3)}>${name==='Email'?icon('Gmail',40,24,32):icon(name,40,24,32)}${text(92,48,name,22)}</g>`);
await card('footer',1280,150,()=>text(36,46,'$ git push origin main',22)+Array.from({length:48},(_,i)=>box(36+i*25,66,21,21,T.sq[1+Math.floor(i/12)],i*.07)).join('')+`<g ${delay(3.6)}>${text(36,124,'Everything up-to-date',20,T.mu)}</g>`);
const pic=(f,alt,w='100%')=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${f}-dark.svg"><img src="profile/cards/${f}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
const link=(u,c)=>`<a href="${esc(u.replace('{user}',user))}">${c}</a>`;
await writeFile(at('../README.md'),[
 pic('header',`${cfg.name}: ${cfg.role}, ${cfg.location}`),pic('about',cfg.about.map(a=>a[0]).join('. ')),pic('stack','Stack: '+cfg.stack.join(', ')),
 pic('stats','GitHub stats','49%')+' '+pic('languages','Languages used','49%'),pic('streak','Contribution streak'),pic('projects-title','Projects'),
 cfg.projects.map((p,i)=>link(p.repo?`https://github.com/{user}/${p.repo}`:'https://github.com/{user}?tab=repositories',pic('project-'+i,`${p.name}: ${p.text}`,'49%'))).join(' '),
 Object.entries(cfg.links).map(([n,u])=>link(u,pic('link-'+n.toLowerCase(),n,'23%'))).join(' '),
 pic('footer','git push origin main: everything up to date')].map(s=>`<p align="center">${s}</p>`).join('\n')+'\n');
