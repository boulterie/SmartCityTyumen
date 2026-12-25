alter table public.projects
 add column owner_id uuid default auth.uid() references auth.users(id) on delete cascade,
 add column keywords text,
 add column created_at timestamptz not null default now(),
 add column published boolean not null default false,
 alter column status set default 'На модерации',
 alter column participants set default 1,
 alter column project_type set default 'city',
 add constraint project_owner_pair unique(owner_id,id);
update public.projects set published=true where owner_id is null;
alter policy read_projects on public.projects using (published or owner_id=(select auth.uid()));
grant insert(title,description,keywords,team_name,category,project_type,owner_id) on public.projects to authenticated;
create policy submit_project on public.projects for insert to authenticated with check (
 owner_id=(select auth.uid()) and not published
 and length(trim(title)) between 1 and 150
 and description is not null and length(trim(description)) between 100 and 10000
 and project_type in ('city','commercial')
 and length(coalesce(keywords,''))<=500 and length(coalesce(team_name,''))<=120
 and length(coalesce(category,''))<=500
);
create table public.project_teams(
 id bigint generated always as identity primary key,
 project_id bigint not null,
 owner_id uuid not null default auth.uid(),
 name text not null check(length(trim(name)) between 1 and 120),
 mission text check(length(mission)<=3000),
 skills text[] not null default '{}' check(cardinality(skills)<=20 and length(array_to_string(skills,','))<=1000),
 recruiting text check(length(recruiting)<=500),
 created_at timestamptz not null default now(),
 foreign key(owner_id,project_id) references public.projects(owner_id,id) on delete cascade,
 unique(owner_id,project_id,name)
);
alter table public.project_teams enable row level security;
revoke all on public.project_teams from public,anon,authenticated;
grant select,insert(owner_id,project_id,name,mission,skills,recruiting) on public.project_teams to authenticated;
create policy my_teams on public.project_teams for select to authenticated using(owner_id=(select auth.uid()));
create policy create_team on public.project_teams for insert to authenticated with check(owner_id=(select auth.uid()));
