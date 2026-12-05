import { BrowserRouter, Route, Routes } from 'react-router-dom';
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
import { HomePage } from '@/pages/HomePage';
import { ProjectPage } from '@/pages/ProjectPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

export default function App() {
  return (
    <QualityProvider>
      <BusProvider>
        <AchievementsProvider>
          <SoundProvider>
            <BrowserRouter>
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
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/projects/:slug" element={<ProjectPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
                <Footer />
                <SettingsDock />
              </TerminalProvider>
            </BrowserRouter>
          </SoundProvider>
        </AchievementsProvider>
      </BusProvider>
    </QualityProvider>
  );
}
