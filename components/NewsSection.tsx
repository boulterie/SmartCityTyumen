import { CityImage } from './CityImage';
import React, { useEffect, useState } from 'react';
import { NEWS_CATEGORIES } from '../constants';
import { ApiService } from '../services/api';
import { NewsArticle } from '../types';

interface NewsSectionProps {
  isFullPage?: boolean; 
  limit?: number; 
  onNavigate?: (page: string) => void;
}

function newsDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ru-RU', {
    timeZone:'Asia/Yekaterinburg', day:'2-digit', month:'2-digit',
    year:'numeric', hour:'2-digit', minute:'2-digit'
  }).replace(',', '')
}

export const NewsSection: React.FC<NewsSectionProps> = ({ isFullPage = true, limit, onNavigate }) => {
  const [allNews, setAllNews] = useState<NewsArticle[]>([]);

  const [activeCategory, setActiveCategory] = useState("Все");
  const [loading, setLoading] = useState(true);
  
  // Состояние для модального окна (отвечает за открытие карточки)
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const articles = await ApiService.getNews();
      if (active) {
        setAllNews(articles);
        setLoading(false);
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 5 * 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const filteredNews = allNews.filter(article => {
    if (activeCategory === "Все" || article.tag === activeCategory) return true;
    const text = [article.title, article.description].join(' ');
    if (activeCategory === "События") return /фестивал|форум|конференц|выставк|соревнован|события дня|хакатон|концерт/i.test(text);
    if (activeCategory === "Инновации") return /инновац|нейросет|искусственн[а-я]+ интеллект|робототех|прототип|изобретен/i.test(text);
    return false;
  });

  const displayNews = limit ? filteredNews.slice(0, limit) : filteredNews;

  return (
    <section className="city-news">
      <h2>{isFullPage ? 'Все цифровые новости' : 'Цифровые новости'}</h2>
      <div className="news-grid">
        <aside aria-label="Категории новостей">
          {NEWS_CATEGORIES.map(category=>
            <button key={category} aria-pressed={category===activeCategory}
              onClick={()=>setActiveCategory(category)}>{category}</button>)}
        </aside>
        <div className="news-cards">
          {loading ? <p>Загрузка новостей…</p> : displayNews.length ? displayNews.map(article=>
            <button key={article.id} onClick={()=>setSelectedArticle(article)}>
              <CityImage loading="lazy" src={article.imageUrl} alt="" fallback="imgImage1"/>
              <time>{newsDate(article.date)}</time>
              <strong>{article.title || article.description}</strong>
            </button>
          ) : <p>Нет новостей в категории «{activeCategory}»</p>}
        </div>
      </div>

      {!isFullPage && <button className="all-news" onClick={() => onNavigate?.('all-news')}>
        Смотреть все новости <span aria-hidden="true">→</span>
      </button>}

      {/* МОДАЛЬНОЕ ОКНО ДЛЯ ПОЛНОГО ТЕКСТА */}
      {selectedArticle && (
        <div 
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-ink/80 animate-in fade-in duration-200"
          onClick={e => { if (e.currentTarget === e.target) setSelectedArticle(null) }}
        >
          <div 
            className="dialog-panel bg-panel w-full max-w-4xl h-[90vh] rounded-none overflow-hidden relative flex flex-col"
            role="dialog" aria-modal="true" aria-label={selectedArticle.title}
          >
            <button 
              aria-label="Закрыть" onClick={() => setSelectedArticle(null)}
              className="dialog-close absolute top-4 right-4 z-20"
            >
              &times;
            </button>

            <div className="overflow-y-auto custom-scrollbar flex-grow">
               <div className="dialog-cover relative shrink-0">
                  <CityImage 
                    src={selectedArticle.imageUrl} fallback="imgImage1" 
                    className="w-full h-full object-cover" 
                    alt="" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent"></div>
                  <div className="dialog-caption">
                    <span className="city-label mb-4">
                        {selectedArticle.tag}
                    </span>
                    <h2 className="text-3xl md:text-5xl font-bold text-paper leading-tight mb-4">
                        {selectedArticle.title}
                    </h2>
                    <p className="text-mist font-bold text-sm">
                        {newsDate(selectedArticle.date)}
                    </p>
                  </div>
               </div>

               <div className="p-8 md:p-12">
                   <div className="prose prose-invert prose-lg max-w-none text-mist leading-relaxed whitespace-pre-wrap font-medium">
                       {selectedArticle.full_text || selectedArticle.description}
                   </div>
                   
                   {selectedArticle.link && (
                       <div className="mt-12 pt-8 border-t border-paper/10">
                           <a 
                             href={selectedArticle.link} 
                             target="_blank" 
                             rel="noreferrer"
                             className="text-sun hover:text-paper font-bold transition-colors flex items-center gap-2"
                           >
                             Читать оригинал на источнике ↗
                           </a>
                       </div>
                   )}
               </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
