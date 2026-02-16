# Creative Studio Next.js Template

This is a Next.js rebuild of the original Creative Studio HTML template, aligned to a DDD-style structure from `plan.md`.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production

```bash
npm run build
npm run start
```

## Sync template content data

```bash
npm run sync:template-data
```

This regenerates `src/features/template/data/template-pages.data.json` from the original HTML source at `../html`.

## Contact form

The template contact forms now post to `/api/contact`.

SMTP delivery is optional. If SMTP is not configured, messages are logged on the server and the frontend still gets a success response.

Set these environment variables to send real emails:

```bash
CONTACT_RECEIVER=mail@jhnuman.com
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
SMTP_SECURE=false
```

## Structure

- `src/app/*`: router layer only (`layout`, `not-found`, dynamic `page`)
- `src/features/template/*`: page rendering + typed schema components
- `src/features/contact/*`: contact request parsing/controller
- `src/core/services/*`: OOP singleton services (template + contact)
- `src/shared/*`: generic UI + utility helpers
- `src/features/template/data/template-pages.data.json`: Next.js page content data source
- `scripts/migrate-template-pages-to-data.mjs`: one-command data sync script
- `public/assets/*`: static assets
- `src/app/api/contact/route.ts`: API endpoint used by template forms
