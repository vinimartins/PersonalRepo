import { useEffect,useMemo,useState } from 'react';
import { fetchRepos,filterRepos,sortRepos,debounce,type Repository,type SortKey } from './lib/repos';
export function App(){
 const [repos,setRepos]=useState<Repository[]>([]); const [query,setQuery]=useState(''); const [debounced,setDebounced]=useState('');
 const [sort,setSort]=useState<SortKey>('updated'); const [state,setState]=useState<'loading'|'ok'|'error'>('loading'); const [msg,setMsg]=useState(''); const [cached,setCached]=useState(false);
 const apply=useMemo(()=>debounce((v:string)=>setDebounced(v),250),[]);
 useEffect(()=>{fetchRepos().then(r=>{setRepos(r.repos);setCached(r.fromCache);setState('ok');}).catch(e=>{setMsg(e instanceof Error?e.message:'Erro inesperado');setState('error');});},[]);
 const visible=sortRepos(filterRepos(repos,debounced),sort);
 return <main>
  <header><p className="eyebrow">GitHub Explorer · organização vinimanara</p><h1>PersonalRepo</h1>
  <p className="sub">Repositórios públicos com busca instantânea, cache de 6h e proteção contra limite da API. Projeto de 2021 modernizado em 2026 — mesma ideia, engenharia atual.</p></header>
  <div className="toolbar">
   <input aria-label="Buscar repositório" placeholder="Buscar por nome, descrição ou linguagem…" value={query} onChange={e=>{setQuery(e.target.value);apply(e.target.value);}}/>
   <select aria-label="Ordenar" value={sort} onChange={e=>setSort(e.target.value as SortKey)}><option value="updated">Atualização</option><option value="stars">Estrelas</option><option value="name">Nome</option></select>
  </div>
  {state==='loading'&&<p role="status">Carregando repositórios…</p>}
  {state==='error'&&<p role="alert" className="error">{msg}</p>}
  {state==='ok'&&<><p className="meta">{visible.length} de {repos.length} repositórios{cached?' · do cache':''}</p>
  {visible.length===0?<p>Nenhum repositório encontrado para “{debounced}”.</p>:
  <ul>{visible.map(r=><li key={r.id}><div><strong>{r.name}</strong>{r.fork&&<span className="tag">fork</span>}<p>{r.description??'Sem descrição.'}</p>
   <small>{r.language??'—'} · ★ {r.stargazers_count} · atualizado em {new Date(r.updated_at).toLocaleDateString('pt-BR')}</small></div>
   <a href={r.html_url} target="_blank" rel="noreferrer">Acessar repo →</a></li>)}</ul>}</>}
  <footer>React 19 · TypeScript · Vite · Vitest · API pública do GitHub</footer>
 </main>;
}
