-- IMPERIYA online foundation — initial relational schema
-- Apply only to a dedicated Supabase DEVELOPMENT project after review.
-- No client-side economic writes are granted by this migration.

create extension if not exists pgcrypto;

create table if not exists public.player_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Основатель'
    check (char_length(display_name) between 1 and 40),
  locale text not null default 'ru'
    check (char_length(locale) between 2 and 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete restrict,
  name text not null default 'IMPERIYA TECHNOLOGIES'
    check (char_length(name) between 2 and 60),
  headquarters text not null default 'Амстердам, Нидерланды',
  reputation integer not null default 10
    check (reputation between 0 and 100),
  cash bigint not null default 10000
    check (cash >= 0),
  save_version integer not null default 1
    check (save_version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  role_code text not null
    check (role_code in ('developer', 'analyst', 'manager')),
  quantity integer not null default 0
    check (quantity between 0 and 9),
  salary_per_day bigint not null
    check (salary_per_day >= 0),
  created_at timestamptz not null default now(),
  unique (company_id, role_code)
);

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  city_code text not null,
  city_name text not null,
  country text not null,
  purchase_cost bigint not null check (purchase_cost >= 0),
  daily_income bigint not null check (daily_income >= 0),
  daily_expense bigint not null check (daily_expense >= 0),
  staff_count integer not null default 0
    check (staff_count between 0 and 10),
  created_at timestamptz not null default now(),
  unique (company_id, city_code)
);

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  contract_code text not null,
  title text not null,
  payout bigint not null check (payout >= 0),
  cost bigint not null check (cost >= 0),
  duration_days integer not null check (duration_days > 0),
  remaining_days integer not null check (remaining_days >= 0),
  status text not null default 'active'
    check (status in ('active', 'completed', 'cancelled')),
  accepted_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (company_id, contract_code)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  operation_code text not null,
  amount bigint not null check (amount <> 0),
  balance_after bigint not null check (balance_after >= 0),
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique (company_id, idempotency_key)
);

create index if not exists companies_owner_id_idx
  on public.companies(owner_id);
create index if not exists employees_company_id_idx
  on public.employees(company_id);
create index if not exists branches_company_id_idx
  on public.branches(company_id);
create index if not exists contracts_company_status_idx
  on public.contracts(company_id, status);
create index if not exists transactions_company_created_idx
  on public.transactions(company_id, created_at desc);

-- Enable row-level security on every player-owned table.
alter table public.player_profiles enable row level security;
alter table public.companies enable row level security;
alter table public.employees enable row level security;
alter table public.branches enable row level security;
alter table public.contracts enable row level security;
alter table public.transactions enable row level security;

-- A player can read and edit only their own non-economic profile fields.
drop policy if exists "Players read own profile" on public.player_profiles;
create policy "Players read own profile"
  on public.player_profiles for select
  to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Players create own profile" on public.player_profiles;
create policy "Players create own profile"
  on public.player_profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

drop policy if exists "Players update own profile" on public.player_profiles;
create policy "Players update own profile"
  on public.player_profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Players may read their own company and related records.
-- Intentionally no authenticated INSERT/UPDATE/DELETE policies are created
-- for economic tables. Trusted server functions will perform validated writes.
drop policy if exists "Players read own company" on public.companies;
create policy "Players read own company"
  on public.companies for select
  to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Players read own employees" on public.employees;
create policy "Players read own employees"
  on public.employees for select
  to authenticated
  using (
    exists (
      select 1 from public.companies c
      where c.id = employees.company_id
        and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Players read own branches" on public.branches;
create policy "Players read own branches"
  on public.branches for select
  to authenticated
  using (
    exists (
      select 1 from public.companies c
      where c.id = branches.company_id
        and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Players read own contracts" on public.contracts;
create policy "Players read own contracts"
  on public.contracts for select
  to authenticated
  using (
    exists (
      select 1 from public.companies c
      where c.id = contracts.company_id
        and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Players read own transactions" on public.transactions;
create policy "Players read own transactions"
  on public.transactions for select
  to authenticated
  using (
    exists (
      select 1 from public.companies c
      where c.id = transactions.company_id
        and c.owner_id = (select auth.uid())
    )
  );

-- Public company directory, alliances, markets, server-side game actions,
-- audit events, and automated time ticks are intentionally deferred.
