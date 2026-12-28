import { api } from '@/lib/api';

const API_URL = 'http://localhost:5001/api/calendar';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  color: string;
  createdAt: string;
}

export const fetchEventsFn = async (month?: number, year?: number): Promise<CalendarEvent[]> => {
  const params = month && year ? { month, year } : {};
  const response = await api.get(API_URL, {
    params,
  });
  return response.data.data;
};

export const createEventFn = async (
  data: { title: string; description?: string; date: string; color?: string }
): Promise<CalendarEvent> => {
  const response = await api.post(API_URL, data);
  return response.data.data;
};

export const updateEventFn = async (
  id: string,
  data: Partial<{ title: string; description: string; date: string; color: string }>
): Promise<CalendarEvent> => {
  const response = await api.put(`${API_URL}/${id}`, data);
  return response.data.data;
};

export const deleteEventFn = async (id: string): Promise<void> => {
  await api.delete(`${API_URL}/${id}`);
};
