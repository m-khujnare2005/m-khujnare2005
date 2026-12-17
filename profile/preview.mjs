import {readFile,writeFile} from 'node:fs/promises';
const md=await readFile(new URL('../README.md',import.meta.url),'utf8');
let out='';
for(const mode of ['light','dark']){let h=md.replace(/<picture>.*?srcset="(.*?)-dark\.svg"><img src="[^"]*"(.*?)<\/picture>/g,(m,b,rest)=>`<img src="${b}-${mode}.svg"${rest}`);
 for(const [all,src] of [...h.matchAll(/src="(profile\/cards\/[^"]+)"/g)])h=h.replace(all,`src="data:image/svg+xml;base64,${(await readFile(new URL('../'+src,import.meta.url))).toString('base64')}"`);
 out+=`<div style="background:${mode==='dark'?'#0d1117':'#fff'};padding:24px"><div style="max-width:846px;margin:auto">${h}</div></div>`}
await writeFile(new URL('../preview.html',import.meta.url),'<meta charset="utf-8">'+out);
