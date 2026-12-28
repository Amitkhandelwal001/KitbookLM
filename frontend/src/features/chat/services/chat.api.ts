import { api } from '@/lib/api';

const API_URL = 'http://localhost:5001/api/chat';

export const sendChatMessage = async (
  content: string,
  documentId?: string,
  chatId?: string,
  parentId?: string
) => {
  const response = await api.post(
    `${API_URL}/message`,
    { content, documentId, chatId, parentId }
  );
  return response.data;
};

export const getUserChatsFn = async () => {
  const response = await api.get(API_URL);
  return response.data.data;
};

export const getChatHistoryFn = async (chatId: string) => {
  const response = await api.get(`${API_URL}/${chatId}`);
  return response.data.data;
};
