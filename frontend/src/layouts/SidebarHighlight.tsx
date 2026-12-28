import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

// The grey bar behind the current page in the sidebar. It glides to the new item instead of jumping
export const SidebarHighlight = ({ path }: { path: string }) => {
  const bar = useRef<HTMLDivElement>(null);
  const placed = useRef(false);

  useGSAP(
    () => {
      const item = bar.current?.parentElement?.querySelector<HTMLElement>('[aria-current="page"] button');
      if (!item) return;
      const position = { y: item.offsetTop, height: item.offsetHeight, opacity: 1 };
      const still = !placed.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.to(bar.current, { ...position, duration: still ? 0 : 0.45, ease: 'power3.out', overwrite: true });
      placed.current = true;
    },
    { dependencies: [path] }
  );

  return <div ref={bar} aria-hidden="true" className="absolute top-0 inset-x-4 -z-10 rounded-md bg-secondary opacity-0" />;
};
