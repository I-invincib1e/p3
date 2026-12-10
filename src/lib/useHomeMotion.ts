import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

export function useHomeMotion(ref: RefObject<HTMLElement>) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      ref.current!.querySelectorAll('[data-animate]').forEach((element) => {
        gsap.fromTo(element, { y: 32 }, { y: 0, ease: 'none', scrollTrigger: { trigger: element, start: 'top 94%', end: 'top 65%', scrub: 0.5 } });
      });
      ref.current!.querySelectorAll('section h2').forEach((element) => {
        gsap.fromTo(element, { clipPath: 'inset(0 0 15% 0)', x: -12 }, { clipPath: 'inset(0 0 0% 0)', x: 0, ease: 'none', scrollTrigger: { trigger: element, start: 'top 95%', end: 'top 65%', scrub: 0.6 } });
      });
      gsap.to('.hero-field', { y: -56, scaleX: 1.12, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.7 } });
      gsap.fromTo('.home-scroll-line', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: true } });
      ref.current!.querySelectorAll('[data-work-image]').forEach((element) => {
        gsap.fromTo(element, { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
    }, ref);
    return () => ctx.revert();
  }, [ref, reduced]);
}
