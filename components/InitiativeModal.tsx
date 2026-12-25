
import React, { useState } from 'react';
import { analyzeInitiative } from '../services/gemini';

export const InitiativeModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState({ title: '', desc: '' });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const analysis = await analyzeInitiative(formData.title, formData.desc);
      setResult(analysis);
      // Имитация сохранения в БД
      const existing = JSON.parse(localStorage.getItem('initiatives') || '[]');
      localStorage.setItem('initiatives', JSON.stringify([...existing, { ...formData, ...analysis }]));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/80 backdrop-blur-sm">
      <div className="dialog-panel bg-panel w-full max-w-lg rounded-none p-8 overflow-hidden relative">
        <button onClick={onClose} aria-label="Закрыть" className="dialog-close absolute top-4 right-4">&times;</button>
        
        {!result ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold text-paper mb-2">Предложить идею</h2>
            <p className="text-mist text-sm">Ваша инициатива будет мгновенно проанализирована нашим цифровым ассистентом.</p>
            
            <input 
              required
              className="w-full bg-ocean border border-paper/10 rounded-none px-4 py-3 text-paper focus:border-sun outline-none transition-colors"
              placeholder="Название проекта"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
            
            <textarea 
              required
              rows={4}
              className="w-full bg-ocean border border-paper/10 rounded-none px-4 py-3 text-paper focus:border-sun outline-none transition-colors resize-none"
              placeholder="Подробное описание..."
              value={formData.desc}
              onChange={e => setFormData({...formData, desc: e.target.value})}
            />
            
            <button 
              disabled={loading}
              className="city-action w-full"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-ink/20 border-t-black rounded-full animate-spin"></div><span>Обработка ИИ...</span></>
              ) : "Отправить на рассмотрение"}
            </button>
          </form>
        ) : (
          <div className="space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center justify-between">
               <h2 className="text-2xl font-bold text-paper">Анализ завершен</h2>
               <div className="city-label">Score: {result.score}/10</div>
            </div>
            
            <div className="bg-ocean p-4 rounded-none ">
               <p className="text-sm text-mist mb-2 font-bold ">Вердикт системы:</p>
               <p className="text-paper italic">"{result.feedback}"</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="bg-paper/5 p-4 rounded-none">
                  <p className="text-xs text-mist font-bold mb-1">Сложность</p>
                  <p className="text-paper font-bold">{result.difficulty}</p>
               </div>
               <div className="bg-paper/5 p-4 rounded-none">
                  <p className="text-xs text-mist font-bold mb-1">Оценка бюджета</p>
                  <p className="text-paper font-bold">{result.budgetEstimate}</p>
               </div>
            </div>

            <button 
              onClick={onClose}
              className="city-action w-full"
            >
              Закрыть
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
