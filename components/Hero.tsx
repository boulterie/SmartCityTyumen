
import React from 'react';

const NavLink: React.FC<{ href: string; children: React.ReactNode; active?: boolean; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }> = ({ href, children, active, onClick }) => {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
    >
      {children}
    </a>
  );
};

interface HeroProps {
    onNavigate: (page: string) => void;
    currentPage: string;
    backgroundImage?: string;
}

export const Hero: React.FC<HeroProps> = ({ onNavigate, currentPage, backgroundImage }) => {
  const [ready, setReady] = React.useState(false);
  const design = import.meta.env.BASE_URL + 'design/';
  return (
    <div className="city-hero">
      {backgroundImage ? (
        <img className="city-cover" src={backgroundImage} alt="Тюмень" />
      ) : (
        <div className={ready ? 'city-relief is-ready' : 'city-relief'}>
          <img src={design + 'tyumen-relief.png'} onLoad={() => setReady(true)} onError={() => setReady(true)} width="2305" height="1021" alt="" />
          <img className="relief-title" src={design + 'tyumen-title.svg'} alt="Тюмень" />
        </div>
      )}
      <nav className="primary-nav" aria-label="Основная навигация">
          <NavLink href="#" active={currentPage === 'home'} onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>Главная</NavLink>
          <NavLink href="#" active={currentPage === 'management'} onClick={(e) => { e.preventDefault(); onNavigate('management'); }}>Умный город</NavLink>
          <NavLink href="#" active={currentPage === 'services'} onClick={(e) => { e.preventDefault(); onNavigate('services'); }}>Сервисы</NavLink>
          <NavLink href="#" active={currentPage === 'projects'} onClick={(e) => { e.preventDefault(); onNavigate('projects'); }}>Проекты</NavLink>
          <NavLink href="#" active={currentPage === 'campus'} onClick={(e) => { e.preventDefault(); onNavigate('campus'); }}>Студентам</NavLink>
      </nav>
    </div>
  );
};

