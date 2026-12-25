import {ProjectMark} from './ProjectMark';

import { useCatalog } from '../services/useCatalog';
import React, { useState } from 'react';
import { ApiService } from '../services/api';
import { PROJECT_CATEGORIES } from '../constants';
import { InfoModal } from './InfoModal';

export const ProjectsSection: React.FC = () => {
  const { rows, loading, failed, retry } = useCatalog(ApiService.getProjects);
  const [activeCategory, handleFilter] = useState("Все");
  const [selectedProject, setSelectedProject] = useState<typeof rows[number] | null>(null);
  const filteredProjects = rows.filter(p => activeCategory === 'Все' ||
    p.category.toLowerCase().includes(activeCategory.toLowerCase()));

  return (
    <section className="py-12">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold text-paper ">Цифровые проекты города</h2>
          <p className="text-mist mt-2">Инновационные разработки тюменских команд в реальном времени</p>
        </div>
      </div>
      
      <div className="project-grid">
        {/* ФИЛЬТРЫ */}
        <div className="project-filter">
          <ul className="filter-list">
            {PROJECT_CATEGORIES.map((cat) => (
              <li key={cat} className="shrink-0">
                <button
                  onClick={() => handleFilter(cat)}
                  className="category-option" aria-pressed={activeCategory === cat}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* СЕТКА (Отображаем всё, что есть в базе) */}
        <div className="project-list">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="bg-paper/5 h-72 rounded-none animate-pulse"></div>)
            ) : failed ? <button onClick={retry}>Не удалось загрузить проекты. Повторить</button> : filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <button type="button"
                  key={project.id} 
                  onClick={() => setSelectedProject(project)}
                  className="catalog-card text-left overflow-hidden group flex flex-col relative"
                >
                  <div className="catalog-picture overflow-hidden relative">
                    <ProjectMark/>
                    <div className="city-label absolute top-3 left-3">
                      {project.category}
                    </div>
                  </div>
                  <div className="catalog-text w-full flex flex-col flex-grow">
                    <h3 className="text-paper font-bold text-lg mb-2 leading-tight line-clamp-2 group-hover:text-sun transition-colors">
                        {project.title}
                    </h3>
                    <p className="text-mist text-sm mb-4 line-clamp-3 leading-relaxed flex-grow">
                        {project.desc}
                    </p>
                    <div className="catalog-meta flex justify-between items-center mt-auto">
                        <span className="text-xs text-mist font-bold ">{project.status}</span>
                        <span className="text-sun text-xs font-semibold ">Голосов: {project.votes}</span>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-paper/5 rounded-none text-mist font-bold text-xs">
                Проекты в категории "{activeCategory}" не найдены
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedProject && (
        <InfoModal 
          data={{
            id: selectedProject.id, title: selectedProject.title,
            desc: selectedProject.desc,
            category: selectedProject.category,
            image: selectedProject.imageUrl,
            status: selectedProject.status,
            isService: false,
            buttonText: 'Подать заявку'
          }}
          onClose={() => setSelectedProject(null)} 
        />
      )}
    </section>
  );
};
