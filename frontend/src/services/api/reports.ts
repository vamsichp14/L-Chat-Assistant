import { apiClient } from "./apiConfig";

export interface HardwareIdSearchItem {
  "@id"?: string;
  id: number;
  hardwareIdString: string | null;
  details: string | null;
  hardwareId: string | null;
}

export const searchHardwareIds = async (
  searchText: string
): Promise<HardwareIdSearchItem[]> => {
  const normalizedSearch = searchText.trim();

  if (!normalizedSearch) {
    return [];
  }

  const response = await apiClient.get<HardwareIdSearchItem[]>(
    "/hardwareId/search",
    {
      params: {
        searchHardwareIdString: normalizedSearch,
      },
    }
  );

  return Array.isArray(response.data) ? response.data : [];
};

export interface StandardLicenseReportItem {
  group: string | null;
  productProfile: string | null;
  profileRole: string | null;
  email: string | null;
  contact: string | null;
  hardwareId: string | null;
  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
  deletedOn: string | null;
  feature: string | null;
  featureVersion: string | null;
}

export interface ReportPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface DeletedStandardLicenseReportItem {
  "@id"?: string;
  id: number;
  licenseId: number;
  hardwareId: string | null;
  email: string | null;
  contact: string | null;
  expirationDate: string | null;
  maintenanceDate: string | null;
  enabled: boolean;
  productProfileName: string | null;
  profileRoleName: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
  deletedOn: string | null;
  groupName: string | null;
  featureName: string | null;
  featureVersion: string | null;
}

export interface GetStandardLicensesReportParams {
  page: number;
  size: number;
}

export interface DeletedFloatingConfigurationReportFilters {
  deletedBy: string | null;
  createdBy: string | null;
  groupName: string | null;
}

export interface GetAllFloatingLicensesParams {
  filters: FloatingLicenseReportFilters | null;
  pageSize?: number;
}

export interface GetAllDeletedFloatingLicensesParams {
  filters: DeletedFloatingLicenseReportFilters | null;
  pageSize?: number;
}

export interface GetAllDeletedFloatingConfigurationsParams {
  filters: DeletedFloatingConfigurationReportFilters | null;
  pageSize?: number;
}

export interface GetAllFloatingConfigurationsParams {
  filters: FloatingConfigurationReportFilters | null;
  pageSize?: number;
}

export interface FloatingConfigurationSystemUserFilter {
  id: number;
}

export interface FloatingConfigurationReportFilters {
  group: ReportGroupFilter[];
  productProfile: ReportProfileFilter[];
  profileRole: ReportRoleFilter[];
  feature: unknown[];
  featureVersion: unknown[];
  systemUser: FloatingConfigurationSystemUserFilter[];
  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
  availableForCheckout: boolean;
}

export interface DeletedFloatingConfigurationReportItem {
  "@id"?: string;
  id: number;
  floatingLicenseConfigId: number;
  versionId: number;
  enabled: boolean;
  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
  groupName: string | null;
  productProfileName: string | null;
  profileRoleName: string | null;
  createdBy: string | null;
  deletedBy: string | null;
  numberOfLicenses: number | null;
  numberOfOccupiedLicenses: number | null;
  maxCheckoutTimeInHours: number | null;
  availableForCheckout: boolean;
  featureName: string | null;
  featureVersion: string | null;
}

export interface FloatingConfigurationReportItem {
  group: string | null;
  productProfile: string | null;
  profileRole: string | null;
  expirationDate: string | null;
  maintenanceDate: string | null;
  modifiedDate: string | null;
  createdDate: string | null;
  feature: string | null;
  featureVersion: string | null;
  systemUser: string | null;
  deletedBy: string | null;
  numberOfOccupiedLicenses: string | null;
  availableForCheckout: string | null;
}

export interface ReportGroupFilter {
  id: number;
  name: string;
  comment: string | null;
}

export interface ReportProfileFilter {
  id: number;
  name: string;
}

export interface ReportRoleFilter {
  id: number;
  name: string;
  productProfileId: number;
}

export interface StandardLicenseReportFilters {
  group: ReportGroupFilter[];
  productProfile: ReportProfileFilter[];
  profileRole: ReportRoleFilter[];
  feature: unknown[];
  featureVersion: unknown[];
  systemUser: unknown | null;
  email: string | null;
  hardwareId: unknown[];
  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
}

export interface DeletedFloatingLicenseReportItem {
  "@id"?: string;
  id: number;
  hardwareId: string | null;
  userId: number | null;
  createdOn: string | null;
  expiringOn: string | null;
  enabled: boolean;
  floatingLicenseConfigId: number | null;
  /** Local backend returns userEmail; legacy backend may return email. */
  userEmail?: string | null;
  email?: string | null;
  contact: string | null;
  deletedOn: string | null;
  productProfileName: string | null;
  profileRoleName: string | null;
  featureName: string | null;
  featureVersion: string | null;
}

export interface DeletedFloatingLicenseReportFilters {
  expirationDate: string | null;
  deletionDate: string | null;
  email: string | null;
  hardwareId: string | null;
}

export interface FloatingHardwareIdFilter {
  id: number;
  hardwareIdString: string;
}

export interface FloatingLicenseReportFilters {
  productProfile: ReportProfileFilter[];
  profileRole: ReportRoleFilter[];
  feature: unknown[];
  featureVersion: unknown[];
  createdDate: string | null;
  email: string | null;
  expirationDate: string | null;
  hardwareId: FloatingHardwareIdFilter[];
}

export type FloatingLicenseReportItem = Record<string, unknown>;

export interface DeletedLicenseReportFilters {
  email: string | null;
  hardwareId: string | null;
  expirationDate: string | null;
  deletionDate: string | null;
}

export interface GetAllStandardLicensesParams {
  filters: StandardLicenseReportFilters | null;
  pageSize?: number;
}

export interface GetAllDeletedLicensesParams {
  filters: DeletedLicenseReportFilters | null;
  pageSize?: number;
}

function isReportPage<T>(value: unknown): value is ReportPage<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    "content" in value &&
    Array.isArray((value as ReportPage<T>).content) &&
    "totalElements" in value &&
    "last" in value &&
    "number" in value
  );
}

export const reportsApi = {
  getStandardLicenses: async (
    params: GetStandardLicensesReportParams
  ): Promise<ReportPage<StandardLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.get<ReportPage<StandardLicenseReportItem>>(
      "/report/allstandardlicenses",
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<StandardLicenseReportItem>(response.data)) {
      throw new Error("The Standard Licenses report returned an invalid page response.");
    }
    return response.data;
  },

  getDeletedStandardLicenses: async (
    params: GetStandardLicensesReportParams
  ): Promise<ReportPage<DeletedStandardLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.get<ReportPage<DeletedStandardLicenseReportItem>>(
      "/report/allstandarddeleted",
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<DeletedStandardLicenseReportItem>(response.data)) {
      throw new Error("The Deleted Licenses report returned an invalid page response.");
    }
    return response.data;
  },

  getFilteredStandardLicenses: async (
    params: GetStandardLicensesReportParams,
    filters: StandardLicenseReportFilters
  ): Promise<ReportPage<StandardLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.post<ReportPage<StandardLicenseReportItem>>(
      "/report/standardlicenses",
      filters,
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<StandardLicenseReportItem>(response.data)) {
      throw new Error("The filtered Standard Licenses report returned an invalid page response.");
    }
    return response.data;
  },

  getFilteredDeletedLicenses: async (
    params: GetStandardLicensesReportParams,
    filters: DeletedLicenseReportFilters
  ): Promise<ReportPage<DeletedStandardLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.post<ReportPage<DeletedStandardLicenseReportItem>>(
      "/report/deletedlicenses",
      filters,
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<DeletedStandardLicenseReportItem>(response.data)) {
      throw new Error("The filtered Deleted Licenses report returned an invalid page response.");
    }
    return response.data;
  },

  getAllStandardLicenseRows: async ({
    filters,
    pageSize = 500,
  }: GetAllStandardLicensesParams): Promise<StandardLicenseReportItem[]> => {
    const allRows: StandardLicenseReportItem[] = [];
    let page = 0;
    let hasMorePages = true;
    while (hasMorePages) {
      const result = filters
        ? await reportsApi.getFilteredStandardLicenses({ page, size: pageSize }, filters)
        : await reportsApi.getStandardLicenses({ page, size: pageSize });
      allRows.push(...result.content);
      hasMorePages = !result.last;
      page += 1;
    }
    return allRows;
  },

  getAllDeletedLicenseRows: async ({
    pageSize = 500,
  }: GetAllDeletedLicensesParams): Promise<DeletedStandardLicenseReportItem[]> => {
    // Deleted Standard Licenses is permanently bound to the legacy GET
    // /report/allstandarddeleted. The complete dataset is page-swept from that
    // endpoint only — POST /report/deletedlicenses is never used, and filtering
    // is applied client-side over this complete dataset.
    const allRows: DeletedStandardLicenseReportItem[] = [];
    let page = 0;
    let hasMorePages = true;
    while (hasMorePages) {
      const result = await reportsApi.getDeletedStandardLicenses({ page, size: pageSize });
      allRows.push(...result.content);
      hasMorePages = !result.last;
      page += 1;
    }
    return allRows;
  },

  getAllFloatingLicenses: async (
    params: GetStandardLicensesReportParams
  ): Promise<ReportPage<FloatingLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.get<ReportPage<FloatingLicenseReportItem>>(
      "/report/allfloatinglicenses",
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<FloatingLicenseReportItem>(response.data)) {
      throw new Error("The Floating Licenses report returned an invalid response.");
    }
    return response.data;
  },

  getFilteredFloatingLicenses: async (
    params: GetStandardLicensesReportParams,
    filters: FloatingLicenseReportFilters
  ): Promise<ReportPage<FloatingLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.post<ReportPage<FloatingLicenseReportItem>>(
      "/report/floatinglicenses",
      filters,
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<FloatingLicenseReportItem>(response.data)) {
      throw new Error("The Floating Licenses report returned an invalid response.");
    }
    return response.data;
  },

  getDeletedFloatingLicenses: async (
    params: GetStandardLicensesReportParams
  ): Promise<ReportPage<DeletedFloatingLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.get<ReportPage<DeletedFloatingLicenseReportItem>>(
      "/report/allfloatingdeleted",
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<DeletedFloatingLicenseReportItem>(response.data)) {
      throw new Error("The Deleted Floating Licenses report returned an invalid response.");
    }
    return response.data;
  },

  getFilteredDeletedFloatingLicenses: async (
    params: GetStandardLicensesReportParams,
    filters: DeletedFloatingLicenseReportFilters
  ): Promise<ReportPage<DeletedFloatingLicenseReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.post<ReportPage<DeletedFloatingLicenseReportItem>>(
      "/report/deletedfloating",
      filters,
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<DeletedFloatingLicenseReportItem>(response.data)) {
      throw new Error("The filtered Deleted Floating Licenses report returned an invalid response.");
    }
    return response.data;
  },

  getAllFloatingLicenseRows: async ({
    pageSize = 500,
  }: GetAllFloatingLicensesParams): Promise<FloatingLicenseReportItem[]> => {
    // Floating Licenses (Active) is bound to the legacy GET /report/allfloatinglicenses.
    // The complete dataset is page-swept from that endpoint only; filtering is
    // applied client-side (POST /floatinglicenses is never used here).
    const allRows: FloatingLicenseReportItem[] = [];
    let page = 0;
    let last = false;
    while (!last) {
      const result = await reportsApi.getAllFloatingLicenses({ page, size: pageSize });
      allRows.push(...result.content);
      last = result.last;
      page += 1;
    }
    return allRows;
  },

  getAllDeletedFloatingLicenses: async ({
    pageSize = 500,
  }: GetAllDeletedFloatingLicensesParams): Promise<DeletedFloatingLicenseReportItem[]> => {
    // Floating Licenses (Deleted) is bound to the legacy GET /report/allfloatingdeleted.
    // The complete dataset is page-swept from that endpoint only; filtering is
    // applied client-side (POST /deletedfloating is never used here).
    const rows: DeletedFloatingLicenseReportItem[] = [];
    let page = 0;
    let last = false;
    while (!last) {
      const result = await reportsApi.getDeletedFloatingLicenses({ page, size: pageSize });
      rows.push(...result.content);
      last = result.last;
      page += 1;
    }
    return rows;
  },

  getFilteredFloatingConfigurations: async (
    params: GetStandardLicensesReportParams,
    filters: FloatingConfigurationReportFilters
  ): Promise<ReportPage<FloatingConfigurationReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.post<ReportPage<FloatingConfigurationReportItem>>(
      "/report/filteredconfigs",
      filters,
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<FloatingConfigurationReportItem>(response.data)) {
      throw new Error("The filtered Floating Configurations report returned an invalid response.");
    }
    return response.data;
  },

  getFilteredDeletedFloatingConfigurations: async (
    params: GetStandardLicensesReportParams,
    filters: DeletedFloatingConfigurationReportFilters
  ): Promise<ReportPage<DeletedFloatingConfigurationReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.post<ReportPage<DeletedFloatingConfigurationReportItem>>(
      "/report/deletedconfigs",
      filters,
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<DeletedFloatingConfigurationReportItem>(response.data)) {
      throw new Error("The filtered Deleted Configurations report returned an invalid response.");
    }
    return response.data;
  },

  getDeletedFloatingConfigurations: async (
    params: GetStandardLicensesReportParams
  ): Promise<ReportPage<DeletedFloatingConfigurationReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.get<ReportPage<DeletedFloatingConfigurationReportItem>>(
      "/report/alldeleted",
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<DeletedFloatingConfigurationReportItem>(response.data)) {
      throw new Error("The Deleted Floating Configurations report returned an invalid response.");
    }
    return response.data;
  },

  getFloatingConfigurations: async (
    params: GetStandardLicensesReportParams
  ): Promise<ReportPage<FloatingConfigurationReportItem>> => {
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The report page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The report page size is invalid.");
    }
    const response = await apiClient.get<ReportPage<FloatingConfigurationReportItem>>(
      "/report/all",
      { params: { page: params.page, size: params.size } }
    );
    if (!isReportPage<FloatingConfigurationReportItem>(response.data)) {
      throw new Error("The Floating Configurations report returned an invalid response.");
    }
    return response.data;
  },

  getAllDeletedFloatingConfigurationRows: async ({
    pageSize = 500,
  }: GetAllDeletedFloatingConfigurationsParams): Promise<DeletedFloatingConfigurationReportItem[]> => {
    // Deleted Floating Configurations is bound to the legacy GET
    // /report/alldeleted. The complete dataset is page-swept from that endpoint
    // only; filtering is applied client-side (POST /deletedconfigs is never used).
    const rows: DeletedFloatingConfigurationReportItem[] = [];
    let page = 0;
    let last = false;
    while (!last) {
      const result = await reportsApi.getDeletedFloatingConfigurations({ page, size: pageSize });
      rows.push(...result.content);
      last = result.last;
      page += 1;
    }
    return rows;
  },

  getAllFloatingConfigurationRows: async ({
    pageSize = 500,
  }: GetAllFloatingConfigurationsParams): Promise<FloatingConfigurationReportItem[]> => {
    // Active Floating Configurations is bound to the legacy GET /report/all.
    // The complete dataset is page-swept from that endpoint only; filtering is
    // applied client-side (POST /filteredconfigs is never used).
    const allRows: FloatingConfigurationReportItem[] = [];
    let page = 0;
    let hasMorePages = true;
    while (hasMorePages) {
      const result = await reportsApi.getFloatingConfigurations({ page, size: pageSize });
      allRows.push(...result.content);
      hasMorePages = !result.last;
      page += 1;
    }
    return allRows;
  },
};
