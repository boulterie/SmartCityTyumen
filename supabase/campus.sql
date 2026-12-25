create function private.campus_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from private.city_admins where id=auth.uid())
$$;
revoke all on function private.campus_admin() from public,anon;
grant execute on function private.campus_admin() to authenticated;
create table public.campus_posts(
 id bigint generated always as identity primary key,
 kind text not null check(kind in ('event','notice')),
 title text not null check(length(trim(title)) between 1 and 150),
 category text not null check(length(trim(category)) between 1 and 60),
 body text not null default '' check(length(body)<=3000),
 location text not null default '' check(length(location)<=200),
 link text not null default '' check(link='' or link ~ '^https://[^[:space:]]+$'),
 starts_at timestamptz,
 published boolean not null default true,
 created_at timestamptz not null default now(),
 check(kind='notice' or (starts_at is not null and length(trim(location))>0))
);
alter table public.campus_posts enable row level security;
revoke all on public.campus_posts from public, anon, authenticated;
grant select on public.campus_posts to anon,authenticated;
grant insert,update on public.campus_posts to authenticated;
create policy public_posts on public.campus_posts for select to anon using(published);
create policy member_posts on public.campus_posts for select to authenticated using(published or (select private.campus_admin()));
create policy add_post on public.campus_posts for insert to authenticated with check((select private.campus_admin()));
create policy change_post on public.campus_posts for update to authenticated using((select private.campus_admin())) with check((select private.campus_admin()));
create function private.campus_directory() returns jsonb language sql stable security definer set search_path='' as $$
select jsonb_build_object('projects',(select count(*) from public.projects where published),
'teams',coalesce(jsonb_agg(jsonb_build_object('id',t.id,'project',p.id,'projectTitle',p.title,'title',t.name,'desc',t.mission,'stack',t.recruiting,'tags',t.skills,'open',p.status in ('В работе','Тестирование'),'members',1+(select count(*) from private.applications a where a.team=t.id and a.state='accepted')) order by t.id desc),'[]'))
from public.project_teams t join public.projects p on p.id=t.project_id where p.published
$$;
grant usage on schema private to anon;
revoke all on function private.campus_directory() from public;
grant execute on function private.campus_directory() to anon,authenticated;
create function public.campus_directory() returns jsonb language sql stable security invoker set search_path='' as $$select private.campus_directory()$$;
grant execute on function public.campus_directory() to anon,authenticated;
