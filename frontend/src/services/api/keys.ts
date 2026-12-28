import { apiClient } from './apiConfig';
import { MockedPPKKey } from '@/stores/dataStore';

export const keysApi = {
  getAll: async () => {
    const response = await apiClient.get<MockedPPKKey[]>('/keys');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<MockedPPKKey>(`/keys/${id}`);
    return response.data;
  },

  create: async (key: Omit<MockedPPKKey, 'id'>) => {
    const response = await apiClient.post<MockedPPKKey>('/keys', key);
    return response.data;
  },

  update: async (id: string, key: Partial<MockedPPKKey>) => {
    const response = await apiClient.put<MockedPPKKey>(`/keys/${id}`, key);
    return response.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/keys/${id}`);
  },

  rotate: async (id: string) => {
    const response = await apiClient.post<MockedPPKKey>(`/keys/${id}/rotate`);
    return response.data;
  },
};
