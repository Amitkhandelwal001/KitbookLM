import { api } from '@/lib/api';

const API_URL = 'http://localhost:5001/api/podcast';

export const fetchPodcastsFn = async () => {
  const response = await api.get(API_URL);
  return response.data.data.podcasts;
};

export const generatePodcastFn = async (documentId: string) => {
  const response = await api.post(
    `${API_URL}/generate`,
    { documentId }
  );
  return response.data.data.podcast;
};
