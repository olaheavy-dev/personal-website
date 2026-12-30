begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

-- Decision 0019: a content migration can run again on seeded data and change nothing. It must
-- also never switch off a flag that the owner has turned on.

update public.feature_flags set state = 'on' where key = 'case.fastpilot';

create temporary table before_content as
  select
    (select jsonb_agg(to_jsonb(p) - 'updated_at' order by p.slug) from public.lab_projects p) as projects,
    (select jsonb_agg(to_jsonb(f) - 'updated_at' order by f.key) from public.feature_flags f) as flags;

select is(
  (select cardinality(statements) from supabase_migrations.schema_migrations where name = 'fastpilot_case_study'),
  2,
  'two statements were recorded, so the replay below runs something'
);

do $$
declare
  stmt text;
begin
  for stmt in
    select unnest(statements) from supabase_migrations.schema_migrations where name = 'fastpilot_case_study'
  loop
    execute stmt;
  end loop;
end
$$;

select is(
  (select projects from before_content),
  (select jsonb_agg(to_jsonb(p) - 'updated_at' order by p.slug) from public.lab_projects p),
  'running the migration again leaves the Lab projects unchanged'
);
select is(
  (select flags from before_content),
  (select jsonb_agg(to_jsonb(f) - 'updated_at' order by f.key) from public.feature_flags f),
  'running the migration again leaves the flags unchanged, even one the owner turned on'
);

select * from finish();
rollback;
