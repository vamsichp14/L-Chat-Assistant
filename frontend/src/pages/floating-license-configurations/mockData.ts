// API bindings are tracked under PDMAINT-1755 and will be added
// only after the UI phases are reviewed.

// ─── Page-view types ──────────────────────────────────────────────────────────

export type FloatingConfigGroupView = {
  id: number;
  name: string;
  parentId: number | null;
  children: FloatingConfigGroupView[];
  /**
   * null = count not yet known (real API groups before configuration binding).
   * 0   = confirmed zero from a real API response.
   * n>0 = confirmed count from a real API response or a mock fixture.
   */
  configurationCount: number | null;
};

export type FloatingConfigurationFeatureView = {
  id: number;
  name: string;
  version: string;
};

export type FloatingConfigurationView = {
  id: number;
  /** Backend version stamp — required for optimistic-lock checks in Edit (Checkpoint C+). */
  versionId: number;
  /** Soft-enabled flag from the backend — surfaced here for future Edit binding. */
  enabled: boolean;
  groupId: number;
  groupName: string;
  productProfileId: number;
  productProfileName: string;
  profileRoleId: number;
  profileRoleName: string;
  /** LIMAS System User that owns this configuration (from list response). */
  systemUserId: number | null;
  systemUserName: string | null;
  numberOfLicenses: number;
  numberOfOccupiedLicenses: number;
  maxCheckoutTimeInHours: number;
  availableForCheckout: boolean;
  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
  features: FloatingConfigurationFeatureView[];
};

export type FloatingConfigurationFilters = {
  groupIds: number[];
  productProfileIds: number[];
  profileRoleIds: number[];
  groupName: string;
  expirationDate: string;
  maintenanceDate: string;
  checkoutAvailability: "all" | "available" | "unavailable";
  groupClassification:
    | "all"
    | "with-configurations"
    | "without-configurations";
  includeSubgroups: boolean;
};

export type FloatingConfigurationEditorValues = {
  groupId: string;
  productProfileId: string;
  profileRoleId: string;
  numberOfLicenses: string;
  maxCheckoutTimeInHours: string;
  availableForCheckout: boolean;
  expirationDate: string;
  maintenanceDate: string;
};

// ─── Stable empty filter constant ─────────────────────────────────────────────

export const EMPTY_FLOATING_CONFIGURATION_FILTERS: FloatingConfigurationFilters =
  {
    groupIds: [],
    productProfileIds: [],
    profileRoleIds: [],
    groupName: "",
    expirationDate: "",
    maintenanceDate: "",
    checkoutAvailability: "all",
    groupClassification: "all",
    includeSubgroups: false,
  };

// ─── Mock Group hierarchy ──────────────────────────────────────────────────────
//
// Structure:
//   CLAASGROUP (id: 1)
//     CLAAS Development (id: 2)
//     CLAAS Testing (id: 3)
//   STIHL (id: 4)
//     STIHL Engineering — Advanced Powertrain Division (id: 5)
//   Demo Group (id: 6)   ← no children, no configurations

export const MOCK_GROUP_HIERARCHY: FloatingConfigGroupView[] = [
  {
    id: 1,
    name: "CLAASGROUP",
    parentId: null,
    configurationCount: 3,
    children: [
      {
        id: 2,
        name: "CLAAS Development",
        parentId: 1,
        configurationCount: 4,
        children: [],
      },
      {
        id: 3,
        name: "CLAAS Testing",
        parentId: 1,
        configurationCount: 2,
        children: [],
      },
    ],
  },
  {
    id: 4,
    name: "STIHL",
    parentId: null,
    configurationCount: 2,
    children: [
      {
        id: 5,
        name: "STIHL Engineering — Advanced Powertrain Division",
        parentId: 4,
        configurationCount: 1,
        children: [],
      },
    ],
  },
  {
    id: 6,
    name: "Demo Group",
    parentId: null,
    configurationCount: 0,
    children: [],
  },
];

// ─── Mock configurations ───────────────────────────────────────────────────────

export const MOCK_CONFIGURATIONS: FloatingConfigurationView[] = [
  // ── CLAASGROUP (id: 1) ───────────────────────────────────────────────────
  {
    id: 101,
    versionId: 0,
    enabled: true,
    groupId: 1,
    groupName: "CLAASGROUP",
    productProfileId: 10,
    productProfileName: "CLAAS EASY on board",
    profileRoleId: 20,
    profileRoleName: "Standard User",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 10,
    numberOfOccupiedLicenses: 0,
    maxCheckoutTimeInHours: 48,
    availableForCheckout: true,
    expirationDate: "2027-12-31",
    maintenanceDate: "2026-12-31",
    createdDate: "2024-01-15",
    modifiedDate: "2024-06-01",
    features: [
      { id: 1, name: "BASE", version: "4.2" },
      { id: 2, name: "ADVANCED_MAPS", version: "2.0" },
    ],
  },
  {
    id: 102,
    versionId: 0,
    enabled: true,
    groupId: 1,
    groupName: "CLAASGROUP",
    productProfileId: 11,
    productProfileName: "CLAAS TELEMATICS Pro — Fleet Management Suite",
    profileRoleId: 21,
    profileRoleName: "Administrator",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 5,
    numberOfOccupiedLicenses: 5,
    maxCheckoutTimeInHours: 24,
    availableForCheckout: false,
    expirationDate: "2025-03-01",
    maintenanceDate: null,
    createdDate: "2023-08-10",
    modifiedDate: "2024-02-14",
    features: [
      { id: 3, name: "TELEMATICS_CORE", version: "3.1" },
      { id: 4, name: "FLEET_MANAGER", version: "1.5" },
      { id: 5, name: "REMOTE_DIAGNOSTICS", version: "2.2" },
    ],
  },
  {
    id: 103,
    versionId: 0,
    enabled: true,
    groupId: 1,
    groupName: "CLAASGROUP",
    productProfileId: 10,
    productProfileName: "CLAAS EASY on board",
    profileRoleId: 22,
    profileRoleName: "Read Only",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 20,
    numberOfOccupiedLicenses: 8,
    maxCheckoutTimeInHours: 72,
    availableForCheckout: true,
    expirationDate: "2024-09-30",
    maintenanceDate: "2024-03-31",
    createdDate: "2023-01-20",
    modifiedDate: "2024-09-01",
    features: [{ id: 1, name: "BASE", version: "4.2" }],
  },

  // ── CLAAS Development (id: 2) ────────────────────────────────────────────
  {
    id: 201,
    versionId: 0,
    enabled: true,
    groupId: 2,
    groupName: "CLAAS Development",
    productProfileId: 12,
    productProfileName: "CLAAS DEVELOP — Internal R&D",
    profileRoleId: 20,
    profileRoleName: "Standard User",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 15,
    numberOfOccupiedLicenses: 9,
    maxCheckoutTimeInHours: 168,
    availableForCheckout: true,
    expirationDate: "2028-06-30",
    maintenanceDate: "2027-06-30",
    createdDate: "2024-03-01",
    modifiedDate: "2024-07-15",
    features: [
      { id: 6, name: "DEV_TOOLS", version: "5.0" },
      { id: 7, name: "SIMULATION", version: "1.0" },
    ],
  },
  {
    id: 202,
    versionId: 0,
    enabled: true,
    groupId: 2,
    groupName: "CLAAS Development",
    productProfileId: 13,
    productProfileName: "CLAAS CANalyzer Integration Pack",
    profileRoleId: 23,
    profileRoleName: "Developer",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 8,
    numberOfOccupiedLicenses: 8,
    maxCheckoutTimeInHours: 8,
    availableForCheckout: false,
    expirationDate: "2026-01-15",
    maintenanceDate: "2025-07-15",
    createdDate: "2024-05-01",
    modifiedDate: "2024-08-20",
    features: [
      { id: 8, name: "CANANALYZER_CORE", version: "17.0" },
      { id: 9, name: "CAN_FD_OPTION", version: "2.0" },
    ],
  },
  {
    id: 203,
    versionId: 0,
    enabled: true,
    groupId: 2,
    groupName: "CLAAS Development",
    productProfileId: 14,
    productProfileName: "CLAAS Functional Safety Toolkit",
    profileRoleId: 23,
    profileRoleName: "Developer",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 3,
    numberOfOccupiedLicenses: 1,
    maxCheckoutTimeInHours: 96,
    availableForCheckout: true,
    expirationDate: null,
    maintenanceDate: null,
    createdDate: "2024-06-10",
    modifiedDate: "2024-06-10",
    features: [{ id: 10, name: "ISO26262_CHECKER", version: "2.4" }],
  },
  {
    id: 204,
    versionId: 0,
    enabled: true,
    groupId: 2,
    groupName: "CLAAS Development",
    productProfileId: 10,
    productProfileName: "CLAAS EASY on board",
    profileRoleId: 22,
    profileRoleName: "Read Only",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 2,
    numberOfOccupiedLicenses: 0,
    maxCheckoutTimeInHours: 24,
    availableForCheckout: true,
    expirationDate: "2025-11-01",
    maintenanceDate: "2025-05-01",
    createdDate: "2023-11-01",
    modifiedDate: "2024-04-30",
    features: [],
  },

  // ── CLAAS Testing (id: 3) ────────────────────────────────────────────────
  {
    id: 301,
    versionId: 0,
    enabled: true,
    groupId: 3,
    groupName: "CLAAS Testing",
    productProfileId: 15,
    productProfileName: "CLAAS Test Bench Suite",
    profileRoleId: 24,
    profileRoleName: "Tester",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 12,
    numberOfOccupiedLicenses: 3,
    maxCheckoutTimeInHours: 48,
    availableForCheckout: true,
    expirationDate: "2027-03-31",
    maintenanceDate: "2026-09-30",
    createdDate: "2024-01-01",
    modifiedDate: "2024-09-10",
    features: [
      { id: 11, name: "HiL_INTERFACE", version: "3.3" },
      { id: 12, name: "COVERAGE_TOOL", version: "1.1" },
    ],
  },
  {
    id: 302,
    versionId: 0,
    enabled: true,
    groupId: 3,
    groupName: "CLAAS Testing",
    productProfileId: 16,
    productProfileName: "CLAAS SiL/HiL Automation",
    profileRoleId: 24,
    profileRoleName: "Tester",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 6,
    numberOfOccupiedLicenses: 6,
    maxCheckoutTimeInHours: 12,
    availableForCheckout: false,
    expirationDate: "2024-12-01",
    maintenanceDate: "2024-06-01",
    createdDate: "2023-06-15",
    modifiedDate: "2024-06-15",
    features: [{ id: 13, name: "SIL_CORE", version: "4.0" }],
  },

  // ── STIHL (id: 4) ────────────────────────────────────────────────────────
  {
    id: 401,
    versionId: 0,
    enabled: true,
    groupId: 4,
    groupName: "STIHL",
    productProfileId: 17,
    productProfileName: "STIHL Fleet Connect",
    profileRoleId: 20,
    profileRoleName: "Standard User",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 25,
    numberOfOccupiedLicenses: 11,
    maxCheckoutTimeInHours: 48,
    availableForCheckout: true,
    expirationDate: "2028-12-31",
    maintenanceDate: "2027-12-31",
    createdDate: "2024-02-01",
    modifiedDate: "2024-07-01",
    features: [
      { id: 14, name: "CONNECT_BASE", version: "2.0" },
      { id: 15, name: "DIAGNOSTICS", version: "1.0" },
    ],
  },
  {
    id: 402,
    versionId: 0,
    enabled: true,
    groupId: 4,
    groupName: "STIHL",
    productProfileId: 18,
    productProfileName: "STIHL Powertrain Analytics",
    profileRoleId: 21,
    profileRoleName: "Administrator",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 4,
    numberOfOccupiedLicenses: 2,
    maxCheckoutTimeInHours: 720,
    availableForCheckout: true,
    expirationDate: "2025-06-30",
    maintenanceDate: null,
    createdDate: "2024-04-15",
    modifiedDate: "2024-09-05",
    features: [{ id: 16, name: "ANALYTICS_ENGINE", version: "3.0" }],
  },

  // ── STIHL Engineering — Advanced Powertrain Division (id: 5) ────────────
  {
    id: 501,
    versionId: 0,
    enabled: true,
    groupId: 5,
    groupName: "STIHL Engineering — Advanced Powertrain Division",
    productProfileId: 19,
    productProfileName: "STIHL Powertrain Design Suite",
    profileRoleId: 23,
    profileRoleName: "Developer",
    systemUserId: null,
    systemUserName: null,
    numberOfLicenses: 7,
    numberOfOccupiedLicenses: 4,
    maxCheckoutTimeInHours: 240,
    availableForCheckout: true,
    expirationDate: "2029-03-31",
    maintenanceDate: "2028-03-31",
    createdDate: "2024-01-10",
    modifiedDate: "2024-08-01",
    features: [
      { id: 17, name: "DESIGN_CORE", version: "6.1" },
      { id: 18, name: "CFD_MODULE", version: "2.3" },
      { id: 19, name: "FEA_MODULE", version: "1.8" },
    ],
  },
];
