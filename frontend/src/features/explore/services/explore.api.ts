import { api } from '@/lib/api';

const API_URL = 'http://localhost:5001/api/search';

export const globalSearchFn = async (query: string) => {
  const response = await api.get(API_URL, {
    params: { q: query },
  });
  return response.data.data.results;
};

export const fetchKnowledgeGraphFn = async () => {
  const response = await api.get(`${API_URL}/graph`);
  return response.data.data;
};
