import React, { useEffect } from 'react';
import { CorkboardSection } from '../components/about/CorkboardSection';
import { DotsBridgeSection } from '../components/about/DotsBridgeSection';
import { FilmsAccordion } from '../components/about/FilmsAccordion';
import { QuotesProse } from '../components/about/QuotesProse';
import { VideoHero } from '../components/about/VideoHero';
import { SubpageFooter } from '../components/Footer';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    document.title = 'about — prince';
  }, []);

  return (
    <main id="about-page" className="about-page">
      <VideoHero />
      <DotsBridgeSection />
      <CorkboardSection />
      <FilmsAccordion />
      <QuotesProse />
      <SubpageFooter />
    </main>
  );
};
