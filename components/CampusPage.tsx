import {Join} from './Control';
import { CityImage } from './CityImage';
import { CityIcon } from './CityIcon';

import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';

import type { Resource } from '../types';

function ResourceIcon({ format }: Pick<Resource, 'format'>) {
    const excel = format === 'XLSX';
    const colors = excel
        ? ['#33c481', '#21a366', '#107c41', '#185c37']
        : ['#41a5ee', '#2b7cd3', '#185abd', '#103f91'];
    return (
        <svg viewBox="0 0 40 36" role="img" aria-label={format}>
            {format === 'PPTX' ? (
                <>
                    <circle cx="22" cy="18" r="17" fill="#d84e2a" />
                    <path d="M5 18a17 17 0 0 1 34 0" fill="#ed7951" />
                    <path d="M22 18V1a17 17 0 0 1 17 17" fill="#ffae82" />
                </>
            ) : (
                <>
                    <rect x="9" y="1" width="30" height="34" rx="2" fill={colors[0]} />
                    <path d="M9 9.5h30V18H9z" fill={colors[1]} />
                    <path d="M9 18h30v8.5H9z" fill={colors[2]} />
                    <path d="M9 26.5h30V33q0 2-2 2H11q-2 0-2-2z" fill={colors[3]} />
                    {excel && <path d="M9 1h15v25.5H9z" opacity=".18" />}
                </>
            )}
            <rect x="2" y="10" width="20" height="20" rx="2" opacity=".14" />
            <rect x="1" y="8" width="20" height="20" rx="2" fill={format === 'PPTX' ? '#ac351b' : excel ? '#107c41' : '#185abd'} />
            <text x="11" y="22.5" textAnchor="middle" fill="white" fontFamily="Arial" fontSize="13" fontWeight="bold">{format?.[0]}</text>
        </svg>
    );
}

export function CampusPage({navigate}:{navigate:(page:string)=>void}) {
    const [data, setData] = useState<any>(null);

    const [failed,fail]=useState(false);
    useEffect(() => {
        ApiService.getCampusData().then(setData).catch(()=>fail(true));
    }, []);

    if(failed)return <button className="city-chip" onClick={()=>{fail(false);ApiService.getCampusData().then(setData).catch(()=>fail(true))}}>Не удалось загрузить данные. Повторить</button>;
    if (!data) return <div className="p-20 text-center animate-pulse text-mist font-semibold">Загрузка кампуса...</div>;

    return (
        <div className="campus pb-20">
            {/* News Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-20 mt-12">
                <div className="relative h-[300px] rounded-none overflow-hidden group">
                    <CityImage fallback="imgImage2" src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800" className="w-full h-full object-cover transition-transform " alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent p-8 flex flex-col justify-end">
                        <h3 className="text-paper font-bold text-xl mb-2">Команда ТИУ победила в международном хакатоне Smart Cities</h3>
                        <p className="text-mist text-xs">Студенты разработали революционную систему управления городским освещением...</p>
                    </div>
                </div>
                <div className="relative h-[300px] rounded-none overflow-hidden group">
                    <CityImage fallback="altimgRectangle1" src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=800" className="w-full h-full object-cover transition-transform " alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent p-8 flex flex-col justify-end">
                        <h3 className="text-paper font-bold text-xl mb-2">Запуск нового проекта: Цифровизация общественного транспорта</h3>
                        <p className="text-mist text-xs">Администрация города и ТИУ подписали соглашение о совместной разработке системы...</p>
                    </div>
                </div>
            </div>

            {/* Campus Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                {[
                    {val:data.teams.length,label:"Команд"},
                    {val:data.teams.filter((t:any)=>t.open).length,label:"Команд с набором"},
                    {val:data.projects,label:"Проектов"},
                    {val:data.events.length,label:"Предстоящих событий"}
                ].map((s, i) => (
                    <div key={i} className="stat-block">
                        <div className="text-3xl font-semibold text-paper mb-1">{s.val}</div>
                        <div className="text-xs text-mist font-semibold ">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="space-y-6 mb-20">
                <h3 className="text-xl font-bold" id="campus-notices">Объявления</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {!data.notices.length&&<p>Объявлений пока нет.</p>}
                    {data.notices.map((ad:any)=>(
                        <div key={ad.id} className="bg-panel p-6">
                            <span className="text-xs font-semibold text-sun mb-2 inline-block">{ad.type}</span>
                            <h4 className="text-paper font-bold text-sm mb-2">{ad.title}</h4>
                            <p className="whitespace-pre-wrap mb-3">{ad.body}</p>
                            {ad.link&&<a href={ad.link} target="_blank" rel="noreferrer" className="underline">Подробнее</a>}
                            <p className="text-mist text-xs font-bold">{ad.date}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Stories */}
            <h2 className="text-3xl font-bold text-paper mb-10">Истории студентов</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-20">
                {data.stories.map((s: any) => (
                    <div key={s.id} className="bg-panel rounded-none overflow-hidden flex flex-col h-full">
                        <div className="flex justify-center pt-8 text-ice" aria-hidden="true">
                            <svg width="112" height="112" viewBox="0 0 100 100" fill="currentColor">
                                <circle cx="50" cy="50" r="50" opacity=".16" />
                                <circle cx="50" cy="37" r="18" />
                                <path d="M14 84C18 51 82 51 86 84A49.52 49.52 0 0 1 14 84Z" />
                            </svg>
                        </div>
                        <div className="p-8">
                            <h4 className="text-lg font-bold mb-1">{s.name}</h4>
                            <p className="text-sun text-xs font-bold mb-4">{s.role}</p>
                            <p className="text-mist text-sm italic mb-6 leading-relaxed">{s.text}</p>
                            <div className="space-y-2">
                                {s.awards.map((a: string) => (
                                    <div key={a} className="flex items-center text-xs font-bold text-paper/70 ">
                                        <span className="text-sun mr-2">★</span> {a}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Opportunities (Business, Initiatives, etc) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-20">
                {[
                    { title: "Заказы бизнеса", icon: "case", btn: "Найти проект", desc:"Посмотрите коммерческие проекты и узнайте, каким командам нужны специалисты.", action:()=>navigate("commercial-search") },
                    { title: "Инициативы", icon: "idea", btn: "Создать проект", desc:"Предложите идею для города и отправьте проект на модерацию.", action:()=>navigate("create-project") },
                    { title: "Работа в команде", icon: "trend", btn: "Выбрать команду", desc:"Изучите открытые роли и расскажите команде, чем можете помочь.", action:()=>document.getElementById("campus-teams")?.scrollIntoView() }
                ].map((op, i) => (
                    <div key={i} className="bg-panel p-8 rounded-none text-center flex flex-col items-center group">
                        <div className="stat-icon"><CityIcon name={op.icon}/></div>
                        <h3 className="text-2xl font-bold mb-4">{op.title}</h3>
                        <p className="text-mist text-xs mb-8">{op.desc}</p>
                        <button className="city-action mt-auto" onClick={op.action}>
                            {op.btn}
                        </button>
                    </div>
                ))}
            </div>

            {/* Teams Section */}
            <h2 id="campus-teams" className="text-3xl font-bold text-paper mb-10">Существующие команды</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-20">
                {!data.teams.length&&<p>У опубликованных проектов пока нет команд.</p>}
                {data.teams.map((t: any) => (
                    <div key={t.id} className="bg-panel p-8 rounded-none relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                            <h4 className="text-2xl font-bold">{t.title}</h4>
                            <span className="flex items-center gap-2 text-mist text-sm font-bold"><CityIcon name="person" /> {t.members}</span>
                        </div>
                        <p className="text-mist text-sm mb-8 leading-relaxed">{t.projectTitle} · {t.desc}</p>
                        <div className="flex flex-wrap gap-2 mb-10">
                            {t.tags.map((tag: string) => (
                                <span key={tag} className="city-tag">{tag}</span>
                            ))}
                        </div>
                        <div className="flex justify-between items-center border-t border-paper/5 pt-8">
                            <div className="text-xs font-bold text-mist">
                                {t.stack&&"Ищем: "}<span className="text-paper">{t.stack}</span>
                            </div>
                        </div>
                        {t.open?<details className="control-action"><summary>Присоединиться</summary><Join id={t.project} team={t.id}/></details>:<p>Набор закрыт</p>}
                    </div>
                ))}
            </div>

            {/* Events Calendar */}
            <h2 className="text-3xl font-bold text-paper mb-10" id="campus-events">Календарь событий</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
                {!data.events.length&&<p>Предстоящих событий пока нет.</p>}
                {data.events.map((e: any) => (
                    <div key={e.id} className="campus-event flex flex-col justify-between group">
                        <div>
                            <span className="text-xs font-semibold text-paper/50 mb-4 inline-block">{e.type}</span>
                            <h4 className="text-xl font-bold mb-6 group-hover:text-sun transition-colors">{e.title}</h4><p className="mb-4 whitespace-pre-wrap">{e.body}</p>
                            <div className="space-y-2 text-xs text-paper/70">
                                <div className="flex items-center"><CityIcon name="date" /> {e.date}</div>
                                {e.time && <div className="flex items-center"><CityIcon name="time" /> {e.time}</div>}
                                <div className="flex items-center"><CityIcon name="map" /> {e.location}</div>
                            </div>
                        </div>
                        {e.link&&<a href={e.link} target="_blank" rel="noreferrer" className="city-action mt-8">Зарегистрироваться</a>}
                    </div>
                ))}
            </div>

            {/* Visual Timeline Section */}
            <div className="bg-ocean rounded-none p-16 mb-20 relative overflow-hidden ">
                <h2 className="text-4xl font-bold mb-20 text-center">Таймлайн</h2>
                {/* stylized visual path simplified for rendering */}
                <div className="relative border-l-4 border-sun/30 ml-8 md:ml-20 space-y-24">
                   {[
                       { date: "25.01.2024", title: "Школа лидера", desc: "Старт весенней волны" },
                       { date: "05.02.2024", title: "Встречи команд", desc: "Консультации с менторами" },
                       { date: "12.02.2024", title: "MVP готов", desc: "Первая итерация проекта" }
                   ].map((t, i) => (
                       <div key={i} className="relative pl-12">
                           <div className="absolute -left-[14px] top-0 w-6 h-6 rounded-full bg-sun border-4 border-ocean"></div>
                           <span className="city-label mb-3">{t.date}</span>
                           <h4 className="text-2xl font-bold mb-1">{t.title}</h4>
                           <p className="text-mist font-bold">{t.desc}</p>
                       </div>
                   ))}
                </div>
            </div>

            {/* Useful Resources */}
            <h2 className="text-3xl font-bold text-paper mb-10">Полезные ресурсы</h2>
            <div className="campus-resources mb-20">
                {data.resources.map((r: Resource) => (
                    <div key={r.id} className="campus-resource">
                        <ResourceIcon format={r.format} />
                        <h4>{r.name}</h4>
                    </div>
                ))}
            </div>
        </div>
    );
};
