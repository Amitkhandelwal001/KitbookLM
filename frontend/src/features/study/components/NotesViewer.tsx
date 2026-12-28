import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useReveal } from '@/hooks/useReveal';

interface NotesViewerProps {
  content: string;
}

export const NotesViewer = ({ content }: NotesViewerProps) => {
  const article = useReveal<HTMLElement>([content]);

  if (!content) {
    return (
      <div className="text-zinc-500 text-center py-20">
        No notes available.
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-4 sm:p-6 md:p-8">
      <article ref={article} className="prose prose-sm md:prose-base prose-invert prose-zinc max-w-none break-words prose-headings:text-primary prose-a:text-primary prose-code:before:content-none prose-code:after:content-none prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-white/10">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            // Wide tables scroll sideways on their own instead of stretching the page
            table: ({ children }) => (
              <div className="overflow-x-auto">
                <table>{children}</table>
              </div>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </article>
    </div>
  );
};
