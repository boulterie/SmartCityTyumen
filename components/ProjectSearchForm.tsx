import React from 'react';
import type { ProjectData } from '../types';

export const emptySearch = { query: '', category: '', status: '', type: '' };
type Search = typeof emptySearch;

const normalize = (text: string) => text.toLowerCase().replace(/ё/g, 'е').trim();

export function matchesProject(project: ProjectData, search: Search) {
    if (search.type && search.type !== project.projectType) return false;
    if (search.status && search.status !== project.status) return false;
    if (search.category && !project.tags.includes(search.category)) return false;
    const text = normalize([project.title, project.desc, project.team, project.category].join(' '));
    return normalize(search.query).split(/\s+/).every(word => text.includes(word));
}

interface Props {
    projects: ProjectData[];
    value: Search;
    onChange: (value: Search) => void;
}

export function ProjectSearchForm({ projects, value, onChange }: Props) {
    const categories = [...new Set(projects.flatMap(p => p.tags))].sort();
    const statuses = [...new Set(projects.map(p => p.status).filter(Boolean))].sort();
    return (
        <form role="search" aria-label="Поиск проектов" className="city-form grid gap-5"
            onSubmit={event => {
                event.preventDefault();
                document.getElementById('project-count')?.focus();
            }}>
            <label>
                Поиск по названию, описанию, команде или категории
                <input type="search" className="city-field mt-2" placeholder="Например, освещение"
                    value={value.query} onChange={e => onChange({...value, query: e.target.value})} />
            </label>
            <div className="grid gap-4 md:grid-cols-3">
                {([
                    ['category', 'Категория', 'Все категории', categories],
                    ['status', 'Статус', 'Все статусы', statuses],
                    ['type', 'Тип проекта', 'Все проекты', ['city', 'commercial']]
                ] as const).map(([field, label, all, options]) => (
                    <label key={field} className="min-w-0">{label}
                        <select className="city-field mt-2" value={value[field]}
                            onChange={e => onChange({...value, [field]: e.target.value})}>
                            <option value="">{all}</option>
                            {options.map(option => <option key={option} value={option}>
                                {field === 'type' ? (option === 'city' ? 'Городские' : 'Коммерческие') : option}
                            </option>)}
                        </select>
                    </label>
                ))}
            </div>
            <div className="flex flex-wrap gap-3">
                <button className="city-action" type="submit">Показать результаты</button>
                <button className="city-chip" type="button" onClick={() => onChange(emptySearch)}>Сбросить</button>
            </div>
        </form>
    );
}
