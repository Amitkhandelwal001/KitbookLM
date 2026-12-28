import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Check, ChevronDown, Compass, Share2, Upload, Video } from 'lucide-react';
import { AuthCard, type AuthMode } from '../components/AuthCard';
import { DriftingLines } from '../components/DriftingLines';
import { ReadingScene } from '../components/ReadingScene';
import notesImage from '@/assets/landing/notes.webp';
import chatImage from '@/assets/landing/chat.webp';
import whiteboardImage from '@/assets/landing/whiteboard.webp';
import calendarImage from '@/assets/landing/calendar.webp';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REPO_URL = 'https://github.com/Amitkhandelwal001/KitbookLM';
const HEADLINE = 'Upload your study material. Get notes, flashcards and answers.';

const NAV = [
  { href: '#features', label: 'Features' },
  { href: '#limits', label: 'Limits' },
  { href: '#technology', label: 'Technology' },
  { href: '#questions', label: 'Questions' },
];

const FEATURES = [
  {
    title: 'Notes written from your own files',
    text: 'Pick a document, choose the sections you want, and KitbookLM writes them from what is in the file.',
    points: ['Summary and key points', 'Examples and interview questions', 'Revision notes and a cheat sheet', 'A set of 10 flashcards to flip through'],
    image: notesImage,
    alt: 'Study notes on photosynthesis with a summary, key points and a comparison table',
  },
  {
    title: 'An AI chat that remembers',
    text: 'Ask it to explain a topic, fix some code or plan your revision. Every conversation is saved, so you can come back and carry on.',
    points: ['Powered by GPT-4o mini', 'Follows the latest messages in a conversation', 'Formatted answers with lists and code'],
    image: chatImage,
    alt: 'AI chat explaining why the sky is blue, next to a list of saved conversations',
  },
  {
    title: 'A whiteboard for working things out',
    text: 'Draw the diagram instead of describing it. Save as many boards as you like and open them again later.',
    points: ['Shapes, arrows, text and a pen', 'Drop pictures onto the board', 'Download a board as PNG or SVG'],
    image: whiteboardImage,
    alt: 'Whiteboard with a hand-drawn diagram of photosynthesis',
  },
  {
    title: 'A calendar for your study plan',
    text: 'Click a day to add what you plan to study, give it a colour, and see the whole month at a glance.',
    points: ['Colour-coded activities', 'Notes on every activity', 'A list of everything planned this month'],
    image: calendarImage,
    alt: 'Monthly calendar with colour-coded study activities',
  },
];

const MORE = [
  { icon: Upload, title: 'Uploads', text: 'PDF, DOCX, TXT, Markdown, CSV and images, kept together in one library. If a file has no readable text, you are told straight away.' },
  { icon: Video, title: 'Video highlights', text: 'Paste a YouTube link and get 5 to 10 key moments, each with a timestamp you can jump to. The video needs captions.' },
  { icon: Compass, title: 'Search by meaning', text: 'Ask a question and find the passages that answer it across all your documents, even when the words are different.' },
  { icon: Share2, title: 'Document map', text: 'See everything you have uploaded on one interactive graph, coloured by type of file.' },
];

const LIMITS = [
  ['AI chat', '50 messages a day'],
  ['Video highlights', '10 videos a day'],
  ['Notes and flashcards', 'No daily limit'],
  ['Size of one file', 'Up to 10 MB'],
  ['Storage', '100 MB'],
  ['Saved chats and whiteboards', 'No limit'],
];

const PIPELINE = [
  ['Reading files', 'Text is taken out of the upload and split into overlapping passages of about 1,000 characters.'],
  ['Search', 'Each passage becomes a vector with text-embedding-3-small and is stored in Qdrant, so a search matches meaning and not only words.'],
  ['Writing', 'GPT-4o mini writes the notes from the passages of the file you picked. Flashcards come back as structured data.'],
  ['Accounts', 'Better Auth handles Google and email login. Passwords are hashed with bcrypt and sessions live in HttpOnly cookies.'],
  ['Protection', 'Login attempts are rate limited, uploads are checked for type and size, and files open through links that expire in five minutes.'],
];

const STACK = [
  ['Frontend', 'React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, GSAP, Excalidraw'],
  ['Backend', 'Node.js, Express 5, Prisma, Better Auth, Zod'],
  ['Data', 'PostgreSQL on Neon, Qdrant, Cloudinary'],
  ['AI', 'OpenAI GPT-4o mini, text-embedding-3-small'],
];

const QUESTIONS = [
  ['Can it read scanned or handwritten pages?', 'Not yet. You can store and view them, but notes and search need a file with real text in it. A PDF exported from Word or a website works well.'],
  ['Can other people see my files?', 'No. Your documents, notes, chats and whiteboards belong to your account and are only shown to you after you log in. The text of a file is sent to OpenAI to write notes from it.'],
  ['How accurate are the notes?', 'They are written by an AI from your file, so they are a strong starting point, but check important facts against the original.'],
  ['Does it work on a phone?', 'Yes. Everything runs in the browser, on phones, tablets and computers, with nothing to install.'],
  ['What happens when I delete a document?', 'Its notes, its flashcards and the stored file are deleted with it.'],
];

const GitHubIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-2.1c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.23 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.2.67.8.55A11.5 11.5 0 0 0 12 .5z" />
  </svg>
);

export const LandingPage = () => {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<AuthMode>('signup');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('.hero-word', { yPercent: 110, duration: 0.9, stagger: 0.05 })
          .from('.hero-fade', { opacity: 0, y: 18, duration: 0.7, stagger: 0.1 }, 0.45)
          .from('.hero-card', { opacity: 0, y: 40, duration: 0.9 }, 0.3);

        gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
          gsap.from(el, { opacity: 0, y: 32, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        });
        gsap.utils.toArray<HTMLElement>('.reveal-group').forEach((group) => {
          gsap.from(group.children, { opacity: 0, y: 24, duration: 0.6, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
        });
      });

      // Screenshots move a little slower than the page
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        gsap.utils.toArray<HTMLElement>('.shot').forEach((shot) => {
          gsap.fromTo(shot, { y: 48 }, { y: -48, ease: 'none', scrollTrigger: { trigger: shot.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        });
      });
    },
    { scope: root }
  );

  const openAuth = (next: AuthMode) => {
    setMode(next);
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    // Not on touch screens, where focusing would open the keyboard over the form
    if (window.matchMedia('(hover: hover)').matches) {
      requestAnimationFrame(() => document.getElementById(next === 'login' ? 'email' : 'name')?.focus({ preventScroll: true }));
    }
  };

  return (
    <div ref={root} className="min-h-dvh bg-[#111113] text-zinc-300 overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#111113]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center gap-6">
          <a href="#top" className="h-10 flex items-center gap-2.5 text-white">
            <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">K</span>
            <span className="text-lg font-semibold tracking-tight">KitbookLM</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 ml-4 text-sm text-zinc-400">
            {NAV.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-white transition-colors">{link.label}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="KitbookLM on GitHub" className="w-10 h-10 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
              <GitHubIcon className="w-5 h-5" />
            </a>
            <button onClick={() => openAuth('login')} className="h-10 px-3 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors">
              Log in
            </button>
            <button onClick={() => openAuth('signup')} className="hidden sm:block h-10 px-4 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
              Sign up
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero, with login and signup right beside it */}
        <section className="relative overflow-hidden border-b border-white/5 lg:min-h-[min(calc(100dvh-4rem),880px)] flex items-center">
          <DriftingLines className="[mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-16 grid lg:grid-cols-[1fr_400px] gap-10 lg:gap-16 items-center">
            <div className="relative isolate">
              {/* Fades the moving lines behind the text so they never look like underlines */}
              <div aria-hidden="true" className="absolute -z-10 -inset-x-6 -inset-y-4 bg-[#111113] blur-2xl opacity-90" />
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white text-balance">
                {HEADLINE.split(' ').map((word, i) => (
                  <span key={i}>
                    <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
                      <span className="hero-word inline-block">{word}</span>
                    </span>{' '}
                  </span>
                ))}
              </h1>
              <p className="hero-fade mt-6 max-w-xl text-lg text-zinc-300 leading-relaxed">
                KitbookLM reads your PDFs and documents, writes structured notes and makes flashcards from them. You also get an AI
                chat, video highlights, a whiteboard and a study calendar, all in one account.
              </p>
              <div className="hero-fade mt-8 flex flex-wrap gap-3">
                <a href="#features" className="h-12 px-5 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 text-white font-medium hover:bg-white/10 transition-colors">
                  See what it does
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="h-12 px-5 inline-flex items-center gap-2 rounded-xl text-zinc-300 font-medium hover:text-white hover:bg-white/5 transition-colors">
                  <GitHubIcon />
                  View the code
                </a>
              </div>
            </div>
            <div ref={card} className="hero-card scroll-mt-20 w-full max-w-md mx-auto lg:max-w-none">
              <AuthCard mode={mode} onModeChange={setMode} />
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 md:pt-24">
          <h2 className="reveal text-3xl md:text-4xl font-bold tracking-tight text-white text-balance max-w-2xl mb-8 md:mb-10">
            One file in, a full study set out
          </h2>
          <div className="reveal">
            <ReadingScene />
          </div>
        </section>

        <section id="features" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 pt-20 md:pt-32 space-y-20 md:space-y-32">
          {FEATURES.map((feature, i) => (
            <article key={feature.title} className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className={`reveal lg:col-span-5 ${i % 2 ? 'lg:order-2' : ''}`}>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white text-balance">{feature.title}</h2>
                <p className="mt-4 text-zinc-300 leading-relaxed max-w-prose">{feature.text}</p>
                <ul className="mt-6 space-y-3">
                  {feature.points.map((point) => (
                    <li key={point} className="flex gap-3 text-zinc-300">
                      <Check className="w-5 h-5 text-zinc-500 flex-shrink-0 mt-0.5" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`lg:col-span-7 ${i % 2 ? 'lg:order-1' : ''}`}>
                {/* Phones show the top left part of the screenshot, large enough to read */}
                <div className="shot rounded-2xl border border-white/10 bg-zinc-950 overflow-hidden shadow-2xl shadow-black/50 aspect-[5/4] md:aspect-auto">
                  <img src={feature.image} alt={feature.alt} width={1400} height={950} loading="lazy" className="block w-[170%] max-w-none md:w-full h-auto" />
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 md:pt-32">
          <h2 className="reveal text-3xl md:text-4xl font-bold tracking-tight text-white mb-8 md:mb-10">Also in every account</h2>
          <div className="reveal-group grid sm:grid-cols-2 border-t border-white/10">
            {MORE.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className={`py-7 md:py-9 flex gap-5 border-b border-white/10 ${i % 2 ? 'sm:pl-8 sm:border-l' : 'sm:pr-8'}`}>
                <Icon className="w-6 h-6 text-zinc-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-zinc-400 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="limits" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 pt-20 md:pt-32 grid lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="reveal lg:col-span-5">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white text-balance">What each account can use</h2>
            <p className="mt-4 text-zinc-300 leading-relaxed max-w-prose">
              Daily limits start again at midnight, India time. A request that fails is not counted.
            </p>
          </div>
          <dl className="reveal-group lg:col-span-7 border-t border-white/10">
            {LIMITS.map(([name, value]) => (
              <div key={name} className="flex items-baseline justify-between gap-6 py-4 border-b border-white/10">
                <dt className="text-zinc-300">{name}</dt>
                <dd className="text-right font-semibold text-white tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="technology" className="scroll-mt-20 mt-20 md:mt-32 border-y border-white/5 bg-zinc-950/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
            <div className="reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">How it is built</h2>
                <p className="mt-4 text-zinc-300 leading-relaxed max-w-prose">
                  A full-stack TypeScript app. The complete source code is on GitHub.
                </p>
              </div>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="self-start md:self-auto h-12 px-5 inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 text-white font-medium hover:bg-white/10 transition-colors">
                <GitHubIcon className="w-5 h-5" />
                Amitkhandelwal001/KitbookLM
              </a>
            </div>
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12">
              <dl className="reveal-group lg:col-span-7 border-t border-white/10">
                {PIPELINE.map(([name, text]) => (
                  <div key={name} className="grid sm:grid-cols-[130px_1fr] gap-1 sm:gap-6 py-5 border-b border-white/10">
                    <dt className="font-semibold text-white">{name}</dt>
                    <dd className="text-zinc-400 leading-relaxed">{text}</dd>
                  </div>
                ))}
              </dl>
              <dl className="reveal-group lg:col-span-5 self-start rounded-2xl border border-white/10 bg-zinc-900 px-6 py-2 divide-y divide-white/10">
                {STACK.map(([name, items]) => (
                  <div key={name} className="py-4">
                    <dt className="text-sm text-zinc-400">{name}</dt>
                    <dd className="mt-1 text-white leading-relaxed">{items}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="questions" className="scroll-mt-20 max-w-3xl mx-auto px-4 sm:px-6 py-20 md:py-28">
          <h2 className="reveal text-3xl md:text-4xl font-bold tracking-tight text-white mb-8">Questions</h2>
          <div className="reveal-group border-t border-white/10">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="group border-b border-white/10">
                <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-medium text-white">
                  {question}
                  <ChevronDown className="w-5 h-5 text-zinc-500 flex-shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-6 pr-8 text-zinc-400 leading-relaxed">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden border-t border-white/5">
          <DriftingLines className="[mask-image:radial-gradient(ellipse_at_center,transparent_25%,black)]" />
          <div className="relative reveal max-w-3xl mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white text-balance">Start with the chapter you are on</h2>
            <p className="mt-5 text-lg text-zinc-300">Make an account, upload one file and read your first set of notes.</p>
            <button onClick={() => openAuth('signup')} className="mt-8 h-12 px-6 inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors">
              Sign up
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center gap-x-6 gap-y-4 text-sm text-zinc-400">
          <span className="text-white font-semibold">KitbookLM</span>
          {NAV.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-white transition-colors">{link.label}</a>
          ))}
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="sm:ml-auto inline-flex items-center gap-2 hover:text-white transition-colors">
            <GitHubIcon />
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
};
