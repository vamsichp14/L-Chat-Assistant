import { Group } from '@/models/usermodel';
import { apiClient } from './apiConfig';

export interface CreateUserGroupPayload {
  name: string;
  comment: string;
  numberOfUsers: number;
  children: never[];
  parent: null;
  enabled: boolean;
}

export const userGroupsApi = {
  getAll: async () => {
    const response = await apiClient.get<Group[]>('/usergroups');
    return response.data;
  },

  /**
   * POST /usergroups — creates a new user group.
   *
   * Legacy verified behavior:
   *   - Returns HTTP 200 with an empty response body.
   *   - The group ID is not returned; the caller builds the local object from
   *     the submitted payload and appends it to the Edit Customer local state.
   *   - Permanent assignment requires a subsequent PUT /cust.
   */
  create: async (payload: CreateUserGroupPayload): Promise<void> => {
    await apiClient.post('/usergroups', payload);
  },

  /**
   * PUT /usergroups — updates an existing User Group with its complete object.
   *
   * Verified legacy behavior for Create Floating License:
   *   - The caller appends a new FloatingLicenseConfig entry (id: null) to
   *     group.floatingLicenseConfigs and sends the complete Group back.
   *   - The backend persists the new config and returns 201 Created.
   *   - Request size is approximately 835 KB due to full nested objects.
   *   - Do NOT reduce to { id } references — the backend reads all nested fields.
   *
   * The payload is serialized via the global apiClient transformRequest
   * (serializeJacksonIdentity), matching the legacy request structure.
   */
  update: async (group: Group): Promise<Group> => {
    const response = await apiClient.put<Group>('/usergroups', group);
    return response.data;
  },

  /**
   * DELETE /usergroups/{id} — removes a user group.
   *
   * Legacy verified behavior:
   *   - No request body.
   *   - Returns HTTP 200.
   *   - The frontend removes the group from the local Edit Customer state
   *     and defers the customer assignment update to PUT /cust on Apply.
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/usergroups/${id}`);
  },
};
