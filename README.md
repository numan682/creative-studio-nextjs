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

## Contact form

The template contact forms now post to `/api/contact`.

SMTP delivery is optional. If SMTP is not configured, messages are logged on the server and the frontend still gets a success response.

Set these environment variables to send real emails:

```bash
CONTACT_RECEIVER=maik@jhnuman.com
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
- `template-pages/*.html`: source template pages
- `public/assets/*`: static assets
- `src/pages/api/contact.ts`: API endpoint used by template forms
