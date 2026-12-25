import {ProjectMark} from './ProjectMark';
import {Join} from './Control';
import { CityImage } from './CityImage';
import React from 'react';

interface InfoModalProps {
    data: {
        id?:number;
        title: string;
        desc: string;
        category: string;
        image: string;
        // Поля для универсальности
        status?: string; // Только для проектов (например, "В работе")
        buttonText?: string; // Текст на кнопке
        isService?: boolean; // Флаг: true = сервис (синий), false = проект (желтый)
        link?: string; // Ссылка для перехода (на будущее)
    };
    onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ data, onClose }) => {
    // Если данных нет, ничего не рендерим
    if (!data) return null;

    return (
        // Затемненный фон (Backdrop)
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-ink/80 animate-in fade-in duration-300">
            
            {/* Контейнер модального окна */}
            <div 
                className="dialog-panel bg-panel w-full max-w-2xl rounded-none overflow-hidden relative flex flex-col max-h-[90vh]"
                role="dialog" aria-modal="true" aria-label={data.title}
            >
                {/* Кнопка закрытия (Крестик) */}
                <button 
                    aria-label="Закрыть" onClick={onClose} 
                    className="dialog-close absolute top-4 right-4 z-10"
                >
                    &times;
                </button>
                
                {/* Верхняя часть с изображением */}
                <div className="dialog-cover overflow-hidden relative shrink-0">
                    {data.isService?<CityImage fallback="altimgImage2" 
                        src={data.image} 
                        className="w-full h-full object-cover" 
                        alt={data.title}

                    />:<ProjectMark/>}
                    {/* Градиент для читаемости текста */}
                    <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent"></div>
                    
                    {/* Заголовок и категория */}
                    <div className="dialog-caption">
                        <span className="city-label mb-4">
                            {data.category}
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-bold text-paper leading-none">
                            {data.title}
                        </h2>
                    </div>
                </div>

                {/* Основной контент */}
                <div className="p-8 sm:p-10 flex flex-col overflow-y-auto custom-scrollbar">
                    <p className="text-mist text-lg leading-relaxed mb-10 font-medium whitespace-pre-wrap">
                        {data.desc}
                    </p>

                    {/* Футер карточки с информацией и кнопкой */}
                    <div className="flex flex-col sm:flex-row justify-between items-center border-t border-paper/5 pt-8 gap-6 mt-auto">
                        
                        {/* Левая часть футера: Статус или Тип */}
                        {!data.isService && data.status && (
                            <div className="text-center sm:text-left">
                                <p className="text-xs text-mist font-semibold mb-1">Статус проекта</p>
                                <p className="text-paper font-bold text-lg">{data.status}</p>
                            </div>
                        )}
                        
                        {data.isService && (
                            <div className="text-center sm:text-left">
                                <p className="text-xs text-mist font-semibold mb-1">Тип доступа</p>
                                <p className="text-mist font-bold text-lg">Госуслуги / Муниципальный</p>
                            </div>
                        )}

                        {data.isService && data.link && <a className="city-action" href={data.link} target="_blank" rel="noreferrer">Перейти к сервису</a>}
                    </div>
                    {!data.isService && data.id && ['В работе','Тестирование'].includes(data.status || '') &&
                      <details className="control-action"><summary>Вступить в команду проекта</summary><Join id={data.id}/></details>}
                </div>
            </div>
        </div>
    );
};
