import {Account, Login} from './components/Account';
import {supabase} from './services/supabase';
import type {User} from '@supabase/supabase-js';
import { useCityMotion } from './useCityMotion';
import './motion.css';
import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { NewsSection } from './components/NewsSection';
import { CityHome } from './components/CityHome';
import { Footer } from './components/Footer';
import { CampusPage } from './components/CampusPage';
import { ServicesPage } from './components/ServicesPage';
import { ProjectsPage } from './components/ProjectsPage';
import { ProfilePage } from './components/ProfilePage';
import { SmartCityLayout } from './components/SmartCityLayout';
import { AIChat } from './components/AIChat'; 

const App: React.FC = () => {
  useCityMotion();
  const [currentPage, setCurrentPage] = useState(() => /access_token=|error_description=/.test(location.hash) ? 'profile' : 'home');
  const [user,setUser] = useState<User|null>();
  const [recovery,setRecovery] = useState(false);
  React.useEffect(()=>{
    const {data} = supabase.auth.onAuthStateChange((event,session)=>{
      setUser(session?.user || null);
      if(event==='PASSWORD_RECOVERY') { setRecovery(true); setCurrentPage('profile'); }
      if(event==='SIGNED_OUT') { setRecovery(false); setIsChatOpen(false); }
    });
    return ()=>data.subscription.unsubscribe();
  },[]);
  const [isChatOpen, setIsChatOpen] = useState(false); 

  const navigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'campus':
        return (
          <>
            <Hero onNavigate={navigate} currentPage={currentPage} />
            <CampusPage navigate={navigate} />
          </>
        );
      case 'services':
        return (
          <>
            <Hero onNavigate={navigate} currentPage={currentPage} />
            <ServicesPage />
          </>
        );
      case 'search-projects':
      case 'commercial-search':
      case 'create-team':
      case 'create-project':
      case 'projects':
        return (
          <>
            <Hero onNavigate={navigate} currentPage="projects" />
            <ProjectsPage key={currentPage} start={currentPage} onProfile={()=>navigate("profile")} />
          </>
        );
      case 'register':
      case 'recover':
        if(user===null)return <Login key={currentPage} initial={currentPage==='register'?1:2}/>;
        return <ProfilePage onNavigate={navigate} />;
      case 'profile':
        return <ProfilePage onNavigate={navigate} />;
      case 'newPage':
        return <ProfilePage onNavigate={navigate} />; 
 
	  case 'committee':
      case 'monitoring':
      case 'management':
        return (
          <>
            <Hero onNavigate={navigate} currentPage="management" />
            <SmartCityLayout key={currentPage} start={currentPage} />
          </>
        );
      // НОВЫЙ КЕЙС: Страница всех новостей
      case 'all-news':
        return (
          <>
            <Hero onNavigate={navigate} currentPage="home" /> {/* Оставляем активным home или добавляем new */}
            <main>
              {/* Передаем isFullPage={true} чтобы показать фильтры и все новости */}
              <NewsSection isFullPage={true} onNavigate={navigate} />
            </main>
          </>
        );
      case 'home':
      default:
        return (
          <>
            <Hero onNavigate={navigate} currentPage={currentPage} />
            <CityHome navigate={navigate} />
          </>
        );
    }
  };

  return (
    <div className="bg-ocean text-paper min-h-screen selection:bg-sun selection:text-ink">
      <div className="city-shell">
        <Header 
          onNavigate={navigate} 
          onOpenChat={() => setIsChatOpen(v=>!v)} chatOpen={isChatOpen} 
        />
        
        <Account.Provider value={user}>
          {recovery && user ? <Login onRecovered={()=>{setRecovery(false); navigate('profile');}}/> : renderContent()}
        <AIChat 
          key={user?.id || 'guest'} current={currentPage}
          go={(page,anchor)=>{
            setIsChatOpen(false);
            navigate(page);
            if(['create-team','create-project','search-projects','commercial-search','committee','monitoring','management'].includes(page))anchor='assistant-tabs';
            if(anchor){
              let tries=0;
              const timer=window.setInterval(()=>{
                const node=document.getElementById(anchor);
                if(node || ++tries>40) window.clearInterval(timer);
                node?.scrollIntoView({block:'start'});
              },75);
            }
          }}
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
        />
        </Account.Provider>
      </div>

      <div className="w-full mt-20">
        <Footer />
      </div>
      {!isChatOpen && <BackToTop />}
    </div>
  );
};

function BackToTop() {
  const [visible, setVisible] = useState(false);

  React.useEffect(() => {
    const update = () => setVisible(window.scrollY > 320);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  if (!visible) return null;
  return (
    <button className="back-to-top" type="button" aria-label="Наверх" title="Наверх"
      onClick={() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
        document.querySelector<HTMLElement>('.city-brand')?.focus({ preventScroll: true });
      }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20V4m-7 7 7-7 7 7" />
      </svg>
    </button>
  );
}

export default App;
