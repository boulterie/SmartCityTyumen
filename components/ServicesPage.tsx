import React from 'react';
import './ServicesPage.css';

export const resources = [
  { title: 'Правительство Российской\nФедерации', logo: 'design/imgImage39.png', width: 70, height: 75, href: 'http://government.ru/' },
  { title: 'Правительство Тюменской\nобласти', logo: 'design/imgImage38.png', width: 78, height: 70, href: 'https://admtyumen.ru/' },
  { title: 'Администрация\nгорода Тюмени', logo: 'design/imgImage40.png', width: 100, height: 69, href: 'https://www.tyumen-city.ru/' },
  { title: 'Тюменская городская Дума', logo: 'design/imgImage38.png', width: 78, height: 70, href: 'https://duma.tyumen-city.ru/' },
  { title: 'Тюмень наш дом', logo: 'services/Image27.png', href: 'https://dom.tyumen-city.ru/' },
  { title: 'Моя школа', logo: 'services/Image28.png', href: 'https://school.72to.ru/' },
  { title: 'Мой терапевт 72', logo: 'services/Image29.png', href: 'https://mintrocket.ru/projects/mytherapist' },
  { title: 'Портал цифровых\nсервисов', logo: 'services/Component3.svg', width: 72, height: 80, href: 'https://info.agt72.ru/' },
  { title: 'Портал услуг\nгорода Тюмени', logo: 'services/Image35.png', width: 202, height: 39, href: 'https://uslugi.admtyumen.ru/' },
  { title: 'Портал\n«Я решаю»', logo: 'services/Image33.png', href: 'https://dom.tyumen-city.ru/ir' },
];

export const ServicesPage: React.FC = () => (
  <main className="services-page" aria-labelledby="services-title">
    <h1 id="services-title">Цифровые сервисы Тюмени</h1>
    <div className="service-directory">
      {resources.map(({ title, logo, width = 73, height = 73, href }) => (
        <a key={href} href={href} className="service-tile" target="_blank" rel="noopener noreferrer">
          <span className="service-logo">
            <img src={import.meta.env.BASE_URL + logo} alt="" width={width} height={height}
              className={width === 73 ? 'app-icon' : undefined} />
          </span>
          <span>{title}</span>
        </a>
      ))}
    </div>
  </main>
);

