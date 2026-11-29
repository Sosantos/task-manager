# taskManager

A simple task management app built with **Next.js 15**, **tRPC** and **React Query**.
Tasks are kept in memory on the server, so there is no database: data resets whenever the server restarts.

## Features

- List tasks with **server-side rendering (SSR)**
- **Infinite scroll**: tasks load in pages of 10 as you scroll
- Create and edit tasks in a single reusable form
- Delete tasks with a confirmation modal
- Validation on both client and server (title is required)
- Loading, success and error feedback for every operation

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 |
| API | tRPC 11 |
| Data fetching / cache | TanStack React Query 5 |
| Validation | Zod |
| Serialization | superjson (keeps `Date` objects intact) |
| Styling | Tailwind CSS 4 |
| Icons | lucide-react |
| Language | TypeScript |

## Getting started

Requirements: Node.js 18.18 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Mock data

The task list starts empty. To fill it with 50 fictitious tasks (useful to try the infinite scroll), keep `npm run dev` running and, in another terminal, run:

```bash
npm run mock-data
```

The script (`scripts/mock-data.mjs`) calls the `task.create` endpoint of the running server for each task, so the data goes through the same validation as the UI. Because data lives in memory, restarting the server clears the list and the script can be run again. To target another address, set `API_URL`, for example `API_URL=http://localhost:4000 npm run mock-data`.

Other scripts:

```bash
npm run build   # production build
npm run start   # run the production build
npm run lint    # run ESLint
npm run mock-data  # add 50 test tasks to the running dev server
```

## Data model

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Generated with `crypto.randomUUID()` |
| `title` | `string` | Required, trimmed, cannot be empty |
| `description` | `string` | Optional |
| `createdAt` | `Date` | Set by the server on creation |

These map to the fields required by the challenge: `id`, `titulo`, `descricao` and `dataCriacao`.

## API (tRPC procedures)

All procedures live under the `task` router (`src/server/routers/task.ts`).

| Procedure | Type | Input | Returns | Errors |
| --- | --- | --- | --- | --- |
| `task.list` | query | `{ limit?, cursor? }` | `{ items: Task[], nextCursor }` | `BAD_REQUEST` |
| `task.getById` | query | `{ id }` | `Task` | `NOT_FOUND` |
| `task.create` | mutation | `{ title, description? }` | created `Task` | `BAD_REQUEST` |
| `task.update` | mutation | `{ id, title, description? }` | updated `Task` | `BAD_REQUEST`, `NOT_FOUND` |
| `task.delete` | mutation | `{ id }` | removed `Task` | `NOT_FOUND` |

Over HTTP they are exposed at `/api/trpc/<procedure>`. For example:

```bash
curl -X POST http://localhost:3000/api/trpc/task.create \
  -H "content-type: application/json" \
  -d '{"json":{"title":"Buy milk","description":"2 liters"}}'
```

## Project structure

```
src/
├── app/
│   ├── api/trpc/[trpc]/route.ts   # HTTP entry point for tRPC
│   ├── components/                # Client components (list, card, form, dialog)
│   ├── tasks/new/page.tsx         # Create task page
│   ├── tasks/[id]/edit/page.tsx   # Edit task page
│   ├── layout.tsx                 # Root layout with the tRPC/React Query provider
│   └── page.tsx                   # Task list (SSR)
├── lib/
│   └── constants.ts               # Shared values such as the page size
├── server/
│   ├── db.ts                      # In-memory store and Task type
│   ├── trpc.ts                    # tRPC initialization and error formatting
│   └── routers/                   # tRPC routers
└── trpc/
    ├── client.tsx                 # tRPC + React Query provider for the browser
    ├── query-client.ts            # QueryClient factory
    └── server.ts                  # Server-side caller used by Server Components
scripts/
└── mock-data.mjs                  # Adds 50 test tasks through the API
```

## Technical decisions

- **tRPC for end-to-end type safety.** The frontend imports only the `AppRouter` type, so renaming a field on the server immediately shows a type error on the client. No API contract has to be kept in sync by hand.
- **Zod as the single source of truth for input.** The same schema validates data at runtime and types `input` at compile time. A custom `errorFormatter` turns Zod errors into short messages such as `Title is required`.
- **Validation in two layers.** The form validates the title before sending, for instant feedback. The server validates again because the client can always be bypassed.
- **Server Components fetch, Client Components interact.** Pages are Server Components that load data with a server-side tRPC caller (no HTTP round trip to itself). Interactive parts (form, delete button, modal) are Client Components marked with `"use client"`.
- **Dynamic rendering for the list.** The home page uses `dynamic = "force-dynamic"` so it is rendered on every request instead of once at build time.
- **Infinite scroll with cursor pagination.** `task.list` returns `{ items, nextCursor }`, where the cursor is the id of the last task received. Unlike offset pagination, items do not shift or repeat when tasks are added or removed while scrolling.
- **SSR for the first page, client for the rest.** The server renders the first page and passes it to `useInfiniteQuery` as `initialData`, so the browser does not fetch it again. An `IntersectionObserver` watches a sentinel element at the end of the list and calls `fetchNextPage` 200px before it becomes visible, which is lighter than listening to `scroll` events.
- **Keeping the cache in sync.** After deleting, the list query is invalidated so it refetches in place and keeps the scroll position. After creating or editing, the list cache is removed before navigating back, so the list starts again from a fresh server-rendered first page.
- **In-memory store on `globalThis`.** Next.js bundles route handlers and pages separately and reloads modules in development. Storing the array on `globalThis` guarantees that the API and the pages share the same list.
- **UUIDs for ids.** They are unique without a shared counter and cannot be guessed by incrementing a number.
- **Native `dialog` element for the confirmation modal.** It provides the backdrop, Escape to close and focus handling out of the box, with better accessibility and less code than a custom modal.
- **Feedback through the URL.** After creating, updating or deleting, the app navigates to `/?status=...` and the list page shows the matching success message. Errors are shown next to the action that failed.

## Limitations and next steps

- Data is lost when the server restarts, as required by the challenge (no persistence).
- If the task used as cursor is deleted between two page loads, the list restarts from the first page.
- Automated tests for the tRPC procedures (Vitest + `createCaller`) are planned.
