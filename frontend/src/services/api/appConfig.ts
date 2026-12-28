import { apiClient } from "./apiConfig";

export interface KeyPair {
  id: number;
  name: string;
  publicKey: string;
  privateKey: string;
  active: boolean;
  keyUID: string;
  "@id": string;
}

export interface EmailConfig {
  id: number;
  smtpServerPort: number;
  smtpServerAuthentication: boolean;
  smtpServerSslTls: boolean;
}

export interface GdprConfig {
  id: number;
  gdprLicense: string;
  gdprComplianceRequired: boolean;
}

export interface DefaultLoginConfig {
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  contact: string;
  local: string;
  enabled: boolean;
  id: number;
  groups: any[];
  profiles: string[];
  systemUserRole: any;
  isPrivate: boolean;
  isDefault: boolean;
  isCustomerConfig: boolean;
  "@id": string;
}

export interface UpdateConfig {
  id: number;
  directory: string;
  dataSubDirectory: string;
  applicationSubDirectory: string;
  repositoryType: string;
  squirrelUpdateServer: boolean;
}

export interface AppConfig {
  defaultLoginConfig?: DefaultLoginConfig;
  emailConfig?: EmailConfig;
  keyPairs?: KeyPair[];
  updateConfig?: UpdateConfig;
  reportsConfig?: any;
  gdprConfig?: GdprConfig;
  keyPair?: KeyPair;
}

export const configApi = {
  getConfig: async (): Promise<AppConfig> => {
    const response = await apiClient.get("/config");
    return response.data;
  },

  updateConfig: async (config: Partial<AppConfig>): Promise<AppConfig> => {
    const response = await apiClient.put("/config", config);
    return response.data;
  },

  createConfig: async (config: Partial<AppConfig>): Promise<AppConfig> => {
    const response = await apiClient.post("/config", config);
    return response.data;
  },
};
