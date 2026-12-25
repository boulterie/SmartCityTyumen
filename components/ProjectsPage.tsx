import {ProjectMark} from './ProjectMark';
import { SignedIn } from './Account';

import { CityIcon } from './CityIcon';
import { useCatalog } from '../services/useCatalog';

import React, { useState } from 'react';
import { ApiService } from '../services/api';
import { ProjectData } from '../types';
import { ProjectSearchForm, emptySearch, matchesProject } from './ProjectSearchForm';
import { ProjectCreateForm } from './ProjectCreateForm';
import { ProjectTeamCreateForm } from './ProjectTeamCreateForm';
import { ProjectDetailView } from './ProjectDetailView';

type FilterType = 'all' | 'city' | 'commercial';
const portfolioTabs = ["Портфолио проектов", "Поиск проектов", "Создание проектов", "Создание проектной команды"];

const ProjectPortfolioView: React.FC<{ onProjectSelect: (project: ProjectData) => void;
    search?: React.ComponentProps<typeof ProjectSearchForm>['value'];
    onSearch?: React.ComponentProps<typeof ProjectSearchForm>['onChange'];
}> = ({ onProjectSelect, search, onSearch }) => {
    const { rows, loading, failed, retry } = useCatalog(ApiService.getProjects);
    const [activeFilter, handleFilterChange] = useState<FilterType>('all');
    const filteredProjects = rows.filter(p => search ? matchesProject(p, search) : activeFilter === 'all' || p.projectType === activeFilter);

    return (
        <>
            {search && onSearch ? (
                <ProjectSearchForm value={search} onChange={onSearch} projects={rows} />
            ) : <>
            <h2 className="text-3xl font-bold text-paper mb-10">Портфолио проектов в городе</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                {[
                    { val: loading || failed ? "—" : rows.length, label: "Всего проектов", icon: "check" },
                    { val: loading || failed ? "—" : rows.filter(p=>p.status==="В работе").length, label: "В работе", icon: "case" },
                    { val: loading || failed ? "—" : rows.reduce((sum,p)=>sum+p.participants,0), label: "Участников", icon: "people" },
                    { val: !rows.length ? "—" : (rows.reduce((sum,p)=>sum+p.rating,0)/rows.length).toFixed(1), label: "Средний рейтинг", icon: "trend" }
                ].map((s, i) => (
                    <div key={i} className="stat-block">
                        <div className="stat-icon"><CityIcon name={s.icon}/></div>
                        <div className="text-3xl font-semibold text-paper mb-1">{s.val}</div>
                        <div className="text-xs text-mist font-semibold ">{s.label}</div>
                    </div>
                ))}
            </div>


            <div className="flex flex-wrap gap-3 mb-10">
                <button 
                    onClick={() => handleFilterChange('all')}
                    className="city-chip" aria-pressed={activeFilter === 'all'}
                >
                    Все проекты
                </button>
                <button 
                    onClick={() => handleFilterChange('city')}
                    className="city-chip" aria-pressed={activeFilter === 'city'}
                >
                    Городские
                </button>
                <button 
                    onClick={() => handleFilterChange('commercial')}
                    className="city-chip" aria-pressed={activeFilter === 'commercial'}
                >
                    Коммерческие
                </button>
            </div>

            </>}
            {search && <p id="project-count" tabIndex={-1} role="status" className="my-6 text-mist">
                {loading ? 'Загрузка проектов…' : failed ? '' : filteredProjects.length
                    ? `Найдено проектов: ${filteredProjects.length} из ${rows.length}`
                    : rows.length ? 'Ничего не найдено. Измените запрос или сбросьте фильтры.' : 'В каталоге пока нет проектов.'}
            </p>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
                {loading ? [1,2,3,4,5,6].map(i => <div key={i} className="h-[500px] bg-paper/5 animate-pulse rounded-none"></div>) :
                failed ? <button onClick={retry}>Не удалось загрузить проекты. Повторить</button> :
                !search && !filteredProjects.length ? <p>В этой категории пока нет проектов</p> :
                filteredProjects.map(p => (
                    <button key={p.id} onClick={() => onProjectSelect(p)} className="catalog-card text-left overflow-hidden transition-colors group flex flex-col focus:outline-none focus:ring-2 focus:ring-sun">
                        <div className="catalog-picture relative overflow-hidden">
                            <ProjectMark/>
                            <div className="absolute top-4 right-4">
                                <span className="city-label">
                                    {p.status}
                                </span>
                            </div>
                        </div>
                        <div className="catalog-text w-full flex flex-col flex-grow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-2xl font-bold text-paper mb-1">{p.title}</h3>
                                    <span className="text-sun text-sm font-bold ">{p.category}</span>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center text-sun font-bold">
                                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                                        {p.rating}
                                    </div>
                                    <div className="text-xs text-mist font-bold"><CityIcon name="star"/> {p.votes}</div>
                                </div>
                            </div>
                            
                            <p className="text-mist text-sm leading-relaxed mb-6 flex-grow">{p.desc}</p>
                            
                            <div className="flex flex-wrap gap-2 mb-8">
                                {p.tags.map(t => (
                                    <span key={t} className="city-tag">
                                        {t}
                                    </span>
                                ))}
                            </div>

                            <div className="catalog-meta flex justify-between items-center text-xs font-bold text-mist">
                                <div className="flex items-center">
                                    <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
                                    {p.team}
                                </div>
                                <div>{p.participants} участников</div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </>
    );
};

export function ProjectsPage({start,onProfile}:{start:string;onProfile:()=>void}) {
    const [activePortfolioTab, setActivePortfolioTab] = useState(portfolioTabs[start==='create-project'?2:start==='create-team'?3:start==='commercial-search'||start==='search-projects'?1:0]);
    const [search, setSearch] = useState(start==='commercial-search'?{...emptySearch,type:'commercial'}:emptySearch);
    const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);

    const handleProjectSelect = (project: ProjectData) => {
        setSelectedProject(project);
    };

    const handleBackToPortfolio = () => {
        setSelectedProject(null);
    };

    const renderTabs = () => (
        <div id="assistant-tabs" className="section-tabs flex flex-wrap">
            {portfolioTabs.map(tab => (
                <button 
                    key={tab}
                    onClick={() => {
                        setActivePortfolioTab(tab);
                        setSelectedProject(null); // Сбрасываем выбранный проект при смене вкладки
                    }}
                    className="city-chip" aria-pressed={activePortfolioTab === tab}
                >
                    {tab}
                </button>
            ))}
        </div>
    );

    const renderContent = () => {
        if (selectedProject) {
            return <ProjectDetailView backLabel={activePortfolioTab === "Поиск проектов" ? "Назад к поиску" : undefined} project={selectedProject} onBack={handleBackToPortfolio} />;
        }

        switch (activePortfolioTab) {
            case "Портфолио проектов":
                return <ProjectPortfolioView onProjectSelect={handleProjectSelect} />;
            case "Поиск проектов":
                return <ProjectPortfolioView onProjectSelect={handleProjectSelect} search={search} onSearch={setSearch} />;
            case "Создание проектов":
                return <SignedIn>{user=><ProjectCreateForm userId={user.id} onDone={onProfile}/>}</SignedIn>;
            case "Создание проектной команды":
                return <SignedIn>{user=><ProjectTeamCreateForm userId={user.id} onDone={onProfile} onCreate={()=>setActivePortfolioTab(portfolioTabs[2])}/>}</SignedIn>;
            default:
                return <ProjectPortfolioView onProjectSelect={handleProjectSelect} />;
        }
    };

    return (
        <div className="animate-in fade-in pb-20">
            {/* Рендерим табы только если не выбран проект */}
            {!selectedProject && renderTabs()}
            {renderContent()}
        </div>
    );
};
