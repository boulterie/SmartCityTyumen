import React,{useEffect,useState} from 'react';
import {supabase} from '../services/supabase';

export function CampusEditor({kind}:{kind:string}){
 const event=kind==='event';
 const [posts,set]=useState<any[]>([]);
 const [edit,select]=useState<any>(null);
 const [notice,say]=useState('');
 const [busy,lock]=useState(false);
 const [rev,refresh]=useState(0);
 useEffect(()=>{
   let active=true;
   supabase.from('campus_posts').select('*').eq('kind',kind).order('id',{ascending:false}).then(({data,error})=>{
     if(!active)return;
     if(error)say('Ошибка загрузки'); else set(data);
   });
   return ()=>{active=false};
 },[kind,rev]);
 async function save(values:Record<string,unknown>,id?:number){
   lock(true);
   try{
     const table=supabase.from('campus_posts');
     const {error}=await (id?table.update(values).eq('id',id):table.insert({...values,kind})).select('id').single();
     if(error)return say('Не удалось сохранить. Проверьте поля и права доступа.');
     select(null);say('Изменения сохранены');refresh(n=>n+1);
   }finally{lock(false)}
 }
 const start=edit?.starts_at?new Date(Date.parse(edit.starts_at)+5*3600000).toISOString().slice(0,16):'';
 return <fieldset disabled={busy} className="grid gap-5 min-w-0">
 <button className="city-action" onClick={()=>{select({});say('')}}>{event?'Создать событие':'Создать объявление'}</button>
 <p role="status">{notice}</p>
 {edit&&<form key={edit.id||'new'} className="city-form grid gap-4" onSubmit={e=>{
    e.preventDefault();
    const values=Object.fromEntries(new FormData(e.currentTarget));
    const {starts_at,...fields}=values;
    save({...fields,starts_at:starts_at?starts_at+'+05:00':null,published:true},edit.id);
 }}>
 <label>Название<input className="city-field" name="title" defaultValue={edit.title} required maxLength={150}/></label>
 <label>Категория<input className="city-field" name="category" defaultValue={edit.category} required maxLength={60}/></label>
 <label>Текст<textarea className="city-field" name="body" defaultValue={edit.body} maxLength={3000} required={!event}/></label>
 {event&&<>
 <label>Начало по времени Тюмени<input className="city-field" name="starts_at" type="datetime-local" required defaultValue={start}/></label>
 <label>Место<input className="city-field" name="location" required maxLength={200} defaultValue={edit.location}/></label>
 </>}
 <label>{event?'Ссылка на регистрацию':'Ссылка на подробности'} (необязательно)<input className="city-field" type="url" pattern="https://.+" name="link" placeholder="https://" defaultValue={edit.link}/></label>
 <div className="flex flex-wrap gap-3"><button className="city-action">Опубликовать</button><button type="button" className="city-chip" onClick={()=>select(null)}>Отмена</button></div>
 </form>}
 {!posts.length&&!edit&&<p>Публикаций пока нет.</p>}
 {posts.map(p=><article key={p.id}><h3>{p.title}</h3><p>{p.category} · {p.published?'Опубликовано':'Скрыто'}</p><p>{p.body}</p>
 <div className="flex flex-wrap gap-3"><button className="city-action" onClick={()=>{select(p);say('')}}>Редактировать</button>
 <button className="city-chip" onClick={()=>save({published:!p.published},p.id)}>{p.published?'Снять с публикации':'Опубликовать'}</button></div></article>)}
 </fieldset>
}
