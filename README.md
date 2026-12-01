# Pitchboard

Pitchboard is a React single page application for amateur sports leagues. It replaces group chats and spreadsheets with one place to see standings, results, fixtures, rosters, and player stats. This is the final version of my Application Development Frontend 2 capstone: the MVP plus instructor feedback, JWT authentication, security hardening, a full test suite, and a coach report and admin approval workflow.

**Live site:** https://pitchboard-league-tracker.vercel.app
**Frontend repo:** https://github.com/jmaia173/pitchboard-league-tracker
**Backend repo:** https://github.com/jmaia173/Application-Development-1-Backend_Final_Project
**Backend API:** https://sports-league-api.onrender.com

> The API runs on a free Render plan, so the first request after a period of inactivity can take about 30 seconds while it wakes up. The app shows a "Waking up the server" message when loading is slow.

## Problem Statement

Amateur leagues run on group chats and spreadsheets. Scores get lost, standings are calculated by hand, and nobody can tell which result is official. Pitchboard gives fans one place to follow the league, and gives coaches and organizers a controlled way to keep results correct: coaches submit game reports, and an admin approves them before an official score changes.

## Screenshots

| Home (desktop) | Home (mobile) |
|---|---|
| ![Home desktop](docs/screenshots/home-desktop.png) | ![Home mobile](docs/screenshots/home-mobile.png) |

| Teams | Team detail |
|---|---|
| ![Teams](docs/screenshots/teams.png) | ![Team detail](docs/screenshots/team-detail.png) |

| Login | Register |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) |

| Coach dashboard (report form) | Admin review queue |
|---|---|
| ![Coach dashboard](docs/screenshots/dashboard-coach.png) | ![Review queue](docs/screenshots/review-queue.png) |

## Technologies Used

**Frontend:** React with Vite, React Router, Context API with `useReducer`, plain mobile-first CSS (breakpoints at 768px and 1024px), PropTypes on every component.
**Testing:** Vitest, React Testing Library, user-event, jsdom, `@vitest/coverage-v8`.
**Backend (separate repo):** Express, Sequelize, SQLite, JSON Web Tokens, bcrypt, Jest and Supertest.
**Hosting:** Vercel (frontend) and Render (backend).

## Features

- League standings calculated in the browser from game results (3 points for a win, 1 for a draw, then goal difference)
- Results and upcoming fixtures
- Team list with search, and team pages with rosters and games
- Top scorers and top assists
- Follow teams (saved in the browser)
- Explore page that searches professional teams through TheSportsDB
- Registration, login, logout, and protected routes with role-based access (admin, coach, fan)
- Coaches submit game reports; admins approve or reject them, and approved scores update standings and fixtures immediately
- Loading and error states for every API request, and a 404 page

## Routes

| Route | Access | Page |
|---|---|---|
| `/` | Public | Home: followed teams, standings, top scorer, latest results |
| `/teams` | Public | Team cards with search and follow buttons (standalone layout with breadcrumb) |
| `/teams/:teamId` | Public | Team roster, record, and games |
| `/fixtures` | Public | Results and upcoming games |
| `/stats` | Public | Top scorers and top assists |
| `/explore` | Public | TheSportsDB team search |
| `/login` | Public | Log in (standalone layout, no site header) |
| `/register` | Public | Create a fan or coach account (standalone layout) |
| `/dashboard` | Logged in | Welcome card; coaches get the report form; coaches and admins get the reports panel |
| `*` | Public | 404 Not Found |

## Component Organization

```
src/
  components/   Reusable UI (props and composition)
  layouts/      MainLayout, TeamsLayout, AuthLayout
  pages/        One component per route
  contexts/     Global state (Context API)
  services/     API calls and token storage
  utils/        Pure logic (standings, stats, dates, validation, tokens)
  tests/        Vitest test files
```

| Layer | Files | Responsibility |
|---|---|---|
| Layouts | `MainLayout`, `TeamsLayout`, `AuthLayout` | Shared page structure; `MainLayout` and `TeamsLayout` wrap content in `DataGate` |
| Routing | `App.jsx`, `ProtectedRoute` | Routes, login redirect, role checks |
| Pages | `Home`, `Teams`, `TeamDetail`, `Fixtures`, `Stats`, `Explore`, `Login`, `Register`, `Dashboard`, `NotFound` | Read from context, arrange components |
| Presentational components | `Header`, `TeamCard`, `GameCard`, `StandingsTable`, `StatList`, `ExploreCard`, `FollowButton`, `FormField`, `ReportCard` | Display data passed in through props |
| Feature components | `ReportForm`, `ReportsPanel` | Report submission and review |
| Status components | `Loading`, `ErrorMessage`, `DataGate` | Shared request states |
| Contexts | `AuthProvider`, `LeaguesProvider`, `FollowProvider` | Global state |
| Services | `api.js`, `tokenStorage.js`, `sportsdb.js` | All network requests and session storage |
| Utils | `standings.js`, `stats.js`, `games.js`, `token.js`, `validation.js`, `reportValidation.js` | Pure functions, easy to test |

Provider order in `main.jsx`: `BrowserRouter` > `AuthProvider` > `LeaguesProvider` > `FollowProvider` > `App`.

## State Management

**Local state (`useState`):** team search text, the Fixtures toggle, form values and errors, and the Explore search.

**Global state (Context API):**
- `AuthContext` holds `user`, `token`, `isAuthenticated`, `sessionExpired`, and `login`, `register`, `logout`.
- `LeaguesContext` (`useReducer`) holds teams, players, games, loading, and error, and exposes derived `standings`. Actions: `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`, `UPDATE_GAME`. Approving a report dispatches `UPDATE_GAME`, so standings and fixtures update without a reload.
- `FollowContext` holds followed team ids, saved to `localStorage`.

## Authentication

Authentication uses JSON Web Tokens issued by the backend (valid for 24 hours).

**Flow:**
1. Register at `/register` (fan or coach; the API rejects self-assigned admin).
2. Log in at `/login`. The API returns a token and user object.
3. `AuthProvider` stores both in `sessionStorage` and exposes them through `useAuth`.
4. Protected requests send `Authorization: Bearer <token>`.
5. Log out clears storage and state first, then tells the server (best effort).

**Validation:** client-side validators check email format (including common typos like `.con`), name length and characters, password strength (8+ characters with a letter and a number), and password confirmation. API errors and success messages appear on the forms.

**Expiry handling:** the token's `exp` claim is read in the browser. A timer logs the user out at expiry, the expiry is re-checked when the tab becomes visible again (timers can be late after a laptop sleeps), and an expired saved session is discarded on load. The login page then shows "Your session expired."

**Roles and protected routes:** `ProtectedRoute` redirects logged-out users to `/login` and returns them to the page they wanted afterward. It also supports `allowedRoles`. These checks are for UX only; the API enforces roles on every request.

| Role | Can do |
|---|---|
| Fan | Browse everything, follow teams, see the dashboard welcome card |
| Coach | Everything a fan can, plus submit game reports and see their own reports |
| Admin | Review all reports: approve or reject |

## Game Reports Workflow

Coaches cannot edit games directly. This was a deliberate design choice so that official scores always have a second pair of eyes.

1. A coach opens the Dashboard and submits a report (game, home score, away score, optional notes). Only games already played can be reported.
2. The report is saved as `pending`.
3. An admin sees the pending queue on the Dashboard and approves or rejects it.
4. **Approve:** the game's official score is updated and standings and fixtures change immediately.
5. **Reject:** the official score stays unchanged.
6. A report can only be reviewed once (the API returns 409 on a second review).

## API Integration

**Pitchboard API** (my own Express, Sequelize, and SQLite backend). All calls go through `src/services/api.js`.

| Method | Endpoint | Access | Used for |
|---|---|---|---|
| GET | `/teams`, `/teams/:id` | Public | Teams with coach and players |
| GET | `/players` | Public | Players with team, goals, and assists |
| GET | `/games` | Public | Games with nested `homeTeam` and `awayTeam` |
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Log in, returns token and user |
| POST | `/auth/logout` | Token | Log out |
| POST | `/reports` | Coach or admin | Submit a game report |
| GET | `/reports` | Token | Admin: all reports; coach: own reports |
| PUT | `/reports/:id/approve` | Admin | Approve and update the game score |
| PUT | `/reports/:id/reject` | Admin | Reject |

**Error handling:** the request helper throws an `Error` whose message prefers the API's `details` over `error`, with a generic fallback for non-JSON responses. Network failures propagate and show in the UI. The tests cover success, 400 with details, 401, 403, 409, 500, malformed JSON, and network failure.

**TheSportsDB:** `GET /api/v1/json/{key}/searchteams.php?t={name}` for the Explore page (public test key `123`).

## Security

- **XSS:** React escapes all rendered text. There is no `dangerouslySetInnerHTML`, `innerHTML`, or `eval` anywhere in `src/`. Third-party badge image URLs must use `https://`. Names reject `<` and `>`. Report notes are free text and are always rendered as escaped text.
- **CSRF:** auth uses an `Authorization: Bearer` header, which browsers never attach automatically, so classic CSRF does not apply. As defense in depth, the API rejects every non-GET request without an `X-Requested-With: pitchboard` header. A custom header forces a CORS preflight, and CORS only allows the local dev origin and this project's own Vercel URLs. A per-session random CSRF token was deliberately not added: without cookies or server-side session state, the server could not verify it.
- **Secure token storage:** see below.
- **Backend:** passwords are hashed with bcrypt, `JWT_SECRET` is set only in the Render dashboard, roles are enforced server-side, inputs are validated, and self-assigned admin registration is blocked.

### Token storage trade-offs

The JWT lives in `sessionStorage` (keys `pitchboard-token` and `pitchboard-user`).

| Option | Survives tab close | Readable by JS (XSS risk) | Sent automatically (CSRF risk) |
|---|---|---|---|
| `sessionStorage` (used) | No | Yes | No |
| `localStorage` | Yes | Yes | No |
| httpOnly cookie | Yes | No | Yes (needs CSRF tokens and SameSite) |

`sessionStorage` clears when the tab closes and is not shared across tabs, so a forgotten logged-in session does not linger. The trade-off is that an XSS bug could read the token, unlike an httpOnly cookie. A cookie would be stronger against XSS but needs a same-site backend and full CSRF tokens, which the separate Vercel and Render domains make impractical here. The XSS mitigations above are what protect the token.

## Setup and Installation

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/jmaia173/pitchboard-league-tracker.git
cd pitchboard-league-tracker
npm install
```

Create a `.env` file in the project root:

```
VITE_API_URL=https://sports-league-api.onrender.com
VITE_SPORTSDB_KEY=123
```

To use a local backend instead, clone the backend repo, run `npm install` and `npm run dev` there, and set `VITE_API_URL=http://localhost:3000`. Vite only reads `.env` at startup, so restart `npm run dev` after changes.

```bash
npm run dev        # start the dev server
npm run build      # production build
npm run preview    # preview the production build
npm run lint       # ESLint
```

Seeded logins for the live API and a fresh local database (password for all: `password123`):

| Role | Email |
|---|---|
| Admin | `carlos@league.com` |
| Coach | `marco@league.com` |

## Testing

```bash
npm test            # run the suite once
npm run test:watch  # watch mode
npm run coverage    # run with a coverage report (also writes coverage/ HTML)
```

**124 tests in 23 files**, all passing. They cover:

- **Validation and utils:** login, register, and report validators; token decoding and expiry; standings and stats logic.
- **Auth state changes:** `AuthProvider` login, logout, failed login, restore from session, discarding expired or unreadable tokens, auto-logout at expiry, and the visibility re-check.
- **Protected routes:** redirect with return path, role allowed, role denied.
- **Components and pages:** `Header` logged in and out, `Login`, `Register`, `ReportForm`, `ReportsPanel` (approve, reject, `UPDATE_GAME` dispatch, errors, empty states), `Dashboard` role gating, `ExploreCard` URL safety, `Loading`.
- **API integration:** mocked `fetch` for success, 400 with details, 401, 403, 409, 500, malformed JSON, network failure, and the auth and CSRF headers.
- **Critical flows:** through the real `App`, logged-out redirect, login returning to the page the user wanted, logout, session restore, fan sees no report UI, 404, data load failure, unknown team.

**Coverage (all source files counted):**

| Metric | % |
|---|---|
| Statements | 84 |
| Branches | 76 |
| Functions | 75 |
| Lines | 86 |

Auth, reports, validation, token handling, routing, and the API service are at or near 100%. The uncovered code is mostly the read-only display pages (`Home`, `Fixtures`, `Stats`, `Explore`, parts of `TeamDetail`) and `sportsdb.js`.

The backend has its own suite (62 Jest and Supertest tests) in its repo: `npm test`.

## Deployment

**Frontend (Vercel):** deployed from the `main` branch with automatic deploys on every push. Set these environment variables in the Vercel project for Production:

- `VITE_API_URL` (the Render API URL)
- `VITE_SPORTSDB_KEY` (TheSportsDB's public test key)

Vite inlines `VITE_` variables into the shipped JavaScript at build time, so they are visible to anyone. Never put a real secret in one, and redeploy after changing them. `vercel.json` rewrites all paths to `index.html` so direct links and refreshes work with client-side routing.

**Backend (Render):** start command `node server.js`. `JWT_SECRET` is set in the Render dashboard (not in the repo). CORS allows `http://localhost:5173` and this project's own Vercel URLs only.

**Production build:** `npm run build` outputs to `dist/`. `npm audit` reports 0 vulnerabilities.

## Known Issues

- The free-tier API has a cold start of about 30 seconds.
- Seeded games are all in the past, so Upcoming fixtures is empty until new games are added.
- Render's free disk is not persistent, so reports, new accounts, and approved scores reset to the seeded data when the backend restarts or redeploys.
- A coach can report on any game, not only their own team's. Admin approval is the safeguard.
- Followed teams are stored per browser in `localStorage`, not per account, so they persist while logged out.
- Test coverage is lower on the read-only display pages.

## Future Plans

- Restrict coach reports to their own team's games
- Persistent hosted database
- Multi-league support
- Server-side statistics
- Real-time updates
- Higher test coverage on display pages
