# MediPresence Clinic App

Vite-ready full-stack doctor/clinic website template.

## Stack

- React + Vite
- TypeScript
- Tailwind CSS
- Express API server
- Supabase-ready appointment/contact storage
- Cloudinary-ready image/video upload storage
- Zod validation

## Run Locally

```bash
npm install
npm run dev
```

Open:

- Website: http://localhost:5173
- Admin dashboard: http://localhost:5173/admin
- API health: http://localhost:4000/api/health

## Environment

Copy `.env.example` to `.env` and add real values when available.

```env
VITE_SITE_URL=http://localhost:5173
VITE_WHATSAPP_NUMBER=910000000000
VITE_CLINIC_PHONE=+91-00000-00000

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_TOKEN=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=doctor-clinic
```

Without Supabase or Cloudinary values, the app runs in demo mode.
Set `ADMIN_TOKEN` to protect the admin dashboard before connecting real Supabase data.

## Supabase Setup

Run the SQL in:

```txt
supabase/schema.sql
```

It creates:

- `appointment_requests`
- `contact_requests`
- `media_assets`

The server uses `SUPABASE_SERVICE_ROLE_KEY`, so do not expose it in the browser.

## Cloudinary Setup

Create a Cloudinary account/project and add:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_UPLOAD_FOLDER`

Images and videos upload through:

```txt
POST /api/media/upload
```

The Gallery page includes a media upload form for testing approved clinic assets.
When Cloudinary is configured, media upload requires the `ADMIN_TOKEN` bearer token.

## Build

```bash
npm run build
```

## Important Medical Safety

Before launch, replace demo content with client-approved data. Do not publish fake doctors, fake reviews, fake credentials, treatment guarantees, or unsafe medical advice.
