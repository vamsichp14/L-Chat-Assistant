import { RootFeatureData, Feature } from '@/models/apimodel';
import { apiClient } from './apiConfig';

export const featuresApi = {
  getAll: async () => {
    const response = await apiClient.get<RootFeatureData[]>('/features');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<Feature>(`/features/${id}`);
    return response.data;
  },

  create: async (feature: Omit<Feature, 'id'>) => {
    const response = await apiClient.post<RootFeatureData>('/features', feature);
    return response.data;
  },

  update: async (feature: Partial<Feature>) => {
    const response = await apiClient.put<RootFeatureData>('/features', feature);
    return response.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/features/${id}`);
  },

  uploadUpdateManagement: async (feature: FormData) => {
    const response = await apiClient.post<{message: "", data: ""}>('/update-management/u/', feature);
    return response.data;
  },

  deleteUpdates: async (type: string, productId: string | null, featureId: string, version: string, loggedInUser: string) => {
    const safeProductId = productId ?? "null";
    const response = await apiClient.delete<{ message?: string; data?: string }>(
      `/update-management/d/${encodeURIComponent(type)}/${encodeURIComponent(safeProductId)}/${encodeURIComponent(featureId)}/${encodeURIComponent(version)}/${encodeURIComponent(loggedInUser)}`
    );
    return response.data;
  },
  
};
