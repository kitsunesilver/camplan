---
name: camplan-best-practices
description: Best practices for developing, styling, and extending the Camplan marketing campaign planner web app.
---

# Camplan Best Practices

Follow these conventions when adding features, fixing bugs, or refactoring **Camplan**.

## 1. Mobile-First Responsive UI
- Design for mobile viewports (`375px+`) first, then enhance with `sm:`, `md:`, and `lg:` breakpoints.
- Keep primary navigation accessible via the fixed bottom bar on mobile (`sm:hidden`) and the top segmented nav on desktop (`hidden sm:flex`).
- Ensure modals use `rounded-t-2xl sm:rounded-2xl` and `items-end sm:items-center` so they feel native on phones.
- Provide compact agenda/list fallbacks on mobile for dense views like the monthly calendar.

## 2. Component & State Architecture
- Keep components focused and single-purpose under `src/components/`; shared primitives live in `src/components/ui/`.
- Auth comes from Supabase (`src/hooks/useAuth.js`). Campaigns and tasks load through SWR (`src/hooks/useWorkspace.js`) and the query helpers in `src/lib/api.js`. Never persist app data in `localStorage`.
- Supabase credentials are read in `src/lib/supabase.js`: `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (the owner's own project) always take precedence over the `NEXT_PUBLIC_SUPABASE_*` values injected by the v0 integration. Keep that order.
- Row Level Security scopes `campaigns` and `tasks` to `auth.uid()`. `user_id` defaults to `auth.uid()`, so payloads omit it and never filter rows by user on the client — RLS does that.
- Always validate required fields (campaign name, start/end dates, task title, owner, due date) before saving.

## 3. Marketing Campaign Data Conventions
- **Campaigns**: Include `id`, `name`, `goal`, `startDate`, `endDate`, `channels[]`, `budget`, `actualSpend`, `status` (`Draft` | `Active` | `Paused` | `Completed`), and `tasks[]`.
- **Tasks**: Include `id`, `title`, `owner`, `dueDate`, and `done` boolean.
- **Spend Tracking**: Highlight over-budget campaigns (`actualSpend > budget`) in rose/red and cap progress bar widths at `100%`.

## 4. Verification Before Pushing
- Run `npm run build` to verify there are no bundling or JSX errors before committing.
- Keep `public/logo.png` intact as the app's primary brand asset.
