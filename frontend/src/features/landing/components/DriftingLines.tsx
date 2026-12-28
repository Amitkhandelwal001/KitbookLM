import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

// Widths of the "text lines" in each column, in percent
const COLUMNS = [
  [92, 78, 85, 40, 0, 96, 70, 88, 62, 0, 80, 94, 55],
  [70, 95, 82, 90, 35, 0, 88, 76, 97, 50, 0, 84, 66],
  [88, 60, 0, 94, 81, 72, 90, 45, 0, 78, 92, 86, 38],
  [96, 84, 73, 0, 90, 58, 0, 95, 80, 87, 64, 42, 0],
  [75, 90, 48, 0, 86, 93, 79, 68, 0, 91, 83, 52, 0],
];

// Columns of text lines that drift slowly forever, like pages being read. Decoration only
export const DriftingLines = ({ className = '' }: { className?: string }) => {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.drift-column').forEach((column, i) => {
          // Every column holds its lines twice, so moving by half its height loops without a jump
          const up = i % 2 === 0;
          gsap.fromTo(
            column,
            { yPercent: up ? 0 : -50 },
            { yPercent: up ? -50 : 0, duration: 36 + i * 7, ease: 'none', repeat: -1 }
          );
        });
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} aria-hidden="true" className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <div className="absolute inset-x-0 top-0 grid grid-cols-3 md:grid-cols-5 gap-8 md:gap-14 px-6">
        {COLUMNS.map((widths, i) => (
          <div key={i} className={`drift-column ${i > 2 ? 'hidden md:block' : ''}`}>
            {[...widths, ...widths, ...widths, ...widths].map((width, j) => (
              <div key={j} className="h-2 mb-5 rounded-full bg-white/[0.07]" style={{ width: `${width}%` }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
