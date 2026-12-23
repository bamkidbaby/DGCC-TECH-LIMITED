create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

-- Who may manage content. Rows are added from the SQL editor for now.
create table public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  role       text not null check (role in ('admin', 'editor')),
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create function private.my_role() returns text
language sql stable security definer set search_path = ''
as $$
  select role from public.profiles
  where user_id = (select auth.uid()) and is_active
$$;
revoke all on function private.my_role() from public;
grant execute on function private.my_role() to authenticated, service_role;

create table public.services (
  id              uuid primary key default gen_random_uuid(),
  legacy_key      text unique,
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null,
  card_title      text not null,
  category_label  text not null,
  description     text not null,
  overview        text not null,
  audience        text not null,
  examples        text[] not null default '{}',
  benefits        text[] not null default '{}',
  deliverables    text[] not null default '{}',
  faqs            jsonb not null default '[]' check (jsonb_typeof(faqs) = 'array'),
  process_steps   jsonb check (jsonb_typeof(process_steps) = 'array'),
  enquiry_label   text,
  enquiry_message text,
  icon_key        text not null check (icon_key in ('code', 'shield-check', 'wrench',
                    'paint-brush', 'printer', 'student', 'desktop', 'keyboard',
                    'lightbulb', 'file-text')),
  hero_variant    text not null default 'standard'
                    check (hero_variant in ('standard', 'reverse', 'offset')),
  is_primary      boolean not null default false,
  image_path      text,
  image_alt       text not null,
  status          text not null default 'draft' check (status in ('draft', 'published')),
  published_at    timestamptz,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid references auth.users (id) on delete set null,
  deleted_at      timestamptz
);

create table public.disciplines (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null unique,
  description         text not null,
  awards_certificate  boolean,
  image_path          text,
  image_alt           text not null,
  status              text not null default 'draft' check (status in ('draft', 'published')),
  published_at        timestamptz,
  sort_order          integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  updated_by          uuid references auth.users (id) on delete set null,
  deleted_at          timestamptz
);

create index services_listing on public.services (status, sort_order) where deleted_at is null;
create index disciplines_listing on public.disciplines (status, sort_order) where deleted_at is null;

create function private.before_content_write() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    if (tg_op = 'INSERT' and new.deleted_at is not null)
       or (tg_op = 'UPDATE' and new.deleted_at is distinct from old.deleted_at) then
      if private.my_role() is distinct from 'admin' then
        raise exception 'Only an admin can delete or restore content'
          using errcode = '42501';
      end if;
    end if;
    new.updated_by := (select auth.uid());
  end if;

  new.updated_at := now();
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
    new.published_at := old.published_at;
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;

create function private.lock_published_slug() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if old.published_at is not null and new.slug <> old.slug then
    raise exception 'The address of a published service cannot be changed'
      using errcode = '23514';
  end if;
  return new;
end $$;

create trigger services_write before insert or update on public.services
  for each row execute function private.before_content_write();
create trigger services_slug before update on public.services
  for each row execute function private.lock_published_slug();
create trigger disciplines_write before insert or update on public.disciplines
  for each row execute function private.before_content_write();

-- Grants decide which roles can reach a table; RLS decides which rows.
revoke all on public.profiles, public.services, public.disciplines from anon, authenticated;
grant select on public.services, public.disciplines to anon;
grant select, insert, update, delete on public.services, public.disciplines to authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles, public.services, public.disciplines to service_role;

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.disciplines enable row level security;

create policy "read own profile, admins read all" on public.profiles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.my_role()) = 'admin');

create policy "read published" on public.services
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy "staff read all" on public.services
  for select to authenticated
  using ((select private.my_role()) is not null);
create policy "staff create" on public.services
  for insert to authenticated
  with check ((select private.my_role()) is not null);
create policy "staff update" on public.services
  for update to authenticated
  using ((select private.my_role()) is not null)
  with check ((select private.my_role()) is not null);
create policy "admins delete" on public.services
  for delete to authenticated
  using ((select private.my_role()) = 'admin');

create policy "read published" on public.disciplines
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy "staff read all" on public.disciplines
  for select to authenticated
  using ((select private.my_role()) is not null);
create policy "staff create" on public.disciplines
  for insert to authenticated
  with check ((select private.my_role()) is not null);
create policy "staff update" on public.disciplines
  for update to authenticated
  using ((select private.my_role()) is not null)
  with check ((select private.my_role()) is not null);
create policy "admins delete" on public.disciplines
  for delete to authenticated
  using ((select private.my_role()) = 'admin');
