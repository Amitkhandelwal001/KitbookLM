import { lazy, Suspense, useState } from 'react';
import { GlobalSearch } from '../components/GlobalSearch';
import { Compass, Search, Share2, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';

// The graph library is large, so load it only when the graph tab is opened
const KnowledgeGraphViewer = lazy(() =>
  import('../components/KnowledgeGraphViewer').then((m) => ({ default: m.KnowledgeGraphViewer }))
);

export const ExplorePage = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'graph'>('search');

  return (
    <div className="max-w-6xl mx-auto md:h-full md:min-h-[600px] flex flex-col">
      <PageHeader
        icon={Compass}
        title="Explore Knowledge"
        description="Search semantically across your entire second brain, or visualize it as a graph."
      />

      <div className="flex space-x-1 bg-zinc-900/50 p-1 rounded-xl mb-4 md:mb-6 sm:w-fit border border-white/5">
        <button
          onClick={() => setActiveTab('search')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-6 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
            activeTab === 'search'
              ? 'bg-zinc-800 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
          }`}
        >
          <Search className="w-4 h-4" />
          Global Search
        </button>
        <button
          onClick={() => setActiveTab('graph')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-6 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
            activeTab === 'graph'
              ? 'bg-zinc-800 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
          }`}
        >
          <Share2 className="w-4 h-4" />
          Knowledge Graph
        </button>
      </div>

      <div className={`md:flex-1 md:h-auto min-h-0 bg-zinc-900/30 rounded-2xl border border-white/5 p-3 md:p-6 backdrop-blur-md ${activeTab === 'graph' ? 'h-[65dvh]' : ''}`}>
        {activeTab === 'search' ? (
          <GlobalSearch />
        ) : (
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            }
          >
            <KnowledgeGraphViewer />
          </Suspense>
        )}
      </div>
    </div>
  );
};
