-- ============================================================================
-- Wat Khemavan (Boeng Snay) — Supabase PostgreSQL Schema
-- 4-Tier RBAC (Stealth Owner / Primary & Secondary Admin / Assistant / Viewer)
-- + Multi-Year Cloud Sync + Visitor & Activity Telemetry
--
-- HOW TO RUN (takes 30 seconds):
-- 1. Open your Supabase Project -> SQL Editor -> New Query
-- 2. Paste this entire file and click "Run"
-- 3. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to Vercel Environment Variables
--    (and .env.local for local dev). NEVER use VITE_ prefix!
-- ============================================================================

create table if not exists public.app_users (
  id text primary key,
  username text not null unique,
  display_name text not null,
  role text not null check (role in ('owner', 'admin', 'assistant')),
  is_primary_admin boolean not null default false,
  password_hash text not null,
  created_by text default 'system',
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create index if not exists idx_app_users_lower_username
  on public.app_users (lower(username));

create table if not exists public.app_state_snapshots (
  id text primary key,
  state_json jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text default 'system',
  updated_role text default 'system',
  version bigint not null default 1
);

create table if not exists public.app_activity_logs (
  id bigserial primary key,
  actor_username text not null,
  actor_role text not null,
  action text not null,
  detail text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_app_activity_logs_created_at
  on public.app_activity_logs (created_at desc);

create table if not exists public.app_visitor_events (
  id bigserial primary key,
  visitor_id text not null,
  device_type text default 'desktop',
  path text default '/',
  created_at timestamptz not null default now()
);

create index if not exists idx_app_visitor_events_created_at
  on public.app_visitor_events (created_at desc);

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (RLS)
-- Block ALL direct anon/browser access! Only Vercel Serverless API (/api/*)
-- using SUPABASE_SERVICE_ROLE_KEY can read/write these tables.
-- ============================================================================
alter table public.app_users enable row level security;
alter table public.app_state_snapshots enable row level security;
alter table public.app_activity_logs enable row level security;
alter table public.app_visitor_events enable row level security;

-- Explicit grants required for Supabase new Secret keys (`sb_secret_...`) -> `service_role`
grant usage on schema public to service_role;
grant all privileges on table public.app_users, public.app_state_snapshots, public.app_activity_logs, public.app_visitor_events to service_role;
grant usage, select on all sequences in schema public to service_role;

-- No public/anon policies created intentionally -> 100% locked from browser direct queries.
