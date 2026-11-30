# Grêmio Construção — Site de Manifestações

> **Sua voz constrói.** Canal oficial do Grêmio Estudantil Construção para receber sugestões, reclamações, ideias, relatos e demandas dos alunos — anônimas ou identificadas — com protocolo de acompanhamento.

---

## 🎯 Visão Rápida

| Item | Detalhe |
|------|---------|
| **Problema** | Alunos sem canal estruturado, rastreável e seguro para falar com o Grêmio |
| **Solução** | Formulário multi-tipo + protocolo `GC-YYYY-NNNN` + acompanhamento público sem login |
| **Público** | Alunos (envio), Membros do Grêmio (painel restrito) |
| **Privacidade** | Anonimato real por padrão (LGPD), dado mínimo |
| **Custo** | **Zero** — Vercel (hobby) + Neon/PlanetScale (free tier) + SQLite local |

---

## 🛠 Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **Linguagem**: TypeScript (strict)
- **Estilo**: Tailwind CSS v4 (tokens via `@theme` em `globals.css`)
- **Banco (dev)**: SQLite (arquivo único, zero config)
- **Banco (prod)**: MySQL (Neon / PlanetScale / Railway)
- **ORM**: Prisma 5.22 (migrations versionadas)
- **Auth**: NextAuth v5 (credentials, JWT, middleware)
- **Validação**: Zod 4 (schema-first, inferência TS)
- **Ícones**: Lucide React
- **Deploy**: GitHub Pages (landing estática) + Vercel (app completa)

---

## 🚀 Deploy no GitHub Pages

A landing page é publicada automaticamente no GitHub Pages a cada push na `main`, via GitHub Actions (`.github/workflows/pages.yml`).

- **URL**: https://hanslhjs.github.io/construcao-site/
- O build roda com `GITHUB_PAGES=true`, gerando um export estático em `out/`.
- Como o Pages serve em subpath (`/construcao-site/`), o script `scripts/prefix-pages-assets.mjs` ajusta os assets de `public/` e os `url()` do CSS com o `basePath`.
- Para ativar: em **Settings → Pages**, selecione **Source: GitHub Actions** (o workflow também tenta habilitar automaticamente).

> ⚠️ No modo estático funcionam apenas páginas sem servidor. Rotas com banco/auth (`/enviar`, `/login`, etc.) precisam de deploy com servidor (ex.: Vercel).

---

## 🎨 Identidade Visual

**Collage indie/MPB/Chico Buarque** — papel envelhecido, vinil, fotografia analógica B&W, tipografia editorial (Abril Fatface) + condensada (Bebas Neue) + manuscrita (Caveat), assimetria intencional, texturas (grain, halftone, papel rasgado, fita adesiva, rabiscos).

> Ver design system completo: `src/app/globals.css` | Documentação: [[D:\ObsidianProjets\Construcao\03 - Design system.md]]

---

## 📁 Estrutura Principal

```
construcao-site/
├── prisma/
│   ├── schema.prisma          # User, Manifestation, ManifestationHistory, News
│   └── migrations/            # Histórico versionado
├── public/                    # SVGs (logo, vinil, wordmark)
├── src/
│   ├── app/                   # App Router
│   │   ├── globals.css        # Design system completo (25k+ linhas)
│   │   ├── layout.tsx         # Root + fonts (4 famílias Google Fonts)
│   │   ├── page.tsx           # Landing (hero, steps, categorias, notícias, CTA)
│   │   ├── enviar/            # 🔜 Formulário manifestação
│   │   ├── acompanhar/        # 🔜 Busca por protocolo
│   │   ├── noticias/          # 🔜 Lista + [slug]
│   │   ├── login/             # 🔜 NextAuth sign-in
│   │   └── painel/            # 🔜 Área restrita (middleware)
│   ├── components/
│   │   ├── site-header.tsx    # Header sticky collage
│   │   ├── site-footer.tsx    # Footer dark + costura + notas musicais
│   │   └── ui/                # Button, Badge, Card, Input, Container
│   └── lib/utils.ts           # cn() helper
└── next.config.ts             # Turbopack, cacheComponents, partialPrefetching
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- Node.js 20+ (LTS)
- npm 10+

### Passos
```bash
# 1. Clone
git clone https://github.com/Hanslhjs/Construcao.git
cd Construcao/construcao-site

# 2. Dependências
npm install

# 3. Variáveis de ambiente
cp .env.example .env
# Edite .env com seus valores (ver abaixo)

# 4. Banco de dados
npx prisma generate
npx prisma migrate dev --name init

# 5. (Opcional) Seed do admin
npx tsx scripts/seed-admin.ts

# 6. Dev server
npm run dev
# → http://localhost:3000
```

### Variáveis de Ambiente (`.env`)
| Chave | Exemplo | Finalidade |
|-------|---------|------------|
| `DATABASE_URL` | `file:./dev.db` | Prisma (SQLite dev) |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` | Assinatura JWT |
| `NEXTAUTH_URL` | `http://localhost:3000` | URL canônica |

> **NUNCA** comite valores reais. Use `.env.example` como template.

---

## 📖 Documentação Viva (Obsidian)

Toda decisão, requisito, arquitetura e diário de bordo ficam no vault dedicado:

```
D:\ObsidianProjets\Construcao\
├── 00 - Início.md              ← MOC + painel de status
├── 01 - Visão e requisitos.md
├── 02 - Roadmap.md
├── 03 - Design system.md
├── 04 - Arquitetura e stack.md
├── 05 - Modelo de dados.md
├── 06 - Autenticação e permissões.md
├── 07 - Rotas e páginas.md
├── 08 - Setup e operação.md
├── 09 - Decisões.md            ← ADRs
├── 10 - Diário de bordo/       ← Uma nota por etapa
├── 11 - Glossário.md
└── 99 - Templates/             ← Templates de etapa e ADR
```

**Como abrir**: No Obsidian → *Open folder as vault* → `D:\ObsidianProjets\Construcao`.

> **Regra**: toda etapa concluída → diário + painel + nota técnica + ADR (se decisão).  
> Ver `AGENTS.md` para a regra aplicada a agentes de IA.

---

## 🧪 Comandos Úteis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Build produção |
| `npm run lint` | ESLint + Prettier |
| `npx tsc --noEmit` | Type check rápido |
| `npx prisma studio` | UI do banco (porta 5555) |
| `npx prisma migrate dev --name <nome>` | Nova migration |

---

## 🌐 Deploy (Produção)

1. **Vercel**: Conecte repo `Hanslhjs/Construcao` → Root: `construcao-site`
2. **Variáveis no Vercel**: `DATABASE_URL` (MySQL), `NEXTAUTH_URL` (domínio), `NEXTAUTH_SECRET`
3. **Banco**: Neon / PlanetScale / Railway (MySQL free tier)
4. **Migração**: `prisma migrate deploy` no pipeline CI/CD
5. **Domínio**: DNS → Vercel → HTTPS automático

---

## 🔧 FreeLLMAPI (Router Local de Modelos)

O projeto usa um router local em `http://127.0.0.1:3001/v1` para acessar 337+ modelos gratuitos via OpenCode.

- **Auto-start**: Tarefa agendada "FreeLLMAPI Router" no logon do Windows
- **Launcher**: `C:\Users\HanZ\freellmapi\router-hidden.vbs` (janela oculta)
- **Teste**: `Start-ScheduledTask -TaskName "FreeLLMAPI Router"`

Ver detalhes em `08 - Setup e operação.md` no vault.

---

## 📝 Licença

Uso interno do Grêmio Estudantil Construção. Código aberto para fins educacionais.

---

## 🔗 Links Úteis

- [Repositório GitHub](https://github.com/Hanslhjs/Construcao)
- [Next.js 16 Docs](https://nextjs.org/docs)
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth v5 Docs](https://authjs.dev/reference/nextjs)
- [Vault Obsidian](file:///D:/ObsidianProjets/Construcao)