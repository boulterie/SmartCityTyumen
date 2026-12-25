import React from 'react';
import { NewsSection } from './NewsSection';
import { CityRankings } from './CityRankings';
import { ProjectsSection } from './ProjectsSection';
import { InitiativeBanner } from './InitiativeBanner';
import { DevelopmentDecisionBanner } from './DevelopmentDecisionBanner';

export function CityHome({ navigate }: { navigate: (page: string) => void }) {
  return (
    <main className="city-home">
      <NewsSection isFullPage={false} limit={4} onNavigate={navigate} />
      <DevelopmentDecisionBanner onOpen={() => navigate('management')} />
      <CityRankings />
      <ProjectsSection />
      <InitiativeBanner />
    </main>
  );
}
