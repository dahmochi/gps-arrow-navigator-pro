# GPS Arrow Navigator

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dahmochi/gps-arrow-navigator-pro)

A full-stack web application for GPS arrow navigation, built with modern web technologies. Features user authentication, file management, and a responsive UI with dark mode support.

## Features

- **User Authentication**: Email/password login with OTP verification, password reset, and anonymous sign-in via Convex Auth.
- **File Management**: Upload, list, download, and delete user files with Convex Storage and database indexing.
- **Responsive UI**: Modern design with shadcn/ui components, Tailwind CSS, and theme toggle (light/dark mode).
- **Real-time Backend**: Convex for queries, mutations, and file handling with automatic auth integration.
- **API Layer**: Cloudflare Workers for routing and middleware (CORS, logging, health checks).
- **Error Handling**: Client-side error reporting, loading states, and form validation.
- **Performance**: Optimized with React Router, TanStack Query, and Vite bundling.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router, shadcn/ui, Tailwind CSS, Lucide Icons, Sonner (toasts), Framer Motion
- **Backend**: Convex (schema, auth, storage), Cloudflare Workers (Hono routing)
- **State & Data**: TanStack React Query, Zustand, Immer
- **Auth**: Convex Auth with custom OTP email provider (Andromo SMTP)
- **Deployment**: Cloudflare Workers/Pages, Wrangler
- **Dev Tools**: Bun, ESLint, TypeScript, Tailwind

## Prerequisites

- [Bun](https://bun.sh/) (package manager)
- [Cloudflare Account](https://dash.cloudflare.com/) with Workers enabled
- [Convex Account](https://dashboard.convex.dev/) (free tier available)
- SMTP service credentials (for email OTP): Set `ANDROMO_SMTP_URL` and `ANDROMO_SMTP_API_KEY`

## Quick Start

1. Clone the repository
2. Install dependencies: `bun install`
3. Set environment variables (see `.env.example`)
4. Deploy backend: `bun run backend:deploy`
5. Start dev server: `bun run dev`

## Installation

```bash
# Clone and install
git clone <repository-url>
cd gps-arrow-navigator-vt8oux0ckaz35t3llagtu
bun install

# Set up Convex (one-time)
npx convex dev --once  # Initializes Convex project

# Copy and configure env vars
cp .env.example .env
# Edit .env with your values (VITE_CONVEX_URL from Convex dashboard, SMTP creds)
```

## Environment Variables

Create `.env` from `.env.example`:

```
VITE_CONVEX_URL=https://your-project.convex.site
ANDROMO_SMTP_URL=https://your-smtp-service.com
ANDROMO_SMTP_API_KEY=your-smtp-api-key
```

Update `convex/auth.config.ts` with your Convex site URL if needed.

## Development

```bash
# Start dev server (frontend + backend sync)
bun run dev

# Lint and type-check
bun run lint

# Build for production
bun run build

# Preview production build
bun run preview
```

- Frontend runs on `http://localhost:3000` (or `${PORT:-3000}`)
- Convex dashboard: Visit `VITE_CONVEX_URL`
- API routes: `/api/*` (health check: `/api/health`)
- Hot reload enabled in dev mode.

### Adding Routes

- Frontend: Edit `src/main.tsx` (React Router)
- Backend API: Add to `worker/userRoutes.ts` (Hono app)
- Convex functions: Add to `convex/` files (auto-generated types)

### Customization

- **UI Components**: Use shadcn/ui (pre-installed)
- **Sidebar**: Edit `src/components/app-sidebar.tsx`
- **Theme**: Toggle via `ThemeToggle` (persists in localStorage)
- **Auth Forms**: Fully customizable in `src/components/SignInForm.tsx`
- **File Upload**: Extend `convex/files.ts` queries/mutations

## Deployment

Deploy to Cloudflare Workers/Pages in minutes:

1. **Backend (Convex)**:
   ```bash
   bun run backend:deploy  # Deploys Convex functions/storage
   ```
   Copy `VITE_CONVEX_URL` from Convex dashboard to `.env`.

2. **Frontend/Worker**:
   ```bash
   bun run build  # Builds assets + worker
   wrangler deploy  # Deploys to Cloudflare
   ```

3. **Configure Wrangler** (optional):
   ```bash
   bunx wrangler login
   bunx wrangler secret put ANDROMO_SMTP_URL  # Add secrets
   bunx wrangler secret put ANDROMO_SMTP_API_KEY
   ```

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dahmochi/gps-arrow-navigator-pro)

### Production Notes

- Assets served via Cloudflare ASSETS binding (SPA fallback).
- Custom domain: Update `wrangler.jsonc`.
- Observability: Enabled via Wrangler.
- Env vars: Use Wrangler secrets/bindings for production.

## Scripts

| Script | Description |
|--------|-------------|
| `bun run dev` | Dev server with Convex sync |
| `bun run build` | Production build + worker bundle |
| `bun run lint` | ESLint checks |
| `bun run deploy` | Full deploy (build + wrangler) |
| `bun run backend:deploy` | Deploy Convex only |
| `npx wrangler types` | Regenerate Worker types (`cf-typegen`) |

## Troubleshooting

- **Convex Errors**: Run `npx convex dev --once` and check dashboard.
- **Auth Issues**: Verify SMTP env vars; test OTP emails.
- **Worker 500**: Check `userRoutes.ts` imports; view logs in Cloudflare dashboard.
- **Types Missing**: `bunx wrangler types` and `npx convex codegen`.
- **Bun Issues**: Ensure Bun >=1.0; `bun --version`.

## Contributing

1. Fork the repo
2. Create feature branch: `bun install && bun run dev`
3. Commit changes: `git commit -m "feat: description"`
4. Push and PR

## License

MIT License. See [LICENSE](LICENSE) for details.

---

Built with ❤️ by Andromo. Questions? Open an issue!