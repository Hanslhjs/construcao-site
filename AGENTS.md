<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

## Regras do Projeto (Não Gerenciadas pelo Next.js)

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

### Estado Atual do Projeto

| Área | Estado |
|------|--------|
| Landing page collage (`/`) | Implementada |
| Envio de manifestação (`/enviar`) | Implementado |
| Acompanhamento por protocolo (`/acompanhar`) | Implementado |
| Notícias (`/noticias`) + notícias na landing | Implementado |
| Painel admin (`/admin`) | Implementado (login, visão geral, manifestações, notícias) |
| Autenticação | JWT próprio (`jose`) + `bcryptjs` |
| Upload de capa | Implementado em `storage/uploads/news/` |
| E-mails (Resend) | Implementado (opcional) — protocolo ao aluno + alerta admin |
| Banco | SQLite local (`prisma/dev.db`) |
| Deploy / GitHub Pages | Adiado (workflow desativado) |
| Testes automatizados | Pendente |

### Autenticação e Permissões

- **Não usa NextAuth no fluxo atual** (a dependência segue instalada, mas não é usada). A autenticação é feita em `src/lib/auth.ts` com `jose`:
  - token em cookie `auth-token` (`httpOnly`, `SameSite=Lax`, `Secure` em produção);
  - validade de 8 horas;
  - `issuer: gremio-construcao`, `audience: gremio-admin`;
  - `JWT_SECRET` obrigatório e forte em produção.
- Senhas com `bcrypt` (12 rounds) em `src/lib/password.ts`.
- Rotas admin usam `requireAdmin()` e mapeiam erros para `401`/`403`.
- **Alunos nunca logam** — enviam anônimo/identificado sem conta.
- Apenas `ADMIN` acessa o painel atualmente. Não há middleware; a proteção é feita nas rotas de API e na tela `/admin`.
- Rate limit em `src/lib/rate-limit.ts`: login 5/min, manifestações 10/min, upload 20/min (por IP, em memória).

### Convenções de Código (Resumo)

| Regra | Detalhe |
|-------|---------|
| **Path alias** | `@/*` → `src/*` (`tsconfig.json`) |
| **Imports** | React/Next → libs → `@/*` → relativo |
| **Componentes** | PascalCase, um por arquivo, `export function Nome()` |
| **Props** | Interface `NomeProps` + function component tipado |
| **Tailwind v4** | Tokens via `var(--token)` ou classes utilitárias; **sem** `tailwind.config.ts` |
| **Server/Client** | Default = Server Component; `"use client"` só quando necessário (hooks, interatividade) |
| **Strict TS** | `strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` |
| **API** | Route Handlers em `src/app/api/**/route.ts`; validação manual + Prisma; respostas de erro padronizadas `{ error }` |
| **Prisma** | `import { prisma } from "@/lib/prisma"`; transações em mudanças de status/resposta |

### Identidade Visual (Design System)

- **Tokens**: `src/app/globals.css` → `@theme` (cores, fontes, espaçamento, sombras, raios, z-index)
- **Utilitários collage**: `.grain`, `.halftone`, `.torn-paper*`, `.tape-*`, `.scribble-underline`, `.stamp`, `.polaroid-caption`
- **Componentes base**: `.btn-collage`, `.badge-collage`, `.card-collage`, `.input-collage`, `.container-collage`, `.header-collage`, `.footer-collage`
- **Animações**: CSS scroll-driven (`.animate-fade-up`, `.delay-*`, `.float-gentle`)
- **Footer**: **Sempre escuro** (`--color-footer-bg`) — não inverte com tema
- **Sem emojis na interface** — usar ícones Lucide quando necessário
- **Breakpoint principal**: `700px` para responsividade
- **Hero**: CSS global `src/components/hero/hero-collage.css` (não usar CSS Modules — ver `03 - Design system.md`)

### Upload e Armazenamento

- Imagens enviadas pelo painel ficam em `storage/uploads/news/` (fora de `public/`).
- Servidas por `src/app/uploads/news/[filename]/route.ts` em `/uploads/news/[filename]`.
- Validação por **magic bytes** (JPEG, PNG, GIF, WebP, AVIF), limite de 5 MB.
- Pasta `storage/uploads/` é gitignored.

### E-mails Transacionais (Resend)

- `src/lib/emails.ts`: templates HTML + texto puro (com escape de HTML) e envio via `resend`.
- `POST /api/manifestations` agenda o envio com `after()` (após responder `201`); falhas são logadas (`[email] Falha...`) e nunca quebram a manifestação.
- Dois e-mails opcionais:
  - protocolo para o aluno — só quando `authorEmail` parece um e-mail válido (o campo aceita telefone);
  - alerta de nova manifestação para `ADMIN_NOTIFICATION_EMAIL`.
- Sem `RESEND_API_KEY`, nada é enviado. Padrão de remetente `Grêmio Construção <onboarding@resend.dev>` só entrega ao dono da conta Resend; para alunos, verificar domínio e definir `EMAIL_FROM`.

### Variáveis de Ambiente (Nomes — Valores NUNCA no Código/Doc)

| Chave | Obrigatória | Finalidade |
|-------|-------------|------------|
| `DATABASE_URL` | Sim | Prisma (SQLite local `file:./dev.db`; banco online no deploy) |
| `JWT_SECRET` | Sim | Assinatura dos tokens JWT do painel (32+ caracteres) |
| `RESEND_API_KEY` | Não | Envio de e-mails (sem ela, e-mails desativados) |
| `EMAIL_FROM` | Não | Remetente verificado no Resend (padrão `onboarding@resend.dev`) |
| `ADMIN_NOTIFICATION_EMAIL` | Não | Alerta de nova manifestação (vazio desliga) |
| `NEXT_PUBLIC_SITE_URL` | Não | URL pública usada nos links dos e-mails |
| `NEXTAUTH_SECRET` | Não | Legado; não usado pela auth atual |
| `NEXTAUTH_URL` | Não | Legado; não usado pela auth atual |

> Template em `.env.example`. Nunca comite valores reais.

### Configuração do Next.js

- `trailingSlash: true`
- `cacheComponents: false` e `partialPrefetching: false`
- `experimental.turbopackFileSystemCacheForDev: false` (evita bug de reload loop do Next 16.4 com abas abertas)
- Headers de segurança em `next.config.ts` (`headers()`), aplicados quando há servidor Node
- `output: "export"` e `basePath` só quando `GITHUB_PAGES=true` (desativado no momento)

### Roadmap Atual

Concluído: landing, envio, acompanhamento, notícias, painel admin, auth JWT, upload seguro, headers, rate limits e e-mails de protocolo via Resend.

Próximos passos:

1. Trocar o SQLite local por banco online gratuito e ajustar o deploy
2. Storage externo para imagens em produção (filesystem serverless é efêmero)
3. `authorId` dinâmico ao criar notícia (hoje fixo em `1`)
4. Testes automatizados + CI
5. Revisão de dependências legadas (`next-auth`, `zod`, `date-fns`)

> Ver `02 - Roadmap.md` no vault para detalhes e checkboxes.

---

**Lembre-se**: Código explica *como*; documentação explica *por quê*. Mantenha as duas sincronizadas.
