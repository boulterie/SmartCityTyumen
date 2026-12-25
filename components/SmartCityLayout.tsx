
import React, { useState } from 'react';
import { ManagementCouncilPage } from './ManagementCouncilPage';
import { WorkingCommitteePage } from './WorkingCommitteePage';
import { MonitoringGroupPage } from './MonitoringGroupPage';

export const SmartCityLayout: React.FC<{start:string}> = ({start}) => {
  const [activeTab, setActiveTab] = useState<'council' | 'committee' | 'monitoring'>(start==='committee'||start==='monitoring'?start:'council');

  return (
    <div className="animate-in fade-in ">
      {/* Sub Navigation */}
      <div id="assistant-tabs" className="section-tabs">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setActiveTab('council')}
            className="city-chip" aria-pressed={activeTab === 'council'}
          >
            Совет умного города
          </button>
          <button
            onClick={() => setActiveTab('committee')}
            className="city-chip" aria-pressed={activeTab === 'committee'}
          >
            Рабочий комитет
          </button>
          <button
            onClick={() => setActiveTab('monitoring')}
            className="city-chip" aria-pressed={activeTab === 'monitoring'}
          >
            Мониторинговая группа
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-[60vh]">
        {activeTab === 'council' && <ManagementCouncilPage />}
        {activeTab === 'committee' && <WorkingCommitteePage />}
        {activeTab === 'monitoring' && <MonitoringGroupPage />}
      </div>
    </div>
  );
};
