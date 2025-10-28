# Aurora Distribution OS

Aurora Distribution OS is a full-stack music distribution dashboard that lets artists, labels, and administrators manage releases end-to-end. Users can upload high-fidelity audio and artwork, validate industry metadata (ISRC/UPC), monitor release status, and export compliance-ready reports.

## Demo Accounts

| Role   | Email                        | Password    |
|--------|-----------------------------|-------------|
| Artist | `avery@artist.io`           | `password123` |
| Label  | `ops@northwindrecords.com`  | `password123` |
| Admin  | `jules@admin.com`           | `adminadmin` |

## Features

- Secure authentication with role-based navigation (artist, label, admin).
- Upload pipeline with server-side validation for master audio and 3000x3000 artwork.
- Metadata capture covering identifiers, contributors, release windows, territories, and lyrics.
- Dashboard insights (status breakdown, latest activity, quick upload access).
- Release catalog with search, status filters, and CSV exports for admins.
- Detailed release workspace with status timeline, asset previews, and edit workflows.
- Admin control desk for approvals/rejections and reviewer messaging.
- Settings panel for notification preferences and localization preview.

## Tech Stack

- Next.js App Router (TypeScript, React 19)
- Tailwind CSS (v4 `@tailwindcss/postcss`)
- React Query for client data fetching & cache
- JWT cookie auth with in-memory data store (ready to swap for a database)
- @vercel/blob for asset storage abstraction

## Local Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` and sign in with any demo account above.

### Lint & Build

```bash
npm run lint
npm run build
```

## Environment Variables

| Variable      | Purpose                                   |
|---------------|-------------------------------------------|
| `AUTH_SECRET` | JWT signing secret (defaults to fallback) |

## Deployment

The project is optimized for Vercel deployment. After building locally, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-bf1afd92
```

Production URL: `https://agentic-bf1afd92.vercel.app`

## Notes

- Asset uploads use Vercel Blob storage; configure credentials when deploying.
- The in-memory store is ideal for prototyping. Swap with Postgres/Prisma for production persistence.
