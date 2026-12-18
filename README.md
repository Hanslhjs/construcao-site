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
| **Custo** | Zero em desenvolvimento — SQLite local; banco online gratuito apenas no deploy |

---

## Stack

- **Framework**: Next.js 16.4.6 (App Router, Turbopack, React 19)
- **Linguagem**: TypeScript (strict)
- **Estilo**: Tailwind CSS v4 (tokens via `@theme` em `globals.css`)
- **Banco (dev)**: SQLite (`prisma/dev.db`)
- **Banco (prod)**: MySQL/TiDB ou outro banco online gratuito (a definir no deploy)
- **ORM**: Prisma 5.22
- **Auth**: JWT próprio com `jose` + `bcryptjs` (cookie `auth-token` httpOnly)
- **E-mails**: Resend (`resend` SDK) — opcional; envia protocolo ao aluno e alerta ao admin
- **Validação**: manual nas rotas de API (Zod segue instalado, mas não é usado no fluxo atual)
- **Ícones**: Lucide React
- **Utilitários**: `clsx` + `tailwind-merge` (`cn()`)

> **Dependências legadas**: `next-auth`, `zod` e `date-fns` continuam no `package.json`, mas não estão conectados ao fluxo atual. A autenticação é feita por JWT próprio.

---

## Funcionalidades

### Público

- **Landing page** (`/`) com hero collage, como funciona, categorias, notícias do banco e CTA.
- **Enviar manifestação** (`/enviar`) com 5 tipos + "Não sei onde encaixar", nome/contato opcionais e protocolo gerado no envio.
  - Se o contato informado for um e-mail válido, o protocolo também é enviado por e-mail (via Resend).
- **Acompanhar protocolo** (`/acompanhar`) com busca pública, status e resposta do Grêmio sempre visível.
- **Notícias** (`/noticias`) com lista de notícias publicadas, categoria, capa, data e botão "Saiba mais".

### Painel do Grêmio (`/admin`)

- Login restrito a administradores.
- **Visão geral**: totais por status/tipo, manifestações recentes e notícias recentes.
- **Manifestações**: lista, busca, filtro por status, detalhe, resposta e mudança de status.
  - Salvar uma resposta em manifestação `RECEBIDA`/`EM_ANALISE` marca automaticamente como `RESPONDIDA` e registra o histórico.
- **Notícias**: criar, editar, publicar/despublicar e excluir.
  - Campos: título, resumo, conteúdo, categoria, capa e link do botão "Saiba mais".
  - Upload de capa com validação real de imagem.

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
- **Alerta ao admin**: enviado para `ADMIN_NOTIFICATION_EMAIL`, se definido, com protocolo, tipo, título e identificação.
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
- **Upload** valida tamanho (5 MB), MIME e **magic bytes** reais (JPEG, PNG, GIF, WebP, AVIF).
- Imagens ficam em `storage/uploads/news/` (fora de `public/`) e são servidas por `/uploads/news/[filename]` com `Content-Type` fixo, `nosniff` e bloqueio de path traversal.
- `JWT_SECRET` forte é obrigatório em produção (32+ caracteres).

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
| `POST` | `/api/manifestations` | Público | Cria manifestação e retorna protocolo |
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
| `POST` | `/api/admin/upload` | Admin | Envia imagem de capa |
| `GET` | `/uploads/news/[filename]` | Público | Serve imagem enviada |

> O projeto usa `trailingSlash: true`. Nas chamadas internas, use `/api/...` normalmente; o Next resolve com ou sem barra final.

---

## Estrutura Principal

```
construcao-site/
├── prisma/
│   ├── schema.prisma          # User, Manifestation, ManifestationHistory, News
│   ├── seed.ts                # Admin bcrypt + notícias iniciais
│   └── dev.db                 # SQLite local (gitignored)
├── public/                    # Assets estáticos (SVGs, hero)
├── storage/
│   └── uploads/news/          # Imagens enviadas pelo painel (gitignored)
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
│   │   └── uploads/news/      # Servidor de imagens
│   ├── components/
│   │   ├── site-header.tsx
│   │   ├── site-footer.tsx
│   │   ├── hero/              # HeroCollage + CSS global
│   │   └── ui/                # Button, Badge, Card, Input, Container
│   └── lib/
│       ├── auth.ts            # JWT (jose), cookie, requireAdmin
│       ├── emails.ts          # E-mails via Resend (protocolo + alerta admin)
│       ├── password.ts        # bcrypt hash/verify
│       ├── rate-limit.ts      # Rate limit em memória
│       ├── news.ts            # Normalização de links de notícia
│       ├── prisma.ts          # Prisma Client singleton
│       └── utils.ts           # cn()
├── .env.example
├── next.config.ts             # Headers, trailingSlash, Turbopack
└── package.json
```

---

## Como Rodar Localmente

### Pré-requisitos

- Node.js 22+ (o seed usa `node --experimental-strip-types`)
- npm 10+

### Passos

```bash
# 1. Clone
git clone https://github.com/Hanslhjs/construcao-site.git
cd construcao-site

# 2. Dependências
npm install

# 3. Variáveis de ambiente
cp .env.example .env
# Edite o .env e defina um JWT_SECRET forte
# (opcional: RESEND_API_KEY para enviar o protocolo por e-mail)

# 4. Banco de dados
npx prisma generate
npx prisma db push

# 5. Seed (admin + notícias iniciais)
npm run db:seed

# 6. Dev server
npm run dev
# → http://localhost:3000
```

### Login inicial do painel

- **E-mail**: `admin@gremio.local`
- **Senha**: `admin`

> Troque a senha assim que possível (edite o hash no banco ou crie um novo usuário admin).

### Variáveis de Ambiente (`.env`)

| Chave | Obrigatória | Exemplo | Finalidade |
|-------|-------------|---------|------------|
| `DATABASE_URL` | Sim | `file:./dev.db` | Conexão Prisma (SQLite local) |
| `JWT_SECRET` | Sim | 32+ caracteres aleatórios | Assinatura dos tokens do painel |
| `RESEND_API_KEY` | Não | `re_...` | Envio de e-mails (sem ela, e-mails são desativados) |
| `EMAIL_FROM` | Não | `Grêmio Construção <naoresponda@dominio>` | Remetente (padrão: `onboarding@resend.dev`, só entrega ao dono da conta) |
| `ADMIN_NOTIFICATION_EMAIL` | Não | `gremio@escola.com` | Recebe alerta de nova manifestação (vazio = desligado) |
| `NEXT_PUBLIC_SITE_URL` | Não | `http://localhost:3000` | URL usada nos links dos e-mails |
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
| `npm run build` | Build de produção |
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

- **Dev**: SQLite em `prisma/dev.db` (gitignored).
- **Schema**: `prisma/schema.prisma`.
- **Seed**: cria o admin (`admin@gremio.local`) com hash bcrypt e as 3 notícias iniciais.
- **Produção**: trocar o `provider` para o banco online escolhido (ex.: MySQL/TiDB) e rodar `prisma migrate deploy`/`db push` no deploy.

### Protocolo

O protocolo é **aleatório**, no formato `GC-2026-XXXXXX`:

- 6 caracteres alfanuméricos;
- alfabeto sem caracteres confusos (`O`, `0`, `I`, `1`);
- verificação de duplicidade com fallback por timestamp.

---

## Upload de Imagens

- Pasta: `storage/uploads/news/` (fora de `public/`, gitignored).
- Nome: timestamp + UUID curto + extensão detectada.
- Limite: 5 MB.
- Formatos: JPG, PNG, WebP, GIF, AVIF.
- Servidas por `/uploads/news/[filename]` com cache imutável e `nosniff`.

> Em deploy serverless (ex.: Vercel), o filesystem é efêmero. Para produção, migrar o upload para um storage externo (S3, Cloudinary, Supabase Storage etc.).

---

## Deploy

- **GitHub Pages**: desativado durante o desenvolvimento (`.github/workflows/pages.yml.disabled`). O app depende de servidor e banco.
- **Vercel/Node**: recomendado para a versão completa.
- **Banco**: usar um banco online gratuito (TiDB Cloud, PlanetScale, Neon etc.) e configurar `DATABASE_URL`.
- **Variáveis no deploy**: `DATABASE_URL` e `JWT_SECRET` (forte); opcionalmente `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` e `NEXT_PUBLIC_SITE_URL`.
- **Migração**: `prisma migrate deploy` ou `prisma db push` no pipeline.

> Antes de publicar, revise o `next.config.ts` (CSP/HSTS) e o armazenamento de imagens.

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
