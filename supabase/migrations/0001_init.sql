-- YouTube Script Generator — initial schema
-- Run in the Supabase SQL editor (or via `supabase db push`).

-- =========================================================================
-- Tables
-- =========================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  credits int not null default 2,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  language text not null,
  video_type text not null,
  length text not null,
  tone text not null,
  output jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  razorpay_order_id text,
  razorpay_payment_id text unique,
  amount_inr int not null,
  credits_added int not null,
  status text not null default 'created',
  created_at timestamptz not null default now()
);

create index if not exists scripts_user_id_created_idx
  on public.scripts (user_id, created_at desc);
create index if not exists payments_user_id_idx
  on public.payments (user_id);

-- =========================================================================
-- New-user trigger: auto-create a profile with 2 free credits.
-- One account per email is enforced by Supabase auth (unique email).
-- =========================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, credits, plan)
  values (new.id, new.email, 2, 'free')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================================
-- Atomic credit functions (SECURITY DEFINER, called only via service role).
-- No read-then-write race: the decrement happens in a single UPDATE guarded
-- by `credits > 0`.
-- =========================================================================

-- Atomically consume one credit. Returns the new balance, or NULL if the
-- user had no credits to spend (caller must treat NULL as "insufficient").
create or replace function public.consume_credit(p_user_id uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  new_balance int;
begin
  update public.profiles
     set credits = credits - 1
   where id = p_user_id
     and credits > 0
  returning credits into new_balance;

  return new_balance; -- NULL when no row updated (no credits)
end;
$$;

-- Atomically add credits (used after a verified payment). Returns new balance.
create or replace function public.add_credits(p_user_id uuid, p_amount int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  new_balance int;
begin
  update public.profiles
     set credits = credits + p_amount
   where id = p_user_id
  returning credits into new_balance;

  return new_balance;
end;
$$;

-- =========================================================================
-- Row Level Security: users can read/write ONLY their own rows.
-- Credit columns are still only mutated by the service role via the
-- functions above (RLS does not apply to the service role key).
-- =========================================================================

alter table public.profiles enable row level security;
alter table public.scripts enable row level security;
alter table public.payments enable row level security;

-- profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- scripts
drop policy if exists "scripts_select_own" on public.scripts;
create policy "scripts_select_own" on public.scripts
  for select using (auth.uid() = user_id);

drop policy if exists "scripts_insert_own" on public.scripts;
create policy "scripts_insert_own" on public.scripts
  for insert with check (auth.uid() = user_id);

-- payments (read-only for users; writes happen via service role)
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own" on public.payments
  for select using (auth.uid() = user_id);

-- Lock down the credit functions: only service_role may call them.
revoke all on function public.consume_credit(uuid) from public;
revoke all on function public.add_credits(uuid, int) from public;
grant execute on function public.consume_credit(uuid) to service_role;
grant execute on function public.add_credits(uuid, int) to service_role;
