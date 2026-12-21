begin;
insert into auth.users(id,email,raw_user_meta_data) values(md5('verified')::uuid,'verified@example.test','{"display_name":"Lola","role":"superadmin","terms":"development-v1"}');
do $$begin if exists(select from public.profiles where id=md5('verified')::uuid) then raise exception 'unverified'; end if; end$$;
update auth.users set email_confirmed_at=now() where id=md5('verified')::uuid;
insert into auth.sessions(id,user_id) values(md5('session')::uuid,md5('verified')::uuid);
select set_config('request.jwt.claims',json_build_object('sub',md5('verified')::uuid,'session_id',md5('session')::uuid,'aal','aal1')::text,true);
set local role authenticated;
do $$begin
 if not exists(select from public.profiles where display_name='Lola') or not exists(select from public.policy_acknowledgements)
 or public.requires_workspace_mfa() or exists(select from public.my_workspaces()) then raise exception 'profile or self-grant'; end if;
end$$;
reset role;
insert into public.platform_grants values(md5('verified')::uuid,'support',true);
set local role authenticated;
do $$begin if not public.requires_workspace_mfa() or exists(select from public.my_workspaces()) then raise exception 'MFA'; end if; end$$;
select set_config('request.jwt.claims',json_build_object('sub',md5('verified')::uuid,'session_id',md5('session')::uuid,'aal','aal2')::text,true);
do $$begin if not exists(select from public.my_workspaces() where destination='admin/support') then raise exception 'missing access'; end if; end$$;
reset role;
delete from auth.sessions where id=md5('session')::uuid;
set local role authenticated;
do $$begin if exists(select from public.my_workspaces()) or exists(select from public.profiles) then raise exception 'revoked session'; end if; end$$;
reset role;
rollback;
