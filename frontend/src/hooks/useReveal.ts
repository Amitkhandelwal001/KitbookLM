import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

// Slides elements in one after another. CSS transitions are paused meanwhile, or both would fight over the same styles
export const revealElements = (elements: gsap.TweenTarget, distance = 16) => {
  gsap.set(elements, { transition: 'none' });
  gsap.from(elements, {
    opacity: 0,
    y: distance,
    duration: 0.5,
    ease: 'power3.out',
    stagger: { amount: 0.35 },
    clearProps: 'opacity,transform,transition',
  });
};

// The children of the returned ref slide in when it appears, and again whenever `dependencies` change
export const useReveal = <T extends HTMLElement>(dependencies: unknown[] = []) => {
  const ref = useRef<T>(null);

  useGSAP(
    () => {
      const children = ref.current?.children;
      if (!children?.length) return;
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => revealElements(children));
    },
    { dependencies }
  );

  return ref;
};
