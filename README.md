# LCDR — front-end

Next.js 14 (App Router) + TypeScript + Tailwind front-end for the `LCDR_back` Elysia API
(User → Community → Book → Post → Comment).

## Setup

```bash
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL to your backend
npm run dev
```

Open http://localhost:3001 (make sure the backend runs on a **different** port,
e.g. 4000, and update `.env.local` accordingly — otherwise both apps will fight
over port 3000).

## What's implemented

- **Auth**: register / login (JWT), stored in `localStorage`, sent as `Authorization: Bearer …`.
- **Communities**: browse (masonry grid), search, create, delete (owner only).
- **Books**: browse per community, create, delete (author only).
- **Posts**: browse per book, create, delete (author only).
- **Comments**: list per post, create, edit, delete (author only).
- **Profile**: view/edit/delete your own account; view other users' public profile.

## Design

The UI intentionally mirrors the reference screenshot's chrome: a black icon rail on the
left, a pill search bar up top (`*communauté`, `@personne`), a sort dropdown, and a
grid/list view toggle. Since communities/books/posts have **no images** in this API, each
card is rendered as a flat-color "poster" — a solid accent block with a large uppercase
title — which echoes the mocked-up poster artwork in the screenshot without needing real
images. The accent color is derived deterministically from the entity's id, so the same
community always gets the same color.

## Search syntax

Typed into the top search bar (home page only):

- `*name` — filter communities by name
- `@person` — filter communities by their creator's name
- anything else — plain text match against name / description / creator name

`#tags` were intentionally left out, per the current API (no tagging support yet).

## Known assumptions to verify against your running backend

- **JWT payload shape**: `/api/users/login` and `/api/users/register` return a raw JWT
  string, not a user object. To resolve "who am I", the front-end decodes the JWT payload
  client-side and looks for `id`, `_id`, `sub`, or `userId`. If your token uses a different
  claim name, update `lib/jwt.ts` (`extractUserId`).
- **Ownership checks** (edit/delete buttons) compare `user.id` to `creatorId` / `authorId`.
  These are enforced for real by the backend regardless — the front-end just hides buttons
  the user can't use.
- Pagination uses the API's `skip`/`limit` (max 25); the UI currently fetches one page per
  list. Wire up "load more" using `skip` if you need infinite scroll.

## Structure

```
app/
  page.tsx                 communities feed (home)
  login/ register/         auth
  communities/[id]/        community detail (+ books)
  communities/new/         create community
  books/[id]/              book detail (+ posts)
  posts/[id]/               post detail (+ comments)
  profile/                 your account
  users/[id]/               public profile
lib/
  api.ts                   typed fetch client for every endpoint
  auth-context.tsx         JWT/session state
  types.ts, jwt.ts, poster.ts
components/
  Sidebar.tsx, Topbar.tsx, PosterCard.tsx, MasonryGrid.tsx, ui.tsx, icons.tsx
```