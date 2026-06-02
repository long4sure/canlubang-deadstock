-- ══════════════════════════════════════════════════════════════
-- CANLUBANG DEADSTOCK — Supabase Database Setup
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ══════════════════════════════════════════════════════════════

-- ── 1. PROFILES TABLE ──────────────────────────────────────────
-- Stores extra info about each seller (name, role)
-- Linked 1:1 to Supabase Auth's auth.users table via user id

CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT DEFAULT '',
  role        TEXT DEFAULT 'seller' CHECK (role IN ('seller', 'admin')),
  account_status TEXT DEFAULT 'pending' CHECK (account_status IN ('pending', 'approved', 'suspended')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'pending'
  CHECK (account_status IN ('pending', 'approved', 'suspended'));

-- ── 2. LISTINGS TABLE ──────────────────────────────────────────
-- Stores all item listings (pending, approved, rejected)

CREATE TABLE IF NOT EXISTS public.listings (
  id                BIGSERIAL PRIMARY KEY,
  name              TEXT NOT NULL,
  category          TEXT NOT NULL,
  price             NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  size              TEXT DEFAULT 'One Size',
  condition         TEXT DEFAULT 'Like New' CHECK (condition IN ('Like New', 'Good', 'Fair')),
  stock             INTEGER DEFAULT 1 CHECK (stock >= 0),
  photos            TEXT[] DEFAULT '{}',   -- array of Cloudinary URLs
  description       TEXT DEFAULT '',
  status            TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  seller_id         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  seller_name       TEXT DEFAULT '',
  seller_email      TEXT DEFAULT '',
  seller_contact    TEXT DEFAULT '',
  seller_facebook   TEXT DEFAULT '',
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ── 3. AUTO-UPDATE updated_at TRIGGER ──────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS listings_updated_at ON public.listings;

CREATE TRIGGER listings_updated_at
  BEFORE UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── 4. AUTO-CREATE PROFILE ON SIGNUP ───────────────────────────
-- This trigger fires when a new user signs up via Supabase Auth
-- and automatically creates a row in the profiles table.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, account_status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'seller',
    'pending'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Central admin check used by RLS policies.
-- SECURITY DEFINER prevents recursive profile-policy checks.
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- ── 5. ROW LEVEL SECURITY (RLS) ────────────────────────────────
-- RLS means users can only access data they're allowed to see.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings  ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can do everything on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Approved listings are public" ON public.listings;
DROP POLICY IF EXISTS "Sellers can view own listings" ON public.listings;
DROP POLICY IF EXISTS "Sellers can submit listings" ON public.listings;
DROP POLICY IF EXISTS "Sellers can update own pending listings" ON public.listings;
DROP POLICY IF EXISTS "Sellers can mark own approved listings sold" ON public.listings;
DROP POLICY IF EXISTS "Admins can do everything" ON public.listings;

-- PROFILES policies
-- Anyone can read profiles (for seller name display)
CREATE POLICY "Public profiles are viewable"
  ON public.profiles FOR SELECT USING (true);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id AND role = 'seller' AND account_status = 'pending');

-- LISTINGS policies
-- Anyone (even unauthenticated shoppers) can read approved listings
CREATE POLICY "Approved listings are public"
  ON public.listings FOR SELECT
  USING (status = 'approved');

-- Logged-in sellers can read their own listings (all statuses)
CREATE POLICY "Sellers can view own listings"
  ON public.listings FOR SELECT
  USING (auth.uid() = seller_id);

-- Logged-in sellers can insert listings
CREATE POLICY "Sellers can submit listings"
  ON public.listings FOR INSERT
  WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND role = 'seller'
        AND account_status = 'approved'
    )
  );

-- Sellers can update only their own pending listings
CREATE POLICY "Sellers can update own pending listings"
  ON public.listings FOR UPDATE
  USING (auth.uid() = seller_id AND status = 'pending');

-- Sellers can mark their own approved live listing as sold by setting stock to 0
CREATE POLICY "Sellers can mark own approved listings sold"
  ON public.listings FOR UPDATE
  USING (auth.uid() = seller_id AND status = 'approved')
  WITH CHECK (auth.uid() = seller_id AND status = 'approved' AND stock = 0);

-- !! IMPORTANT: Admin policy !!
-- After running this SQL, go to:
--   Supabase Dashboard → Authentication → Users
--   Find YOUR user → Edit → set role = 'admin' in the profiles table
-- Then admins can read/update listings from the app via the policies below.

CREATE POLICY "Admins can do everything"
  ON public.listings FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can do everything on profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- ── 6. INDEXES ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS listings_status_idx    ON public.listings(status);
CREATE INDEX IF NOT EXISTS listings_category_idx  ON public.listings(category);
CREATE INDEX IF NOT EXISTS listings_seller_id_idx ON public.listings(seller_id);
CREATE INDEX IF NOT EXISTS listings_created_at_idx ON public.listings(created_at DESC);

-- ── 7. MAKE YOURSELF ADMIN ─────────────────────────────────────
-- After signing up with YOUR account, run this:
-- (Replace 'your@email.com' with your actual email)

-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
-- UPDATE public.profiles SET account_status = 'approved' WHERE role = 'seller' AND account_status = 'pending';

-- ══════════════════════════════════════════════════════════════
-- DONE! Your database is ready.
-- Next steps:
--   1. Configure Resend as your SMTP in:
--      Supabase Dashboard → Authentication → Email Templates → SMTP Settings
--      Use: smtp.resend.com / port 465 / your Resend API key
--   2. Set the OTP email template to use your Resend domain
--   3. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel
--   4. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in Vercel
--   5. Add VITE_ADMIN_EMAIL in Vercel
-- ══════════════════════════════════════════════════════════════
