-- M1.2. Apply once to an empty development project via the checked bundle.
create schema pendoya_private;
revoke all on schema pendoya_private from public, anon, authenticated;
grant usage on schema pendoya_private to authenticated;

create table public.profiles (
 id uuid primary key references auth.users on delete restrict,
 display_name text not null check (length(trim(display_name)) between 1 and 80),
 status text not null default 'active' check(status in ('active','locked','deleting'))
);
create table public.policy_acknowledgements (
 user_id uuid references public.profiles,
 policy text not null, version text not null, accepted_at timestamptz not null default now(),
 primary key(user_id,policy,version)
);
create table public.organizations (
 id uuid primary key default gen_random_uuid(), name text not null,
 kind text not null check(kind in ('store','clinic')), active boolean not null default false,
 unique(id,kind)
);
create table public.memberships (
 org_id uuid, kind text not null, user_id uuid references public.profiles,
 role text not null, active boolean not null default false, verified boolean not null default false,
 foreign key(org_id,kind) references public.organizations(id,kind),
 primary key(org_id,user_id,role),
 check ((kind='store' and role in ('owner','staff')) or
        (kind='clinic' and role in ('manager','vet')))
);
create table public.platform_grants (
 user_id uuid references public.profiles, role text check(role in
 ('verification','moderation','support','finance','safety','superadmin')),
 active boolean not null default false, primary key(user_id,role)
);
create table public.pets (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references public.profiles,
 name text not null check(length(trim(name)) between 1 and 80),
 species text not null check(length(trim(species)) between 1 and 60),
 breed text, birth_date date check(birth_date<=current_date),
 weight numeric(9,3), unit text check(unit in ('kg','lb')),
 check ((weight is null)=(unit is null) and weight>0 and weight<>'NaN'::numeric),
 photo_path text check(photo_path ~ ('^'||owner_id::text||'/'||id::text||'/[a-zA-Z0-9_-]+[.](jpg|jpeg|png|webp)$')),
 archived_at timestamptz, unique(id,owner_id)
);
create index pets_owner on public.pets(owner_id);
create table public.pet_records (
 id uuid primary key default gen_random_uuid(), pet_id uuid not null references public.pets,
 kind text not null check(kind in ('allergy','medication','vaccination','note')),
 details text not null check(length(trim(details)) between 1 and 4000),
 created_at timestamptz not null default now(), unique(id,pet_id)
);
create table public.vet_assignments (
 id uuid primary key default gen_random_uuid(), pet_id uuid not null references public.pets,
 clinic_id uuid not null, vet_id uuid not null, role text not null default 'vet' check(role='vet'),
 foreign key(clinic_id,vet_id,role) references public.memberships(org_id,user_id,role),
 active boolean not null default false, unique(id,pet_id)
);
create table public.consents (
 id uuid primary key default gen_random_uuid(), pet_id uuid not null, owner_id uuid not null,
 assignment_id uuid not null, granted_at timestamptz not null default now(),
 expires_at timestamptz not null, revoked_at timestamptz, check(expires_at>granted_at),
 foreign key(pet_id,owner_id) references public.pets(id,owner_id),
 foreign key(assignment_id,pet_id) references public.vet_assignments(id,pet_id), unique(id,pet_id)
);
create table public.consent_items (
 consent_id uuid, record_id uuid, pet_id uuid not null,
 primary key(consent_id,record_id),
 foreign key(consent_id,pet_id) references public.consents(id,pet_id),
 foreign key(record_id,pet_id) references public.pet_records(id,pet_id)
);
create table public.deletion_requests (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles,
 confirmed_at timestamptz not null, status text not null check(status in ('pending','processing','complete')),
 retention_exception text
);
create unique index one_pending_deletion on public.deletion_requests(user_id) where status <> 'complete';
create table public.audit_events (
 id uuid primary key default gen_random_uuid(), actor_id uuid, event text not null,
 target_id uuid not null, occurred_at timestamptz not null default now()
);

-- Explicitly remove inherited API grants, including TRUNCATE. Trusted writes only by default.
do $$
declare t text;
begin
 foreach t in array array['profiles','policy_acknowledgements','organizations','memberships','platform_grants',
 'pets','pet_records','vet_assignments','consents','consent_items','deletion_requests','audit_events'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 if t not in ('deletion_requests','audit_events') then
 execute format('grant select on public.%I to authenticated',t);
 end if;
 end loop;
end $$;

create function pendoya_private.viewer() returns uuid language sql stable security definer set search_path='' as $$
 select p.id from public.profiles p join auth.users u on u.id=p.id
 join auth.sessions s on s.user_id=p.id and s.id=(auth.jwt()->>'session_id')::uuid
 where p.id=auth.uid() and p.status='active' and u.email_confirmed_at is not null
 and (s.not_after is null or s.not_after>now())
 and not exists(select from public.deletion_requests d where d.user_id=p.id)
$$;
create function pendoya_private.workspace(org uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.jwt()->>'aal'='aal2' and exists(
 select from public.memberships m join public.organizations o on o.id=m.org_id
 where m.org_id=org and m.user_id=pendoya_private.viewer() and m.active and o.active
 and (m.role<>'vet' or m.verified))
$$;
revoke all on all functions in schema pendoya_private from public,anon,authenticated;
grant execute on function pendoya_private.viewer(),pendoya_private.workspace(uuid) to authenticated;

create policy self on public.profiles for select to authenticated using(id=(select pendoya_private.viewer()));
grant update(display_name) on public.profiles to authenticated;
create policy rename_profile on public.profiles for update to authenticated using(id=(select pendoya_private.viewer()));
create policy self on public.policy_acknowledgements for select to authenticated using(user_id=(select pendoya_private.viewer()));
create policy own_org on public.organizations for select to authenticated using(pendoya_private.workspace(id));
create policy own_roles on public.memberships for select to authenticated using(
 user_id=(select pendoya_private.viewer()) and active and (role<>'vet' or verified) and pendoya_private.workspace(org_id));
create policy own_grants on public.platform_grants for select to authenticated using(
 user_id=(select pendoya_private.viewer()) and active and auth.jwt()->>'aal'='aal2');
grant insert(name,species,breed,birth_date,weight,unit),update(name,species,breed,birth_date,weight,unit,photo_path,archived_at) on public.pets to authenticated;
create policy owner on public.pets to authenticated using(owner_id=(select pendoya_private.viewer()))
 with check(owner_id=(select pendoya_private.viewer()));
create policy owner on public.pet_records for select to authenticated using(exists(select from public.pets where id=pet_id));
create policy owner on public.vet_assignments for select to authenticated using(exists(select from public.pets where id=pet_id));
create policy owner on public.consents for select to authenticated using(owner_id=(select pendoya_private.viewer()));
create policy owner on public.consent_items for select to authenticated using(exists(select from public.consents where id=consent_id));

-- Vet access is mediated so each successful read has an audit event.
create function public.read_shared_record(requested uuid) returns setof public.pet_records
language plpgsql security definer set search_path='' as $$
begin
 return query select r.* from public.pet_records r where r.id=requested and exists(
 select from public.consent_items i join public.consents c on c.id=i.consent_id
 join public.vet_assignments a on a.id=c.assignment_id
 join public.memberships m on (m.org_id,m.user_id,m.role)=(a.clinic_id,a.vet_id,'vet')
 join public.pets p on p.id=c.pet_id join public.profiles o on o.id=p.owner_id
 where i.record_id=r.id and c.revoked_at is null and now()>=c.granted_at and now()<c.expires_at
 and p.archived_at is null and o.status='active' and not exists(select from public.deletion_requests d where d.user_id=o.id)
 and a.active and m.active and m.verified and a.vet_id=pendoya_private.viewer() and pendoya_private.workspace(a.clinic_id));
 if found then insert into public.audit_events(actor_id,event,target_id) values(auth.uid(),'record.read',requested); end if;
end $$;
revoke all on function public.read_shared_record(uuid) from public,anon,authenticated;
grant execute on function public.read_shared_record(uuid) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('pet-photos','pet-photos',false,5242880,array['image/jpeg','image/png','image/webp']);
create policy pet_photo_read on storage.objects for select to authenticated using(
 bucket_id='pet-photos' and exists(select from public.pets p where p.photo_path=objects.name));
create policy pet_photo_upload on storage.objects for insert to authenticated with check(
 bucket_id='pet-photos' and exists(select from public.pets p where p.archived_at is null
 and objects.name ~ ('^'||p.owner_id::text||'/'||p.id::text||'/[a-zA-Z0-9_-]+[.](jpg|jpeg|png|webp)$')));
