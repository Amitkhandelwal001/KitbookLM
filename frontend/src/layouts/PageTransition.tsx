import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { revealElements } from '@/hooks/useReveal';

// Animates a page in when it opens. `fadeOnly` is for pages with a canvas, which must not be moved while they measure themselves
export const PageTransition = ({ fadeOnly, children }: { fadeOnly: boolean; children: ReactNode }) => {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const page = root.current?.firstElementChild;
    if (!page) return;
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      if (fadeOnly) gsap.from(page, { opacity: 0, duration: 0.5, ease: 'power2.out', clearProps: 'opacity' });
      else revealElements(page.children, 20);
    });
  });

  // `contents` keeps this wrapper out of the layout
  return <div ref={root} className="contents">{children}</div>;
};
