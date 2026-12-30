-- Shipped as a migration (decision 0019): the flag for FastPilot's case study (/lab/fastpilot,
-- issue #161), Off until the owner turns it on, and FastPilot's live address, which its Lab links
-- show as "Try it". All of FastPilot's links were opened on 30 Dec 2026.
-- Safe to run again: the insert never changes a flag that exists. supabase/seed.sql has the same values.

insert into public.feature_flags (key, state) values ('case.fastpilot', 'off') on conflict (key) do nothing;
update public.lab_projects set live_url = 'https://fastpilot.olaheavy.dev', links_checked_on = date '2026-12-30' where slug = 'fastpilot';
