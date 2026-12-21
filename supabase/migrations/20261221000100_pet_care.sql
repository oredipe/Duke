-- Development only. Owners write private profiles through existing row policies.
alter table public.pets add column revision integer not null default 1,
 add column request_id uuid, add unique(owner_id,request_id),
 add check(length(breed)<=100);
grant insert(request_id) on public.pets to authenticated;
grant insert(pet_id,kind,details) on public.pet_records to authenticated;
create policy add_record on public.pet_records for insert to authenticated
 with check(exists(select from public.pets p where p.id=pet_id and p.archived_at is null));

create function pendoya_private.pet_edit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.archived_at is not null then raise exception 'Archived'; end if;
 new.revision:=old.revision+1;
 if new.photo_path is distinct from old.photo_path and new.photo_path is not null and not exists(
   select from storage.objects where bucket_id='pet-photos' and name=new.photo_path
 ) then raise exception 'Missing upload'; end if;
 if new.archived_at is not null then
   new.archived_at:=now();
   update public.consents set revoked_at=now() where pet_id=old.id and revoked_at is null;
 end if;
 return new;
end $$;
create trigger pet_edit before update on public.pets for each row execute function pendoya_private.pet_edit();

-- Storage DELETE needs both select and delete. Allow cleanup only in the owner's pet directory.
create policy own_photo_cleanup_read on storage.objects for select to authenticated using(
 bucket_id='pet-photos' and exists(select from public.pets p where
 objects.name like p.owner_id::text||'/'||p.id::text||'/%'));
create policy own_photo_cleanup on storage.objects for delete to authenticated using(
 bucket_id='pet-photos' and exists(select from public.pets p where
 objects.name like p.owner_id::text||'/'||p.id::text||'/%' and objects.name is distinct from p.photo_path));

create function pendoya_private.log_consent() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit_events(actor_id,event,target_id) values(auth.uid(),
 case when tg_op='INSERT' then 'share.granted' else 'share.revoked' end,new.id);
 return new;
end $$;
create trigger consent_history after insert or update of revoked_at on public.consents
 for each row execute function pendoya_private.log_consent();

create function pendoya_private.end_assignment() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not new.active or (new.vet_id,new.clinic_id) is distinct from (old.vet_id,old.clinic_id) then
   update public.consents set revoked_at=now() where assignment_id=old.id and revoked_at is null;
 end if;
 return new;
end $$;
create trigger end_assignment before update on public.vet_assignments for each row execute function pendoya_private.end_assignment();

create function public.care_team(pet uuid) returns table(id uuid, vet text, clinic text)
language sql stable security definer set search_path='' as $$
 select a.id,v.display_name,o.name from public.vet_assignments a
 join public.pets p on p.id=a.pet_id join public.profiles v on v.id=a.vet_id
 join public.organizations o on o.id=a.clinic_id
 join public.memberships m on (m.org_id,m.user_id,m.role)=(a.clinic_id,a.vet_id,'vet')
 where p.id=pet and p.owner_id=pendoya_private.viewer() and p.archived_at is null
 and a.active and v.status='active' and o.active and m.active and m.verified
$$;

create function public.share_care(pet uuid, assigned uuid, items uuid[], days integer)
returns uuid language plpgsql security definer set search_path='' as $$
declare who uuid:=pendoya_private.viewer(); ref uuid;
begin
 perform 1 from public.pets where id=pet and owner_id=who and archived_at is null for update;
 if not found or days is null or days not in (1,7,30) or coalesce(cardinality(items),0)=0
 or cardinality(items)<>(select count(*) from public.pet_records where pet_id=pet and id=any(items))
 then raise insufficient_privilege; end if;
 perform 1 from public.vet_assignments where id=assigned and pet_id=pet for update;
 if not exists(select from public.care_team(pet) where id=assigned) then raise insufficient_privilege; end if;
 insert into public.consents(pet_id,owner_id,assignment_id,expires_at)
 values(pet,who,assigned,now()+make_interval(days=>days)) returning id into ref;
 insert into public.consent_items select ref,item,pet from unnest(items) as item;
 return ref;
end $$;

create function public.stop_sharing(pet uuid, ref uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.consents set revoked_at=now() where id=ref and pet_id=pet and owner_id=pendoya_private.viewer() and revoked_at is null;
 if not found then raise insufficient_privilege; end if;
end $$;

create function public.vet_inbox(org uuid) returns table(record_id uuid, pet_name text, category text)
language sql stable security definer set search_path='' as $$
 select distinct r.id,p.name,r.kind from public.pet_records r join public.consent_items i on i.record_id=r.id
 join public.consents c on c.id=i.consent_id join public.vet_assignments a on a.id=c.assignment_id
 join public.memberships m on (m.org_id,m.user_id,m.role)=(a.clinic_id,a.vet_id,'vet')
 join public.pets p on p.id=c.pet_id join public.profiles o on o.id=p.owner_id
 where c.revoked_at is null and now()>=c.granted_at and now()<c.expires_at
 and p.archived_at is null and o.status='active' and not exists(select from public.deletion_requests d where d.user_id=o.id)
 and a.active and m.active and m.verified and a.vet_id=pendoya_private.viewer() and a.clinic_id=org and pendoya_private.workspace(org)
$$;

-- A fresh password authentication is required. Lock all sessions through viewer() immediately.
create function public.request_departure() returns uuid language plpgsql security definer set search_path='' as $$
declare who uuid:=pendoya_private.viewer(); ref uuid;
begin
 if who is null or not exists(select from jsonb_array_elements(auth.jwt()::jsonb->'amr') a
 where a->>'method'='password' and to_timestamp((a->>'timestamp')::bigint) between now()-interval '5 minutes' and now()+interval '5 seconds')
 then raise insufficient_privilege; end if;
 update public.profiles set status='deleting' where id=who and status='active';
 if not found then raise insufficient_privilege; end if;
 insert into public.deletion_requests(user_id,status,confirmed_at) values(who,'pending',now()) returning id into ref;
 update public.consents set revoked_at=now() where owner_id=who and revoked_at is null;
 update public.vet_assignments set active=false where vet_id=who and active;
 insert into public.audit_events(actor_id,event,target_id) values(who,'deletion.requested',ref);
 return ref;
end $$;

revoke all on function pendoya_private.pet_edit(),pendoya_private.log_consent(),pendoya_private.end_assignment() from public, anon, authenticated;
revoke all on function public.care_team(uuid),public.share_care(uuid,uuid,uuid[],integer),public.stop_sharing(uuid,uuid),public.vet_inbox(uuid),public.request_departure() from public,anon;
grant execute on function public.care_team(uuid),public.share_care(uuid,uuid,uuid[],integer),public.stop_sharing(uuid,uuid),public.vet_inbox(uuid),public.request_departure() to authenticated;
