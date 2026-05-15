create table if not exists appointment_requests (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  phone text not null,
  email text,
  preferred_doctor text,
  preferred_service text,
  preferred_location text,
  preferred_date date,
  preferred_time text,
  message text,
  consent boolean not null default false,
  source text not null default 'website',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  message text not null,
  consent boolean not null default false,
  source text not null default 'website',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists media_assets (
  id uuid primary key default gen_random_uuid(),
  public_id text not null,
  secure_url text not null,
  resource_type text not null,
  format text,
  bytes integer,
  width integer,
  height integer,
  duration numeric,
  alt_text text,
  category text not null default 'clinic',
  approved boolean not null default false,
  source text not null default 'cloudinary',
  created_at timestamptz not null default now()
);

alter table appointment_requests enable row level security;
alter table contact_requests enable row level security;
alter table media_assets enable row level security;

create policy "Service role can manage appointments"
on appointment_requests
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

create policy "Service role can manage contacts"
on contact_requests
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

create policy "Service role can manage media"
on media_assets
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');
