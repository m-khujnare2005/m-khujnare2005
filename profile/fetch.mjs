import {readFile,writeFile,mkdir} from 'node:fs/promises';
const cfg=JSON.parse(await readFile(new URL('config.json',import.meta.url)));
const token=process.env.GITHUB_TOKEN, login=cfg.username||process.env.GITHUB_REPOSITORY_OWNER;
if(!token||!login){console.log('No token or username: keeping sample data.');process.exit(0)}
const query=`query($login:String!){user(login:$login){followers{totalCount}
contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions
contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10){edges{size node{name color}}}}}}}`;
const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`bearer ${token}`},body:JSON.stringify({query,variables:{login}})});
const j=await r.json();
if(!j.data?.user){console.error(j.errors||j);process.exit(1)}
const u=j.data.user,c=u.contributionsCollection,langs={};
for(const n of u.repositories.nodes)for(const e of n.languages.edges){(langs[e.node.name]??={size:0,color:e.node.color}).size+=e.size}
await mkdir(new URL('data/',import.meta.url),{recursive:true});
await writeFile(new URL('data/github.json',import.meta.url),JSON.stringify({
 days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount])),
 total:c.contributionCalendar.totalContributions,
 stats:{Commits:c.totalCommitContributions,PRs:c.totalPullRequestContributions,Issues:c.totalIssueContributions,
  Stars:u.repositories.nodes.reduce((a,n)=>a+n.stargazerCount,0),Repos:u.repositories.totalCount},
 langs}));
