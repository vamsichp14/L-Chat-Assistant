import { apiClient } from "./apiConfig";
import { Group } from "@/models/usermodel";

export const groupsApi = {
  getAll: async () => {
    const response = await apiClient.get<Group[]>("/usergroups");
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Group>(`/usergroups/i/${id}`);
    return response.data;
  },

  create: async (group: Group) => {
    const response = await apiClient.post<Group>("/usergroups", group);
    return { data: response.data, status: response.status };
  },

  update: async (
    id: number,
    group: Partial<Omit<Group, "@id" | "id" | "children">>
  ) => {
    const response = await apiClient.put<Group>(`/usergroups`, group);
    return response.data;
  },

  delete: async (id: number | string) => {
    await apiClient.delete(`/usergroups/${id}`);
  },
};
