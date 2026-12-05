import { person } from '@/config/site';
import { useTerminal } from '@/components/ui/Terminal';

export function Footer() {
  const { setOpen } = useTerminal();

  return (
    <footer className="relative z-10 px-5 pb-20 pt-10 md:px-10 md:pb-10">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        <p>
          © {new Date().getFullYear()} {person.name}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-2 py-1 opacity-40 transition-opacity duration-500 hover:opacity-100 focus-visible:opacity-100"
          aria-label="Open the terminal"
        >
          ~
        </button>
      </div>
    </footer>
  );
}
