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
insert into public.consents(id,pet_id,owner_id,assignment_id,expires_at) values(pg_temp.fixture(61),pg_temp.fixture(31),pg_temp.fixture(1),pg_temp.fixture(51),now()+interval '1 day');
insert into public.consent_items values(pg_temp.fixture(61),pg_temp.fixture(41),pg_temp.fixture(31));
do $$begin
 insert into public.consent_items values(pg_temp.fixture(61),pg_temp.fixture(43),pg_temp.fixture(31));
 raise exception 'cross pet consent';
 exception when foreign_key_violation then null; end$$;
select pg_temp.verify(not has_table_privilege('anon','public.pets','select'),'anonymous pets');
set local role authenticated;
select pg_temp.sign_in(1,'aal1');
select pg_temp.verify((select count(*)=1 from public.pets) and not exists(select from public.memberships),'owner and MFA');
insert into public.pets(name,species) values('Example','rabbit');
update public.pets set archived_at=now() where name='Example';
select pg_temp.verify(exists(select from public.pets where archived_at is not null),'archive');
do $$begin
 insert into public.pets(name,species,weight,unit) values('Invalid','dog',-1,'kg');
 raise exception 'negative weight'; exception when check_violation then null; end$$;
do $$begin
 insert into public.platform_grants values(auth.uid(),'superadmin',true);
 raise exception 'privilege escalation'; exception when insufficient_privilege then null; end$$;
select pg_temp.sign_in(1);
select pg_temp.verify((select count(*)=2 from public.organizations),'multi-role');
select pg_temp.sign_in(2);
do $$begin
 update public.pets set name='Wrong owner' where id=pg_temp.fixture(31);
 if found then raise exception 'cross owner edit'; end if; end$$;
select pg_temp.sign_in(3);
select pg_temp.verify(not exists(select from public.pets),'pet lover');
select pg_temp.sign_in(4);
select pg_temp.verify((select count(*)=1 from public.organizations) and not exists(select from public.pet_records),'tenant isolation');
select pg_temp.sign_in(9);
select pg_temp.verify((select count(*)=1 from public.platform_grants where role='support') and not exists(select from public.pet_records),'restricted admin');
select pg_temp.sign_in(6);
select pg_temp.verify(not exists(select from public.read_shared_record(pg_temp.fixture(41))),'unassigned vet');
select pg_temp.sign_in(5,'aal1');
select pg_temp.verify(not exists(select from public.read_shared_record(pg_temp.fixture(41))),'vet MFA');
select pg_temp.sign_in(5);
select pg_temp.verify(exists(select from public.read_shared_record(pg_temp.fixture(41))) and not exists(select from public.read_shared_record(pg_temp.fixture(42))),'record scope');
reset role;
select pg_temp.verify((select count(*)=1 from public.audit_events where actor_id=pg_temp.fixture(5)),'audit');
update public.consents set granted_at=now()-interval '2 days',expires_at=now()-interval '1 day' where id=pg_temp.fixture(61);
set local role authenticated;
select pg_temp.verify(not exists(select from public.read_shared_record(pg_temp.fixture(41))),'expiry');
reset role;
update public.consents set revoked_at=now(),expires_at=now()+interval '1 day' where id=pg_temp.fixture(61);
set local role authenticated;
select pg_temp.verify(not exists(select from public.read_shared_record(pg_temp.fixture(41))),'revocation');
reset role;
insert into public.deletion_requests(user_id,confirmed_at,status) values(pg_temp.fixture(1),now(),'pending');
set local role authenticated;
select pg_temp.sign_in(1);
select pg_temp.verify(not exists(select from public.pets),'deletion lock');
reset role;
rollback;
