import React from 'react';

interface HeaderProps {
  chatOpen:boolean;
  onNavigate: (page: string) => void;
  onOpenChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, onOpenChat, chatOpen }) => {
  const [searching,setSearching] = React.useState(false);
  return (
    <header className="city-head">
      <button className="city-brand" onClick={() => onNavigate('home')} aria-label="Тюмень, главная">
        <img src={import.meta.env.BASE_URL+'design/tyumen-crest.svg'} alt="" />
        <span>Город, где технологии<br />начинают путь</span>
      </button>
      <div className="city-tools">
        <button className="language">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20 15.3 15.3 0 010-20z"/></svg>
          <span>RU</span>
        </button>

        <button aria-label="Поиск" onClick={() => setSearching(value => !value)} className="hover:text-sun transition-colors p-1 transform transition-transform">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        </button>

        {/* ИИ-Помощник */}
        <button 
          aria-label="ИИ-помощник" aria-expanded={chatOpen} aria-controls="city-assistant" onClick={onOpenChat}
          className="group"
        >
          <svg className="w-5 h-5 text-paper/80 group-hover:text-sun transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </button>

        {/* Иконка профиля */}
        <button 
          aria-label="Профиль" onClick={() => onNavigate('newPage')} 
          className="hover:text-sun transition-colors p-1 transform transition-transform"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </button>
      </div>
      {searching && <form className="page-search" onSubmit={event => {
        event.preventDefault();
        const input = event.currentTarget.elements.namedItem('query') as HTMLInputElement;
        const phrase = input.value.trim().toLocaleLowerCase('ru');
        const match = Array.from(document.querySelectorAll('h1,h2,h3,p,strong,li'))
          .find(el => phrase && el.textContent?.toLocaleLowerCase('ru').includes(phrase));
        if (match) {
          match.scrollIntoView({block:'center'});
          setSearching(false);
        } else {
          input.setCustomValidity('На этой странице совпадений нет');
          input.reportValidity();
        }
      }}>
        <input autoFocus name="query" type="search" required aria-label="Поиск на странице"
          placeholder="Поиск на странице" onInput={e=>e.currentTarget.setCustomValidity('')}
          onKeyDown={e=>{if(e.key==='Escape')setSearching(false)}}/>
        <button>Найти</button>
      </form>}
    </header>
  );
};
