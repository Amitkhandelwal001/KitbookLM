import { useEffect, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, MainMenu, restore, serializeAsJSON } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import '@excalidraw/excalidraw/index.css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchWhiteboardsFn, fetchWhiteboardByIdFn, saveWhiteboardFn } from '../services/whiteboard.api';
import { Button } from '@/components/ui/button';
import { Save, Plus, Loader2, LayoutDashboard } from 'lucide-react';

export const WhiteboardPage = () => {
  const [editor, setEditor] = useState<ExcalidrawImperativeAPI | null>(null);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [boardTitle, setBoardTitle] = useState('Untitled Whiteboard');
  const queryClient = useQueryClient();

  // Fetch the default font when the page opens. Otherwise it is fetched at the first letter typed,
  // and on a slow connection the text is measured without it and gets cut off
  useEffect(() => {
    if (!editor) return;
    // The first change event means Excalidraw has started and registered its fonts
    const stop = editor.onChange(() => {
      stop();
      document.fonts.load('20px Excalifont');
    });
    return stop;
  }, [editor]);

  const { data: whiteboards } = useQuery({
    queryKey: ['whiteboards'],
    queryFn: () => fetchWhiteboardsFn(),
  });

  // Boards are loaded only when picked, never refreshed in the background: that would overwrite unsaved drawing
  const openMutation = useMutation({
    mutationFn: (id: string) => fetchWhiteboardByIdFn(id),
    onSuccess: (board) => {
      if (!editor) return;
      const { elements, appState, files } = restore(board.data, null, null);
      editor.addFiles(Object.values(files));
      editor.updateScene({
        elements,
        appState: { viewBackgroundColor: appState.viewBackgroundColor },
        captureUpdate: CaptureUpdateAction.NEVER,
      });
      editor.history.clear();
      editor.scrollToContent();
      setActiveBoardId(board.id);
      setBoardTitle(board.title);
    },
  });

  const saveMutation = useMutation({
    mutationFn: (data: { title: string, content: any, id?: string }) => 
      saveWhiteboardFn(data.title, data.content, data.id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['whiteboards'] });
      if (!activeBoardId) setActiveBoardId(data.id);
    }
  });

  const handleOpen = (id: string) => {
    saveMutation.reset();
    if (id) openMutation.mutate(id);
    else setActiveBoardId(null);
  };

  const handleSave = () => {
    if (!editor) return;
    const drawing = serializeAsJSON(editor.getSceneElements(), editor.getAppState(), editor.getFiles(), 'local');
    saveMutation.mutate({
      title: boardTitle,
      content: JSON.parse(drawing),
      id: activeBoardId || undefined
    });
  };

  const handleNewBoard = () => {
    openMutation.reset();
    saveMutation.reset();
    setActiveBoardId(null);
    setBoardTitle('Untitled Whiteboard');
    editor?.resetScene();
  };

  const failed = saveMutation.isError ? saveMutation : openMutation.isError ? openMutation : null;

  return (
    <div className="flex h-full md:h-[calc(100%-3rem)] md:m-6 flex-col bg-zinc-950 text-white md:rounded-2xl overflow-hidden md:border border-white/10 shadow-2xl">
      {/* Toolbar */}
      <div className="flex-shrink-0 border-b border-white/5 bg-zinc-900/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-4 px-3 md:px-6 py-3 backdrop-blur-md z-10">
        <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
          <LayoutDashboard className="text-primary w-6 h-6 flex-shrink-0" />
          <input 
            type="text" 
            value={boardTitle}
            onChange={(e) => setBoardTitle(e.target.value)}
            aria-label="Whiteboard title"
            className="flex-1 min-w-0 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-lg font-semibold px-2 py-1 rounded"
          />
        </div>
        
        <div className="flex items-center gap-2 md:gap-3">
          <select 
            aria-label="Open a saved whiteboard"
            className="flex-1 min-w-0 lg:flex-none lg:max-w-56 h-9 bg-zinc-800 border border-white/10 rounded-lg px-3 text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={activeBoardId || ''}
            onChange={(e) => handleOpen(e.target.value)}
          >
            <option value="">-- Recent Whiteboards --</option>
            {whiteboards?.map((wb: any) => (
              <option key={wb.id} value={wb.id}>{wb.title}</option>
            ))}
          </select>
          
          <Button variant="secondary" onClick={handleNewBoard} className="gap-2 flex-shrink-0">
            <Plus size={16} /> New
          </Button>
          
          <Button onClick={handleSave} disabled={saveMutation.isPending} className="gap-2 flex-shrink-0 bg-primary text-primary-foreground hover:bg-primary/90">
            {saveMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            <span>Save<span className="hidden sm:inline"> State</span></span>
          </Button>
        </div>
      </div>

      {failed && (
        <p className="flex-shrink-0 px-3 md:px-6 py-2 text-sm text-red-400 bg-red-500/10">
          Could not {failed === saveMutation ? 'save' : 'open'}. {(failed.error as any)?.response?.data?.message || 'Please try again.'}
        </p>
      )}

      {/* Canvas */}
      <div className="flex-1 min-h-0 relative">
        {openMutation.isPending ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 z-50">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-zinc-400">Loading Whiteboard...</p>
          </div>
        ) : null}
        
        <div className="absolute inset-0">
          <Excalidraw excalidrawAPI={setEditor} theme="dark">
            <MainMenu>
              <MainMenu.DefaultItems.SaveAsImage />
              <MainMenu.DefaultItems.ClearCanvas />
              <MainMenu.Separator />
              <MainMenu.DefaultItems.ChangeCanvasBackground />
            </MainMenu>
          </Excalidraw>
        </div>
      </div>
    </div>
  );
};
