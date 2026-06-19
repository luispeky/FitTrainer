-- ============================================================
-- FitTrainer — schema do banco (Supabase / Postgres)
-- Tabelas com prefixo ft_ (isoladas de outros apps no mesmo projeto).
-- Aplicado no projeto Supabase via migration "fittrainer_schema".
-- Este arquivo é só referência/versionamento.
-- ============================================================

create table if not exists public.ft_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('cliente','personal','nutricionista')),
  full_name text not null default '',
  email text,
  phone text,
  bio text,
  avatar_url text,
  specialty text,
  price_per_session numeric(10,2),
  city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ft_availability (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.ft_profiles(id) on delete cascade,
  slot_date date not null,
  start_time time not null,
  end_time time not null,
  is_booked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ft_availability_prof_idx on public.ft_availability(professional_id, slot_date);

create table if not exists public.ft_bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.ft_profiles(id) on delete cascade,
  professional_id uuid not null references public.ft_profiles(id) on delete cascade,
  availability_id uuid references public.ft_availability(id) on delete set null,
  scheduled_at timestamptz not null,
  status text not null default 'pendente' check (status in ('pendente','confirmado','cancelado','concluido')),
  price numeric(10,2),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists ft_bookings_client_idx on public.ft_bookings(client_id);
create index if not exists ft_bookings_prof_idx on public.ft_bookings(professional_id);

create table if not exists public.ft_plans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.ft_profiles(id) on delete cascade,
  professional_id uuid not null references public.ft_profiles(id) on delete cascade,
  type text not null check (type in ('treino','dieta')),
  title text not null,
  description text,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ft_plans_client_idx on public.ft_plans(client_id);
create index if not exists ft_plans_prof_idx on public.ft_plans(professional_id);

-- Cria o perfil automaticamente no cadastro feito pelo app (guardado por ft_role).
create or replace function public.handle_new_fittrainer_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.raw_user_meta_data ? 'ft_role' then
    insert into public.ft_profiles (id, role, full_name, email)
    values (new.id, new.raw_user_meta_data->>'ft_role',
            coalesce(new.raw_user_meta_data->>'full_name', ''), new.email)
    on conflict (id) do nothing;
  end if;
  return new;
end; $$;

drop trigger if exists on_auth_user_created_fittrainer on auth.users;
create trigger on_auth_user_created_fittrainer
  after insert on auth.users for each row execute function public.handle_new_fittrainer_user();

create or replace function public.ft_set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists ft_profiles_updated on public.ft_profiles;
create trigger ft_profiles_updated before update on public.ft_profiles
  for each row execute function public.ft_set_updated_at();
drop trigger if exists ft_plans_updated on public.ft_plans;
create trigger ft_plans_updated before update on public.ft_plans
  for each row execute function public.ft_set_updated_at();

-- RLS
alter table public.ft_profiles    enable row level security;
alter table public.ft_availability enable row level security;
alter table public.ft_bookings     enable row level security;
alter table public.ft_plans        enable row level security;

create policy ft_profiles_select on public.ft_profiles for select to authenticated using (true);
create policy ft_profiles_insert on public.ft_profiles for insert to authenticated with check (id = auth.uid());
create policy ft_profiles_update on public.ft_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy ft_availability_select on public.ft_availability for select to authenticated using (true);
create policy ft_availability_insert on public.ft_availability for insert to authenticated with check (professional_id = auth.uid());
create policy ft_availability_update on public.ft_availability for update to authenticated using (professional_id = auth.uid()) with check (professional_id = auth.uid());
create policy ft_availability_delete on public.ft_availability for delete to authenticated using (professional_id = auth.uid());

create policy ft_bookings_select on public.ft_bookings for select to authenticated using (client_id = auth.uid() or professional_id = auth.uid());
create policy ft_bookings_insert on public.ft_bookings for insert to authenticated with check (client_id = auth.uid());
create policy ft_bookings_update on public.ft_bookings for update to authenticated using (client_id = auth.uid() or professional_id = auth.uid()) with check (client_id = auth.uid() or professional_id = auth.uid());

create policy ft_plans_select on public.ft_plans for select to authenticated using (client_id = auth.uid() or professional_id = auth.uid());
create policy ft_plans_insert on public.ft_plans for insert to authenticated with check (professional_id = auth.uid());
create policy ft_plans_update on public.ft_plans for update to authenticated using (professional_id = auth.uid()) with check (professional_id = auth.uid());
create policy ft_plans_delete on public.ft_plans for delete to authenticated using (professional_id = auth.uid());
