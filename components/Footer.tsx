
import React from 'react';
import { FOOTER_LINKS } from '../constants';

export const Footer: React.FC = () => {
  return (
    <footer className="city-footer">
      <div className="city-width">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-20">
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-bold text-mist mb-6 text-xs ">{title}</h4>
              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-paper/70 hover:text-sun text-sm transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-paper/10 pt-10 flex flex-col md:flex-row justify-between items-center text-xs text-mist font-bold">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 mb-8 md:mb-0">
            <p>© Smart City Tyumen, 2025</p>
            <a href="#" className="hover:text-paper transition-colors">Политика конфиденциальности</a>
            <a href="#" className="hover:text-paper transition-colors">Сообщить о нарушениях: +7-111-111-11-11</a>
            <a href="#" className="hover:text-paper transition-colors">Написать нам</a>
          </div>
          <div className="flex items-center space-x-4">
             <a href="#" className="hover:grayscale-0 transition-colors"><img src={import.meta.env.BASE_URL+'design/imgIcon.svg'} alt="VK" /></a>
             <a href="#" className="hover:grayscale-0 transition-colors"><img src={import.meta.env.BASE_URL+'design/imgArtboard.svg'} alt="TG" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};
