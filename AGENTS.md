<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

## 📚 Regras do Projeto (Não Gerenciadas pelo Next.js)

### Documentação Viva no Obsidian (Obrigatório)

**Vault**: `D:\ObsidianProjets\Construcao` (abrir no Obsidian: *Open folder as vault*)

**Regra de Ouro**: **Toda etapa concluída deve atualizar a documentação** — sem exceção.

#### Fluxo Obrigatório por Etapa

Ao terminar qualquer tarefa (feature, fix, refactor, decisão), execute **nesta ordem**:

1. **Diário**: Crie/atualize `10 - Diário de bordo/AAAA-MM-DD - Nome.md` usando `99 - Templates/Template - Etapa.md`
2. **Painel**: Atualize a tabela de status em `00 - Início.md`
3. **Nota Técnica**: Atualize a(s) nota(s) afetada(s) (ex: `05 - Modelo de dados.md`, `07 - Rotas e páginas.md`, `03 - Design system.md`, etc.)
4. **Decisão (se houver)**: Adicione ADR em `09 - Decisões.md` usando `99 - Templates/Template - ADR.md`
5. **Roadmap**: Marque checkboxes em `02 - Roadmap.md`
6. **Link**: Adicione a nota nova no índice de `00 - Início.md`

#### Princípios da Documentação

- **Não copie código** — aponte o arquivo (`src/app/page.tsx`) e explique a *intenção*
- **Nunca comite segredos** — `.env` só com nomes das chaves, nunca valores
- **Frontmatter obrigatório** em toda nota: `tipo`, `status`, `atualizado`, `tags`
- **Links internos**: `[[Nome da Nota]]` (Wikilink Obsidian)
- **Diagramas**: Mermaid nativo (texto versionável)
- **Tags**: `#produto #design #engenharia #operacao #decisao #diario #ambiente`

#### Estrutura do Vault (Referência Rápida)

```
D:\ObsidianProjets\Construcao\
├── 00 - Início.md              ← MOC + painel + links
├── 01 - Visão e requisitos.md
├── 02 - Roadmap.md
├── 03 - Design system.md
├── 04 - Arquitetura e stack.md
├── 05 - Modelo de dados.md
├── 06 - Autenticação e permissões.md
├── 07 - Rotas e páginas.md
├── 08 - Setup e operação.md
├── 09 - Decisões.md            ← ADRs centralizados
├── 10 - Diário de bordo/       ← Uma nota por etapa
├── 11 - Glossário.md
└── 99 - Templates/             ← Template - Etapa.md, Template - ADR.md
```

---

### Convenções de Código (Resumo)

| Regra | Detalhe |
|-------|---------|
| **Path alias** | `@/*` → `src/*` (`tsconfig.json`) |
| **Imports** | React/Next → libs → `@/*` → relativo |
| **Componentes** | PascalCase, um por arquivo, `export function Nome()` |
| **Props** | Interface `NomeProps` + function component tipado |
| **Tailwind v4** | Tokens via `var(--token)` ou classes utilitárias; **sem** `tailwind.config.ts` |
| **Server/Client** | Default = Server Component; `"use client"` só quando necessário (hooks, interatividade, Server Actions) |
| **Strict TS** | `strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` |
| **Server Actions** | `"use server"` no topo, validação Zod no boundary, retorno tipado `{ success } | { error }` |
| **Prisma** | `import { prisma } from "@/lib/prisma"`; transações implícitas em actions |

---

### Identidade Visual (Design System)

- **Tokens**: `src/app/globals.css` → `@theme` (cores, fontes, espaçamento, sombras, raios, z-index)
- **Utilitários collage**: `.grain`, `.halftone`, `.torn-paper*`, `.tape-*`, `.scribble-underline`, `.stamp`, `.polaroid-caption`
- **Componentes base**: `.btn-collage`, `.badge-collage`, `.card-collage`, `.input-collage`, `.container-collage`, `.header-collage`, `.footer-collage`
- **Animações**: CSS scroll-driven (`.animate-fade-up`, `.delay-*`, `.float-gentle`); Framer Motion só para micro-interações futuras
- **Footer**: **Sempre escuro** (`--color-footer-bg`) — não inverte com tema

---

### Autenticação e Permissões

- **NextAuth v5** (beta) — `credentials` provider, JWT session
- **Middleware**: `src/middleware.ts` protege `/painel/*`
- **Roles**: `ADMIN` (gerencia usuários) / `EDITOR` (manifestações + notícias)
- **Alunos**: **Nunca logam** — enviam anônimo/identificado sem conta
- **Seed admin**: `npx tsx scripts/seed-admin.ts` (uma vez no deploy)

---

### Variáveis de Ambiente (Nomes — Valores NUNCA no Código/Doc)

| Chave | Finalidade |
|-------|------------|
| `DATABASE_URL` | Prisma (SQLite dev / MySQL prod) |
| `NEXTAUTH_SECRET` | Assinatura JWT (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | URL canônica (ex: `https://gremioconstrucao.com`) |

---

### FreeLLMAPI (Router Local)

- **Endpoint**: `http://127.0.0.1:3001/v1` (OpenAI-compatible)
- **Modelo padrão OpenCode**: `freellmapi/auto`
- **Auto-start**: Tarefa agendada "FreeLLMAPI Router" no logon Windows
- **Launcher**: `C:\Users\HanZ\freellmapi\router-hidden.vbs` (janela oculta)
- **Recuperação**: `Start-ScheduledTask -TaskName "FreeLLMAPI Router"`

---

### Próximas Features (Roadmap Atual)

1. `/enviar` — Formulário multi-tipo + Zod + Server Action + protocolo
2. `/acompanhar` — Busca protocolo + timeline pública
3. `/noticias` — Lista paginada + detalhe `[slug]`
4. `/login` + NextAuth config + middleware
5. `/painel/*` — Dashboard, manifestações, notícias, usuários
6. Deploy Vercel + MySQL (Neon/PlanetScale)
7. Testes (Vitest + Playwright) + CI/CD

> Ver `02 - Roadmap.md` no vault para detalhes e checkboxes.

---

**Lembre-se**: Código explica *como*; documentação explica *por quê*. Mantenha as duas sincronizadas.