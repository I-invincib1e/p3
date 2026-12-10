import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearHomeScroll, saveHomeScroll, scrollToSection } from '@/lib/scroll';

export function useGoSection() {
  const location = useLocation();
  const navigate = useNavigate();
  return useCallback(
    (id: string) => {
      if (location.pathname === '/') {
        if (id === 'hero') window.scrollTo({ top: 0, behavior: 'smooth' });
        else scrollToSection(id);
        history.replaceState(null, '', id === 'hero' ? '/' : `/#${id}`);
      } else {
        clearHomeScroll();
        navigate(id === 'hero' ? '/' : `/#${id}`);
      }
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
