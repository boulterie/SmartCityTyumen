import React from 'react';

const design = import.meta.env.BASE_URL + 'design/';

export const InitiativeBanner: React.FC = () => (
  <section className="py-12" aria-label="Благотворительный счёт Победа">
    <div className="victory-banner">
      <div className="victory-message">
        <strong>Твой вклад в Победу!</strong>
        <p>Поддержите ветеранов Великой Отечественной войны и действующих военнослужащих, сделав пожертвование через мобильное приложение вашего банка или посетив ближайшее отделение</p>
      </div>
      <img className="victory-qr" src={design + 'victory-qr.svg'} alt="QR-код для пожертвования" />
      <div className="victory-logo">
        <img src={design + 'victory-plane.svg'} alt="" />
        <img src={design + 'victory-title.svg'} alt="Победа" />
        <img src={design + 'victory-caption.svg'} alt="Благотворительный счёт" />
      </div>
    </div>
  </section>
);
