begin;
do $$
declare a uuid:=(select id from private.city_admins limit 1); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); p bigint; t bigint;
begin
insert into auth.users(id,email,email_confirmed_at) values(b,b::text||'@example.invalid',now()),(c,c::text||'@example.invalid',now());
insert into public.projects(owner_id,title,description) values(b,'Sample',repeat('x',100)) returning id into p;
insert into public.project_teams(owner_id,project_id,name) values(b,p,'Sample') returning id into t;
perform set_config('request.jwt.claim.sub',b::text,true);
begin perform public.city_control('list');raise exception 'unauthorized';exception when others then if sqlerrm<>'admin required' then raise; end if;end;
perform set_config('request.jwt.claim.sub',a::text,true);
perform public.city_control('list');
perform public.city_control('reject',jsonb_build_object('id',p,'message','fix'));
perform set_config('request.jwt.claim.sub',b::text,true);
perform public.city_control('resubmit',jsonb_build_object('id',p,'message',repeat('a',100)));
perform set_config('request.jwt.claim.sub',a::text,true);
perform public.city_control('approve',jsonb_build_object('id',p));
perform set_config('request.jwt.claim.sub',c::text,true);
perform public.city_control('apply',jsonb_build_object('id',t,'message','hello'));
perform set_config('request.jwt.claim.sub',b::text,true);
perform public.city_control('accepted',jsonb_build_object('id',t,'person',c));
if (select participants from public.projects where id=p)<>2 then raise exception 'counter';end if;
if not exists(select from private.applications where team=t and state='accepted') then raise exception 'missing';end if;
perform set_config('request.jwt.claim.sub',a::text,true);
perform public.city_control('deleteUser',jsonb_build_object('person',b,'confirm',b::text||'@example.invalid'));
if exists(select from public.projects where id=p) then raise exception 'cascade';end if;
end $$;
rollback;
