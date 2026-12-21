-- Only verified identities get a profile. Never use metadata for authorization.
create function pendoya_private.provision_identity() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null then
  insert into public.profiles(id,display_name)
  values(new.id,coalesce(nullif(left(trim(new.raw_user_meta_data->>'display_name'),80),''),'Pet lover'))
  on conflict(id) do nothing;
  if new.raw_user_meta_data->>'terms'='development-v1' then
   insert into public.policy_acknowledgements(user_id,policy,version)
   values(new.id,'preview','development-v1') on conflict do nothing;
  end if;
 end if;
 return new;
end $$;
revoke all on function pendoya_private.provision_identity() from public,anon,authenticated;
create trigger provision_verified after insert or update of email_confirmed_at on auth.users
 for each row execute function pendoya_private.provision_identity();

-- Expose a boolean before step-up, never privileged membership details.
create function public.requires_workspace_mfa() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.memberships m join public.organizations o on o.id=m.org_id
  where m.user_id=pendoya_private.viewer() and m.active and o.active and (m.role<>'vet' or m.verified))
 or exists(select from public.platform_grants where user_id=pendoya_private.viewer() and active)
$$;
revoke all on function public.requires_workspace_mfa() from public,anon;
grant execute on function public.requires_workspace_mfa() to authenticated;

-- SECURITY INVOKER keeps the M1.2 policies in force at selection time.
create function public.my_workspaces() returns table(destination text, label text, permission text)
language sql stable security invoker set search_path='' as $$
 select (case when m.kind='store' then 'merchant' when m.role='vet' then 'vet' else 'clinic' end)
 ||'/'||m.org_id::text||'/'||m.role,o.name,m.role from public.memberships m join public.organizations o on o.id=m.org_id
 union all select 'admin/'||g.role,'Pendoya operations',g.role from public.platform_grants g
$$;
revoke all on function public.my_workspaces() from public,anon;
grant execute on function public.my_workspaces() to authenticated;
