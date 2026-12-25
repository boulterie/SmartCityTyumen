
import React from 'react';

export const DevelopmentDecisionBanner: React.FC<{onOpen: () => void}> = ({onOpen}) => {
  return (
    <section className="py-12">
      <div className="city-banner relative overflow-hidden rounded-none group ">
        <img 
          src={import.meta.env.BASE_URL+'design/city-hall.png'} 
          alt="Тюмень" 
          className="absolute inset-0 w-full h-full object-cover transition-transform "
        />
        {/* Затемнение для читаемости текста */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent transition-colors"></div>
        
        <div className="absolute inset-0 p-8 md:p-16 flex flex-col md:flex-row justify-between items-start md:items-end">
          <h2 className="text-paper text-3xl md:text-5xl font-bold max-w-2xl leading-tight">
            Кто решает, как развивается Тюмень?
          </h2>
          
          <div className="mt-8 md:mt-0 flex items-center space-x-3 text-paper group/btn">
            <button onClick={onOpen} className="text-lg font-bold border-b border-paper/30 group-hover/btn:border-paper transition-colors">Перейти</button>
            <svg className="w-6 h-6 transform group-hover/btn:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
