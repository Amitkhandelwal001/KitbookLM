import { api } from '@/lib/api';

const API_URL = 'http://localhost:5001/api/whiteboard';

export const fetchWhiteboardsFn = async () => {
  const response = await api.get(API_URL);
  return response.data.data;
};

export const fetchWhiteboardByIdFn = async (id: string) => {
  const response = await api.get(`${API_URL}/${id}`);
  return response.data.data;
};

export const saveWhiteboardFn = async (title: string, data: any, id?: string) => {
  const response = await api.post(
    API_URL,
    { title, data, id }
  );
  return response.data.data;
};
