import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { person } from '@/config/site';
import { useDocumentMeta } from '@/lib/meta';

export function NotFoundPage() {
  useDocumentMeta(`Signal lost — ${person.name}`, 'This page drifted beyond the event horizon.');
  return (
    <main id="main" className="page-enter relative z-10 flex min-h-[100svh] flex-col justify-center px-5 md:px-10">
      <div className="mx-auto w-full max-w-[1440px]">
        <p className="eyebrow mb-6">Error 404 · signal lost</p>
        <h1 className="font-display text-6xl leading-[0.95] tracking-tight text-platinum md:text-8xl">
          This coordinate is <em className="iridescent-text">empty space</em>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-platinum-muted">
          Whatever was here drifted past the event horizon — or never existed. Even the terminal can’t find it.
        </p>
        <Link to="/" className="link-grow mt-10 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-platinum hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Return to known space
        </Link>
      </div>
    </main>
  );
}
