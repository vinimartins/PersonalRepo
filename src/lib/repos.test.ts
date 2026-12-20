import { describe,it,expect,vi,beforeEach } from 'vitest';
import { filterRepos,sortRepos,fetchRepos,debounce,type Repository } from './repos';
const repo=(p:Partial<Repository>):Repository=>({id:1,name:'a',description:null,html_url:'https://github.com/x/a',language:'TypeScript',stargazers_count:0,updated_at:'2026-01-01T00:00:00Z',fork:false,...p});
beforeEach(()=>{vi.stubGlobal('localStorage',{getItem:()=>null,setItem:vi.fn()});});
describe('filter/sort',()=>{it('filtra por nome/descrição/linguagem',()=>{expect(filterRepos([repo({name:'CrudLogin'}),repo({id:2,name:'outro',language:'Go'})],'crud')).toHaveLength(1); expect(filterRepos([repo({})],'typescript')).toHaveLength(1);});
it('ordena por estrelas/nome/atualização',()=>{const r=[repo({name:'b',stargazers_count:1}),repo({id:2,name:'a',stargazers_count:9})]; expect(sortRepos(r,'stars')[0].name).toBe('a'); expect(sortRepos(r,'name')[0].name).toBe('a');});});
describe('fetchRepos',()=>{it('dedupe chamadas simultâneas',async()=>{let n=0; const f=vi.fn(async()=>{n++; return {ok:true,status:200,headers:new Headers(),json:async()=>[repo({})]} as Response;}); const [a,b]=await Promise.all([fetchRepos(f as never),fetchRepos(f as never)]); expect(n).toBe(1); expect(a.repos).toEqual(b.repos);});
it('429 vira erro amigável com backoff',async()=>{const f=vi.fn(async()=>({ok:false,status:429,headers:new Headers({'retry-after':'60'}),json:async()=>({})} as Response)); await expect(fetchRepos(f as never,Date.now()+10_000_000)).rejects.toThrow(/Limite/);});});
describe('debounce',()=>{it('só executa a última',async()=>{vi.useFakeTimers(); const fn=vi.fn(); const d=debounce(fn,200); d(); d(); vi.advanceTimersByTime(200); expect(fn).toHaveBeenCalledTimes(1); vi.useRealTimers();});});
