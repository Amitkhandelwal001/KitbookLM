import { useState, type CSSProperties } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchEventsFn,
  createEventFn,
  updateEventFn,
  deleteEventFn,
  CalendarEvent,
} from '../services/calendar.api';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Trash2,
  Calendar,
  Clock,
  Edit3,
} from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { useReveal } from '@/hooks/useReveal';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const EVENT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#06b6d4',
];

interface EventModal {
  open: boolean;
  mode: 'create' | 'edit';
  date?: Date;
  event?: CalendarEvent;
}

export const CalendarPage = () => {
  const queryClient = useQueryClient();

  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [modal, setModal] = useState<EventModal>({ open: false, mode: 'create' });
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);
  const [form, setForm] = useState({ title: '', description: '', color: '#6366f1' });

  const month = viewDate.getMonth() + 1;
  const year = viewDate.getFullYear();

  const { data: events = [] } = useQuery({
    queryKey: ['calendarEvents', month, year],
    queryFn: () => fetchEventsFn(month, year),
  });

  const monthGrid = useReveal<HTMLDivElement>([month, year]);
  const activityList = useReveal<HTMLDivElement>([month, year, events.length > 0]);
  const modalOverlay = useReveal<HTMLDivElement>([modal.open]);

  const createMutation = useMutation({
    mutationFn: (data: any) => createEventFn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateEventFn(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEventFn(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendarEvents'] }),
    onSettled: () => setEventToDelete(null),
  });

  const prevMonth = () => setViewDate(new Date(year, viewDate.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, viewDate.getMonth() + 1, 1));

  const closeModal = () => {
    setModal({ open: false, mode: 'create' });
    setForm({ title: '', description: '', color: '#6366f1' });
  };

  const openCreate = (date: Date) => {
    setForm({ title: '', description: '', color: '#6366f1' });
    setModal({ open: true, mode: 'create', date });
  };

  const openEdit = (event: CalendarEvent) => {
    setForm({ title: event.title, description: event.description || '', color: event.color });
    setModal({ open: true, mode: 'edit', event });
  };

  const handleSubmit = () => {
    if (!form.title.trim()) return;

    if (modal.mode === 'create' && modal.date) {
      createMutation.mutate({
        title: form.title,
        description: form.description,
        date: modal.date.toISOString(),
        color: form.color,
      });
    } else if (modal.mode === 'edit' && modal.event) {
      updateMutation.mutate({
        id: modal.event.id,
        data: { title: form.title, description: form.description, color: form.color },
      });
    }
  };

  // Build calendar grid
  const firstDay = new Date(year, viewDate.getMonth(), 1).getDay();
  const daysInMonth = new Date(year, viewDate.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const getEventsForDay = (day: number) =>
    events.filter((e) => new Date(e.date).getDate() === day);

  const isToday = (day: number) =>
    today.getDate() === day &&
    today.getMonth() === viewDate.getMonth() &&
    today.getFullYear() === year;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <PageHeader
        icon={Calendar}
        title="Calendar"
        description="Track your study activities and goals"
      >
        <div className="flex items-center gap-2 md:gap-4">
          <button
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-2.5 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 transition text-zinc-300"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="flex-1 text-lg md:text-xl font-semibold text-white lg:min-w-[180px] text-center">
            {MONTHS[viewDate.getMonth()]} {year}
          </h2>
          <button
            onClick={nextMonth}
            aria-label="Next month"
            className="p-2.5 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 transition text-zinc-300"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </PageHeader>

      {/* Calendar Grid */}
      <div className="bg-zinc-950/60 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-white/5">
          {DAYS.map((d) => (
            <div key={d} className="py-2.5 md:py-3 text-center text-[11px] md:text-xs font-semibold text-zinc-500 uppercase md:tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Cells */}
        <div ref={monthGrid} className="grid grid-cols-7">
          {cells.map((day, idx) => {
            const dayEvents = day ? getEventsForDay(day) : [];
            return (
              <div
                key={idx}
                onClick={() => day && openCreate(new Date(year, viewDate.getMonth(), day))}
                className={`min-w-0 min-h-[60px] md:min-h-[110px] p-1 md:p-2 border-b border-r border-white/5 relative group cursor-pointer transition-colors
                  ${day ? 'hover:bg-white/[0.02]' : 'bg-zinc-950/30 cursor-default'}
                  ${idx % 7 === 6 ? 'border-r-0' : ''}
                `}
              >
                {day && (
                  <>
                    {/* Day number */}
                    <div className={`w-7 h-7 mx-auto md:mx-0 flex items-center justify-center rounded-full text-sm font-medium mb-1 transition-colors
                      ${isToday(day)
                        ? 'bg-primary text-primary-foreground font-bold'
                        : 'text-zinc-400 group-hover:text-white'
                      }`}>
                      {day}
                    </div>

                    {/* Add button on hover */}
                    <button
                      onClick={(e) => { e.stopPropagation(); openCreate(new Date(year, viewDate.getMonth(), day)); }}
                      aria-label="Add activity"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity w-5 h-5 rounded-full bg-white/10 hover:bg-white/25 hidden md:flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3 text-white" />
                    </button>

                    {/* Events: dots on phones, titles on larger screens */}
                    <div className="flex md:hidden justify-center gap-1">
                      {dayEvents.slice(0, 4).map((event) => (
                        <span key={event.id} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: event.color }} />
                      ))}
                    </div>
                    <div className="hidden md:block space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          onClick={(e) => { e.stopPropagation(); openEdit(event); }}
                          className="text-xs px-2 py-0.5 rounded-md truncate cursor-pointer hover:opacity-80 transition-opacity font-medium"
                          style={{ backgroundColor: event.color + '33', color: event.color, border: `1px solid ${event.color}40` }}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-zinc-500 px-2">+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming events sidebar summary */}
      {events.length > 0 && (
        <div className="mt-6 bg-zinc-950/40 border border-white/5 rounded-2xl p-4 md:p-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4" /> This Month's Activities
          </h3>
          <div ref={activityList} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex items-center gap-3 p-3 rounded-xl border bg-zinc-900/40 hover:bg-zinc-900/70 transition-colors cursor-pointer group"
                style={{ borderColor: event.color + '40' }}
                onClick={() => openEdit(event)}
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{event.title}</p>
                  <p className="text-xs text-zinc-500">{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setEventToDelete(event); }}
                  aria-label={`Delete ${event.title}`}
                  className="p-2 -m-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity text-zinc-600 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {eventToDelete && (
        <ConfirmDeleteDialog
          title="Delete Activity?"
          onConfirm={() => deleteMutation.mutate(eventToDelete.id)}
          onCancel={() => setEventToDelete(null)}
          isDeleting={deleteMutation.isPending}
        >
          "<span className="text-zinc-200">{eventToDelete.title}</span>" will be permanently deleted.
        </ConfirmDeleteDialog>
      )}

      {/* Modal */}
      {modal.open && (
        <div ref={modalOverlay} className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5 sm:p-6 w-full max-w-md max-h-full overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                {modal.mode === 'create' ? <Plus className="w-5 h-5 text-zinc-300" /> : <Edit3 className="w-5 h-5 text-zinc-300" />}
                {modal.mode === 'create' ? 'New Activity' : 'Edit Activity'}
              </h3>
              <button onClick={closeModal} aria-label="Close" className="p-2 -m-2 text-zinc-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modal.date && modal.mode === 'create' && (
              <p className="text-sm text-zinc-400 mb-4">
                📅 {modal.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Study Python Chapter 5"
                  className="w-full bg-zinc-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-white/25"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional notes..."
                  rows={3}
                  className="w-full bg-zinc-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-white/25 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-2">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {EVENT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setForm({ ...form, color: c })}
                      className={`w-7 h-7 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-offset-zinc-900 scale-110' : 'hover:scale-105'}`}
                      aria-label={`Color ${c}`}
                      style={{ backgroundColor: c, '--tw-ring-color': c } as CSSProperties}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                {modal.mode === 'edit' && modal.event && (
                  <button
                    onClick={() => { setEventToDelete(modal.event!); closeModal(); }}
                    aria-label="Delete"
                    className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 border border-red-400/20 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                )}
                <button
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-400 border border-white/10 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!form.title.trim() || createMutation.isPending || updateMutation.isPending}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap transition-all disabled:opacity-50"
                  style={{ backgroundColor: form.color }}
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : modal.mode === 'create' ? 'Add Activity' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
