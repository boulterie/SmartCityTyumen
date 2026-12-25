create schema if not exists private;
create table private.city_admins(id uuid primary key references auth.users on delete cascade);
create table private.applications(
 team bigint references public.project_teams on delete cascade,
 person uuid references auth.users on delete cascade,
 note text not null check(length(note) between 1 and 1000),
 state text not null default 'pending' check(state in ('pending','accepted','declined')),
 created timestamptz default now(), primary key(team,person));
create index applications_person on private.applications(person);
create table private.city_log(actor uuid, action text, target text, stamp timestamptz default now());
revoke all on private.city_admins,private.applications,private.city_log from public,anon,authenticated;
alter table public.projects add column rejection text;
create or replace function private.city_control(op text, args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 admin boolean;
 k bigint:=(args->>'id')::bigint;
 who uuid:=(args->>'person')::uuid;
 msg text:=trim(args->>'message');
 result jsonb;
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null and deleted_at is null) then raise exception 'login required'; end if;
 admin:=exists(select from private.city_admins where id=me);
 if op='account' then
 return jsonb_build_object('admin',admin,'requests',coalesce((
 select jsonb_agg(jsonb_build_object('id',t.id,'team',t.name,'project',p.title,'person',a.person,'name',coalesce(u.raw_user_meta_data->>'full_name','Участник'),'message',a.note,'state',a.state,'mine',a.person=me) order by a.created desc)
 from private.applications a join public.project_teams t on t.id=a.team join public.projects p on p.id=t.project_id join auth.users u on u.id=a.person
 where a.person=me or t.owner_id=me),'[]'));
 elsif op='teams' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'mission',t.mission,'skills',t.skills,'recruiting',t.recruiting,'own',t.owner_id=me,'state',a.state))
 from public.project_teams t join public.projects p on p.id=t.project_id left join private.applications a on a.team=t.id and a.person=me
 where p.id=k and p.published),'[]');
 elsif op='apply' then
 insert into private.applications(team,person,note) select t.id,me,msg from public.project_teams t join public.projects p on p.id=t.project_id where t.id=k and p.published and p.status in ('В работе','Тестирование') and t.owner_id<>me;
 elsif op in ('accepted','declined') then
 update private.applications a set state=op from public.project_teams t where a.team=t.id and a.team=k and a.person=who and a.state='pending' and (admin or t.owner_id=me) and (op='declined' or exists(select from public.projects p where p.id=t.project_id and p.published and p.status in ('В работе','Тестирование')));
 elsif op='withdraw' then
 delete from private.applications where team=k and person=me and state='pending';
 elsif op='resubmit' then
 update public.projects set description=msg,rejection=null,status='На модерации' where id=k and not published and owner_id=me and status='Отклонён' and length(msg) between 100 and 10000;
 elsif not admin then raise exception 'admin required';
 elsif op='list' then
 return jsonb_build_object(
 'users',(select jsonb_agg(jsonb_build_object('id',u.id,'name',u.raw_user_meta_data->>'full_name','email',u.email,'confirmed',u.email_confirmed_at is not null,'admin',r.id is not null) order by u.created_at desc) from auth.users u left join private.city_admins r on r.id=u.id),
 'projects',(select jsonb_agg(to_jsonb(p) order by p.created_at desc,p.id desc) from public.projects p),
 'teams',(select jsonb_agg(to_jsonb(t) order by t.id desc) from public.project_teams t),
 'requests',(select jsonb_agg(to_jsonb(a) order by a.created desc) from private.applications a),
 'log',(select jsonb_agg(to_jsonb(l)) from (select * from private.city_log order by stamp desc limit 100) l));
 elsif op='approve' then
 update public.projects set published=true,status='В работе',rejection=null where id=k and not published and status='На модерации';
 elsif op='reject' then
 update public.projects set published=false,status='Отклонён',rejection=msg where id=k and not published and status='На модерации' and length(msg) between 1 and 1000;
 elsif op='review' then
 update public.projects set published=false,status='На модерации',rejection=null where id=k and (published or status='Отклонён');
 elsif op='status' then
 update public.projects set status=msg where id=k and published and msg in ('В работе','Завершено','Приостановлено');
 elsif op='editProject' then
 update public.projects set title=trim(args->>'title'),description=msg where id=k and length(trim(args->>'title')) between 1 and 150 and length(msg) between 1 and 10000;
 elsif op='editTeam' then
 update public.project_teams set name=trim(args->>'title'),mission=msg,recruiting=args->>'recruiting' where id=k;
 elsif op='deleteTeam' then
 delete from public.project_teams where id=k and name=args->>'confirm';
 elsif op='deleteProject' then
 delete from public.projects where id=k and title=args->>'confirm';
 elsif op='deleteUser' then
 delete from auth.users u where u.id=who and u.id<>me and u.email=args->>'confirm' and not exists(select from private.city_admins where id=u.id);
 else raise exception 'unknown operation'; end if;
 if not found then raise exception 'operation denied or outdated'; end if;
 insert into private.city_log values(me,op,concat_ws('/',k,who),now());
 return 'true';
end $$;

create function private.sync_members() returns trigger language plpgsql security definer set search_path='' as $$
declare pid bigint;
begin
 if tg_table_name='project_teams' then pid:=old.project_id;
 else select project_id into pid from public.project_teams where id=coalesce(new.team,old.team); end if;
 if pid is not null then
 perform 1 from public.projects where id=pid for update;
 update public.projects set participants=1+(select count(distinct a.person) from private.applications a join public.project_teams t on t.id=a.team where t.project_id=pid and a.state='accepted') where id=pid and owner_id is not null;
 end if;
 return null;
end $$;
revoke all on function private.sync_members() from public,anon,authenticated;
create trigger sync_members after update of state or delete on private.applications for each row execute function private.sync_members();
create trigger sync_team after delete on public.project_teams for each row execute function private.sync_members();
create function public.city_control(op text,args jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$ select private.city_control(op,args) $$;
grant usage on schema private to authenticated;
revoke all on function private.city_control(text,jsonb), public.city_control(text,jsonb) from public,anon;
grant execute on function private.city_control(text,jsonb),public.city_control(text,jsonb) to authenticated;
