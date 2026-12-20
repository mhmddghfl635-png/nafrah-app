-- NUSQ invitations + guest RSVP schema
-- Safe additive setup for the existing invitations table. No existing rows are deleted.
create extension if not exists pgcrypto;

alter table public.invitations
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists slug text,
  add column if not exists template_style text default 'rose',
  add column if not exists title text,
  add column if not exists hosts_names text,
  add column if not exists event_date date,
  add column if not exists event_time time,
  add column if not exists location_name text,
  add column if not exists maps_url text,
  add column if not exists custom_message text,
  add column if not exists cover_image_url text,
  add column if not exists audio_url text,
  add column if not exists design jsonb not null default '{}'::jsonb,
  add column if not exists is_published boolean not null default false,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists invitations_slug_unique on public.invitations(slug);
create index if not exists invitations_user_created_idx on public.invitations(user_id, created_at desc);

create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(trim(guest_name)) between 1 and 120),
  attendance text not null check (attendance in ('attending','not_attending','maybe')),
  guests_count integer not null default 1 check (guests_count between 1 and 20),
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists rsvp_responses_invitation_idx on public.rsvp_responses(invitation_id, created_at desc);

alter table public.invitations enable row level security;
alter table public.rsvp_responses enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='invitations' and policyname='Owners can read own invitations') then
    create policy "Owners can read own invitations" on public.invitations for select to authenticated using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='invitations' and policyname='Anyone can read published invitations') then
    create policy "Anyone can read published invitations" on public.invitations for select to anon, authenticated using (is_published = true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='invitations' and policyname='Owners can create invitations') then
    create policy "Owners can create invitations" on public.invitations for insert to authenticated with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='invitations' and policyname='Owners can update invitations') then
    create policy "Owners can update invitations" on public.invitations for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='invitations' and policyname='Owners can delete invitations') then
    create policy "Owners can delete invitations" on public.invitations for delete to authenticated using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='rsvp_responses' and policyname='Guests can submit RSVP to published invitations') then
    create policy "Guests can submit RSVP to published invitations" on public.rsvp_responses for insert to anon, authenticated
      with check (exists (select 1 from public.invitations i where i.id = invitation_id and i.is_published = true));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='rsvp_responses' and policyname='Owners can view RSVP responses') then
    create policy "Owners can view RSVP responses" on public.rsvp_responses for select to authenticated
      using (exists (select 1 from public.invitations i where i.id = invitation_id and i.user_id = (select auth.uid())));
  end if;
end $$;

grant select on public.invitations to anon, authenticated;
grant insert, update, delete on public.invitations to authenticated;
grant select, insert on public.rsvp_responses to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('invitation-images','invitation-images',true,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true, file_size_limit=10485760, allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Public can view invitation images') then
    create policy "Public can view invitation images" on storage.objects for select to anon, authenticated using (bucket_id='invitation-images');
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Users upload own invitation images') then
    create policy "Users upload own invitation images" on storage.objects for insert to authenticated with check (bucket_id='invitation-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Users update own invitation images') then
    create policy "Users update own invitation images" on storage.objects for update to authenticated using (bucket_id='invitation-images' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id='invitation-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Users delete own invitation images') then
    create policy "Users delete own invitation images" on storage.objects for delete to authenticated using (bucket_id='invitation-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
  end if;
end $$;
