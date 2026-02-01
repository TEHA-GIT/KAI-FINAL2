# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development commands
This is a Vite + React + TypeScript project.

### Install
Use npm (repo includes `package-lock.json`; `bun.lockb` is also present but npm is the documented flow).

```sh
npm install
```

### Run the app (dev)
Vite dev server runs on port **8080**.

```sh
npm run dev
```

### Build / preview
```sh
npm run build
npm run preview
```

Development-mode build (uses `--mode development`):

```sh
npm run build:dev
```

### Lint
```sh
npm run lint
```

### Tests (Vitest)
Run all tests once:

```sh
npm test
```

Watch mode:

```sh
npm run test:watch
```

Run a single test file (forward args to Vitest):

```sh
npm test -- src/test/example.test.ts
```

Run tests matching a name/pattern:

```sh
npm test -- -t "pattern"
```

## Environment / external services
### Supabase (frontend)
Frontend configuration is via Vite env vars (see `.env`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

There are *two* Supabase client modules:
- `src/lib/cloudClient.ts` (used by the app)
- `src/integrations/supabase/client.ts` (auto-generated; generally avoid wiring new code to this unless you intentionally switch)

### AI toggle + Edge Function
The UI can disable the AI call entirely via:
- `VITE_AI_ENABLED` (when not `"true"`, `src/kai/lib/companionApi.ts` returns a local fallback response)

The “real” AI response path is:
1) Frontend calls `supabase.functions.invoke("companion-chat")` (`src/kai/lib/companionApi.ts`).
2) Supabase Edge Function `supabase/functions/companion-chat/index.ts` calls OpenAI and returns `{ reply, context }`.

`OPENAI_SETUP.md` contains the canonical steps/commands to:
- link the Supabase project
- set the `OPENAI_API_KEY` secret
- deploy `companion-chat`

Note: `OPENAI_SETUP.md` and `supabase/config.toml` reference different Supabase project IDs; confirm the intended project before running `supabase link` or deploying.

## High-level architecture
### App entry / routing
- App bootstraps in `src/main.tsx`.
- Global providers + routes are in `src/App.tsx`:
  - React Query `QueryClientProvider`
  - Router with `/` → `src/pages/Index.tsx`
- `src/pages/Index.tsx` currently renders the single feature app: `src/kai/KaiApp.tsx`.

### The KAI feature module (`src/kai/`)
`KaiApp.tsx` is the main state machine and UI container. Key concepts:
- **Screen flow** is handled via `currentScreen` (landing → auth/email-auth → onboarding → chat/menu/settings/trust/cooldown).
- **Auth** uses `supabase.auth` (session listener + `getSession`) to derive `authUserId` and drive UX.
- **Chat state** is stored in component state and persisted to `localStorage` (keys like `kai_messages_v2`).
- **Mode** ("companion", "desire", etc.) is a UI-level setting (`KaiMode`), but only some modes map to distinct backend prompting.

### Memories (local vs cloud)
Memories are managed by `src/kai/hooks/useKaiMemories.ts`:
- Storage mode is derived from auth state:
  - signed-in → `"cloud"` (table `kai_memories`)
  - guest → `"local"` (`localStorage`)
  - otherwise → `"off"`
- `KaiApp.tsx` can prompt the user to save a memory candidate, then calls `createMemory`.
- Cloud storage uses Supabase PostgREST queries against `kai_memories` (types live in `src/integrations/supabase/types.ts`).

### AI conversation context (frontend ↔ edge function)
There’s a lightweight “conversation context” channel that the Edge Function can update:
- Frontend sends `context` + a short `conversationHistory` window.
- Edge function may return a new `context` (e.g., vulnerable flows), which `KaiApp.tsx` persists in state and sends on subsequent calls.

### Styling / UI primitives
- Tailwind is configured via `tailwind.config.ts` and used throughout; `@/components/ui/*` contains shadcn-style primitives.
- Import alias `@` → `src` is configured in `vite.config.ts` and `tsconfig.json`.
