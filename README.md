# PersonalRepo — GitHub Explorer

Explorador dos repositórios públicos da organização **vinimanara** no GitHub, com busca instantânea, ordenação e cache.

**Demo:** https://vinimartins.github.io/PersonalRepo/

![PersonalRepo](docs/screenshot.svg)

## Por que este projeto importa

Criado em 2021 como página simples em React 17 + webpack, foi **modernizado em 2026 sem reescrever a ideia**: mesma função, engenharia atual. É um exemplo de manutenção e evolução de produto antigo — consumo de API pública com resiliência, não só projeto novo.

## O que mudou na modernização

- React 19 + TypeScript 5 + Vite (saíram webpack, Babel e node-sass)
- Busca com **debounce** por nome, descrição e linguagem
- **Cache de 6h** em `localStorage`, **dedupe** de chamadas simultâneas e **backoff** respeitando `Retry-After` em 403/429 da API do GitHub
- Ordenação por atualização, estrelas ou nome; estados de carregando, erro e vazio
- Testes com Vitest cobrindo filtro, ordenação, debounce, dedupe e limite da API
- Layout responsivo e acessível (labels, foco visível, `role=status/alert`)

## Como rodar

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes
npm run build   # produção
```

## Stack

React 19 · TypeScript · Vite · Vitest · API pública do GitHub (sem chave, com cache para não estourar o limite)
