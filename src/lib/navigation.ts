import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearHomeScroll, saveHomeScroll, scrollToSection } from '@/lib/scroll';

const SECTION_ROUTE_MAP: Record<string, { path: string; hash?: string }> = {
  hero: { path: '/' },
  highlights: { path: '/', hash: 'highlights' },
  about: { path: '/about' },
  experience: { path: '/about', hash: 'experience' },
  work: { path: '/work' },
  arsenal: { path: '/work', hash: 'arsenal' },
  workflows: { path: '/workflows' },
  laboratory: { path: '/workflows', hash: 'laboratory' },
  'design-system': { path: '/design-system' },
  helios: { path: '/design-system' },
  lab: { path: '/lab' },
  contact: { path: '/contact' },
};

export function useGoSection() {
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(
    (id: string) => {
      const target = SECTION_ROUTE_MAP[id];
      if (!target) {
        if (location.pathname === '/') {
          scrollToSection(id);
        } else {
          clearHomeScroll();
          navigate(`/#${id}`);
        }
        return;
      }

      if (location.pathname === target.path) {
        if (target.hash) {
          scrollToSection(target.hash);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      clearHomeScroll();
      navigate(target.hash ? `${target.path}#${target.hash}` : target.path);
    },
    [location.pathname, navigate],
  );
}

export function useOpenProjectPage() {
  const location = useLocation();
  const navigate = useNavigate();
  return useCallback(
    (slug: string) => {
      if (location.pathname === '/') saveHomeScroll();
      navigate(`/projects/${slug}`);
    },
    [location.pathname, navigate],
  );
}
