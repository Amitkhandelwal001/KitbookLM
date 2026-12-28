import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { generateVideoHighlightsFn, Highlight } from '../services/video.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Video, Play, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/PageHeader';
import { useReveal } from '@/hooks/useReveal';

export const VideoHighlightsPage = () => {
  const [url, setUrl] = useState('');
  const [videoId, setVideoId] = useState<string | null>(null);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const moments = useReveal<HTMLDivElement>([highlights]);

  const extractVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const mutation = useMutation({
    mutationFn: (youtubeUrl: string) => generateVideoHighlightsFn(youtubeUrl),
    onSuccess: (data, variables) => {
      setHighlights(data);
      const id = extractVideoId(variables);
      if (id) {
        setVideoId(id);
      }
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    mutation.mutate(url);
  };

  const jumpToTime = (seconds: number) => {
    if (iframeRef.current && videoId) {
      iframeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      iframeRef.current.src = `https://www.youtube.com/embed/${videoId}?start=${seconds}&autoplay=1`;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        icon={Video}
        title="Video Highlights"
        description="Extract key moments from any YouTube video instantly."
      />

      <div className="space-y-4 md:space-y-6">
        <Card className="border-border/50 bg-card/40 backdrop-blur-md">
          <CardContent className="p-4 md:p-6">
            <form onSubmit={handleGenerate} className="flex flex-col lg:flex-row gap-3 md:gap-4">
              <div className="relative flex-1">
                <Video className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Paste YouTube URL here..."
                  className="pl-10 h-12 text-base md:text-lg bg-background/50"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              <Button 
                type="submit" 
                className="h-12 px-8" 
                disabled={mutation.isPending || !url}
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Generate Highlights'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {mutation.isError && (
          <Card className="border-destructive bg-destructive/10">
            <CardContent className="p-4 text-red-400">
              {isAxiosError(mutation.error) && mutation.error.response?.status === 429
                ? mutation.error.response.data.message
                : 'Failed to process video. Please make sure the video has closed captions available.'}
            </CardContent>
          </Card>
        )}

        {videoId && highlights.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Card className="overflow-hidden border-border/50 shadow-xl bg-black">
                <div className="aspect-video w-full relative">
                  <iframe
                    ref={iframeRef}
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                  ></iframe>
                </div>
              </Card>
            </div>

            {/* On large screens the list is as tall as the video and scrolls inside */}
            <div className="relative">
              <Card className="border-border/50 bg-card/40 backdrop-blur-md lg:absolute lg:inset-0 flex flex-col">
                <CardHeader className="pb-3 border-b border-border/50">
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Play className="h-5 w-5 text-primary" />
                    Key Moments
                  </CardTitle>
                  <CardDescription>Click a timestamp to jump</CardDescription>
                </CardHeader>
                <ScrollArea className="flex-1 min-h-0">
                  <div ref={moments} className="p-2 md:p-4 space-y-2 md:space-y-4">
                    {highlights.map((highlight, index) => (
                      <div key={index} className="space-y-2 group">
                        <div 
                          className="flex items-start gap-3 p-3 rounded-lg hover:bg-primary/10 transition-colors cursor-pointer border border-transparent hover:border-primary/20"
                          onClick={() => jumpToTime(highlight.timestampSeconds)}
                        >
                          <Button variant="secondary" size="sm" className="shrink-0 font-mono text-primary bg-primary/10 hover:bg-primary/20">
                            {highlight.formattedTime}
                          </Button>
                          <div>
                            <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">
                              {highlight.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-1 lg:line-clamp-2">
                              {highlight.summary}
                            </p>
                          </div>
                        </div>
                        {index < highlights.length - 1 && <Separator className="bg-border/50" />}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </Card>
            </div>
          </div>
        )}

        {highlights.length === 0 && !mutation.isPending && !mutation.isError && (
          <div className="text-center px-4 py-12 md:py-20 bg-zinc-900/30 rounded-2xl border border-white/5 border-dashed">
            <Play className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-xl text-zinc-300 font-medium">No highlights yet</h3>
            <p className="text-zinc-500 mt-2">Paste a YouTube link above to see its key moments here.</p>
          </div>
        )}
      </div>
    </div>
  );
};
