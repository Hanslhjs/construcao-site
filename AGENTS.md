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
| Envio de manifestação (`/enviar`) | Implementado (cartões de tipo, tema, anonimato, validação inline) |
| Acompanhamento por protocolo (`/acompanhar`) | Implementado |
| Notícias (`/noticias`) + notícias na landing | Implementado |
| Painel admin (`/admin`) | Implementado (login, visão geral, manifestações, notícias) |
| Autenticação | JWT próprio (`jose`) + `bcryptjs` |
| Upload de capa | Vercel Blob em produção (`sharp` → WebP ≤1600px); fallback local em dev |
| E-mails (Resend) | Implementado (opcional) — desligados no lançamento (sem `RESEND_API_KEY`) |
| Banco | PostgreSQL (Neon) — `prisma db push`; dev no branch `dev`, produção no principal |
| Deploy | Vercel Hobby (`gru1`) + Neon Free (`sa-east-1`) + Vercel Blob Hobby — pronto para publicar (push + import na Vercel) |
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
- **Painel admin responsivo** (`AdminPanel.tsx` + `globals.css`):
  - Abas em `.tab-nav` (scroll horizontal, scrollbar oculta) dentro de barra sticky em `top-16`.
  - Manifestações: cartões em `< lg` (`lg:hidden`) e tabela `.table-editorial` só em `lg:block`.
  - Modal: em `≤639px` o `.modal-panel` vira bottom sheet (`.modal-overlay` com `place-items: end stretch`); trava o scroll do body e fecha com Esc/toque fora.
  - `.input-compact` tem `font-size: 1rem` e `min-height: 2.75rem` em `≤639px` (evita zoom do iOS).
  - **Atenção**: `.input-compact` não está em `@layer`, então vence utilitários Tailwind (`pl-9`, `sm:w-64`). Use `.input-search`/`.input-status` para medidas; grids de coluna única precisam de `grid-cols-1` explícito para não estourar a largura.

### Upload, Armazenamento e Limites

- **Produção**: `src/lib/storage.ts` envia as capas para o **Vercel Blob** (`@vercel/blob`) quando `BLOB_READ_WRITE_TOKEN` está definido; `deleteNewsCover` remove do Blob a capa antiga ao editar/excluir notícia (ignora URLs que não sejam do Blob).
- **Dev sem token**: fallback em `src/app/api/admin/upload/route.ts` grava em `storage/uploads/news/` (fora de `public/`, gitignored), servido por `src/app/uploads/news/[filename]/route.ts` (rota legada/dev).
- **Validação**: **magic bytes** (JPEG, PNG, GIF, WebP, AVIF), limite de 5 MB; toda imagem é reencodada com **`sharp`** para **WebP ≤1600px** (qualidade 80) — `sharp` é dependência de produção.
- **Limites de tamanho** (fonte única em `src/lib/manifestation.ts` → `MANIFESTATION_LIMITS` e `src/lib/news.ts` → `NEWS_LIMITS`, espelhados com `maxLength` nos formulários):
  - manifestação: título 140, conteúdo 2.000, `authorName` 100, `authorEmail` 254; resposta/nota do admin 5.000;
  - notícia: título 160, resumo 300, conteúdo 30.000, categoria 40, link 500; campos validados por `parseNewsInput` em `src/lib/news.ts`.
- **Vercel Blob Hobby**: 1 GiB storage, 10 GB transfer/mês, 2.000 advanced ops/mês (hard caps, sem cobrança).
- **Next.js**: CSP (`img-src` já aceita `https:`, `data:`, `blob:`) e `images.remotePatterns` aceitam o host do Blob sem mudança.

### E-mails Transacionais (Resend)

- `src/lib/emails.ts`: templates HTML + texto puro (com escape de HTML) e envio via `resend`.
- `POST /api/manifestations` agenda o envio com `after()` (após responder `201`); falhas são logadas (`[email] Falha...`) e nunca quebram a manifestação.
- Dois e-mails opcionais:
  - protocolo para o aluno — só quando `authorEmail` parece um e-mail válido (o campo aceita telefone);
  - alerta de nova manifestação para `ADMIN_NOTIFICATION_EMAIL`.
- Ambos incluem o **tema** quando informado (opcional).

### Manifestações — Tipo e Tema

- **Tipo** (obrigatório): `SUGESTAO`, `RECLAMACAO`, `IDEIA`, `RELATO`, `DEMANDA`, `OUTRO` — validado em `POST /api/manifestations`. No `/enviar`, os 5 primeiros são cartões-botão e `OUTRO` é o link "Não sei onde encaixar".
- **Tema** (opcional): lista fixa `MANIFESTATION_TEMAS` em `src/lib/manifestation.ts` (Ensino, Estrutura, Eventos, Esportes, Cultura, Convivência, Alimentação, Tecnologia, Outro). A API valida com `isValidTema`; o valor é gravado como texto (`Manifestation.tema`) e exibido em `/acompanhar`, painel admin (tabela, busca, detalhe e distribuição por tema na Visão geral) e e-mails.
- **Anonimato**: `authorName`/`authorEmail` são opcionais; o checkbox "Quero enviar anonimamente" limpa e desabilita os dois no formulário.
- Sem `RESEND_API_KEY`, nada é enviado. Padrão de remetente `Grêmio Construção <onboarding@resend.dev>` só entrega ao dono da conta Resend; para alunos, verificar domínio e definir `EMAIL_FROM`.

### Variáveis de Ambiente (Nomes — Valores NUNCA no Código/Doc)

| Chave | Obrigatória | Finalidade |
|-------|-------------|------------|
| `DATABASE_URL` | Sim | Prisma em runtime — pooler do Neon (`-pooler`), sem `channel_binding` |
| `DIRECT_URL` | Sim | Conexão direta do Neon para `prisma db push`/migrações (sem `-pooler`) |
| `JWT_SECRET` | Sim | Assinatura dos tokens JWT do painel (32+ caracteres) |
| `BLOB_READ_WRITE_TOKEN` | Prod: sim / Dev: não | Vercel Blob para capas de notícias (sem ele em dev, salva localmente) |
| `NEXT_PUBLIC_SITE_URL` | Não | URL pública usada em links de e-mails e metadados |
| `RESEND_API_KEY` | Não | Envio de e-mails (sem ela, e-mails desativados; não definir no lançamento) |
| `EMAIL_FROM` | Não | Remetente verificado no Resend (padrão `onboarding@resend.dev`) |
| `ADMIN_NOTIFICATION_EMAIL` | Não | Alerta de nova manifestação (vazio desliga) |
| `SEED_ADMIN_EMAIL` | Não (só seed) | Admin criado pelo seed (padrão `admin@gremio.local`) |
| `SEED_ADMIN_PASSWORD` | Não (só seed) | Senha do admin criado pelo seed (padrão `admin`) |
| `SEED_ADMIN_NAME` | Não (só seed) | Nome do admin criado pelo seed (padrão `Administrador`) |
| `NEXTAUTH_SECRET` | Não | Legado; não usado pela auth atual |
| `NEXTAUTH_URL` | Não | Legado; não usado pela auth atual |

> Template em `.env.example`. Nunca comite valores reais. Em produção, o admin real é definido via `SEED_ADMIN_*` apenas ao rodar o seed no banco do branch principal (arquivo local gitignored ou variáveis de ambiente).

### Configuração do Next.js e Deploy

- `trailingSlash: true`
- `cacheComponents: false` e `partialPrefetching: false`
- `experimental.turbopackFileSystemCacheForDev: false` (evita bug de reload loop do Next 16.4 com abas abertas)
- Headers de segurança em `next.config.ts` (`headers()`), aplicados quando há servidor Node
- `output: "export"` e `basePath` só quando `GITHUB_PAGES=true` (desativado no momento)
- `vercel.json`: `{ "regions": ["gru1"] }` (Hobby permite 1 região; mesma cidade do Neon `sa-east-1`)
- `package.json`: `"build": "prisma generate && next build"`; `sharp` em `dependencies`
- Deploy 100% grátis sem cartão: **Vercel Hobby + Neon Free + Vercel Blob Hobby**; sem `RESEND_API_KEY`/`EMAIL_FROM`/`ADMIN_NOTIFICATION_EMAIL` no lançamento (e-mails desligados)
- Banco: PostgreSQL; `prisma db push` (sem migrations) no branch `dev` local e no branch principal de produção
- Passo a passo completo de deploy no `README.md` (seção **Deploy**)

### Roadmap Atual

Concluído: landing, envio, acompanhamento, notícias, painel admin responsivo, auth JWT, upload seguro, headers, rate limits, e-mails de protocolo via Resend, PostgreSQL/Neon, Vercel Blob + `sharp`, limites de tamanho nas APIs/formulários, seed parametrizado e configuração de deploy (`vercel.json`).

Próximos passos:

1. Publicar: commit + push para o GitHub e importar o repositório na Vercel (projeto + Blob store)
2. Configurar variáveis na Vercel, rodar `prisma db push` + seed no branch principal do Neon (admin real) e fazer o smoke test em produção
3. `authorId` dinâmico ao criar notícia (hoje fixo em `1`)
4. Testes automatizados + CI
5. Revisão de dependências legadas (`next-auth`, `zod`, `date-fns`)

> Ver `02 - Roadmap.md` no vault para detalhes e checkboxes.

---

**Lembre-se**: Código explica *como*; documentação explica *por quê*. Mantenha as duas sincronizadas.
