import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useCms } from './context/CmsContext';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { FloatingEnvelope } from './components/FloatingEnvelope';
import { AwwwardsBadge } from './components/AwwwardsBadge';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { AboutPage } from './pages/AboutPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { BRollPage } from './pages/BRollPage';
import { ProductHuntPage } from './pages/ProductHuntPage';
import { FossBoothPage } from './pages/FossBoothPage';
import { EmailDripPage } from './pages/EmailDripPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminDashboard } from './admin/AdminDashboard';

const ScrollManager: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const { isPreview, refreshPublished } = useCms();
  const isAdminRoute = pathname.startsWith('/admin');
  const [preloaderDone, setPreloaderDone] = useState(false);

  useEffect(() => {
    if (!isAdminRoute && !isPreview) {
      void refreshPublished();
    }
  }, [pathname, isAdminRoute, isPreview, refreshPublished]);

  return (
    <>
      <ScrollManager />
      {!isAdminRoute && (
        <>
          <a href="#content" className="skip-link">
            Skip to main content
          </a>

          {!preloaderDone && !isPreview && (
            <Preloader onDone={() => setPreloaderDone(true)} />
          )}

          <CustomCursor />
          <Navbar />
          <AwwwardsBadge />
          <FloatingEnvelope />
        </>
      )}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/b-roll" element={<BRollPage />} />
        <Route path="/creative-direction/product-hunt" element={<ProductHuntPage />} />
        <Route
          path="/creative-direction/bring-whimsy-and-visitors-to-a-very-B2B-booth"
          element={<FossBoothPage />}
        />
        <Route path="/email-marketing/comic-strip-in-a-drip" element={<EmailDripPage />} />

        {/* Protected Admin CMS Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/*" element={<AdminDashboard />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
};

export const App: React.FC = () => (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <AppShell />
  </BrowserRouter>
);

export default App;
