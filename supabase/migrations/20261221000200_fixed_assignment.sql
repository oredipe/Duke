-- An open review must never switch recipients behind the owner's back.
-- Reassign by deactivating the old assignment and creating a new row.
create or replace function pendoya_private.end_assignment() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (new.vet_id,new.clinic_id,new.pet_id,new.id) is distinct from (old.vet_id,old.clinic_id,old.pet_id,old.id) then
   raise check_violation using message='Use a new assignment for a different recipient';
 end if;
 if not new.active then
   update public.consents set revoked_at=now() where assignment_id=old.id and revoked_at is null;
 end if;
 return new;
end $$;
