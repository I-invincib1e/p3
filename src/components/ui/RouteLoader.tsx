export function RouteLoader({ label = 'Loading view' }: { label?: string }) {
  return (
    <main className="relative z-10 flex min-h-[82svh] flex-col items-center justify-center px-6 py-24 text-center" aria-busy="true" aria-live="polite">
      <div className="relative flex h-14 w-14 items-center justify-center" aria-hidden>
        <span
          className="absolute inset-0 rounded-full border border-white/[0.12] border-t-violet-300/80"
          style={{ animation: 'planet-spin 1.4s linear infinite' }}
        />
        <span className="h-1.5 w-1.5 rounded-full bg-platinum/80" />
      </div>
      <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.26em] text-platinum-muted">{label}</p>
    </main>
  );
}
