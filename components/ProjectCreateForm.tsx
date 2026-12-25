import React, { useState } from 'react';
import { supabase } from '../services/supabase'; // Импорт клиента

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

export function ProjectCreateForm({userId,onDone}:{userId:string;onDone:()=>void}) {
    const [errorText,setError] = useState('');
    const [kind,setKind] = useState('city');
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [keywords, setKeywords] = useState('');
    const [initiatedBy, setInitiatedBy] = useState('');

    const allCategories = ["Мероприятие", "Транспорт", "Экология", "Безопасность", "ЖКХ", "Здравоохранение", "Образование", "Урбанистика"];

    const handleCategoryClick = (category: string) => {
        setSelectedCategories(prev => 
            prev.includes(category) 
                ? prev.filter(c => c !== category) 
                : [...prev, category]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        if (!title.trim() || description.trim().length<100) return setError('Укажите название и описание не короче 100 символов без пробелов по краям.');
        setLoading(true);
        setError('');
        try {
            const { error } = await supabase.from('projects').insert({
                owner_id:userId, title:title.trim(), description:description.trim(),
                keywords:keywords.trim(), category:selectedCategories.join(', '),
                team_name:initiatedBy.trim() || 'Частная инициатива', project_type:kind
            });
            if (error) throw error;
            onDone();
        } catch {
            setError('Не удалось сохранить проект. Проверьте соединение и повторите попытку.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="city-form">
            <form onSubmit={handleSubmit}>
                <FormSection title="Название проекта" required>
                    <input 
                        maxLength={150} value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        type="text" 
                        placeholder="Введите название проекта..." 
                        className="city-field" 
                    />
                </FormSection>

                <FormSection title="Описание проекта" required>
                    <textarea 
                        rows={6}
                        maxLength={10000} value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Опишите суть, цели и задачи вашего проекта..." 
                        className="city-field resize-none" 
                    />
                    <p className="text-xs text-mist mt-2">
                        Минимум 100 символов. Текущее количество: {description.length}
                    </p>
                </FormSection>

                <label className="block mb-8">Тип проекта
                    <select className="city-field mt-2" value={kind} onChange={e=>setKind(e.target.value)}>
                        <option value="city">Городской</option><option value="commercial">Коммерческий</option>
                    </select>
                </label>
                <FormSection title="Область проекта">
                    <div className="flex flex-wrap gap-3">
                        {allCategories.map(tag => (
                            <button 
                                key={tag} 
                                type="button"
                                onClick={() => handleCategoryClick(tag)}
                                className="city-chip" aria-pressed={selectedCategories.includes(tag)}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </FormSection>

                <FormSection title="Ключевые слова">
                    <input 
                        maxLength={500} value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        type="text" 
                        placeholder="Например: AI, Big Data, экология, дети..." 
                        className="city-field" 
                    />
                </FormSection>

                <FormSection title="Инициатор проекта">
                    <input 
                        maxLength={120} value={initiatedBy}
                        onChange={(e) => setInitiatedBy(e.target.value)}
                        type="text" 
                        placeholder="Название вашей команды или ФИО..." 
                        className="city-field" 
                    />
                </FormSection>

                <p className="text-mist">После создания проект появится в кабинете. В общем каталоге он будет доступен после модерации.</p>
                {errorText && <p role="alert">{errorText}</p>}
                <div className="form-actions">
                    <button 
                        disabled={loading}
                        type="submit" 
                        className="city-action"
                    >
                         {loading ? "Создание..." : (
                            <>
                                <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1z" /></svg>
                                Создать проект
                            </>
                         )}
                    </button>
                </div>
            </form>
        </div>
    );
};