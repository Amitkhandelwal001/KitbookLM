import { memo, useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';
import {
  Send, Bot, User, Sparkles, RotateCcw, Copy, Check,
  Plus, Trash2, MessageSquare, ChevronLeft, Menu
} from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { api } from '@/lib/api';
import { revealElements, useReveal } from '@/hooks/useReveal';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';

const API_URL = '/api/chatbot';

interface DBMessage {
  id: string;
  role: 'USER' | 'AI';
  content: string;
  chatId: string;
  createdAt: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
}

// ─── Inline Markdown Renderer ───────────────────────────────────────────────
const inlineFormat = (text: string): React.ReactNode => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={idx} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={idx} className="bg-zinc-800 text-zinc-100 px-1.5 py-0.5 rounded text-xs font-mono">{part.slice(1, -1)}</code>;
    return part;
  });
};

const renderMarkdown = (text: string) => {
  const lines = text.split('\n');
  const result: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i++; }
      result.push(
        <pre key={i} className="bg-zinc-950 border border-white/10 rounded-xl p-4 my-2 overflow-x-auto text-sm font-mono text-zinc-200">
          {lang && <span className="block mb-2 text-xs text-zinc-500">{lang}</span>}
          <code>{code.join('\n')}</code>
        </pre>
      );
    } else if (line.startsWith('### ')) {
      result.push(<h3 key={i} className="text-base font-semibold text-white mt-3 mb-1">{line.slice(4)}</h3>);
    } else if (line.startsWith('## ')) {
      result.push(<h2 key={i} className="text-lg font-bold text-white mt-3 mb-1">{line.slice(3)}</h2>);
    } else if (line.startsWith('# ')) {
      result.push(<h1 key={i} className="text-xl font-bold text-white mt-3 mb-2">{line.slice(2)}</h1>);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      result.push(<div key={i} className="flex gap-2 my-0.5"><span className="text-zinc-400 text-sm leading-relaxed">•</span><span className="text-zinc-200 text-sm leading-relaxed">{inlineFormat(line.slice(2))}</span></div>);
    } else if (/^\d+\. /.test(line)) {
      const num = line.match(/^(\d+)\. /)?.[1];
      result.push(<div key={i} className="flex gap-2 my-0.5"><span className="text-zinc-400 text-sm font-mono min-w-[18px]">{num}.</span><span className="text-zinc-200 text-sm leading-relaxed">{inlineFormat(line.replace(/^\d+\. /, ''))}</span></div>);
    } else if (line.trim() === '') {
      result.push(<div key={i} className="h-1.5" />);
    } else {
      result.push(<p key={i} className="text-zinc-200 text-sm leading-relaxed">{inlineFormat(line)}</p>);
    }
    i++;
  }
  return result;
};

// Memoized so typing in the input doesn't re-render every message
const Markdown = memo(({ text }: { text: string }) => (
  <div className="space-y-0.5">{renderMarkdown(text)}</div>
));

// ─── Suggestion Prompts ───────────────────────────────────────────────────────
const SUGGESTIONS = [
  "Explain quantum computing simply",
  "Write a Python function to sort a list",
  "What are key machine learning principles?",
  "Help me understand recursion with an example",
];

// ─── Time formatter ────────────────────────────────────────────────────────────
const timeAgo = (date: string) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Below this width the conversation list opens on top of the chat instead of beside it (matches Tailwind's lg)
const isSmallScreen = () => window.innerWidth < 1024;

// ─── Main Component ────────────────────────────────────────────────────────────
export const ChatbotPage = () => {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const queryClient = useQueryClient();

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DBMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() => !isSmallScreen());
  const [chatToDelete, setChatToDelete] = useState<ChatSession | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load chat list
  const { data: chatsData, isLoading: chatsLoading } = useQuery({
    queryKey: ['chatbot-chats'],
    queryFn: async () => {
      const { data } = await api.get(`${API_URL}/chats`);
      return data.data as ChatSession[];
    },
  });

  const chats = chatsData || [];

  const chatList = useReveal<HTMLDivElement>([chatsLoading]);
  const isEmpty = messages.length === 0;
  const welcome = useReveal<HTMLDivElement>([isEmpty]);

  // Only messages that were just added slide in, not the whole conversation again
  const messageList = useRef<HTMLDivElement>(null);
  const shownMessages = useRef(0);
  useGSAP(
    () => {
      const added = gsap.utils.toArray<HTMLElement>('[data-message]', messageList.current).slice(shownMessages.current);
      shownMessages.current = messages.length;
      if (added.length === 0) return;
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => revealElements(added));
    },
    { dependencies: [messages] }
  );

  // Load selected chat messages
  const loadChat = async (chatId: string) => {
    setActiveChatId(chatId);
    setMessages([]);
    try {
      const { data } = await api.get(`${API_URL}/chats/${chatId}`);
      setMessages(data.data.messages);
    } catch {
      setMessages([]);
    }
    if (isSmallScreen()) setSidebarOpen(false);
  };

  const deleteChatMutation = useMutation({
    mutationFn: async (chatId: string) => {
      await api.delete(`${API_URL}/chats/${chatId}`);
    },
    onSuccess: (_, chatId) => {
      queryClient.invalidateQueries({ queryKey: ['chatbot-chats'] });
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
    },
    onSettled: () => setChatToDelete(null),
  });

  const startNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
    if (isSmallScreen()) setSidebarOpen(false);
  };

  useEffect(() => {
    if (messages.length > 0) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const tempUserMsg: DBMessage = {
      id: `temp-${Date.now()}`,
      role: 'USER',
      content: trimmed,
      chatId: activeChatId || '',
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto'; // shrink back after a multi-line message
    setIsLoading(true);

    try {
      const { data } = await api.post(
        `${API_URL}/message`,
        { message: trimmed, chatId: activeChatId }
      );
      const { chatId, userMessage, aiMessage } = data.data;

      // Update messages with real DB records
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        userMessage,
        aiMessage,
      ]);
      setActiveChatId(chatId);
      queryClient.invalidateQueries({ queryKey: ['chatbot-chats'] });
    } catch (err: any) {
      const errMsg: DBMessage = {
        id: `err-${Date.now()}`,
        role: 'AI',
        // 429: today's message limit is used up, the server says so
        content: `⚠️ ${err.response?.status === 429 ? err.response.data.message : 'Something went wrong. Please try again.'}`,
        chatId: activeChatId || '',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const copyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="relative flex h-full overflow-hidden">
      {chatToDelete && (
        <ConfirmDeleteDialog
          title="Delete Conversation?"
          onConfirm={() => deleteChatMutation.mutate(chatToDelete.id)}
          onCancel={() => setChatToDelete(null)}
          isDeleting={deleteChatMutation.isPending}
        >
          "<span className="text-zinc-200">{chatToDelete.title}</span>" and all its messages will be permanently deleted.
        </ConfirmDeleteDialog>
      )}

      {/* Tap outside the conversation list to close it on small screens */}
      {sidebarOpen && (
        <div className="absolute inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ────────────────────────────────────────────────── */}
      <div className={`${sidebarOpen ? 'w-72' : 'w-0 invisible'} absolute inset-y-0 left-0 z-30 bg-zinc-950 lg:static lg:z-auto lg:bg-zinc-950/60 flex-shrink-0 transition-all duration-300 overflow-hidden border-r border-white/5 flex flex-col`}>
        <div className="w-72 h-[61px] flex-shrink-0 px-4 flex items-center justify-between border-b border-white/5">
          <span className="text-sm font-semibold text-zinc-300">Conversations</span>
          <button
            onClick={startNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-medium transition-colors border border-white/10"
          >
            <Plus className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>

        <div ref={chatList} className="w-72 flex-1 overflow-y-auto py-2 px-2 space-y-1">
          {chatsLoading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-zinc-900/40 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : chats.length === 0 ? (
            <div className="py-8 text-center text-zinc-600 text-xs px-4">
              No conversations yet.<br />Start a new chat below!
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => loadChat(chat.id)}
                className={`group w-full text-left px-3 py-3 rounded-xl cursor-pointer transition-all flex items-start gap-2
                  ${activeChatId === chat.id
                    ? 'bg-white/[0.07] border border-white/10'
                    : 'hover:bg-zinc-800/50 border border-transparent'
                  }`}
              >
                <MessageSquare className={`w-4 h-4 flex-shrink-0 mt-0.5 ${activeChatId === chat.id ? 'text-white' : 'text-zinc-600'}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-medium truncate ${activeChatId === chat.id ? 'text-white' : 'text-zinc-300'}`}>
                    {chat.title}
                  </p>
                  <p className="text-xs text-zinc-600 mt-0.5">{timeAgo(chat.updatedAt)}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setChatToDelete(chat); }}
                  aria-label={`Delete ${chat.title}`}
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity text-zinc-600 hover:text-red-400 flex-shrink-0 p-2.5 -my-1.5 -mr-2 lg:p-1 lg:m-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Chat Area ──────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <div className="h-[61px] flex items-center gap-2 sm:gap-3 px-3 sm:px-4 border-b border-white/5 bg-zinc-950/30 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Hide conversations' : 'Show conversations'}
            className="p-3 -ml-1 lg:p-1.5 lg:ml-0 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <div className="w-8 h-8 flex-shrink-0 rounded-xl bg-primary flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-semibold text-white">KitbookLM AI</h1>
            <p className="text-xs text-zinc-500 truncate">
              <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-zinc-300 inline-block align-middle" />
              GPT-4o mini · {activeChatId ? 'Conversation saved' : 'New conversation'}
            </p>
          </div>
          {messages.length > 0 && (
            <button
              onClick={startNewChat}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2.5 lg:py-1.5 rounded-xl text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New
            </button>
          )}
        </div>

        {/* Messages */}
        <div ref={messageList} className="flex-1 overflow-y-auto px-3 sm:px-4 md:px-8 py-6 space-y-8">
          {isEmpty ? (
            <div ref={welcome} className="flex flex-col items-center justify-center min-h-full text-center gap-6 md:gap-8">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-zinc-200" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">What can I help you with?</h2>
                <p className="text-zinc-500 text-sm">Your conversations are saved automatically.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 hover:border-white/20 hover:bg-white/5 transition-all text-sm text-zinc-400 hover:text-zinc-200 group"
                  >
                    <span className="text-zinc-500 mr-2 group-hover:text-white">→</span>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} data-message className={`flex gap-2 sm:gap-3 max-w-4xl mx-auto ${msg.role === 'USER' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-semibold
                  ${msg.role === 'USER'
                    ? 'bg-zinc-800 text-zinc-200 border border-white/10'
                    : 'bg-primary text-primary-foreground'
                  }`}>
                  {msg.role === 'USER' ? (user?.name?.charAt(0).toUpperCase() || <User className="w-4 h-4" />) : <Bot className="w-4 h-4" />}
                </div>

                <div className={`group relative min-w-0 max-w-[85%] md:max-w-[80%] flex flex-col ${msg.role === 'USER' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-full rounded-2xl px-4 py-3
                    ${msg.role === 'USER'
                      ? 'bg-zinc-800 border border-white/10 rounded-tr-sm'
                      : 'bg-zinc-900/60 border border-white/5 rounded-tl-sm'
                    }`}>
                    {msg.role === 'USER'
                      ? <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                      : <Markdown text={msg.content} />
                    }
                  </div>

                  {msg.role === 'AI' && (
                    <button
                      onClick={() => copyMessage(msg.id, msg.content)}
                      className="absolute top-full left-0 py-2 pr-3 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3 text-white" /> : <Copy className="w-3 h-3" />}
                      {copiedId === msg.id ? 'Copied!' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex gap-2 sm:gap-3 max-w-4xl mx-auto">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="bg-zinc-900/60 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1.5 items-center h-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-3 sm:px-4 md:px-8 pb-3 md:pb-4 pt-3 border-t border-white/5 flex-shrink-0">
          <div className="relative flex items-end gap-3 bg-zinc-900/60 border border-white/10 rounded-2xl pl-4 pr-2.5 py-2.5 focus-within:border-white/25 focus-within:bg-zinc-900/80 transition-all max-w-4xl mx-auto">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message KitbookLM AI..."
              rows={1}
              className="flex-1 min-w-0 py-2 lg:py-1 bg-transparent text-white text-base md:text-sm placeholder-zinc-500 resize-none focus:outline-none max-h-40 leading-relaxed"
              onInput={(e) => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = 'auto';
                t.style.height = `${t.scrollHeight}px`;
              }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex-shrink-0 w-10 h-10 lg:w-8 lg:h-8 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all active:scale-95"
            >
              <Send className="w-3.5 h-3.5 text-primary-foreground" />
            </button>
          </div>
          <p className="hidden lg:block text-center text-xs text-zinc-600 mt-2">Enter to send · Shift+Enter for new line · Conversations auto-saved</p>
        </div>
      </div>
    </div>
  );
};
