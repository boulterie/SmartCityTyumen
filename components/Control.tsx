import {CampusEditor} from './CampusEditor';
import React,{useEffect,useState} from 'react';
import {supabase} from '../services/supabase';
import {SignedIn} from './Account';

const labels:Record<string,string>={approve:'Одобрить',reject:'Отклонить',review:'Вернуть на модерацию',status:'Изменить статус',editProject:'Изменить проект',editTeam:'Изменить команду',deleteProject:'Удалить проект',deleteTeam:'Удалить команду',deleteUser:'Удалить пользователя',apply:'Подать заявку',withdraw:'Отозвать',accepted:'Принять',declined:'Отказать',resubmit:'Отправить повторно'};
const states:Record<string,string>={pending:'На рассмотрении',accepted:'Принята',declined:'Отклонена'};
type Row=Record<string,any>;
type Run=(op:string,args:Row)=>Promise<void>;

function usePanel(op:string,id?:number,changed?:()=>void){
 const [data,set]=useState<any>(null);
 const [rev,refresh]=useState(0);
 const [busy,lock]=useState(false);
 const [notice,say]=useState('');
 useEffect(()=>{
   let active=true;
   supabase.rpc('city_control',{op,args:{id}}).then(({data,error})=>{
     if(!active)return;
     if(error){set(null);say('Нет доступа или соединения. Обновите данные.');}
     else set(data);
   });
   return ()=>{active=false};
 },[op,id,rev]);
 const run:Run=async(action,args)=>{
   if(busy)return;
   lock(true);
   try{
     const {error}=await supabase.rpc('city_control',{op:action,args});
     say(error?'Не удалось сохранить. Проверьте права и актуальность записи.':labels[action]+' — выполнено');
     refresh(n=>n+1);
     if(!error) changed?.();
   }finally{lock(false)}
 };
 const info=<div className="flex flex-wrap gap-4 items-center"><button className="city-chip" disabled={busy} onClick={()=>{say('');refresh(n=>n+1)}}>Обновить</button><span role="status">{notice||(!data?'Загрузка…':'')}</span></div>;
 return {data,run,busy,info};
}

function Action({op,args,run,row,warning}:{op:string;args:Row;run:Run;row?:Row;warning?:string}){
 const remove=op.startsWith('delete'), edit=op.startsWith('edit');
 const confirm=row?.email||row?.title||row?.name;
 if(!remove&&!edit&&!['apply','resubmit','reject','status'].includes(op))
   return <button className="city-chip" type="button" onClick={()=>run(op,args)}>{labels[op]}</button>;
 return <details className="control-action"><summary>{labels[op]}</summary>
   <form className="grid gap-3 mt-4" onSubmit={async e=>{
     e.preventDefault();
     const form=e.currentTarget;
     await run(op,{...args,...Object.fromEntries(new FormData(form))});
   }}>
    {remove?<label>Удаление необратимо. {warning} Для подтверждения введите «{confirm}».
      <input className="city-field" required name="confirm" autoComplete="off" onChange={e=>e.target.setCustomValidity(e.target.value===confirm?'':'Значение не совпадает')}/></label>
    :op==='status'?<select name="message" aria-label="Новый статус" className="city-field">{['В работе','Завершено','Приостановлено'].map(v=><option key={v}>{v}</option>)}</select>
    :<>
     {edit&&<label>Название<input className="city-field" required name="title" defaultValue={row?.title||row?.name} maxLength={op==='editTeam'?120:150}/></label>}
     <label>{op==='reject'?'Причина отказа':op==='apply'?'Чем вы можете помочь команде?':'Описание'}
      <textarea className="city-field" name="message" required={op!=='editTeam'} rows={4} minLength={op==='resubmit'?100:1} maxLength={op==='editTeam'?3000:edit||op==='resubmit'?10000:1000} defaultValue={op==='reject'?'':row?.description||row?.mission||''}/></label>
     {op==='editTeam'&&<label>Кого ищем<input className="city-field" name="recruiting" maxLength={500} defaultValue={row?.recruiting}/></label>}
    </>}
    <button className="city-action">{remove?'Удалить навсегда':'Подтвердить'}</button>
   </form>
 </details>;
}

function Decision({row,run}:{row:Row;run:Run}){
 return <><p>{row.note||row.message}</p><p className="text-sun">{states[row.state]}</p>
 {row.state==='pending'&&<div className="flex gap-3">{(row.mine?['withdraw']:['accepted','declined']).map(op=><Action key={op} op={op} run={run} args={{id:row.team_id||row.id,person:row.person}}/>)}</div>}</>;
}

export function Join({id,team}:{id:number;team?:number}){
 return <SignedIn>{()=> <OpenTeams id={id} team={team}/>}</SignedIn>;
}
function OpenTeams({id,team}:{id:number;team?:number}){
 const {data,run,info,busy}=usePanel('teams',id);
 return <fieldset disabled={busy} className="control grid gap-4"><h3>Команды проекта</h3>{info}
 {data?.length===0&&<p>Пока нет команд с открытым набором.</p>}
 {data?.filter((t:Row)=>!team||t.id===team).map((t:Row)=><article key={t.id}><h3>{t.name}</h3><p>{t.mission}</p><p>{t.skills.join(', ')}</p><p>{t.recruiting}</p>
 {t.own?'Ваша команда':t.state?<Decision row={{...t,mine:true}} run={run}/>:<Action op="apply" run={run} args={{id:t.id}}/>}</article>)}</fieldset>;
}

export function AccountTools({onAdmin}:{onAdmin:()=>void}){
 const {data,run,busy,info}=usePanel('account');
 return <fieldset className="control grid gap-4" disabled={busy}>
 {data?.admin&&<button className="city-action" onClick={onAdmin}>Админ-панель</button>}
 {data?.requests.some((r:Row)=>r.mine&&r.state==='accepted')&&<>
 <h2>Команды, в которых я участвую</h2>
 {data.requests.filter((r:Row)=>r.mine&&r.state==='accepted').map((r:Row)=><article key={r.id}><h3>{r.team}</h3><p>{r.project}</p></article>)}
 </>}
 <h2>Заявки в команды</h2>{info}
 {data?.requests.length===0&&<p>Заявок пока нет.</p>}
 {data?.requests.map((r:Row)=><article key={r.id+r.person}><h3>{r.mine?'Моя заявка':String(r.name)} · {r.team}</h3><p>{r.project}</p><Decision row={r} run={run}/></article>)}
 </fieldset>;
}

export function Rework({project,refresh}:{project:Row;refresh:()=>void}){
 const {run,info,busy}=usePanel('account',undefined,refresh);
 return <fieldset className="control" disabled={busy}><p>{project.rejection}</p><Action op="resubmit" args={{id:project.id}} row={project} run={run}/>{info}</fieldset>;
}


const tabs={queue:'Модерация',projects:'Проекты',users:'Пользователи',teams:'Команды',requests:'Заявки',event:'События',notice:'Объявления',log:'Журнал'};
export function Admin({back}:{back:()=>void}){
 const {data,run,busy,info}=usePanel('list');
 const [tab,select]=useState('queue');
 const [search,find]=useState('');
 const projects:Row[]=data?.projects||[], users:Row[]=data?.users||[], teams:Row[]=data?.teams||[], requests:Row[]=data?.requests||[];
 const email=(id:string)=>users.find(u=>u.id===id)?.email||'—';
 const title=(id:number)=>projects.find(p=>p.id===id)?.title;
 const group=(id:number)=>teams.find(t=>t.id===id)?.name;
 const lists:Record<string,Row[]>={event:[],notice:[],projects,teams,users,requests,log:data?.log||[],queue:projects.filter(p=>!p.published&&p.status==='На модерации')};
 const rows=lists[tab].filter(r=>[...Object.values(r),email(r.owner_id||r.person||r.actor),title(r.project_id),group(r.team)].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 return <fieldset disabled={busy} className="control grid gap-6">
 <div className="flex flex-wrap gap-4 justify-between items-center"><h1>Админ-панель</h1><button className="city-chip" onClick={back}>К кабинету</button></div>
 {info}
 {data&&<>
 <div className="flex flex-wrap gap-3">{Object.entries(tabs).map(([k,label])=><button key={k} className="city-chip" aria-pressed={tab===k} onClick={()=>{select(k);find('')}}>{label}{!['event','notice'].includes(k)&&' · '+lists[k].length}</button>)}</div>
 {['event','notice'].includes(tab)?<CampusEditor key={tab} kind={tab}/>:<>
 <input className="city-field" type="search"  placeholder="Поиск по разделу" aria-label="Поиск по разделу" value={search} onChange={e=>find(e.target.value)}/>
 {!rows.length&&<p>{search?'Совпадений нет':'Здесь пока нет записей'}</p>}
 {rows.map((r,i)=>{
   const count=teams.filter(t=>t.project_id===r.id).length;
   const action=(op:string,warning?:string)=><Action op={op} row={r} args={tab==='users'?{person:r.id}:{id:r.id}} warning={warning} run={run}/>;
   return <article key={tab+JSON.stringify([r.id,r.team,r.person,r.stamp,r.status,r.title,r.name,i])}>
    {tab==='users'?<>
      <h3>{String(r.name||'Участник')} · {r.email}</h3>
      <p>{r.admin?'Администратор':r.confirmed?'Почта подтверждена':'Ожидает подтверждения'}</p>
      <p>Проектов — {projects.filter(p=>p.owner_id===r.id).length}, команд — {teams.filter(t=>t.owner_id===r.id).length}</p>
      {!r.admin&&action('deleteUser','Также исчезнут все проекты, команды и заявки этого пользователя и заявки в его команды.')}
    </>:tab==='teams'?<>
      <h3>{r.name} · {title(r.project_id)}</h3><p>{email(r.owner_id)}</p><p>{r.mission}</p><p>{r.skills.join(', ')}</p><p>{r.recruiting}</p>
      {action('editTeam')}{action('deleteTeam','Будут удалены связанные заявки и членство ('+requests.filter(a=>a.team===r.id).length+').')}
    </>:tab==='requests'?<>
      <h3>{group(r.team)} · {email(r.person)}</h3><Decision row={{...r,team_id:r.team}} run={run}/>
    </>:tab==='log'?<p>{new Date(r.stamp).toLocaleString('ru-RU')} · {email(r.actor)} · {labels[r.action]||r.action} · {r.target}</p>:<>
      <span className="city-label">{r.status}</span>
      <h3>№{r.id} · {r.title}</h3><p>{email(r.owner_id)} · {r.category} · {r.team_name}</p>
      <p>{r.description}</p><p>{r.keywords}</p><p>{r.rejection}</p>
      <div className="flex flex-wrap gap-4 items-start">
      {r.published?action('status'):r.status==='На модерации'?<>{action('approve')}{action('reject')}</>:null}
      {(r.published||r.status==='Отклонён')&&action('review')}
      {action('editProject')}{action('deleteProject','Также будут удалены команды ('+count+') и их заявки.')}
      </div>
    </>}
   </article>;
 })}
 </>}
 </>}
 </fieldset>;
}
