import { Component, Suspense, lazy, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QualityProvider } from '@/lib/quality';
import { BusProvider } from '@/lib/bus';
import { AchievementsProvider } from '@/lib/achievements';
import { SoundProvider } from '@/lib/sound';
import { TerminalProvider } from '@/components/ui/Terminal';
import { BackgroundCanvas } from '@/gfx/BackgroundCanvas';
import { Cursor } from '@/components/layout/Cursor';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SettingsDock } from '@/components/layout/SettingsDock';
import { RouteLoader } from '@/components/ui/RouteLoader';
import { HomePage } from '@/pages/HomePage';

const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const WorkPage = lazy(() => import('@/pages/WorkPage').then((m) => ({ default: m.WorkPage })));
const WorkflowsPage = lazy(() => import('@/pages/WorkflowsPage').then((m) => ({ default: m.WorkflowsPage })));
const DesignSystemPage = lazy(() => import('@/pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })));
const ContactPage = lazy(() => import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LabPage = lazy(() => import('@/pages/LabPage').then((m) => ({ default: m.LabPage })));
const ProjectPage = lazy(() => import('@/pages/ProjectPage').then((m) => ({ default: m.ProjectPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="flex min-h-[100svh] flex-col items-center justify-center bg-obsidian px-6 text-center text-platinum">
          <p className="eyebrow">Recovery mode</p>
          <h1 className="mt-4 font-display text-4xl md:text-5xl">Something interrupted the render.</h1>
          <p className="mt-4 max-w-md text-sm text-platinum-muted">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-8 border border-white/20 px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-platinum transition-colors hover:border-white/50"
          >
            Reload experience
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { pathname } = useLocation();
  const isLab = pathname === '/lab';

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
      <Suspense fallback={<RouteLoader label="Entering route" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/workflows" element={<WorkflowsPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/lab" element={<LabPage />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      {!isLab && <Footer />}
      {!isLab && <SettingsDock />}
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
