# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Ourlist — shared shopping lists with real-time sync. This repo is the Next.js
(App Router) frontend only; the backend is a separate ASP.NET Core (.NET 10) API
([Ourlist_WebAPI](https://github.com/EmanuelSchweizer/Ourlist_WebAPI)),
already deployed. Stack: TypeScript, HeroUI, Tailwind, NextAuth, Zustand,
SignalR, Jest.

## Workflow

For every feature, in this order:

1. **Tests first.** Write the tests for the new behavior, run them and see them
   fail for the expected reason. Only then write the feature.
2. **Implement** just enough to make the tests pass, following the clean code
   principles below.
3. **Validation loop** after every implementation: lint, test and build, fix
   what fails, and repeat until all three succeed. Never weaken, skip or delete
   a test just to make it pass.
4. **Review** once at the end of the feature, then give the user suggestions for
   improvement.

```bash
npm run lint && npm test && npm run build
```

The review covers **only the code of the feature just built** (its diff and new
files). Never scan the whole project. Present the suggestions to the user and
let them decide; don't apply them unasked.

## Clean code

- Meaningful names that say what something does.
- Small components and functions with a single responsibility.
- No duplication; extract shared logic into hooks or `lib/`.
- Keep it simple: no abstractions or features nobody asked for.
- Prefer early returns to deep nesting.
- No dead or commented-out code or unused imports. Comments explain why, not what.

## Commands

- `npm run dev` — dev server
- `npm run build` — production build (`next.config.ts` sets `output: "standalone"`
  and `reactCompiler: true`)
- `npm run lint`
- `npm test` / `npm run test:watch`
- Single test file: `npx jest path/to/file.test.tsx`
- Single test by name: `npx jest -t "test name"`

## Env vars

`API_URL`, `BACKEND_API_KEY`, `NEXT_PUBLIC_SIGNALR_URL` and
`NEXT_PUBLIC_DEMO_ADMIN_EMAIL` (see `.env.example`), plus NextAuth's
`NEXTAUTH_SECRET`/`NEXTAUTH_URL` and `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`
for the Google provider. `NEXT_PUBLIC_*` values are built into the bundle and
visible in the browser, so never put secrets there. Never commit `.env`.

## Architecture

Feature-based structure under `src/features/<domain>/` (`actions.ts`, `hooks/`,
`components/`, `types.ts`, optionally `store.ts`). `src/app/` is routing only —
no logic beyond `layout.tsx`/`error.tsx`/`loading.tsx`. Layout components may
import from features; features must never import from layout.
Group related files in subfolders: pure functions in `<domain>/lib/`, related
components in their own folder under `components/` (e.g. `charts/`, `forms/`,
`ListCards/`, `Widgets/`), with tests next to the file they cover.

Routes:
- `(app)/`: `/` (overview), `/lists/[listId]`, `/statistics` and `/admin`. Its
  layout loads the lists, mounts `SocketConnection` and renders
  `components/layout/AppShell` (top bar, sidebar for signed in users on large
  screens). It stays mounted between pages, so SignalR does not reconnect.
- `(auth)/`: `/signIn` and `/signUp`, in the same `AppShell`.
- There is no footer. `/lists/*` and `/statistics` bring their own header on
  small screens, and `AppShell` hides its top bar there. Their headers show the
  menu button through `components/ui/MenuSlot`, which `AppShell` fills.

Three data-fetching paths, pick based on where the code runs:
- Initial page data: Server Component → `authFetch`/`serverFetch` directly.
- Form submit / mutation: Server Action (`features/*/actions.ts`) → `authFetch`.
- Client-side: components call the feature's actions/hooks/store, never the
  API client directly — it's server-only and importing it from a Client
  Component breaks the build.

### API client (`src/lib/server/api-client.ts`)

- Guarded with `import "server-only"` so a Client Component importing it fails
  the build instead of leaking `BACKEND_API_KEY` to the browser.
- `serverFetch` — no auth, used for login/signup/refresh.
- `authFetch` — reads the access token off the NextAuth JWT (via `getToken`)
  and delegates to `serverFetch`.
- 10s timeout via `AbortSignal.timeout` (slow or unreachable backend).
- A request that never reaches the backend throws `ApiError` with **status 0**
  — that's the convention for "no response received", not an HTTP status.
- Error bodies are read with `.text()`, not `.json()`, since ASP.NET error
  responses are sometimes HTML and `.json()` would mask the real error.
- 204 / empty bodies are special-cased (e.g. logout returns `NoContent`).

### Live updates (`src/features/shoppingLists/SocketConnection.tsx`)

`SocketConnection` is mounted once, in `app/(app)/layout.tsx`. The browser
connects to the backend's SignalR hub directly and calls `JoinList` for every
loaded list; it reconnects when the set of list ids changes. It gets the access token from `/api/signalr-token`, the
one place where a token reaches the client. `ItemAdded`, `ItemUpdated` and
`ItemDeleted` are written into the Zustand store. The sender receives its own
events too, so `addListItem` ignores duplicates. Only list items are live. Event
names and payloads are a contract with the backend.

### Error handling (`src/lib/server/action.ts`)

Every server action is wrapped in `createAction(fn, fallbackMessage)` instead
of a per-action try/catch. It returns a discriminated union:
`{ success: true; data: T } | { success: false; message: string }`.
Callers check `result.success` — they do not try/catch, because Server
Actions don't serialize thrown exceptions to the client in production.
`parseErrorMessage` currently only understands a `{ message }` shape and
ASP.NET's `ValidationProblemDetails` (`{ errors: { Field: [...] } }`) shape;
other backend error shapes fall through to the action's fallback message.

### Auth (`src/features/auth/auth-options.ts`)

NextAuth with the JWT strategy. `accessToken`/`refreshToken` live only in the
JWT, never copied onto the `session` object — otherwise they'd be readable
client-side via `useSession()` (see Live updates for the one exception). Refresh happens inside the `jwt` callback
(Server Components can't write cookies) and is driven by decoding the `exp`
claim from the JWT rather than a hardcoded TTL, with a 60s buffer before
treating a token as expired. The Google branch is gated on
`account?.provider === "google"`, not `!token.userId`, so `resolveOrCreateUser`
doesn't re-run on every request after a single failure.
`src/types/next-auth.d.ts` augments `Session`/`User`/`JWT` — it must keep its
`import "next-auth"` at the top or the file becomes a module declaration that
replaces those types instead of extending them; restart the TS server after
editing it.

The `demo` credentials provider signs in without input via `/User/demo`. The
JWT keeps `demoExpiresAt`, and the middleware signs an expired demo out,
because the API has deleted that user by then.

Lists are shared with an invite link. `app/join/[token]` joins on the server
and redirects to the list; signed-out visitors return to it through
`callbackUrl` (`features/auth/lib/returnPath.ts`).

`src/middleware.ts` protects everything except `/signIn`, `/signUp`,
`/api/auth/*`, and static assets. Paths listed in `SERVER_FETCH_PATHS`
(`/`, `/lists`, `/join`, `/statistics` and `/admin`) hit `/api/auth/session` first to force NextAuth's
own refresh logic to run and write a refreshed cookie, since `authFetch` reads
the JWT cookie directly and never triggers that refresh itself.

### State

Each feature that needs it has its own Zustand store (e.g.
`features/shoppingLists/store.ts`) holding server data fetched via that
feature's actions, plus small bits of UI state (`hasLoaded`, `isConnected`).
There is no separate query-cache library in this codebase — the store itself is
the source of truth for fetched data.

- The open list comes from the URL, not from the store. An unknown id may only
  redirect once `hasLoaded` is true.
- Renaming a list returns `items: []`, so `updateShoppingList` keeps the loaded
  items.
- Derived data (list summaries, suggestions, the 30 minutes a bought item stays
  visible, statistics) is computed in pure functions that take `now` as a
  parameter; components get it from `useNow`.
- Date fields are typed as `Date` but arrive as strings; wrap them in
  `new Date(...)`.
- `features/statistics` has no store or actions of its own; it computes from the
  shopping lists store and draws with Chart.js (`react-chartjs-2`).

### UI

In new code, use the local wrappers in `src/components/ui/` (`Button`, `Input`,
`toast.ts` helpers, etc.) instead of importing HeroUI, so swapping the UI library
stays cheap. Several existing files still import HeroUI directly, mostly for
components without a wrapper. The custom `Button`'s
prop for style variant is `intent`, not `variant` (HeroUI already owns that
name).

Colors, fonts (Bricolage Grotesque for headings, Inter for text) and the HeroUI
theme variables are defined in `src/app/globals.css`. Use these tokens
(`primary`, `ink`, `muted`, `border`, `control-border`, `danger`, `success`, …)
rather than Tailwind palette colors like `violet-*` or `gray-*`. A canvas cannot
resolve CSS variables, so charts read them with `themeColor`.

`body` does not scroll, so every page needs its own scroll container.

## Testing

Jest + React Testing Library, `jsdom` environment, config wrapped via
`next/jest`. `jest.config.ts` overrides `transformIgnorePatterns` after
`next/jest` builds it, because `next/jest` only appends to its default
ignore list and would otherwise keep blocking ESM packages
(`@heroui`, `@react-aria`, `@react-stately`, `@react-types`,
`@internationalized`) from being transformed. Path aliases
(`@/components`, `@/lib`, `@/types`, `@/store`, `@/features`) are mapped in
`jest.config.ts` and must mirror `tsconfig.json`. Manual mocks for
`next/navigation`, `next-auth/react` and `react-chartjs-2` (jsdom has no
canvas) live in `__mocks__/`.

## Deployment

`.github/workflows/ci.yml` runs lint and tests on pull requests to `main` and
on pushes to `main`. It does not deploy: AWS Amplify is notified of pushes by a
GitHub webhook and deploys `main` without waiting for CI, so merge only green
pull requests. CI does not run `npm run build`, so build locally.

## Known gaps

- No request validation (e.g. Zod) in `createAction` — server actions are
  effectively public endpoints right now.
- `parseErrorMessage` doesn't cover every backend error shape.
- `src/docs/NOTES.md` is partly outdated (e.g. TanStack Query and a SignalR room
  per user, neither of which exists). Trust the code over it.
