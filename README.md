# Ourlist

Shared shopping lists with real-time sync. Create a list, share it with
someone, and both see changes as they happen.

**[Try it live](https://main.d25gbxyfdrhls6.amplifyapp.com/signIn)** — "Try the
demo" opens a filled account without signing up. Each demo gets its own data,
which is deleted on log out or after 2 hours.

## Screenshots

<p align="center">
  <img src="docs/screenshots/homescreen.png" alt="Start page on desktop with three lists, statistics teaser and recent activity" width="820">
</p>

The start page on desktop: navigation and lists in the sidebar, the most
recently changed list as a large card, and on the right the statistics teaser
and recent activity.

### Lists, sharing and statistics

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/shoppinglist.png" alt="A list with open and just bought items and its charts" width="400"><br><sub>A list with its purchase charts</sub></td>
    <td align="center"><img src="docs/screenshots/sharelist.png" alt="Dialog with participants and invite link" width="400"><br><sub>Share a list with an invite link</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/statistics.png" alt="Statistics page with several charts" width="400"><br><sub>Statistics, filtered by list and period</sub></td>
    <td align="center"><img src="docs/screenshots/adminpanel.png" alt="Admin panel with a user table" width="400"><br><sub>Admin panel (demo data, read-only for the demo admin)</sub></td>
  </tr>
</table>

### On the phone

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/homescreen-mobile.png" alt="Start page on the phone" width="220"><br><sub>All lists</sub></td>
    <td align="center"><img src="docs/screenshots/shoppinglist-mobile.png" alt="A list on the phone" width="220"><br><sub>A list, just bought<br>items below</sub></td>
    <td align="center"><img src="docs/screenshots/statistics-mobile.png" alt="Statistics on the phone" width="220"><br><sub>Statistics</sub></td>
  </tr>
</table>

### Sign in

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/login.png" alt="Sign in page with demo button" width="400"><br><sub>Email, Google or the demo</sub></td>
    <td align="center"><img src="docs/screenshots/login-mobile.png" alt="Sign in page on the phone" width="220"><br><sub>Sign in on the phone</sub></td>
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
- **Sharing** — copy or send an invite link that is valid for 7 days; whoever
  opens it joins the list after signing in. The owner can remove participants
- **Participants** — initials show who is on a list; hovering over them shows the
  name
- **Activity** — a per-list, per-day log of who added or bought which items
- **Statistics** — purchases over time, who shops, most bought items, shopping
  days and added vs. bought, filtered by list and period
- **Auth** — sign up, sign in (credentials or Google), automatic token refresh
- **Demo** — a temporary account with sample lists and purchase history
- **Admin panel** — manage users (edit, update password, delete)
- **Delete account** — in the profile menu; removes your own lists for good

## Tech stack

Next.js (App Router), TypeScript, HeroUI, Tailwind, NextAuth, Zustand, SignalR
client, Chart.js, Jest

Backend: [Ourlist_WebAPI](https://github.com/EmanuelSchweizer/Ourlist_WebAPI) —
ASP.NET Core (.NET 10), PostgreSQL, EF Core.

## Running locally

Needs Node.js and a running [API](https://github.com/EmanuelSchweizer/Ourlist_WebAPI).

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app runs on `http://localhost:3000`. Set these in `.env.local`:

| Variable | Value |
|---|---|
| `API_URL` | Base URL of the API, for example `http://localhost:8080` |
| `BACKEND_API_KEY` | The `ApiKey` of the API |
| `NEXTAUTH_SECRET` | Any long random string |
| `NEXTAUTH_URL` | `http://localhost:3000` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Only for Google sign-in |
| `NEXT_PUBLIC_SIGNALR_URL` | SignalR hub of the API, see below |

```bash
npm run lint && npm test && npm run build
```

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
