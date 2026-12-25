import {ProjectMark} from './ProjectMark';
import {Join} from './Control';

import { CityIcon } from './CityIcon';

import React from 'react';
import { ProjectData } from '../types';

interface ProjectDetailViewProps {
    project: ProjectData;
    onBack: () => void;
    backLabel?: string;
}

const InfoChip: React.FC<{ icon: string; label: string; value: string | number }> = ({ icon, label, value }) => (
    <div className="flex items-center gap-2 text-paper/70 text-sm">
        <div className="w-5 h-5"><CityIcon name={icon}/></div>
        <span>{label}: <span className="font-bold text-paper">{value}</span></span>
    </div>
);

const Section: React.FC<{ title: string; icon: string; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="mb-12">
        <div className="flex items-center gap-4 mb-6">
            <span className="detail-icon"><CityIcon name={icon}/></span>
            <h3 className="text-2xl font-bold text-paper">{title}</h3>
        </div>
        <div>{children}</div>
    </div>
);


export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project, onBack, backLabel = 'Назад к портфолио' }) => {

    const isApplyButtonVisible = project.status === "В работе" || project.status === "Тестирование";
    
    return (
        <div className="project-detail">
            <button onClick={onBack} className="flex items-center gap-2 text-mist hover:text-paper transition-colors mb-8 group">
                <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                <span>{backLabel}</span>
            </button>
            
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-8 mb-10">
                <div className="w-full md:w-1/3 shrink-0">
                    <ProjectMark/>
                </div>
                <div className="flex flex-col">
                    <h2 className="text-4xl font-bold text-paper mb-2">{project.title}</h2>
                    <p className="text-sun font-bold text-lg mb-6">{project.category}</p>
                    
                    <div className="space-y-3 mb-8">
                        <InfoChip icon="chart" label="Статус" value={project.status} />
                        <InfoChip icon="people" label="Команда" value={project.team} />
                        <InfoChip icon="people" label="Участников" value={project.participants} />
                    </div>
                    

                </div>
            </div>

            <div className="w-full h-px bg-paper/10 my-12"></div>

            {/* Main Content */}
            {isApplyButtonVisible && <details className="control-action"><summary>Вступить в команду проекта</summary><Join id={project.id}/></details>}
            <Section title="Описание проекта" icon="file">
                <p className="text-mist leading-relaxed">{project.desc}</p>
            </Section>

            <Section title="Технологии" icon="code">
                <div className="flex flex-wrap gap-3">
                    {project.tags.map(tag => (
                        <div key={tag} className="city-chip">
                           {tag}
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Ключевые показатели" icon="cup">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-panel p-6 flex items-center gap-4">
                        <div className="text-3xl"><CityIcon name="star" /></div>
                        <div>
                            <p className="font-bold text-paper text-lg">{project.rating} / 5.0</p>
                            <p className="text-mist text-sm">Средний рейтинг</p>
                        </div>
                    </div>
                     <div className="bg-panel p-6 flex items-center gap-4">
                        <div className="text-3xl"><CityIcon name="vote" /></div>
                        <div>
                            <p className="font-bold text-paper text-lg">{project.votes}</p>
                            <p className="text-mist text-sm">Голосов отдано</p>
                        </div>
                    </div>
                </div>
            </Section>
        </div>
    );
};
