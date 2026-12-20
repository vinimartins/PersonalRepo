export interface Repository { id:number; name:string; description:string|null; html_url:string; language:string|null; stargazers_count:number; updated_at:string; fork:boolean }
export type SortKey='updated'|'stars'|'name';
const CACHE_KEY='personalrepo:vinimanara:v2'; const TTL=6*60*60*1000;
let inflight: Promise<Repository[]>|null=null; let backoffUntil=0;
export function filterRepos(repos:Repository[],q:string){const s=q.trim().toLowerCase(); if(!s) return repos; return repos.filter(r=>[r.name,r.description??'',r.language??''].join(' ').toLowerCase().includes(s));}
export function sortRepos(repos:Repository[],key:SortKey){return [...repos].sort((a,b)=>key==='stars'?b.stargazers_count-a.stargazers_count:key==='name'?a.name.localeCompare(b.name):+new Date(b.updated_at)-+new Date(a.updated_at));}
export function readCache(now=Date.now()):Repository[]|null{try{const raw=localStorage.getItem(CACHE_KEY); if(!raw) return null; const {at,data}=JSON.parse(raw); return now-at<TTL&&Array.isArray(data)?data:null;}catch{return null}}
export async function fetchRepos(fetcher:typeof fetch=fetch,now=Date.now()):Promise<{repos:Repository[];fromCache:boolean}>{
 const cached=readCache(now); if(cached) return {repos:cached,fromCache:true};
 if(now<backoffUntil) throw new Error('Limite da API do GitHub atingido. Tente novamente em alguns minutos.');
 if(!inflight){ inflight=(async()=>{ const res=await fetcher('https://api.github.com/orgs/vinimanara/repos?per_page=100&sort=updated');
   if(res.status===403||res.status===429){ const retry=Number(res.headers.get('retry-after')??60); backoffUntil=Date.now()+Math.min(retry,900)*1000; throw new Error('Limite da API do GitHub atingido. Tente novamente em alguns minutos.');}
   if(!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
   const data=await res.json() as Repository[]; try{localStorage.setItem(CACHE_KEY,JSON.stringify({at:Date.now(),data}))}catch{} return data; })().finally(()=>{inflight=null}); }
 return {repos:await inflight,fromCache:false};
}
export function debounce<A extends unknown[]>(fn:(...a:A)=>void,ms=250){let t:ReturnType<typeof setTimeout>; return (...a:A)=>{clearTimeout(t); t=setTimeout(()=>fn(...a),ms);};}
