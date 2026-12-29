-- ============================================================================
-- Thrive Analytics — Complete PostgreSQL Schema + Row Level Security (RLS)
-- Free-tier friendly, idempotent migration (safe to run once in SQL Editor)
-- ============================================================================

-- 1. PROFILES (Linked to auth.users)
create table if not exists public.profiles (
  id text primary key,
  email text not null unique,
  name text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  title text not null default 'Team Member',
  avatar_initials text not null default 'TM',
  avatar_color text not null default '#268C83',
  segments jsonb not null default '["work","colleges","courses","projects","corporate","marketing"]'::jsonb,
  can_view_financials boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. SECURITY HELPER FUNCTIONS
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()::text
      and role = 'admin'
      and active = true
  );
$$;

create or replace function public.can_view_financials()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()::text
      and active = true
      and (role = 'admin' or can_view_financials = true)
  );
$$;

-- Auto-create profile when a user signs up via Supabase Auth
-- First user automatically becomes Admin with full financial visibility
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_count integer;
  full_name text;
  initials text;
begin
  select count(*) into user_count from public.profiles;
  full_name := coalesce(
    new.raw_user_meta_data ->> 'name',
    split_part(new.email, '@', 1)
  );
  initials := upper(left(regexp_replace(full_name, '[^a-zA-Z]', '', 'g'), 2));
  if length(initials) = 0 then
    initials := 'TM';
  end if;

  insert into public.profiles (
    id, email, name, role, title, avatar_initials, avatar_color, segments, can_view_financials
  ) values (
    new.id::text,
    new.email,
    full_name,
    case when user_count = 0 then 'admin' else 'member' end,
    case when user_count = 0 then 'Workspace Admin' else 'Team Member' end,
    initials,
    case when user_count = 0 then '#174C3C' else '#268C83' end,
    '["work","colleges","courses","projects","corporate","marketing"]'::jsonb,
    case when user_count = 0 then true else false end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Backfill any auth.users created before the trigger existed
insert into public.profiles (
  id, email, name, role, title, avatar_initials, avatar_color, segments, can_view_financials, active
)
select
  u.id::text,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1)),
  case when lower(u.email) = 'ajay.thestrategist@gmail.com' then 'admin' else 'member' end,
  case when lower(u.email) = 'ajay.thestrategist@gmail.com' then 'Workspace Admin' else 'Team Member' end,
  upper(left(regexp_replace(coalesce(u.raw_user_meta_data ->> 'name', u.email), '[^a-zA-Z]', '', 'g'), 2)),
  case when lower(u.email) = 'ajay.thestrategist@gmail.com' then '#174C3C' else '#268C83' end,
  '["work","colleges","courses","projects","corporate","marketing"]'::jsonb,
  case when lower(u.email) = 'ajay.thestrategist@gmail.com' then true else false end,
  true
from auth.users u
on conflict (id) do nothing;

-- Ensure any existing admin always has full access to all segments and financials
update public.profiles
set
  segments = '["work","colleges","courses","projects","corporate","marketing"]'::jsonb,
  can_view_financials = true
where role = 'admin' or lower(email) = 'ajay.thestrategist@gmail.com';

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. WORKSPACE SETTINGS (singleton row id = 'default')
create table if not exists public.workspace_settings (
  id text primary key default 'default',
  workspace_name text not null default 'Thrive Analytics',
  company_tagline text not null default 'Data Analytics, Reports Automation & Practical Training',
  currency text not null default 'INR',
  financial_year_start_month integer not null default 4,
  default_daily_work_start_hour integer not null default 8,
  default_daily_work_end_hour integer not null default 20,
  updated_at timestamptz not null default now()
);

-- 4. MASTERS
create table if not exists public.courses_master (
  id text primary key,
  name text not null,
  code text not null,
  category text not null,
  default_duration_hours numeric not null default 24,
  default_fee numeric not null default 0,
  color text not null default '#174C3C',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.departments_master (
  id text primary key,
  name text not null,
  short_code text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.channels_master (
  id text primary key,
  name text not null,
  color text not null default '#D97745',
  type text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.course_lead_stages (
  id text primary key,
  key text not null unique,
  label text not null,
  color text not null default '#75847B',
  is_enrolled boolean not null default false,
  is_negative boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. WORK: PROJECTS, TASKS & GOOGLE-STYLE CALENDAR
create table if not exists public.internal_projects (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.calendar_events (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 6. COLLEGES (OUTREACH CRM, BATCHES, YOY RENEWALS)
create table if not exists public.college_deals (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.college_batches (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.yoy_renewals (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 7. ONLINE & IN-OFFICE COURSES
create table if not exists public.course_batches (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.course_leads (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 8. CLIENT ANALYTICS PROJECTS & CORPORATE TRAININGS
create table if not exists public.client_projects (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.corporate_deals (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 9. FINANCIAL ENTRIES (RESTRICTED TO ADMIN & SPECIFIED MEMBERS)
create table if not exists public.financial_entries (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 10. MARKETING & SOCIAL CONTENT PLANNER
create table if not exists public.campaigns (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.social_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.courses_master enable row level security;
alter table public.departments_master enable row level security;
alter table public.channels_master enable row level security;
alter table public.course_lead_stages enable row level security;
alter table public.internal_projects enable row level security;
alter table public.tasks enable row level security;
alter table public.calendar_events enable row level security;
alter table public.college_deals enable row level security;
alter table public.college_batches enable row level security;
alter table public.yoy_renewals enable row level security;
alter table public.course_batches enable row level security;
alter table public.course_leads enable row level security;
alter table public.client_projects enable row level security;
alter table public.corporate_deals enable row level security;
alter table public.financial_entries enable row level security;
alter table public.campaigns enable row level security;
alter table public.social_content enable row level security;

-- Profiles policies
drop policy if exists "profiles_read_authenticated" on public.profiles;
create policy "profiles_read_authenticated" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin" on public.profiles
  for update to authenticated
  using (id = auth.uid()::text or public.is_admin())
  with check (
    public.is_admin()
    or (id = auth.uid()::text and role = (select role from public.profiles where id = auth.uid()::text))
  );

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin" on public.profiles
  for insert to authenticated with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete to authenticated using (public.is_admin());

-- Workspace settings: everyone reads, only admins update
drop policy if exists "settings_read" on public.workspace_settings;
create policy "settings_read" on public.workspace_settings
  for select to authenticated using (true);

drop policy if exists "settings_admin_write" on public.workspace_settings;
create policy "settings_admin_write" on public.workspace_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Masters: everyone reads, authenticated can manage stages/masters (or admin)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'courses_master', 'departments_master', 'channels_master', 'course_lead_stages'
  ] loop
    execute format('drop policy if exists "%I_read" on public.%I', tbl, tbl);
    execute format('create policy "%I_read" on public.%I for select to authenticated using (true)', tbl, tbl);
    execute format('drop policy if exists "%I_write" on public.%I', tbl, tbl);
    execute format('create policy "%I_write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', tbl, tbl);
  end loop;
end $$;

-- Allow authorized team members to manage custom lead stages
drop policy if exists "course_lead_stages_write" on public.course_lead_stages;
create policy "course_lead_stages_write" on public.course_lead_stages
  for all to authenticated using (true) with check (true);

-- Operational tables: all authenticated team members can collaborate (RLS-gated to signed-in users)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'internal_projects', 'tasks', 'calendar_events',
    'college_deals', 'college_batches', 'yoy_renewals',
    'course_batches', 'course_leads',
    'client_projects', 'corporate_deals',
    'campaigns', 'social_content'
  ] loop
    execute format('drop policy if exists "%I_team_all" on public.%I', tbl, tbl);
    execute format('create policy "%I_team_all" on public.%I for all to authenticated using (true) with check (true)', tbl, tbl);
  end loop;
end $$;

-- Financial entries: STRICTLY Admin & Specified Members (can_view_financials = true)
drop policy if exists "financial_entries_restricted" on public.financial_entries;
create policy "financial_entries_restricted" on public.financial_entries
  for all to authenticated
  using (public.can_view_financials())
  with check (public.can_view_financials());

-- ============================================================================
-- SEED DEFAULT SETTINGS & MASTER CATALOGS (NO DUMMY DEALS/TRANSACTIONS)
-- ============================================================================

insert into public.workspace_settings (id) values ('default')
on conflict (id) do nothing;

insert into public.courses_master (id, name, code, category, default_duration_hours, default_fee, color) values
  ('crs-excel', 'Advanced Excel & MIS', 'EXL-201', 'Office', 24, 4500, '#174C3C'),
  ('crs-pbi', 'Power BI Mastery', 'PBI-301', 'BI & Visualization', 32, 8500, '#D5A642'),
  ('crs-sql', 'SQL for Data Analytics', 'SQL-202', 'Analytics', 28, 6500, '#268C83'),
  ('crs-py', 'Python & Pandas Analytics', 'PYT-305', 'Programming', 36, 9500, '#1E2C27'),
  ('crs-auto', 'Reports Automation Suite', 'AUT-401', 'Automation', 20, 11000, '#2B7A78'),
  ('crs-tab', 'Tableau Visual Analytics', 'TAB-210', 'BI & Visualization', 24, 7800, '#D97745'),
  ('crs-boot', 'Data Analytics Bootcamp', 'DAB-500', 'Analytics', 90, 18500, '#174C3C')
on conflict (id) do nothing;

insert into public.departments_master (id, name, short_code) values
  ('d-cse', 'Computer Science (CSE)', 'CSE'),
  ('d-it', 'Information Technology', 'IT'),
  ('d-com', 'Commerce & Accounting', 'Commerce'),
  ('d-mba', 'MBA / Management', 'MBA'),
  ('d-bba', 'BBA', 'BBA'),
  ('d-ece', 'Electronics (ECE)', 'ECE'),
  ('d-ds', 'Data Science & AI', 'DS'),
  ('d-mech', 'Mechanical Engineering', 'MECH')
on conflict (id) do nothing;

insert into public.channels_master (id, name, color, type) values
  ('ch-ig', 'Instagram', '#D97745', 'Social'),
  ('ch-li', 'LinkedIn', '#268C83', 'Social'),
  ('ch-yt', 'YouTube', '#B85C5C', 'Social'),
  ('ch-meta', 'Meta Ads', '#174C3C', 'Paid'),
  ('ch-gads', 'Google Ads', '#2B7A78', 'Paid'),
  ('ch-wa', 'WhatsApp', '#1E6B52', 'Outbound'),
  ('ch-out', 'College Outreach', '#D5A642', 'Outbound'),
  ('ch-em', 'Email Campaigns', '#1E2C27', 'Outbound'),
  ('ch-evt', 'Seminars & Workshops', '#D97745', 'Events')
on conflict (id) do nothing;

insert into public.course_lead_stages (id, key, label, color, is_enrolled, is_negative, sort_order) values
  ('ls-new', 'new', 'New Lead', '#75847B', false, false, 1),
  ('ls-coun', 'counseling', 'Counseling', '#268C83', false, false, 2),
  ('ls-demo', 'demo', 'Demo Scheduled', '#2B7A78', false, false, 3),
  ('ls-fup', 'follow_up', 'Follow-Up', '#D5A642', false, false, 4),
  ('ls-enr', 'enrolled', 'Enrolled ✓', '#174C3C', true, false, 5),
  ('ls-ni', 'not_interested', 'Not Interested', '#D97745', false, true, 6),
  ('ls-lost', 'lost', 'Lost', '#B85C5C', false, true, 7)
on conflict (id) do nothing;
