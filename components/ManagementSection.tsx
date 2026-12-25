
import React, { useState } from 'react';
import { MANAGEMENT_STEPS } from '../constants';
import { ManagementStep } from '../types';
import { InitiativeModal } from './InitiativeModal';

const StepCard: React.FC<{ step: ManagementStep; onOpen: () => void }> = ({ step, onOpen }) => (
  <div className="step-card bg-panel flex flex-col h-full">
    <div className="flex-grow">
      <h3 className="text-2xl font-bold mb-4 text-paper">{step.title}</h3>
      <p className="text-mist mb-8 text-sm leading-relaxed">{step.description}</p>
      
      <div className="step-stats">
        <div>
          <p className="font-bold text-2xl text-sun">{step.stat1_val}</p>
          <p className="text-mist text-xs ">{step.stat1_desc}</p>
        </div>
        <div>
          <p className="font-bold text-2xl text-sun">{step.stat2_val}</p>
          <p className="text-mist text-xs ">{step.stat2_desc}</p>
        </div>
      </div>
    </div>
    
    <button 
      onClick={onOpen}
      className="city-action"
    >
      {step.buttonText}
    </button>
  </div>
);

export const ManagementSection: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section className="py-12">
      <h2 className="mb-12">Управляем городом вместе</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {MANAGEMENT_STEPS.map((step) => (
          <StepCard key={step.id} step={step} onOpen={() => setIsModalOpen(true)} />
        ))}
      </div>
      <InitiativeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  );
};
