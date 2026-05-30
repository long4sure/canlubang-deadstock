# Canlubang Deadstock

React + Vite marketplace app for pre-loved pieces from Canlubang, Laguna.

## Stack

- React
- Vite
- Supabase Auth + Database
- Cloudinary unsigned image uploads
- Resend SMTP through Supabase Auth
- Vercel hosting

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
VITE_ADMIN_EMAIL=your@email.com
```

3. Run the app:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
```

## Database

Run `supabase_setup.sql` in the Supabase SQL editor, then sign up once in the app and promote your account:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
```

## Deployment

Import the GitHub repository into Vercel, keep the build command as `npm run build`, output directory as `dist`, and add all `VITE_*` environment variables.
