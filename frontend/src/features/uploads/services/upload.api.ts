import { api } from '@/lib/api';
import { Document } from '../types';

const API_URL = '/api';

export const uploadFileFn = async (file: File): Promise<{ status: string; data: Document; textFound: boolean }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const fetchDocumentsFn = async (): Promise<{ status: string; data: Document[] }> => {
  const response = await api.get(`${API_URL}/upload`);
  return response.data;
};

export const deleteDocumentFn = async (id: string): Promise<void> => {
  await api.delete(`${API_URL}/upload/${id}`);
};
