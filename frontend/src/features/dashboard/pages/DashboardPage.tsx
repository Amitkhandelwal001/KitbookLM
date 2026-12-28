import { authClient } from '@/lib/auth-client';
import { useNavigate } from 'react-router-dom';
import { DriftingLines } from '@/components/DriftingLines';
import { useReveal } from '@/hooks/useReveal';
import {
  Upload, BookOpen, Video, Compass, PenTool, Calendar, MessageSquare,
  ArrowRight
} from 'lucide-react';

const FEATURES = [
  {
    icon: Upload,
    label: 'Uploads',
    description: 'Add PDFs, docs & files to your knowledge base',
    href: '/uploads',
  },
  {
    icon: MessageSquare,
    label: 'AI Chat',
    description: 'Ask anything and get instant AI answers',
    href: '/chat',
  },
  {
    icon: BookOpen,
    label: 'Study Notes',
    description: 'Generate notes & flashcards from your documents',
    href: '/notes',
  },
  {
    icon: Video,
    label: 'Video Highlights',
    description: 'Extract key moments from educational videos',
    href: '/video',
  },
  {
    icon: Compass,
    label: 'Explore',
    description: 'Discover curated learning resources',
    href: '/explore',
  },
  {
    icon: PenTool,
    label: 'Whiteboard',
    description: 'Sketch ideas and diagrams freely',
    href: '/whiteboard',
  },
  {
    icon: Calendar,
    label: 'Calendar',
    description: 'Track your study schedule and activities',
    href: '/calendar',
  },
];

export const DashboardPage = () => {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const navigate = useNavigate();
  const tools = useReveal<HTMLDivElement>();

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
      {/* Hero greeting */}
      <div className="relative">
        {/* Slowly moving text lines, faded out behind the greeting */}
        <DriftingLines className="[mask-image:radial-gradient(ellipse_at_center,transparent_35%,black_60%,transparent_78%)]" />

        <div className="relative text-center py-6 md:py-8">
          {/* Avatar initial */}
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-2xl font-bold text-primary-foreground mx-auto mb-5">
            {firstName.charAt(0).toUpperCase()}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            {greeting}, <span className="text-zinc-400">{firstName}</span>! 👋
          </h1>
          <p className="text-zinc-400 mt-3 text-base md:text-lg max-w-xl mx-auto">
            Ready to learn something new today? Pick a tool to get started.
          </p>

          {/* Quick action */}
          <button
            onClick={() => navigate('/chat')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium transition-all active:scale-95"
          >
            <MessageSquare className="w-4 h-4" />
            Start chatting with AI
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feature grid */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-4">Your Tools</h2>
        <div ref={tools} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <button
                key={feature.label}
                onClick={() => navigate(feature.href)}
                className="group flex flex-col items-start text-left p-4 md:p-5 rounded-2xl border last:col-span-2 bg-zinc-900 border-white/10 hover:border-white/25 transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3 md:mb-4 text-zinc-200 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">{feature.label}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{feature.description}</p>
                <div className="mt-3 text-xs text-zinc-300 hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Open <ArrowRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
