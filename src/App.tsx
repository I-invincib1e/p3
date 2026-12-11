import { Suspense } from 'react';
import { PageTransition, PageReady } from '@/components/layout/PageTransition';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QualityProvider } from '@/lib/quality';
import { BusProvider } from '@/lib/bus';
import { AchievementsProvider } from '@/lib/achievements';
import { SoundProvider } from '@/lib/sound';
import { lazyNamed } from '@/lib/lazy';
import { TerminalProvider } from '@/components/ui/Terminal';
import { BackgroundCanvas } from '@/gfx/BackgroundCanvas';
import { Cursor } from '@/components/layout/Cursor';
import { Navbar } from '@/components/layout/Navbar';
import { FloatingDock } from '@/components/layout/FloatingDock';
import { Footer } from '@/components/layout/Footer';
import { AppErrorBoundary, RouteErrorBoundary } from '@/components/layout/ErrorBoundaries';
import { RouteLoader } from '@/components/ui/RouteLoader';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const AboutPage = lazyNamed(() => import('@/pages/AboutPage'), 'AboutPage');
const WorkPage = lazyNamed(() => import('@/pages/WorkPage'), 'WorkPage');
const WorkflowsPage = lazyNamed(() => import('@/pages/WorkflowsPage'), 'WorkflowsPage');
const DesignSystemPage = lazyNamed(() => import('@/pages/DesignSystemPage'), 'DesignSystemPage');
const ContactPage = lazyNamed(() => import('@/pages/ContactPage'), 'ContactPage');
const LabOverviewPage = lazyNamed(() => import('@/pages/LabOverviewPage'), 'LabOverviewPage');
const Laboratory = lazyNamed(() => import('@/components/sections/Laboratory'), 'Laboratory');
const MentalOS = lazyNamed(() => import('@/components/sections/MentalOS'), 'MentalOS');
const LabPage = lazyNamed(() => import('@/pages/LabPage'), 'LabPage');
const ProjectPage = lazyNamed(() => import('@/pages/ProjectPage'), 'ProjectPage');

try {
  if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
} catch {
  // Ignore SecurityError in restricted iframe sandboxes
}

function AppShell() {
  const { pathname } = useLocation();
  const isLab = pathname === '/lab/interfaces';

  return (
    <TerminalProvider>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-platinum px-4 py-2 text-sm text-obsidian transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <BackgroundCanvas />
      <div className="grain" aria-hidden />
      <Cursor />
      <Navbar />
      <PageTransition>{(displayed, ready) => <RouteErrorBoundary key={displayed.pathname} resetKey={displayed.pathname} onChunkRetry={() => window.location.reload()}>
        <Suspense fallback={<RouteLoader label="Entering route" />}>
          <PageReady onReady={ready} />
          <Routes location={displayed}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/workflows" element={<Navigate to="/lab/ai" replace />} />
            <Route path="/lab/ai" element={<WorkflowsPage />} />
            <Route path="/design-system" element={<Navigate to="/lab/design-system" replace />} />
            <Route path="/lab/design-system" element={<DesignSystemPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/lab" element={<LabOverviewPage />} />
            <Route path="/lab/interfaces" element={<LabPage />} />
            <Route path="/lab/experiments" element={<main id="main" className="relative z-10 pt-24"><Link to="/lab" className="ml-5 inline-flex py-4 text-platinum">← LAB overview</Link><Laboratory /></main>} />
            <Route path="/lab/mental-os" element={<main id="main" className="relative z-10 pt-24"><Link to="/lab" className="ml-5 inline-flex py-4 text-platinum">← LAB overview</Link><MentalOS /></main>} />
            <Route path="/projects" element={<Navigate to="/work" replace />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>}</PageTransition>
      {!isLab && <Footer />}
      <FloatingDock />
    </TerminalProvider>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <QualityProvider>
        <BusProvider>
          <AchievementsProvider>
            <SoundProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </SoundProvider>
          </AchievementsProvider>
        </BusProvider>
      </QualityProvider>
    </AppErrorBoundary>
  );
}
