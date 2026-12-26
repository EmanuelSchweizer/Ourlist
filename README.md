# Ourlist

Shared shopping lists with real-time sync. Create a list, share it with
someone, and both see changes as they happen.

## Screenshots

<p align="center">
  <img src="docs/screenshots/desktop-lists.png" alt="Ourlist on desktop with lists, items, activity feed and purchase chart" width="820">
</p>

The main view on desktop: your lists on the left, the open list in the middle,
and on the right the activity feed and a chart of who bought what. The green
"Live" badge in the top right means live updates are connected.

### On the phone

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-lists.png" alt="My lists" width="220"><br><sub>My lists with<br>bought / total</sub></td>
    <td align="center"><img src="docs/screenshots/mobile-list.png" alt="A list with open and bought items" width="220"><br><sub>A list, bought items<br>are collapsed below</sub></td>
    <td align="center"><img src="docs/screenshots/mobile-activity.png" alt="List activity and purchase chart" width="220"><br><sub>Activity and chart<br>for one list</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-participants.png" alt="Manage participants of a list" width="220"><br><sub>Share a list and<br>manage participants</sub></td>
    <td align="center"><img src="docs/screenshots/mobile-menu.png" alt="Side menu" width="220"><br><sub>Menu with<br>admin panel</sub></td>
    <td></td>
  </tr>
</table>

### Sign in and admin

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/sign-in.png" alt="Sign in page" width="400"><br><sub>Sign in with email or Google</sub></td>
    <td align="center"><img src="docs/screenshots/admin-panel.png" alt="Admin panel with a user table" width="400"><br><sub>Admin panel (demo users, read-only for the demo admin)</sub></td>
  </tr>
</table>

## Features

- **Overview** — the most recently changed list as a large card, all others with
  their progress and participants, plus a statistics teaser (and recent activity
  on large screens)
- **Lists & items** — every list has its own URL; create, rename, and delete
  lists (with confirmation); add, check off, and remove items
- **Suggestions** — while typing, items you added before are suggested, the most
  frequent first
- **Just bought** — bought items stay visible for 30 minutes, then they are
  hidden but still count in the statistics
- **Live updates** — when someone adds, renames, checks off or removes an item,
  everyone who has the list open sees it right away. The app shows whether the
  connection is up ("Live" or "Offline")
- **Sharing** — share a list with other users by email and manage participants
  (add/remove)
- **Activity** — a per-list, per-day log of who added or bought which items
- **Statistics** — purchases over time, who shops, most bought items, shopping
  days and added vs. bought, filtered by list and period
- **Auth** — sign up, sign in (credentials or Google), automatic token refresh
- **Admin panel** — manage users (edit, update password, delete)
- **Delete account** — in the profile menu; removes your own lists for good

## Tech stack

Next.js (App Router), TypeScript, HeroUI, Tailwind, NextAuth, Zustand, SignalR
client, Chart.js, Jest

Backend: [Ourlist_WebAPI](https://github.com/EmanuelSchweizer/Ourlist_WebAPI) —
ASP.NET Core (.NET 10), PostgreSQL, EF Core.

## Architecture

- Feature-based structure (`features/<domain>/` with `actions.ts`, `hooks`, `components`)
- Server-side data fetching; the API key never reaches the client
- Server Actions for mutations, typed result objects instead of thrown errors

## How live updating works

`SocketConnection` (in the layout of the signed in pages) connects to the SignalR hub of the
backend and joins a group for every list the user has loaded. When an item is
added, changed or removed, the backend sends an event and the handlers write it
into the Zustand store.

- The JWT only lives on the server, so the browser gets it from a small route
  (`/api/signalr-token`) when it connects.
- You get your own changes back as events too. That's why `addListItem` in the
  store ignores items that are already there.
- Only list items are live. Renaming or sharing a list itself needs a reload
  on the other side.
- The hub URL comes from `NEXT_PUBLIC_SIGNALR_URL` (defaults to
  `http://localhost:8080/hubs/shoppingList`). It has to be the public URL of the
  backend, since the browser connects directly. The value is built into the
  bundle, so after changing it you need a new build.
