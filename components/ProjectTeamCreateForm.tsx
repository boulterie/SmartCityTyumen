import {supabase} from '../services/supabase';

import React, { useState } from 'react';

const FormSection: React.FC<{ title: string; children: React.ReactNode; required?: boolean }> = ({ title, children, required = false }) => (
  <div className="mb-8">
    <div className="flex items-center gap-3 mb-3">
      <div className="field-mark">
        <svg className="w-4 h-4 text-sun" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
      </div>
      <label className="text-paper font-bold">
        {title}
        {required && <span className="text-sun ml-1">*</span>}
      </label>
    </div>
    {children}
  </div>
);

export function ProjectTeamCreateForm({userId,onDone,onCreate}:{userId:string;onDone:()=>void;onCreate:()=>void}) {
    const [projects,setProjects] = useState<{id:number;title:string}[]>();
    const [failed,setFailed] = useState(false);
    const [attempt,retry] = useState(0);
    const [busy,setBusy] = useState(false);
    const [notice,setNotice] = useState('');
    React.useEffect(()=>{
        let active=true;
        setFailed(false);
        supabase.from('projects').select('id,title').eq('owner_id',userId).order('id',{ascending:false}).then(({data,error})=>{
            if (!active) return;
            if(error) setFailed(true); else setProjects(data);
        });
        return ()=>{active=false;};
    },[userId,attempt]);
    async function submit(event:React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form=new FormData(event.currentTarget);
        const field=(key:string)=>String(form.get(key)||'').trim();
        if(!field('name')) return setNotice('Введите название команды.');
        setBusy(true);
        setNotice('');
        try {
            const {error}=await supabase.from('project_teams').insert({
                owner_id:userId,project_id:Number(field('project')),name:field('name'),
                mission:field('mission'),skills:selectedSkills,recruiting:field('recruiting')
            });
            if(error) return setNotice(error.code==='23505'?'Для этого проекта уже есть команда с таким названием.':'Не удалось сохранить команду. Повторите попытку.');
            onDone();
        } finally {setBusy(false);}
    }
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const allSkills = ["Frontend Dev", "Backend Dev", "UI/UX Designer", "Data Scientist", "Project Manager", "QA Engineer", "DevOps"];

    const handleSkillClick = (skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill)
                ? prev.filter(s => s !== skill)
                : [...prev, skill]
        );
    };

    if(failed) return <button className="city-chip" onClick={()=>retry(attempt+1)}>Не удалось загрузить проекты. Повторить</button>;
    if(!projects) return <p>Загружаем ваши проекты…</p>;
    if(!projects.length) return <div className="city-form space-y-5"><p>Сначала создайте проект для своей команды.</p><button className="city-action" onClick={onCreate}>Создать проект</button></div>;
    return (
        <div className="city-form">
            <form onSubmit={submit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                    <FormSection title="Название команды" required>
                        <input required name="name" maxLength={120} type="text" placeholder="Например: 'EcoWarriors'" className="city-field" />
                    </FormSection>

                    <FormSection title="Проект для команды" required>
                         <select name="project" aria-label="Проект для команды" required className="city-field">
                            {projects.map(p=><option key={p.id} value={p.id}>{p.title} (№{p.id})</option>)}
                         </select>
                    </FormSection>
                </div>

                <FormSection title="Миссия и цели команды">
                    <textarea name="mission" maxLength={3000}
                        rows={4}
                        placeholder="Кратко опишите, над чем будет работать команда и какие цели преследует..."
                        className="city-field resize-none"
                    />
                </FormSection>

                <FormSection title="Требуемые роли и навыки">
                    <div className="flex flex-wrap gap-3">
                        {allSkills.map(skill => (
                            <button
                                key={skill}
                                type="button"
                                onClick={() => handleSkillClick(skill)}
                                className="city-chip" aria-pressed={selectedSkills.includes(skill)}
                            >
                                {skill}
                            </button>
                        ))}
                    </div>
                     <p className="text-xs text-mist mt-2">Выберите ключевые компетенции, необходимые для проекта.</p>
                </FormSection>
                
                <FormSection title="Кого мы ищем?">
                    <input name="recruiting" maxLength={500} type="text" placeholder="Например: 'Ищем 2 frontend-разработчиков с опытом React'" className="city-field" />
                     <p className="text-xs text-mist mt-2">Опишите, сколько и каких специалистов вы хотите пригласить.</p>
                </FormSection>


                {notice && <p role="status">{notice}</p>}
                <div className="form-actions">
                    <button disabled={busy} type="submit" className="city-action">
                         <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18 15a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM12 16.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"></path></svg>
                        Создать команду
                    </button>
                </div>
            </form>
        </div>
    );
};
