begin;
insert into auth.users(id) values ('a7777777-a111-4111-8111-111111111111'),('b7777777-a111-4111-8111-111111111111');
set local role authenticated;
select set_config('request.jwt.claim.sub','a7777777-a111-4111-8111-111111111111',true);
insert into public.projects(owner_id,title,description,keywords,team_name,category,project_type) values(auth.uid(),'Test',repeat('A',100),'test','team','test','city');
insert into public.project_teams(project_id,name,owner_id,mission,skills,recruiting) select id,'Test',auth.uid(),'goal',array['dev'],'info' from public.projects where owner_id=auth.uid();
do $$ begin
 if (select count(*) from public.project_teams)<>1 then raise exception 'team missing'; end if;
 perform set_config('request.jwt.claim.sub','b7777777-a111-4111-8111-111111111111',true);
 if exists(select from public.project_teams) or exists(select from public.projects where not published) then raise exception 'isolation failure'; end if;
 begin
 insert into public.project_teams(project_id,name) values(currval('public.projects_id_seq'),'foreign');
 raise exception 'foreign team accepted';
 exception when foreign_key_violation then null; end;
end $$;
rollback;
