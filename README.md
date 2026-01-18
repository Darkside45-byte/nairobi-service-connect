# Nairobi Service Connect

[![CI](https://github.com/Darkside45-byte/nairobi-service-connect/actions/workflows/ci.yml/badge.svg)](https://github.com/Darkside45-byte/nairobi-service-connect/actions/workflows/ci.yml)

A modern React + TypeScript service marketplace platform built with Vite, Tailwind CSS, and Supabase.

## Features

- Service browsing and booking
- User authentication (via Supabase)
- Provider dashboard
- Admin dashboard
- Responsive design with shadcn-ui components
- Real-time updates with Supabase
- TypeScript for type safety
- Comprehensive testing (unit + E2E)
- Error monitoring with Sentry

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for backend)

### Local Setup

1. Clone the repository:
```bash
git clone https://github.com/Darkside45-byte/nairobi-service-connect.git
cd nairobi-service-connect
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Then fill in your Supabase credentials:
```env
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-anon-key>
VITE_SENTRY_DSN=<optional-sentry-dsn>
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:8080`.

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run lint` - Run ESLint
- `npm run test` - Run unit tests (Vitest)
- `npm run test:watch` - Run tests in watch mode
- `npm run e2e` - Run E2E tests (Playwright)
- `npm run e2e:debug` - Run E2E tests in debug mode
- `npm run preview` - Preview production build locally

### Project Structure

```
src/
├── components/        # React components (UI + pages)
│   ├── ui/           # shadcn-ui components
│   ├── landing/      # Landing page sections
│   └── layout/       # Layout components
├── pages/            # Page components
├── hooks/            # Custom React hooks
├── integrations/     # External service integrations
│   ├── supabase/     # Supabase client & types
│   └── sentry.ts     # Sentry error tracking
├── lib/              # Utility functions
├── test/             # Test files & setup
└── assets/           # Static assets
```

## Testing

### Unit Tests

Unit tests use Vitest and React Testing Library:

```bash
npm run test
npm run test:watch
```

Tests are located in `src/` alongside components with `.test.tsx` extensions.

### E2E Tests

End-to-end tests use Playwright:

```bash
npm run e2e
npm run e2e:debug
```

Tests are in the `e2e/` directory. Playwright will automatically start the dev server during test runs.

## Deployment

### Docker

Build and run the Docker image:

```bash
docker build -t nairobi-service-connect .
docker run -p 3000:3000 \
  -e VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
  -e VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY \
  nairobi-service-connect
```

Or use Docker Compose:

```bash
docker-compose up
```

### Vercel

1. Connect your GitHub repository to [Vercel](https://vercel.com)
2. Set environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SENTRY_DSN` (optional)
3. Vercel will auto-deploy on push to `main`

Alternatively, install the Vercel CLI and deploy manually:

```bash
npm i -g vercel
vercel
```

### GitHub Actions & CI/CD

The project includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that:

- Runs on every push and PR to `main`
- Installs dependencies
- Runs linting and unit tests
- Builds the project
- Runs E2E tests
- Uploads test reports

To enable secrets for deployment:

1. Go to repository **Settings > Secrets and variables > Actions**
2. Add secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SENTRY_DSN` (optional)

Example of using secrets in workflows:

```yaml
- name: Deploy
  env:
    VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
    VITE_SUPABASE_PUBLISHABLE_KEY: ${{ secrets.VITE_SUPABASE_PUBLISHABLE_KEY }}
```

## Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```env
# Required
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...

# Optional
VITE_SENTRY_DSN=https://key@sentry.io/projectid
VITE_API_URL=https://api.example.com
```

**Note:** Never commit `.env` files with real credentials. Use `.env.local` for local overrides.

## Database

### Migrations

Run Supabase migrations:

```bash
supabase migrations list
supabase db push
```

### Seeding

Populate the database with sample data:

```bash
supabase db seed
```

See `supabase/seed.sql` for seed data definitions.

## Performance

The production build includes:

- Code splitting via Rollup (Radix, Charts, Supabase in separate chunks)
- Tree-shaking of unused code
- CSS minification
- Asset optimization

Current bundle size: ~687 KB (minified), ~201 KB (gzipped) – split across multiple chunks.

## Error Tracking

Sentry integration is configured in `src/integrations/sentry.ts`:

- Auto-captures unhandled exceptions
- Session replay for debugging
- Performance monitoring
- Sourcemap upload (with CI/CD)

To use Sentry, set `VITE_SENTRY_DSN` in your `.env`.

## Dependency Updates

Dependabot is configured to check npm dependencies weekly and open PRs for updates. See `.github/dependabot.yml`.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Ensure all tests pass and linting is clean before opening a PR:

```bash
npm run lint
npm run test
npm run e2e
```

## Technologies Used

- **Frontend Framework:** React 18 + TypeScript
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS + shadcn-ui
- **State & Data:** TanStack Query (React Query)
- **Routing:** React Router
- **Forms:** React Hook Form + Zod
- **Backend:** Supabase (PostgreSQL)
- **Testing:** Vitest + Playwright
- **Error Tracking:** Sentry
- **CI/CD:** GitHub Actions

## License

This project is licensed under the MIT License – see the LICENSE file for details.

## Support

For issues and questions, please open a GitHub issue or contact the maintainers.
