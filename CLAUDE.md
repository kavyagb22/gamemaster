# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Gamemaster is a board game scheduling and recommendation app. This repo is the **frontend only**: Next.js 16 (App Router), React 19, TypeScript, Tailwind v4. It talks to a separate backend API at `NEXT_PUBLIC_API_URL`, set in `.env` and defaulting to `http://localhost:8000`. That backend is not in this repo.

## Commands

- `npm run dev`: dev server. It also rewrites `AGENTS.md`; see the note in that file.
- `npm run build`: production build. Also the main type-check, since there is no separate `tsc` script.
- `npm run lint`: ESLint 9 flat config (`eslint.config.mjs`, extends `eslint-config-next`).

There is no test framework set up.

## Architecture

**Everything is client-rendered.** Every page under `app/` is a `"use client"` component. There are no server components that fetch data, no server actions and no route handlers. All data goes through the fetch wrappers in `helpers/api.ts` (`apiGet`, `apiPost`, `apiPut`). There is no `apiDelete`; deletes are done with POST/PUT endpoints.

**Auth** uses a bearer token stored in `localStorage["token"]`, which `helpers/api.ts` attaches to every request. `providers/authContext.tsx` (wrapped around the app in `app/layout.tsx`) checks the token on boot with `GET /auth/user` and exposes `useAuth()` → `{ user, setUser, loading, logout }`. There is no middleware, so each protected page guards itself with this pattern:

```tsx
const { user, loading } = useAuth();
useEffect(() => { if (!loading && !user) router.push("/signin"); }, [user, loading, router]);
if (loading || !user) return <LoadingSpinner />;
```

`app/page.tsx` sends you to `/signin` or `/main` depending on whether a token exists.

**User roles:** `User.usertype` is `"host" | "player"`. Host-only features are hidden in the UI. For example, `comp/sidemenu.tsx` marks menu items with `hostOnly` (Suggestions is one).

**API response shape:** the backend wraps payloads as `{ status, data, message? }`, so callers type them inline, e.g. `apiGet<{ status: string; data: GameResponse }>("/games/get")`. Errors are thrown as `Error(detail)` and shown with `react-toastify` (`toast.error`). The `ToastContainer` is mounted in the root layout.

## Code layout conventions

- `app/<feature>/page.tsx`: one route per feature (games, groups, calendar, suggestions, settings, signin, signup, main). Each page renders `<Sidemenu />` in a left column (about 20% wide) and holds its own state and fetch logic.
- `comp/`: hand-written app components. `comp/common.tsx` holds shared form primitives (`InputBox`, `Dropdown`, `CheckBox`, `SubmitButton`, `LoadingSpinner`, `DeleteModal`, `Tooltip`). Feature folders such as `comp/games/` usually have `common.tsx` (display pieces) and `add.tsx` (the create/edit modal).
- `components/ui/`: shadcn-generated components (style `base-nova`, built on `@base-ui/react`). Add more with the shadcn CLI rather than editing by hand. Note that `comp/` and `components/` are different directories.
- `models/`: TypeScript types for domain objects (`games`, `groups`, `events`, `user`) and the API request and response envelopes.
- `helpers/constants.ts`: shared limits such as `MAX_RATING` and `MAX_COMPLEXITY`.
- Import with the `@/*` path alias, which maps to the repo root.
- Callback props on client components are named with an `Action` suffix (`handleChangeAction`, `setCloseModalAction`, `deleteAction`). This follows Next's rule for serializable props, so keep it when you add components.
