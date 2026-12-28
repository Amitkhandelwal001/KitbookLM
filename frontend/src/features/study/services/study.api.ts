import { api } from '@/lib/api';

const API_URL = 'http://localhost:5001/api/study';

export const generateStudyMaterialsFn = async (documentId: string, sections: string[]) => {
  const response = await api.post(
    `${API_URL}/generate`,
    { documentId, sections }
  );
  return response.data.data;
};

export const fetchStudyDataFn = async (documentId: string) => {
  const response = await api.get(`${API_URL}/${documentId}`);
  return response.data.data;
};
