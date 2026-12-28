import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FileText, Pause, Play, Search } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = ['Reads your file', 'Writes the notes', 'Makes flashcards', 'Finds the answer'];
const LINES = [62, 100, 94, 98, 71, 0, 100, 90, 97, 83, 0, 95, 100, 58];
const POINTS = [
  'Light reactions happen in the thylakoid',
  'The Calvin cycle builds glucose in the stroma',
  'Oxygen comes from splitting water',
];

// A looping picture of what the app does with an uploaded file
export const ReadingScene = () => {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const scene = root.current!;
        const find = (selector: string) => scene.querySelector<HTMLElement>(selector)!;
        const center = (el: HTMLElement) => {
          const a = scene.getBoundingClientRect();
          const b = el.getBoundingClientRect();
          return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2 };
        };
        const activate = (step: number, at: number) => {
          tl.to('.scene-step', { opacity: 0.4, duration: 0.3 }, at);
          tl.to(`.scene-step-${step}`, { opacity: 1, duration: 0.3 }, at);
        };

        // repeatRefresh measures positions again on every loop, so it stays right after a resize
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4, repeatRefresh: true, defaults: { ease: 'power2.out' } });
        timeline.current = tl;

        tl.set('.scene-point', { opacity: 0, x: -14 }, 0)
          .set('.scene-line', { opacity: 0.35 }, 0)
          .set('.scene-flash', { opacity: 0.35, rotationY: 0 }, 0)
          .set('.scene-query', { clipPath: 'inset(0 100% 0 0)' }, 0)
          .set('.scene-result', { opacity: 0, y: 8 }, 0)
          .set('.scene-mark', { scaleX: 0 }, 0)
          .set('.scene-chip', { opacity: 0 }, 0);

        // 1. Read the page
        activate(0, 0);
        tl.fromTo('.scene-beam', { top: '0%', opacity: 0 }, { top: '100%', duration: 2.4, ease: 'none' }, 0.2)
          .to('.scene-beam', { opacity: 1, duration: 0.2 }, 0.2)
          .to('.scene-beam', { opacity: 0, duration: 0.3 }, 2.4)
          .to('.scene-line', { opacity: 1, duration: 0.35, stagger: 2.2 / LINES.length }, 0.25);

        // 2. Lines leave the page and become notes
        const doc = find('.scene-doc');
        const notes = find('.scene-notes');
        gsap.utils.toArray<HTMLElement>('.scene-chip').forEach((chip, i) => {
          const at = 0.8 + i * 0.28;
          tl.fromTo(
            chip,
            { x: () => center(doc).x - 30, y: () => center(doc).y - 70 + i * 22, scaleX: 1 },
            { x: () => center(notes).x - 30, y: () => center(notes).y - 40 + (i % 3) * 34, scaleX: 0.5, duration: 1.1, ease: 'power2.inOut', immediateRender: false },
            at
          )
            .to(chip, { opacity: 1, duration: 0.2 }, at)
            .to(chip, { opacity: 0, duration: 0.3 }, at + 0.85);
        });
        activate(1, 1.7);
        tl.to('.scene-point', { opacity: 1, x: 0, duration: 0.5, stagger: 0.4 }, 1.8);

        // 3. A flashcard turns over
        activate(2, 3.5);
        tl.to('.scene-flash', { opacity: 1, duration: 0.4 }, 3.5)
          .to('.scene-flash', { rotationY: 180, duration: 0.8, ease: 'power2.inOut' }, 4.4);

        // 4. A question finds its passage
        activate(3, 5.9);
        tl.to('.scene-query', { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'steps(18)' }, 5.9)
          .to('.scene-result', { opacity: 1, y: 0, duration: 0.45 }, 7.1)
          .to('.scene-mark', { scaleX: 1, duration: 0.6 }, 7.4);

        // Fade back to the start
        tl.to('.scene-point, .scene-result', { opacity: 0, duration: 0.5 }, 9.8)
          .to('.scene-line, .scene-flash', { opacity: 0.35, duration: 0.5 }, 9.8)
          .to('.scene-query', { clipPath: 'inset(0 100% 0 0)', duration: 0.4 }, 9.8);

        // Runs only while it is on screen
        ScrollTrigger.create({
          trigger: scene,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive }) => tl.paused(!isActive || pausedRef.current),
        });
        return () => {
          timeline.current = null;
        };
      });
    },
    { scope: root }
  );

  const togglePause = () => {
    pausedRef.current = !paused;
    setPaused(!paused);
    timeline.current?.paused(!paused);
  };

  return (
    <div ref={root} className="relative rounded-3xl border border-white/10 bg-zinc-950 overflow-hidden">
      <div className="grid md:grid-cols-[220px_1fr] lg:grid-cols-[260px_1fr] gap-8 md:gap-12 lg:gap-20 p-5 sm:p-8 lg:p-12">
        {/* The uploaded page */}
        <div className="scene-doc relative w-full max-w-[260px] mx-auto self-center rounded-xl border border-white/10 bg-zinc-800/70 p-5 overflow-hidden">
          <p className="flex items-center gap-2 text-xs font-medium text-zinc-300 mb-5">
            <FileText className="w-4 h-4 text-zinc-400" />
            Biology Chapter 4.pdf
          </p>
          {LINES.map((width, i) => (
            <div key={i} className="scene-line h-1.5 mb-2.5 rounded-full bg-zinc-500" style={{ width: `${width}%` }} />
          ))}
          <div className="scene-beam absolute inset-x-0 h-14 -translate-y-full opacity-0 bg-gradient-to-t from-white/20 to-transparent border-b border-white/60" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="scene-notes sm:row-span-2 rounded-2xl border border-white/10 bg-zinc-900 p-5 md:p-6">
            <h3 className="text-lg font-semibold text-white">Photosynthesis</h3>
            <p className="text-sm font-medium text-zinc-400 mt-4 mb-3">Key points</p>
            <ul className="space-y-3 text-sm text-zinc-200">
              {POINTS.map((point) => (
                <li key={point} className="scene-point flex gap-3">
                  <span className="mt-2 w-1 h-1 rounded-full bg-zinc-400 flex-shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="perspective-1000 h-32">
            <div className="scene-flash relative w-full h-full transform-style-preserve-3d">
              <div className="absolute inset-0 backface-hidden rounded-2xl border border-white/10 bg-zinc-900 p-5 flex items-center justify-center text-center text-sm font-medium text-white">
                Where does the Calvin cycle happen?
              </div>
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-white/30 bg-zinc-200 p-5 flex items-center justify-center text-center text-sm font-semibold text-zinc-900">
                In the stroma of the chloroplast
              </div>
            </div>
          </div>

          <div className="h-32 rounded-2xl border border-white/10 bg-zinc-900 p-4 text-sm">
            <p className="flex items-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-zinc-200">
              <Search className="w-4 h-4 text-zinc-400 flex-shrink-0" />
              <span className="scene-query whitespace-nowrap">what makes oxygen?</span>
            </p>
            <p className="scene-result mt-3 px-1 text-zinc-400">
              …it is released by{' '}
              <span className="relative inline-block text-white">
                <span className="scene-mark absolute inset-0 -mx-0.5 rounded bg-white/20 origin-left" />
                <span className="relative">splitting water</span>
              </span>
              , not from…
            </p>
          </div>
        </div>
      </div>

      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} aria-hidden="true" className="scene-chip absolute left-0 top-0 w-14 h-1.5 rounded-full bg-zinc-300 opacity-0 pointer-events-none" />
      ))}

      <div className="flex items-center gap-4 border-t border-white/10 px-5 sm:px-8 lg:px-12 py-4">
        <ol className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm font-medium text-white">
          {STEPS.map((step, i) => (
            <li key={step} className={`scene-step scene-step-${i}`}>{step}</li>
          ))}
        </ol>
        <button
          onClick={togglePause}
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          className="motion-reduce:hidden flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full border border-white/10 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
