begin;
-- Run only inside a rollback transaction on the allowlisted development project.
-- Synthetic identities have no passwords or refresh tokens.
create function pg_temp.fixture(n int) returns uuid language sql immutable as $$select md5('fictional-'||n)::uuid$$;
create function pg_temp.sign_in(n int, assurance text default 'aal2') returns void language sql as $$
 select set_config('request.jwt.claims',json_build_object('sub',pg_temp.fixture(n),'session_id',pg_temp.fixture(100+n),'aal',assurance)::text,true)
$$;
create function pg_temp.verify(ok boolean, label text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FAILED %',label; end if; end $$;
insert into auth.users(id,email,email_confirmed_at) select pg_temp.fixture(n),'test-'||n||'@example.test',now() from generate_series(1,10)n;
insert into auth.sessions(id,user_id) select pg_temp.fixture(100+n),pg_temp.fixture(n) from generate_series(1,10)n;
insert into public.profiles(id,display_name) select pg_temp.fixture(n),'Sample '||n from generate_series(1,10)n on conflict(id) do nothing;
insert into public.organizations select pg_temp.fixture(n),'Sample '||n,case when n<23 then 'store' else 'clinic' end,true from generate_series(21,24)n;
insert into public.memberships select pg_temp.fixture(org),kind,pg_temp.fixture(u),r,enabled,true from (values
 (21,'store',1,'owner',true),(21,'store',4,'staff',true),(22,'store',4,'staff',false),
 (23,'clinic',1,'manager',true),(23,'clinic',5,'vet',true),(23,'clinic',6,'vet',true),
 (24,'clinic',7,'manager',true),(24,'clinic',8,'vet',true)) x(org,kind,u,r,enabled);
insert into public.platform_grants values(pg_temp.fixture(9),'support',true),(pg_temp.fixture(10),'finance',true);
insert into public.pets(id,owner_id,name,species) values
 (pg_temp.fixture(31),pg_temp.fixture(1),'Milo','dog'),(pg_temp.fixture(32),pg_temp.fixture(2),'Luna','cat');
insert into public.pet_records(id,pet_id,kind,details) select pg_temp.fixture(n),pg_temp.fixture(case when n=43 then 32 else 31 end),'note','Example' from generate_series(41,43)n;
insert into public.vet_assignments(id,pet_id,clinic_id,vet_id,active) values(pg_temp.fixture(51),pg_temp.fixture(31),pg_temp.fixture(23),pg_temp.fixture(5),true);
set local role authenticated;
select pg_temp.sign_in(1);
insert into public.pets(name,species,request_id) values('Mochi','Cat',pg_temp.fixture(90));
do $$begin
 insert into public.pets(name,species,request_id) values('Mochi','Cat',pg_temp.fixture(90));
 raise exception 'duplicate'; exception when unique_violation then null; end$$;
update public.pets set weight=5,unit='kg' where revision=1 and name='Mochi';
update public.pets set weight=6 where revision=1 and name='Mochi';
select pg_temp.verify((select weight=5 and revision=2 from public.pets where name='Mochi'),'conflict');
insert into public.pet_records(pet_id,kind,details) values(pg_temp.fixture(31),'allergy','Example');
select pg_temp.verify((select count(*)=1 from public.care_team(pg_temp.fixture(31))),'assigned vet');
do $$begin
 perform public.share_care(pg_temp.fixture(31),pg_temp.fixture(51),array[pg_temp.fixture(43)],1);
 raise exception 'wrong record'; exception when insufficient_privilege then null; end$$;
select public.share_care(pg_temp.fixture(31),pg_temp.fixture(51),array[pg_temp.fixture(42)],7);
select pg_temp.sign_in(2);
do $$begin
 insert into public.pet_records(pet_id,kind,details) values(pg_temp.fixture(31),'note','Foreign');
 raise exception 'foreign write'; exception when insufficient_privilege then null; end$$;
select pg_temp.sign_in(5);
select pg_temp.verify(exists(select from public.vet_inbox(pg_temp.fixture(23))) and exists(select from public.read_shared_record(pg_temp.fixture(42))),'read');
select pg_temp.sign_in(1);
select public.stop_sharing(pet_id,id) from public.consents;
select pg_temp.sign_in(5);
select pg_temp.verify(not exists(select from public.read_shared_record(pg_temp.fixture(42))),'revoked');
select pg_temp.sign_in(1);
select public.share_care(pg_temp.fixture(31),pg_temp.fixture(51),array[pg_temp.fixture(42)],1);
reset role;
do $$begin
 update public.vet_assignments set vet_id=pg_temp.fixture(6) where id=pg_temp.fixture(51);
 raise exception 'recipient changed'; exception when check_violation then null; end$$;
update public.vet_assignments set active=false where id=pg_temp.fixture(51);
insert into public.vet_assignments(id,pet_id,clinic_id,vet_id,active) values(pg_temp.fixture(52),pg_temp.fixture(31),pg_temp.fixture(23),pg_temp.fixture(6),true);
set local role authenticated;
select pg_temp.sign_in(1);
do $$begin
 perform public.share_care(pg_temp.fixture(31),pg_temp.fixture(51),array[pg_temp.fixture(41)],7);
 raise exception 'stale review'; exception when insufficient_privilege then null; end$$;
set local role authenticated;
select pg_temp.sign_in(6);
select pg_temp.verify(not exists(select from public.read_shared_record(pg_temp.fixture(42))),'reassigned');
select pg_temp.sign_in(1);
update public.pets set archived_at=now() where name='Mochi';
select pg_temp.verify((select archived_at is null from public.pets where name='Milo'),'other pet');
do $$begin perform public.request_departure(); raise exception 'stale'; exception when insufficient_privilege then null; end$$;
select set_config('request.jwt.claims',(auth.jwt()::jsonb||jsonb_build_object('amr',jsonb_build_array(jsonb_build_object('method','password','timestamp',floor(extract(epoch from now()))))))::text,true);
select public.request_departure();
do $$begin perform public.request_departure(); raise exception 'duplicate'; exception when insufficient_privilege then null; end$$;
select pg_temp.verify(not exists(select from public.pets),'locked');
reset role;
select pg_temp.verify((select count(*)=1 from public.deletion_requests where user_id=pg_temp.fixture(1)),'one request');
select pg_temp.verify(exists(select from public.audit_events where event='share.revoked'),'history');
rollback;
