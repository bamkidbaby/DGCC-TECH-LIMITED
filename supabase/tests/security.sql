-- Paste into the Supabase SQL editor and run. Everything is rolled back.
-- "Success" means every check passed; a failed check shows an error.
begin;

insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000e'),
  ('00000000-0000-0000-0000-00000000000f');
insert into public.profiles (user_id, role) values
  ('00000000-0000-0000-0000-00000000000a', 'admin'),
  ('00000000-0000-0000-0000-00000000000e', 'editor');
insert into public.services (slug, title, card_title, category_label, description,
  overview, audience, icon_key, image_alt, status)
values
  ('zz-test-live', 't', 't', 't', 't', 't', 't', 'code', 't', 'published'),
  ('zz-test-draft', 't', 't', 't', 't', 't', 't', 'code', 't', 'draft');

create function pg_temp.must_fail(command text) returns void language plpgsql as $$
declare affected bigint;
begin
  begin
    execute command;
    get diagnostics affected = row_count;
  exception when insufficient_privilege or check_violation then
    return;
  end;
  if affected > 0 then raise exception 'Should have been blocked: %', command; end if;
end $$;

create function pg_temp.sees() returns bigint language sql as
  $$ select count(*) from public.services where slug like 'zz-test-%' $$;

-- Visitor
set local role anon;
select set_config('request.jwt.claims', '{}', true);
do $$ begin
  if pg_temp.sees() <> 1 then raise exception 'Visitor must see only published rows'; end if;
end $$;
select pg_temp.must_fail($c$ update public.services set title = 'x' $c$);
select pg_temp.must_fail($c$ delete from public.services $c$);
select pg_temp.must_fail($c$ select * from public.profiles $c$);

-- Signed in, but not staff
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000f"}', true);
do $$ begin
  if pg_temp.sees() <> 1 then raise exception 'Non-staff must see only published rows'; end if;
end $$;
select pg_temp.must_fail($c$ update public.services set title = 'x' where slug like 'zz-test-%' $c$);
select pg_temp.must_fail($c$ insert into public.disciplines (title, description, image_alt) values ('zz', 'x', 'x') $c$);
select pg_temp.must_fail($c$ insert into public.profiles (user_id, role) values ('00000000-0000-0000-0000-00000000000f', 'admin') $c$);

-- Editor
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e"}', true);
do $$ begin
  if pg_temp.sees() <> 2 then raise exception 'Editor must see drafts'; end if;
  update public.services set title = 'edited' where slug = 'zz-test-draft';
  if not found then raise exception 'Editor must be able to edit'; end if;
end $$;
select pg_temp.must_fail($c$ delete from public.services where slug like 'zz-test-%' $c$);
select pg_temp.must_fail($c$ update public.services set deleted_at = now() where slug = 'zz-test-draft' $c$);
select pg_temp.must_fail($c$ update public.services set slug = 'zz-test-moved' where slug = 'zz-test-live' $c$);
select pg_temp.must_fail($c$ update public.profiles set role = 'admin' $c$);

-- Admin
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true);
do $$ begin
  update public.services set deleted_at = now() where slug = 'zz-test-live';
  if not found then raise exception 'Admin must be able to delete'; end if;
end $$;

set local role anon;
select set_config('request.jwt.claims', '{}', true);
do $$ begin
  if pg_temp.sees() <> 0 then raise exception 'Deleted rows must be hidden'; end if;
end $$;

rollback;
