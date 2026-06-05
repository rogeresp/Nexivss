# NEXIV

Plataforma de inteligência para negócios imobiliários, movida por IA.
Stack: **TanStack Start (React 19 + Vite 7)** + **Supabase** (auth, DB, RLS) + **Tailwind v4**.

---

## Rodar localmente

### Pré-requisitos
- **Node.js 20+** ou **Bun 1.1+**
- Conta no [Supabase](https://supabase.com) (gratuito) — ou usar o projeto Supabase já vinculado a este Lovable

### 1. Clonar e instalar

```bash
git clone <URL_DO_SEU_REPO>.git nexiv
cd nexiv
npm install        # ou: bun install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite `.env` e preencha com as credenciais do seu projeto Supabase:

- `VITE_SUPABASE_URL` / `SUPABASE_URL` → URL do projeto (`https://xxx.supabase.co`)
- `VITE_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_PUBLISHABLE_KEY` → publishable (anon) key
- `VITE_SUPABASE_PROJECT_ID` / `SUPABASE_PROJECT_ID` → o `xxx` da URL acima

Você encontra tudo em **Supabase Dashboard → Project Settings → API**.

### 3. Aplicar o schema no Supabase

As migrations vivem em `supabase/migrations/`. Aplique-as no seu projeto via uma das opções:

**Opção A — Supabase CLI** (recomendado):
```bash
npx supabase link --project-ref SEU_PROJECT_ID
npx supabase db push
```

**Opção B — manual**: cole o conteúdo dos arquivos `.sql` de `supabase/migrations/` no SQL Editor do Supabase, em ordem.

### 4. Habilitar autenticação

No Supabase Dashboard → **Authentication → Providers**:
- **Email** já vem habilitado
- **Google** e **Apple**: configure os OAuth credentials seguindo a [doc do Supabase](https://supabase.com/docs/guides/auth/social-login)

Em **Authentication → URL Configuration**, adicione `http://localhost:5173` à allowlist.

### 5. Rodar o dev server

```bash
npm run dev        # ou: bun dev
```

Abra http://localhost:5173.

---

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | dev server com HMR |
| `npm run build` | build de produção |
| `npm run preview` | servir o build localmente |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

---

## Estrutura

```
src/
  components/        # UI (shadcn + componentes NEXIV)
  hooks/             # use-auth, use-mobile, etc.
  integrations/
    supabase/        # client browser/server + types
    lovable/         # OAuth broker (Google/Apple)
  lib/               # db helpers, utils
  routes/            # file-based routing (TanStack Router)
    __root.tsx       # shell + auth gate
    auth.tsx         # login/signup
    negocios.tsx     # Kanban de negócios (core)
    clientes.tsx, imoveis.tsx, ...
  styles.css         # Tailwind v4 + design tokens
supabase/
  migrations/        # schema SQL (RLS, triggers, funções)
  config.toml
```

---

## Deploy

- **Cloudflare Workers / Pages** (target nativo do template): `npm run build` gera a saída pronta.
- **Vercel / Netlify**: também suportam TanStack Start; configure `npm run build` e a pasta `dist/`.
- Defina as mesmas variáveis do `.env` no painel do provedor.

---

## Notas

- Multi-tenant: cada usuário só enxerga seus próprios dados via **RLS** (`auth.uid() = user_id` em todas as tabelas).
- O Kanban de Negócios usa **Supabase Realtime** — atualiza ao vivo entre abas.
- O copiloto IA flutuante é o ponto de entrada para automação (criar registros, sugerir oportunidades).
