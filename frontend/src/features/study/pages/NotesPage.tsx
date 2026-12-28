import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchStudyDataFn } from '../services/study.api';
import { GenerateStudyMaterials } from '../components/GenerateStudyMaterials';
import { NotesViewer } from '../components/NotesViewer';
import { FlashcardCarousel } from '../components/FlashcardCarousel';
import { BookOpen, FileText, Layers } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';

export const NotesPage = () => {
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'notes' | 'flashcards'>('notes');

  const { data: studyData, isLoading } = useQuery({
    queryKey: ['studyData', selectedDocId],
    queryFn: () => fetchStudyDataFn(selectedDocId),
    enabled: !!selectedDocId,
  });

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        icon={BookOpen}
        title="Study Materials"
        description="Generate structured notes and interactive flashcards from your knowledge base."
      />

      <GenerateStudyMaterials 
        onDocumentSelect={setSelectedDocId} 
        selectedDocId={selectedDocId} 
      />

      {selectedDocId && (
        <div className="mt-6 md:mt-8">
          <div className="flex space-x-1 bg-zinc-900/50 p-1 rounded-xl mb-4 md:mb-6 sm:w-fit border border-white/5">
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-6 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === 'notes'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <FileText className="w-4 h-4" />
              Structured Notes
            </button>
            <button
              onClick={() => setActiveTab('flashcards')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-6 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === 'flashcards'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <Layers className="w-4 h-4" />
              Flashcards
            </button>
          </div>

          {isLoading ? (
            <div className="text-zinc-500 text-center py-20 animate-pulse">
              Loading study materials...
            </div>
          ) : (
            <div className="min-h-[300px] md:min-h-[500px]">
              {activeTab === 'notes' ? (
                <NotesViewer content={studyData?.note?.content} />
              ) : (
                <FlashcardCarousel flashcards={studyData?.flashcards || []} />
              )}
            </div>
          )}
        </div>
      )}
      
      {!selectedDocId && (
        <div className="text-center px-4 py-12 md:py-20 bg-zinc-900/30 rounded-2xl border border-white/5 border-dashed mt-8">
          <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-xl text-zinc-300 font-medium">Select a Document</h3>
          <p className="text-zinc-500 mt-2">
            Choose a document from the dropdown above to view or generate its study materials.
          </p>
        </div>
      )}
    </div>
  );
};
