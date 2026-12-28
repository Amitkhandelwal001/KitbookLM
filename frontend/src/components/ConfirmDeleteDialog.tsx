import type { ReactNode } from 'react';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { useReveal } from '@/hooks/useReveal';

interface ConfirmDeleteDialogProps {
  title: string;
  children: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

export const ConfirmDeleteDialog = ({ title, children, onConfirm, onCancel, isDeleting }: ConfirmDeleteDialogProps) => {
  const overlay = useReveal<HTMLDivElement>();

  return (
    <div ref={overlay} className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div role="alertdialog" aria-label={title} className="bg-zinc-900 border border-white/10 rounded-2xl p-5 sm:p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-start gap-4 mb-5">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="text-sm text-zinc-400 mt-1 break-words">{children}</p>
          </div>
          <button onClick={onCancel} aria-label="Close" className="p-2 -m-2 text-zinc-500 hover:text-white flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-400 border border-white/10 hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-400 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};
