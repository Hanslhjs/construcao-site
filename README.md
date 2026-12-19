# Grêmio Construção — Site de Manifestações

> **Sua voz constrói.** Canal oficial do Grêmio Estudantil Construção para receber sugestões, reclamações, ideias, relatos e demandas dos alunos — anônimas ou identificadas — com protocolo de acompanhamento e resposta pública.

---

## Visão Rápida

| Item | Detalhe |
|------|---------|
| **Problema** | Alunos sem canal estruturado, rastreável e seguro para falar com o Grêmio |
| **Solução** | Formulário multi-tipo + protocolo aleatório `GC-2026-XXXXXX` + acompanhamento público sem login |
| **Público** | Alunos (envio e acompanhamento), membros do Grêmio (painel restrito) |
| **Privacidade** | Anonimato real por padrão; nome e contato são opcionais |
| **Custo** | Zero — Vercel Hobby + Neon Free (Postgres) + Vercel Blob Hobby; sem cartão de crédito |

---

## Stack

- **Framework**: Next.js 16.4.6 (App Router, Turbopack, React 19)
- **Linguagem**: TypeScript (strict)
- **Estilo**: Tailwind CSS v4 (tokens via `@theme` em `globals.css`)
- **Banco**: PostgreSQL no Neon (Free) — dev no branch `dev`, produção no branch principal (`main`/`primary`). Conexão pooled (`DATABASE_URL`) em runtime e direta (`DIRECT_URL`) para `prisma db push`/migrações
- **Storage de imagens**: Vercel Blob em produção; fallback local (`storage/uploads/news/`) em dev quando `BLOB_READ_WRITE_TOKEN` não está definido. Capas são reencodadas para WebP (≤1600px) com `sharp`
- **Hospedagem**: Vercel (região `gru1` — São Paulo, via `vercel.json`)
- **ORM**: Prisma 5.22
- **Auth**: JWT próprio com `jose` + `bcryptjs` (cookie `auth-token` httpOnly)
- **E-mails**: Resend (`resend` SDK) — opcional; envia protocolo ao aluno e alerta ao admin. No lançamento em produção ficam **desligados** (sem `RESEND_API_KEY`)
- **Validação**: manual nas rotas de API (Zod segue instalado, mas não é usado no fluxo atual)
- **Ícones**: Lucide React
- **Utilitários**: `clsx` + `tailwind-merge` (`cn()`)

> **Dependências legadas**: `next-auth`, `zod` e `date-fns` continuam no `package.json`, mas não estão conectados ao fluxo atual. A autenticação é feita por JWT próprio.

---

## Funcionalidades

### Público

- **Landing page** (`/`) com hero collage, como funciona, categorias, notícias do banco e CTA.
- **Enviar manifestação** (`/enviar`) com 5 tipos em cartões-botão (Sugestão, Ideia, Reclamação, Relato, Demanda) + link "Não sei onde encaixar" (`OUTRO`), tema opcional, título, mensagem, opção de anonimato, nome/contato opcionais e protocolo gerado no envio.
  - Layout em 2 colunas no desktop (tipo/tema/título | mensagem/anonimato/identificação/envio) e empilhado no mobile.
  - Se o contato informado for um e-mail válido, o protocolo também é enviado por e-mail (via Resend).
- **Acompanhar protocolo** (`/acompanhar`) com busca pública, status e resposta do Grêmio sempre visível.
- **Notícias** (`/noticias`) com lista de notícias publicadas, categoria, capa, data e botão "Saiba mais".

### Painel do Grêmio (`/admin`)

- Login restrito a administradores.
- **Visão geral**: totais por status/tipo, gráficos de rosca (donut) por status e tipo, distribuição por tema em barras, manifestações recentes e notícias recentes.
- **Manifestações**: lista, busca (inclui tema), filtro por status, detalhe com tema, resposta e mudança de status.
  - Salvar uma resposta em manifestação `RECEBIDA`/`EM_ANALISE` marca automaticamente como `RESPONDIDA` e registra o histórico.
- **Notícias**: criar, editar, publicar/despublicar e excluir.
  - Campos: título, resumo, conteúdo, categoria, capa e link do botão "Saiba mais".
  - Upload de capa com validação real de imagem.
- **Responsivo (celular)**:
  - Abas fixas no topo com rolagem horizontal e cabeçalho compacto (ações só com ícone em telas pequenas).
  - Visão geral: cards 2×2, donuts de 128px e distribuição por tema em 2 colunas.
  - Manifestações: abaixo de `lg` a tabela vira cartões (protocolo, título, status, tipo · tema · data, autor e ações Abrir/Excluir); a tabela editorial fica só no desktop.
  - Detalhe: abaixo de `sm` o modal vira bottom sheet (trava o scroll do fundo e fecha com Esc ou toque fora).
  - Campos `.input-compact` com 16px no mobile (evita zoom automático no iOS) e botões de salvar em largura total.

### Regras de notícias

- Toda notícia publicada aparece em `/noticias`; as 3 mais recentes aparecem na landing.
- O botão "Saiba mais" usa `linkUrl` quando definido:
  - link externo (`http(s)://`) abre em nova aba;
  - link interno (`/...`) abre na mesma aba;
  - sem link, abre o conteúdo em modal.
- Links perigosos (`javascript:`, `data:`) são bloqueados.

---

## E-mails (Resend)

O envio de e-mails é **opcional** e *best-effort* (templates em `src/lib/emails.ts`):

- **Protocolo para o aluno**: enviado quando o contato informado parece um e-mail válido (o campo aceita e-mail ou telefone; telefones são ignorados).
- **Alerta ao admin**: enviado para `ADMIN_NOTIFICATION_EMAIL`, se definido, com protocolo, tipo, tema (se informado), título e identificação.
- **Sem `RESEND_API_KEY`**: nada é enviado e o app funciona normalmente.
- **Não bloqueia nem quebra o envio**: os e-mails rodam após a resposta HTTP (`after()` do Next.js); falhas são logadas (`[email] Falha...`) e nunca alteram o `201` da manifestação.
- **Free tier do Resend**: 3.000 e-mails/mês (100/dia), suficiente para o volume esperado.

> **Importante**: o remetente padrão `onboarding@resend.dev` só entrega para o e-mail dono da conta Resend. Para enviar o protocolo aos alunos, verifique um domínio no Resend (ex.: `naoresponda@seudominio.com`) e ajuste `EMAIL_FROM`.

---

## Segurança

- Senhas do admin com **bcrypt** (12 rounds). O seed migra senhas antigas em texto plano.
- **JWT** com `issuer`/`audience`, expiração de **8 horas** e cookie `auth-token` `httpOnly`, `SameSite=Lax`, `Secure` em produção.
- **Rate limit** em memória por IP:
  - login: 5 tentativas/min;
  - manifestações: 10 envios/min;
  - upload: 20 envios/min.
- **Headers de segurança** em `next.config.ts`: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` e HSTS em produção.
- **Upload** valida tamanho (5 MB), MIME e **magic bytes** reais (JPEG, PNG, GIF, WebP, AVIF), e reencoda tudo para **WebP** (largura máxima 1600px, qualidade 80) com `sharp` antes de salvar.
- Em produção as imagens vão para o **Vercel Blob** (URLs públicas `https://*.public.blob.vercel-storage.com`). Em dev, sem `BLOB_READ_WRITE_TOKEN`, ficam em `storage/uploads/news/` (fora de `public/`) e são servidas por `/uploads/news/[filename]` com `Content-Type` fixo, `nosniff` e bloqueio de path traversal.
- Ao editar a capa ou excluir uma notícia, a imagem antiga do Blob é removida (melhor esforço).
- **Limites de tamanho** (API + `maxLength` nos formulários):
  - manifestação: título 140, mensagem 2.000, nome 100, contato 254 caracteres; resposta do admin 5.000;
  - notícia: título 160, resumo 300, conteúdo 30.000, categoria 40, link 500 caracteres.
- `JWT_SECRET` forte é obrigatório em produção (32+ caracteres). A validação acontece em **runtime** (em `src/lib/auth.ts`, na primeira operação de auth) e não no carregamento do módulo — assim o `next build` não falha quando a variável ainda não está disponível no build.

> O rate limit em memória funciona em processo único (`next start`). Para múltiplas instâncias/serverless, trocar por Redis/Upstash.

---

## Rotas

### Páginas

| Rota | Descrição |
|------|-----------|
| `/` | Landing page |
| `/enviar/` | Formulário de manifestação |
| `/acompanhar/` | Busca por protocolo |
| `/noticias/` | Lista de notícias publicadas |
| `/admin/` | Painel restrito (login + abas) |

### API

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| `POST` | `/api/manifestations` | Público | Cria manifestação (tipo, tema opcional, título, conteúdo) e retorna protocolo |
| `GET` | `/api/manifestations/[protocol]` | Público | Consulta manifestação por protocolo |
| `GET` | `/api/news` | Público | Lista notícias publicadas |
| `POST` | `/api/auth/login` | Público | Login do admin (bcrypt + JWT) |
| `POST` | `/api/auth/logout` | Público | Remove o cookie de sessão |
| `GET` | `/api/auth/me` | Cookie | Retorna o usuário autenticado |
| `GET` | `/api/admin/dashboard` | Admin | Estatísticas e itens recentes |
| `GET` | `/api/admin/manifestations` | Admin | Lista manifestações com histórico |
| `PATCH` | `/api/admin/manifestations/[id]` | Admin | Responde e/ou muda status |
| `GET` | `/api/admin/news` | Admin | Lista todas as notícias |
| `POST` | `/api/admin/news` | Admin | Cria notícia |
| `PUT` | `/api/admin/news/[id]` | Admin | Atualiza notícia |
| `DELETE` | `/api/admin/news/[id]` | Admin | Exclui notícia |
| `POST` | `/api/admin/upload` | Admin | Envia imagem de capa (reencodada para WebP; Vercel Blob em produção) |
| `GET` | `/uploads/news/[filename]` | Público | Serve imagem local (legado/dev sem Blob) |

> O projeto usa `trailingSlash: true`. Nas chamadas internas, use `/api/...` normalmente; o Next resolve com ou sem barra final.

---

## Estrutura Principal

```
construcao-site/
├── prisma/
│   ├── schema.prisma          # User, Manifestation, ManifestationHistory, News (PostgreSQL)
│   ├── seed.ts                # Admin bcrypt + notícias iniciais (parametrizável por SEED_ADMIN_*)
├── public/                    # Assets estáticos (SVGs, hero)
├── storage/
│   └── uploads/news/          # Fallback local de imagens em dev (gitignored)
├── vercel.json                # Região das funções: gru1 (São Paulo)
├── src/
│   ├── app/
│   │   ├── globals.css        # Design system completo
│   │   ├── layout.tsx         # Root + 4 famílias de fontes
│   │   ├── page.tsx           # Landing
│   │   ├── enviar/            # Formulário de manifestação
│   │   ├── acompanhar/        # Busca por protocolo
│   │   ├── noticias/          # Lista de notícias
│   │   ├── admin/             # Painel restrito
│   │   ├── api/               # Route handlers
│   │   └── uploads/news/      # Rota legada de imagens locais (dev)
│   ├── components/
│   │   ├── site-header.tsx
│   │   ├── site-footer.tsx
│   │   ├── hero/              # HeroCollage + CSS global
│   │   └── ui/                # Button, Badge, Card, Input, Container
│   └── lib/
│       ├── auth.ts            # JWT (jose), cookie, requireAdmin
│       ├── emails.ts          # E-mails via Resend (protocolo + alerta admin)
│       ├── manifestation.ts   # Temas, isValidTema e limites de tamanho
│       ├── password.ts        # bcrypt hash/verify
│       ├── rate-limit.ts      # Rate limit em memória
│       ├── news.ts            # Links e validação/limites de notícias
│       ├── prisma.ts          # Prisma Client singleton
│       ├── storage.ts         # Vercel Blob (upload/remoção de capas)
│       └── utils.ts           # cn()
├── .env.example
├── next.config.ts             # Headers, trailingSlash, Turbopack
├── vercel.json                # Região gru1
└── package.json
```

---

## Como Rodar Localmente

### Pré-requisitos

- Node.js 22+ (o seed usa `node --experimental-strip-types`)
- npm 10+
- Um projeto **Neon** (Free) com o schema aplicado no branch de dev — veja [Banco de Dados](#banco-de-dados)

### Passos

```bash
# 1. Clone
git clone https://github.com/Hanslhjs/construcao-site.git
cd construcao-site

# 2. Dependências
npm install

# 3. Variáveis de ambiente
cp .env.example .env
# Edite o .env:
# - DATABASE_URL (pooled) e DIRECT_URL (direta) do branch de dev do Neon, sem &channel_binding
# - JWT_SECRET forte
# - BLOB_READ_WRITE_TOKEN é opcional em dev (sem ele, uploads ficam em storage/uploads/news/)
# - E-mails são opcionais (RESEND_API_KEY vazio = desligados)

# 4. Schema no banco
npx prisma generate
npx prisma db push

# 5. Seed (admin + notícias iniciais)
npm run db:seed

# 6. Dev server
npm run dev
# → http://localhost:3000
```

### Login inicial do painel (dev)

Sem `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`, o seed cria:

- **E-mail**: `admin@gremio.local`
- **Senha**: `admin`

> Em produção, defina `SEED_ADMIN_EMAIL`, `SEED_ADMIN_NAME` e `SEED_ADMIN_PASSWORD` (senha forte) **apenas no momento de rodar o seed** — nunca comite esses valores.

### Variáveis de Ambiente (`.env`)

| Chave | Obrigatória | Exemplo | Finalidade |
|-------|-------------|---------|------------|
| `DATABASE_URL` | Sim | `postgresql://user:senha@ep-xxxx-pooler.regiao.aws.neon.tech/neondb?sslmode=require` | Conexão Prisma **pooled** (runtime) — sem `channel_binding` |
| `DIRECT_URL` | Sim | `postgresql://user:senha@ep-xxxx.regiao.aws.neon.tech/neondb?sslmode=require` | Conexão **direta** (usada por `prisma db push`/migrações) |
| `JWT_SECRET` | Sim | 32+ caracteres aleatórios | Assinatura dos tokens do painel |
| `BLOB_READ_WRITE_TOKEN` | Prod: sim | `vercel_blob_rw_...` | Storage das capas no Vercel Blob (criado ao conectar o Blob store na Vercel) |
| `NEXT_PUBLIC_SITE_URL` | Não | `https://seu-projeto.vercel.app` | URL pública usada em links de e-mails e metadados |
| `RESEND_API_KEY` | Não | `re_...` | Envio de e-mails (vazio = desligados) |
| `EMAIL_FROM` | Não | `Grêmio Construção <naoresponda@dominio>` | Remetente (padrão: `onboarding@resend.dev`, só entrega ao dono da conta) |
| `ADMIN_NOTIFICATION_EMAIL` | Não | `gremio@escola.com` | Recebe alerta de nova manifestação (vazio = desligado) |
| `SEED_ADMIN_EMAIL` | Não (só seed) | `admin@escola.com` | E-mail do admin criado pelo seed (padrão `admin@gremio.local`) |
| `SEED_ADMIN_PASSWORD` | Não (só seed) | senha forte | Senha do admin criado pelo seed (padrão `admin`) |
| `SEED_ADMIN_NAME` | Não (só seed) | `Nome do admin` | Nome do admin criado pelo seed (padrão `Administrador`) |
| `NEXTAUTH_SECRET` | Não | — | Legado; não usado pela auth atual |
| `NEXTAUTH_URL` | Não | `http://localhost:3000` | Legado; não usado pela auth atual |

Gere um segredo forte com:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

> **Nunca** comite o `.env`. Use `.env.example` como template.

---

## Comandos Úteis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Dev server (Turbopack) em `http://localhost:3000` |
| `npm run build` | Build de produção (`prisma generate && next build`) |
| `npm run start` | Roda o build local |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check |
| `npm run db:generate` | Gera o Prisma Client |
| `npm run db:migrate` | Cria/aplica migration em dev |
| `npm run db:seed` | Roda `prisma/seed.ts` |
| `npm run db:studio` | Abre o Prisma Studio |
| `npx prisma db push` | Sincroniza o schema sem migration |

---

## Banco de Dados

- **Engine**: PostgreSQL (Neon Free) — `provider = "postgresql"` em `prisma/schema.prisma`, com `directUrl = env("DIRECT_URL")`.
- **Dev**: branch `dev` do projeto Neon (configure `DATABASE_URL`/`DIRECT_URL` no `.env` local).
- **Produção**: branch principal (`main`/`primary`) do mesmo projeto Neon, configurado nas variáveis da Vercel.
- **Conexões**: `DATABASE_URL` usa o endpoint **pooled** (`-pooler`) para o runtime serverless; `DIRECT_URL` usa o endpoint direto para `prisma db push`. Remova `&channel_binding=require` das duas strings ao copiar do console do Neon.
- **Schema**: `prisma/schema.prisma`. Sem histórico de migrations — o schema é aplicado com `npx prisma db push` (dev e produção).
- **Seed**: cria o admin com hash bcrypt e as 3 notícias iniciais. Usa `SEED_ADMIN_EMAIL`, `SEED_ADMIN_NAME` e `SEED_ADMIN_PASSWORD` se definidos (padrão de dev: `admin@gremio.local` / `admin`).
- **Capacidade (Neon Free, 1 GiB)**: manifestações ~2–3 KB e notícias ~2–3 KB → centenas de milhares de registros; os limites de tamanho nas APIs são a principal proteção contra abuso.

### Protocolo

O protocolo é **aleatório**, no formato `GC-2026-XXXXXX`:

- 6 caracteres alfanuméricos;
- alfabeto sem caracteres confusos (`O`, `0`, `I`, `1`);
- verificação de duplicidade com fallback por timestamp.

---

## Upload de Imagens

- **Produção**: Vercel Blob (`@vercel/blob`) — `src/lib/storage.ts` envia para `news/<timestamp>-<uuid>.webp` e remove a capa antiga ao editar/excluir a notícia.
- **Dev sem `BLOB_READ_WRITE_TOKEN`**: fallback local em `storage/uploads/news/` (fora de `public/`, gitignored), servido por `/uploads/news/[filename]` com cache imutável e `nosniff`. A rota `/uploads/news/[filename]` é apenas legado/dev.
- **Validação**: limite de 5 MB, formatos JPG, PNG, WebP, GIF e AVIF, conferidos por **magic bytes**.
- **Otimização**: toda imagem é reencodada com `sharp` para **WebP ≤1600px** (qualidade 80) antes de salvar — reduz o consumo do Blob (1 GiB no Hobby).
- Nome: timestamp + UUID curto + `.webp`.

---

## Deploy (100% gratuito, sem cartão)

Stack de produção: **Vercel Hobby** (Next.js + funções em `gru1`/São Paulo) + **Neon Free** (PostgreSQL em `sa-east-1`) + **Vercel Blob Hobby** (capas das notícias). Nenhum exige cartão de crédito; os limites são hard caps (ao exceder, o serviço é bloqueado, não cobrado).

- **GitHub Pages**: desativado durante o desenvolvimento (`.github/workflows/pages.yml.disabled`). O app depende de servidor e banco.
- **Região**: `vercel.json` fixa `"regions": ["gru1"]` (Hobby permite 1 região) — mesma cidade do Neon (`sa-east-1`).
- **Build**: `npm run build` roda `prisma generate && next build`.
- **Banco de produção (limpo)**: aplicar o schema e rodar o seed **uma única vez** contra o branch principal do Neon, com o admin real definido via `SEED_ADMIN_*` (em arquivo local gitignored ou variáveis de ambiente, sem expor segredos):

  ```bash
  # usando as URLs do branch principal (produção) no .env.seed.local / ambiente
  npx prisma db push
  npm run db:seed
  ```

- **Variáveis na Vercel**:
  - `DATABASE_URL` (pooled, branch principal do Neon, sem `channel_binding`)
  - `DIRECT_URL` (direta, branch principal do Neon, sem `channel_binding`)
  - `JWT_SECRET` (novo, forte)
  - `NEXT_PUBLIC_SITE_URL=https://<projeto>.vercel.app`
  - `BLOB_READ_WRITE_TOKEN` (gerado ao conectar um Blob store ao projeto)
  - **Não definir** `RESEND_API_KEY`, `EMAIL_FROM` nem `ADMIN_NOTIFICATION_EMAIL` no lançamento (e-mails desligados).
- **Pós-deploy**: testar login admin, envio real, acompanhamento, notícias, dashboard, upload/exclusão de capa e remover dados de teste.
- **Limites grátis (referência)**: Neon Free 1 GiB storage / 100 CU-h/mês (scale-to-zero após 5 min); Vercel Hobby 100 GB transfer / 1M invocations; Vercel Blob Hobby 1 GiB storage / 10 GB transfer / 2.000 advanced ops/mês.

> Se `gru1` não funcionar no projeto, o plano B é recriar o Neon em `us-east-1` (projeto vazio) e ajustar a região.

---

## Documentação Viva (Obsidian)

Toda decisão, requisito, arquitetura e diário de bordo ficam no vault:

```
D:\ObsidianProjets\Construcao\
├── 00 - Início.md
├── 01 - Visão e requisitos.md
├── 02 - Roadmap.md
├── 03 - Design system.md
├── 04 - Arquitetura e stack.md
├── 05 - Modelo de dados.md
├── 06 - Autenticação e permissões.md
├── 07 - Rotas e páginas.md
├── 08 - Setup e operação.md
├── 09 - Decisões.md
├── 10 - Diário de bordo/
├── 11 - Glossário.md
└── 99 - Templates/
```

> **Regra**: toda etapa concluída → diário + painel + nota técnica + ADR (se houver decisão). Ver `AGENTS.md`.

---

## FreeLLMAPI (Router Local de Modelos)

O ambiente de desenvolvimento usa um router local em `http://127.0.0.1:3001/v1` para acessar modelos gratuitos via OpenCode.

- **Auto-start**: tarefa agendada "FreeLLMAPI Router" no logon do Windows.
- **Launcher**: `C:\Users\HanZ\freellmapi\router-hidden.vbs` (janela oculta).
- **Teste**: `Start-ScheduledTask -TaskName "FreeLLMAPI Router"`.

Ver detalhes em `08 - Setup e operação.md` no vault.

---

## Licença

Uso interno do Grêmio Estudantil Construção. Código aberto para fins educacionais.

---

## Links Úteis

- [Repositório GitHub](https://github.com/Hanslhjs/construcao-site)
- [Next.js 16 Docs](https://nextjs.org/docs)
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Vault Obsidian](file:///D:/ObsidianProjets/Construcao)
