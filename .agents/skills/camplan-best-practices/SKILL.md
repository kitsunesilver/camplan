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
- Keep components focused and single-purpose under `src/components/`.
- Persist user session (`camplan_user`) and campaign data (`camplan_campaigns`) in `localStorage` via `useEffect` hooks in `src/App.jsx` until a backend API is connected.
- Always validate required fields (campaign name, start/end dates, task title, owner, due date) before saving.

## 3. Marketing Campaign Data Conventions
- **Campaigns**: Include `id`, `name`, `goal`, `startDate`, `endDate`, `channels[]`, `budget`, `actualSpend`, `status` (`Draft` | `Active` | `Paused` | `Completed`), and `tasks[]`.
- **Tasks**: Include `id`, `title`, `owner`, `dueDate`, and `done` boolean.
- **Spend Tracking**: Highlight over-budget campaigns (`actualSpend > budget`) in rose/red and cap progress bar widths at `100%`.

## 4. Verification Before Pushing
- Run `npm run build` to verify there are no bundling or JSX errors before committing.
- Keep `public/logo.png` intact as the app's primary brand asset.
