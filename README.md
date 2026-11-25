# Lanka Law Solutions – Frontend

Web client for the Inventory & Repair Management System (Phase 1), built on AllFix SRM.
Maintained by Futura Solutions (PVT) LTD.

## Overview
Responsive web app (desktop + mobile) for 2–3 branches with shared, live inventory
and repair job status.

## Phase 1 Scope
**Included:** role-based UI (Front Desk, Admin, Technician, Staff), inventory, repair
jobs, photo intake, digital signatures, Online Request Portal, invoices (PDF/print),
payment recording, Admin dashboard.
**Not included:** offline sync, WhatsApp integration, AI/LLM features.

## Roles & Main Screens
| Role | Screens |
|---|---|
| Front Desk | New job, job list, invoice |
| Technician | My jobs, job detail, live stock |
| Staff | Stock intake, stock counts |
| Admin | Dashboard, staff performance, branches, users, roles |

## Tech Stack
- <React / Next.js> + TypeScript
- <Tailwind CSS / UI library>
- Supabase client (auth + realtime stock updates)
- Hosting: Railway

## Getting Started
### Prerequisites
- Node.js <version>, <npm/pnpm>
- Access to the Supabase project and backend API

### Setup
```bash
git clone <repo-url>
cd <repo-name>
cp .env.example .env
npm install
npm run dev
```

### Environment Variables
| Variable | Description |
|---|---|
| `VITE_API_URL` / `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `*_SUPABASE_URL` | Supabase project URL |
| `*_SUPABASE_ANON_KEY` | Supabase public anon key |

## Project Structure
```
src/
├── app/ or pages/      # Routes
├── components/         # Shared UI components
├── features/           # inventory, jobs, invoices, dashboard, auth
├── hooks/              # Custom hooks (realtime stock, auth)
├── lib/                # API client, Supabase client, utils
├── types/              # TypeScript types
└── styles/             # Style guide tokens
```

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | Lint code |
| `npm test` | Run tests |

## Branching & Contribution
- `main` – production, `develop` – staging, `feature/<name>` – work branches
- Pull request + review required; link the ClickUp task
- Changes to signed-off flows/ERD go through the change log

## Deployment
Railway (staging → production after UAT). See the Deployment & Operations Guide.

## Related
- Backend repo: `<backend-repo-url>`
- Documentation workspace: `<link>`

## License
Proprietary © Futura Solutions (PVT) LTD
