// Mock data for the application
// In production, this would be fetched from APIs

export interface Profile {
  id: string;
  name: string;
  description: string;
  userLicenses: number;
  floatingLicenses: number;
  assignedUsers: number;
  prolongationTime: string;
  roles: Role[];
  featureAccess: FeatureAccess[];
}

export interface Role {
  id: string;
  name: string;
  value: number;
}

export interface FeatureAccess {
  featureId: string;
  roleId: string;
  version: string;
  accessLevel: string;
}

export interface Feature {
  id: string;
  name: string;
  parentId: string | null;
  versions: string[];
  accessLevels: string[];
  description: string;
  usedInProfiles: number;
  children?: Feature[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  language: string;
  userGroup: string;
  gdprConsent: boolean;
  deliveryNote: string;
  contactPerson: string;
  licenses: License[];
}

export interface License {
  id: string;
  hardwareIds: string[];
  profileId: string;
  roleId: string;
  creationDate: string;
  expirationDate: string;
  maintenanceDate: string;
  status: 'active' | 'expired' | 'expiring';
}

export interface UserGroup {
  id: string;
  name: string;
  parentId: string | null;
  assignedUsersCount: number;
  children?: UserGroup[];
}

export interface SymmetricKey {
  id: string;
  description: string;
  value: string;
  status: 'active' | 'inactive';
  createdOn: string;
  lastRotated: string;
  usedBy: string[];
}

// Mock Profiles
export const mockProfiles: Profile[] = [
  {
    id: '1',
    name: 'Professional Plan',
    description: 'Full-featured professional license',
    userLicenses: 50,
    floatingLicenses: 10,
    assignedUsers: 45,
    prolongationTime: '365 days',
    roles: [
      { id: 'r1', name: 'Admin', value: 100 },
      { id: 'r2', name: 'Power User', value: 75 },
      { id: 'r3', name: 'Standard User', value: 50 },
    ],
    featureAccess: [],
  },
  {
    id: '2',
    name: 'Enterprise Plan',
    description: 'Enterprise-grade license with all features',
    userLicenses: 200,
    floatingLicenses: 50,
    assignedUsers: 180,
    prolongationTime: '365 days',
    roles: [
      { id: 'r1', name: 'Admin', value: 100 },
      { id: 'r2', name: 'Manager', value: 80 },
      { id: 'r3', name: 'User', value: 50 },
    ],
    featureAccess: [],
  },
  {
    id: '3',
    name: 'Starter Plan',
    description: 'Basic license for small teams',
    userLicenses: 10,
    floatingLicenses: 2,
    assignedUsers: 8,
    prolongationTime: '365 days',
    roles: [
      { id: 'r1', name: 'Admin', value: 100 },
      { id: 'r2', name: 'User', value: 50 },
    ],
    featureAccess: [],
  },
];

// Mock Features
export const mockFeatures: Feature[] = [
  {
    id: 'f1',
    name: 'Core Features',
    parentId: null,
    versions: ['1.0', '2.0', '3.0'],
    accessLevels: ['Full', 'Limited', 'Disabled'],
    description: 'Core system functionality',
    usedInProfiles: 3,
    children: [
      {
        id: 'f1.1',
        name: 'User Management',
        parentId: 'f1',
        versions: ['1.0', '2.0'],
        accessLevels: ['Full', 'Limited', 'Disabled'],
        description: 'User creation and management',
        usedInProfiles: 3,
      },
      {
        id: 'f1.2',
        name: 'License Management',
        parentId: 'f1',
        versions: ['1.0', '2.0'],
        accessLevels: ['Full', 'Limited', 'Disabled'],
        description: 'License allocation and tracking',
        usedInProfiles: 2,
      },
    ],
  },
  {
    id: 'f2',
    name: 'Advanced Features',
    parentId: null,
    versions: ['1.0', '2.0'],
    accessLevels: ['Full', 'Limited', 'Disabled'],
    description: 'Advanced system capabilities',
    usedInProfiles: 2,
    children: [
      {
        id: 'f2.1',
        name: 'Analytics',
        parentId: 'f2',
        versions: ['1.0'],
        accessLevels: ['Full', 'Disabled'],
        description: 'System analytics and reporting',
        usedInProfiles: 1,
      },
    ],
  },
];

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'u1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    language: 'en',
    userGroup: 'Engineering',
    gdprConsent: true,
    deliveryNote: 'Standard delivery',
    contactPerson: 'Jane Smith',
    licenses: [
      {
        id: 'l1',
        hardwareIds: ['HW001', 'HW002'],
        profileId: '1',
        roleId: 'r2',
        creationDate: '2024-01-15',
        expirationDate: '2025-01-15',
        maintenanceDate: '2024-07-15',
        status: 'active',
      },
      {
        id: 'l2',
        hardwareIds: ['HW003'],
        profileId: '1',
        roleId: 'r3',
        creationDate: '2024-03-01',
        expirationDate: '2024-11-15',
        maintenanceDate: '2024-09-01',
        status: 'expiring',
      },
    ],
  },
  {
    id: 'u2',
    name: 'Alice Johnson',
    email: 'alice.johnson@example.com',
    language: 'de',
    userGroup: 'Sales',
    gdprConsent: true,
    deliveryNote: 'Express delivery',
    contactPerson: 'Bob Wilson',
    licenses: [
      {
        id: 'l3',
        hardwareIds: ['HW004'],
        profileId: '2',
        roleId: 'r1',
        creationDate: '2023-12-01',
        expirationDate: '2024-12-01',
        maintenanceDate: '2024-06-01',
        status: 'active',
      },
    ],
  },
  {
    id: 'u3',
    name: 'Bob Smith',
    email: 'bob.smith@example.com',
    language: 'fr',
    userGroup: 'Marketing',
    gdprConsent: false,
    deliveryNote: 'Standard delivery',
    contactPerson: 'Carol Davis',
    licenses: [
      {
        id: 'l4',
        hardwareIds: ['HW005'],
        profileId: '3',
        roleId: 'r2',
        creationDate: '2023-06-01',
        expirationDate: '2024-06-01',
        maintenanceDate: '2024-01-01',
        status: 'expired',
      },
    ],
  },
];

// Mock User Groups
export const mockUserGroups: UserGroup[] = [
  {
    id: 'g1',
    name: 'Engineering',
    parentId: null,
    assignedUsersCount: 45,
    children: [
      {
        id: 'g1.1',
        name: 'Frontend',
        parentId: 'g1',
        assignedUsersCount: 20,
      },
      {
        id: 'g1.2',
        name: 'Backend',
        parentId: 'g1',
        assignedUsersCount: 25,
      },
    ],
  },
  {
    id: 'g2',
    name: 'Sales',
    parentId: null,
    assignedUsersCount: 30,
  },
  {
    id: 'g3',
    name: 'Marketing',
    parentId: null,
    assignedUsersCount: 15,
  },
];

// Mock Keys
export const mockKeys: SymmetricKey[] = [
  {
    id: 'key1',
    description: 'Production Encryption Key',
    value: '********************************',
    status: 'active',
    createdOn: '2024-01-01',
    lastRotated: '2024-06-01',
    usedBy: ['License Server', 'API Gateway'],
  },
  {
    id: 'key2',
    description: 'Development Key',
    value: '********************************',
    status: 'active',
    createdOn: '2024-03-15',
    lastRotated: '2024-03-15',
    usedBy: ['Dev Server'],
  },
];

// Dashboard Stats
export const getDashboardStats = () => {
  const totalLicenses = mockUsers.reduce((acc, user) => acc + user.licenses.length, 0);
  const expiringLicenses = mockUsers.reduce(
    (acc, user) => acc + user.licenses.filter((l) => l.status === 'expiring').length,
    0
  );
  const activeUsers = mockUsers.filter((user) =>
    user.licenses.some((l) => l.status === 'active')
  ).length;

  return {
    totalLicenses,
    expiringLicenses,
    profilesCount: mockProfiles.length,
    featuresCount: mockFeatures.length,
    activeUsers,
  };
};
