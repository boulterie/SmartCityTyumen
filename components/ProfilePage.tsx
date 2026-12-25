import {Admin,AccountTools,Rework} from './Control';
import React, { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { SignedIn, authMessage } from './Account';

type Props = {onNavigate:(page:string)=>void};
export function ProfilePage({onNavigate}:Props) {
  return <SignedIn>{user=><Dashboard user={user} onNavigate={onNavigate}/>}</SignedIn>;
}

function Dashboard({user,onNavigate}: Props & {user:User}) {
  const [admin,open]=useState(false);
  const name = String(user.user_metadata.full_name || user.email?.split('@')[0] || 'Участник');
  const [message,setMessage] = useState('');
  const [projects,setProjects] = useState<{id:number;title:string;description:string;status:string;rejection:string;keywords:string}[]>([]);
  const [teams,setTeams] = useState<{id:number;project_id:number;name:string;mission:string;skills:string[];recruiting:string}[]>([]);
  const [loading,setLoading] = useState(true);
  const [failed,setFailed] = useState(false);
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    let active = true;
    setLoading(true);
    Promise.all([
      supabase.from('projects').select('id,title,status,rejection,description,keywords').eq('owner_id',user.id).order('id',{ascending:false}),
      supabase.from('project_teams').select('id,name,mission,project_id,skills,recruiting').eq('owner_id',user.id).order('id',{ascending:false})
    ]).then(([p,t])=>{
      if(!active) return;
      setFailed(Boolean(p.error || t.error));
      setProjects(p.data || []); setTeams(t.data || []); setLoading(false);
    });
    return ()=>{active=false;};
  },[user.id,attempt]);

  if(admin) return <Admin back={()=>{open(false);retry(n=>n+1)}}/>;
  return <main className="profile-page">
    <div className="flex justify-between items-center mb-10">
      <h1>Личный кабинет</h1>
      <button className="city-chip" onClick={async()=>{
        const {error}=await supabase.auth.signOut({scope:'local'});
        if(error) setMessage(authMessage(error)); else onNavigate('profile');
      }}>Выйти</button>
    </div>
    <div className="grid lg:grid-cols-3 gap-6 items-start">
      <section className="city-form grid gap-5">
        <div className="profile-initials">{name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase()}</div>
        <p className="text-center">{user.email}</p>
        <form className="grid gap-4" onSubmit={async e=>{
          e.preventDefault();
          const full_name=String(new FormData(e.currentTarget).get('name')).trim();
          if(!full_name) return setMessage('Укажите имя.');
          const {error}=await supabase.auth.updateUser({data:{full_name}});
          setMessage(error?authMessage(error):'Имя сохранено');
        }}>
          <label>Имя<input className="city-field mt-2" name="name" defaultValue={name} maxLength={80} required/></label>
          <button className="city-action">Сохранить имя</button>
        </form>
        {message && <p role="status">{message}</p>}
      </section>
      <section className="lg:col-span-2 grid gap-5 min-w-0">
        <div className="flex flex-wrap gap-3">
          <button className="city-action" onClick={()=>onNavigate('create-project')}>Создать проект</button>
          <button className="city-chip" onClick={()=>onNavigate('create-team')}>Создать команду</button>
        </div>
        <AccountTools onAdmin={()=>{open(true);window.scrollTo(0,0)}}/>
        {loading ? <p>Загрузка…</p> : failed ? <button onClick={()=>retry(attempt+1)}>Не удалось загрузить данные. Повторить</button> : <>
          <h2>Мои проекты ({projects.length})</h2>
          {!projects.length && <p className="profile-empty">Здесь появятся ваши проекты.</p>}
          {projects.map(p=><article key={p.id} className="bg-panel p-6 space-y-3">
            <h3 className="font-bold text-xl">{p.title}</h3>
            <span className="city-label">{p.status}</span>
            <p>{p.description}</p>{p.status==="Отклонён"&&<Rework project={p} refresh={()=>retry(n=>n+1)}/>}<p className="text-mist">{p.keywords}</p>
          </article>)}
          <h2>Мои команды ({teams.length})</h2>
          {!teams.length && <p className="profile-empty">Для создания команды выберите один из своих проектов.</p>}
          {teams.map(t=><article key={t.id} className="bg-panel p-6 space-y-3">
            <h3 className="font-bold text-xl">{t.name}</h3>
            <p className="text-sun">{projects.find(p=>p.id===t.project_id)?.title}</p>
            <p>{t.mission}</p><p className="text-mist">{t.skills.join(', ')}</p><p>{t.recruiting}</p>
          </article>)}
        </>}
      </section>
    </div>
  </main>;
}
