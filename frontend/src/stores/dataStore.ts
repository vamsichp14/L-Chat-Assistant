import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useConfigStore } from './configStore';
import { usersApi } from '@/services/api/users';
import { profilesApi } from '@/services/api/profiles';
import { featuresApi } from '@/services/api/features';
import { groupsApi } from '@/services/api/groups';
import { keysApi } from '@/services/api/keys';

// Types
export interface MockedRole {
  id: string;
  name: string;
  value: number;
}

export interface MockedFeatureAccess {
  featureId: string;
  roleId: string;
  version: string;
  accessLevel: string;
}

export interface MockedProfile {
  id: string;
  name: string;
  description: string;
  userLicenses: number;
  floatingLicenses: number;
  assignedUsers: number;
  prolongationTime: string;
  roles: MockedRole[];
  featureAccess: MockedFeatureAccess[];
}

export interface MockedFeature {
  id: string;
  name: string;
  parentId: string | null;
  versions: string[];
  accessLevels: string[];
  description: string;
  usedInProfiles: number;
  children?: MockedFeature[];
}

export interface MockedLicense {
  id: string;
  hardwareIds: string[];
  profileId: string;
  roleId: string;
  creationDate: string;
  expirationDate: string;
  maintenanceDate: string;
  status: 'active' | 'expired' | 'expiring';
}

export interface MockedUser {
  id: string;
  name: string;
  email: string;
  language: string;
  userGroup: string;
  gdprConsent: boolean;
  deliveryNote: string;
  contactPerson: string;
  licenses: MockedLicense[];
}

export interface MockedUserGroup {
  id: string;
  name: string;
  parentId: string | null;
  assignedUsersCount: number;
  children?: MockedUserGroup[];
}

export interface MockedPPKKey {
  id: string;
  description: string;
  publicKey: string;
  privateKey: string;
  status: 'active' | 'inactive';
  createdOn: string;
  lastRotated: string;
}

// Generate strong RSA key pair
const generateKeyPair = () => {
  const randomString = (length: number) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  return {
    publicKey: `-----BEGIN PUBLIC KEY-----\n${randomString(392)}\n-----END PUBLIC KEY-----`,
    privateKey: `-----BEGIN PRIVATE KEY-----\n${randomString(1704)}\n-----END PRIVATE KEY-----`,
  };
};

// Initial data
const initialProfiles: MockedProfile[] = [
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
    featureAccess: [
      { featureId: 'f1', roleId: 'r1', version: '3.0', accessLevel: 'Full' },
      { featureId: 'f2', roleId: 'r2', version: '2.0', accessLevel: 'Limited' },
    ],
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
    featureAccess: [
      { featureId: 'f1', roleId: 'r1', version: '3.0', accessLevel: 'Full' },
    ],
  },
  {
    id: '3',
    name: 'Starter Plan',
    description: 'Basic license for small teams',
    userLicenses: 10,
    floatingLicenses: 2,
    assignedUsers: 0,
    prolongationTime: '365 days',
    roles: [
      { id: 'r1', name: 'Admin', value: 100 },
      { id: 'r2', name: 'User', value: 50 },
    ],
    featureAccess: [],
  },
];

const initialFeatures: MockedFeature[] = [
  {
    id: 'f1',
    name: 'Core Features',
    parentId: null,
    versions: ['1.0', '2.0', '3.0'],
    accessLevels: ['Full', 'Limited', 'Disabled'],
    description: 'Core system functionality',
    usedInProfiles: 2,
    children: [
      {
        id: 'f1.1',
        name: 'User Management',
        parentId: 'f1',
        versions: ['1.0', '2.0'],
        accessLevels: ['Full', 'Limited', 'Disabled'],
        description: 'User creation and management',
        usedInProfiles: 0,
        children: [
          {
            id: 'f1.1.1',
            name: 'User Creation',
            parentId: 'f1.1',
            versions: ['1.0'],
            accessLevels: ['Full', 'Disabled'],
            description: 'Create new users',
            usedInProfiles: 0,
            children: [
              {
                id: 'f1.1.1.1',
                name: 'Bulk User Creation',
                parentId: 'f1.1.1',
                versions: ['1.0'],
                accessLevels: ['Full', 'Disabled'],
                description: 'Create multiple users at once',
                usedInProfiles: 0,
                children: [
                  {
                    id: 'f1.1.1.1.1',
                    name: 'CSV Import',
                    parentId: 'f1.1.1.1',
                    versions: ['1.0'],
                    accessLevels: ['Full', 'Disabled'],
                    description: 'Import users from CSV',
                    usedInProfiles: 0,
                  },
                ],
              },
            ],
          },
          {
            id: 'f1.1.2',
            name: 'User Editing',
            parentId: 'f1.1',
            versions: ['1.0'],
            accessLevels: ['Full', 'Limited', 'Disabled'],
            description: 'Edit existing users',
            usedInProfiles: 0,
          },
        ],
      },
      {
        id: 'f1.2',
        name: 'License Management',
        parentId: 'f1',
        versions: ['1.0', '2.0'],
        accessLevels: ['Full', 'Limited', 'Disabled'],
        description: 'License allocation and tracking',
        usedInProfiles: 0,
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
    usedInProfiles: 1,
    children: [
      {
        id: 'f2.1',
        name: 'Analytics',
        parentId: 'f2',
        versions: ['1.0'],
        accessLevels: ['Full', 'Disabled'],
        description: 'System analytics and reporting',
        usedInProfiles: 0,
      },
    ],
  },
];

const initialUsers: MockedUser[] = [
  {
    id: 'u1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    language: 'en',
    userGroup: 'g1.1',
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
    userGroup: 'g2',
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
    userGroup: 'g3',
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

const initialUserGroups: MockedUserGroup[] = [
  {
    id: 'g1',
    name: 'Engineering',
    parentId: null,
    assignedUsersCount: 1,
    children: [
      {
        id: 'g1.1',
        name: 'Frontend',
        parentId: 'g1',
        assignedUsersCount: 1,
        children: [
          {
            id: 'g1.1.1',
            name: 'React Team',
            parentId: 'g1.1',
            assignedUsersCount: 0,
            children: [
              {
                id: 'g1.1.1.1',
                name: 'Senior React',
                parentId: 'g1.1.1',
                assignedUsersCount: 0,
                children: [
                  {
                    id: 'g1.1.1.1.1',
                    name: 'React Architects',
                    parentId: 'g1.1.1.1',
                    assignedUsersCount: 0,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'g1.2',
        name: 'Backend',
        parentId: 'g1',
        assignedUsersCount: 0,
      },
    ],
  },
  {
    id: 'g2',
    name: 'Sales',
    parentId: null,
    assignedUsersCount: 1,
  },
  {
    id: 'g3',
    name: 'Marketing',
    parentId: null,
    assignedUsersCount: 1,
  },
];

const initialKeys: MockedPPKKey[] = [
  {
    id: 'key1',
    description: 'Production Encryption Key',
    ...generateKeyPair(),
    status: 'active',
    createdOn: '2024-01-01',
    lastRotated: '2024-06-01',
  },
  {
    id: 'key2',
    description: 'Development Key',
    ...generateKeyPair(),
    status: 'active',
    createdOn: '2024-03-15',
    lastRotated: '2024-03-15',
  },
];

// Store
interface DataStore {
  profiles: MockedProfile[];
  features: MockedFeature[];
  users: MockedUser[];
  userGroups: MockedUserGroup[];
  keys: MockedPPKKey[];
  
  // Loading states
  loading: {
    profiles: boolean;
    features: boolean;
    users: boolean;
    userGroups: boolean;
    keys: boolean;
  };

  // Fetch actions
  fetchProfiles: () => Promise<void>;
  fetchFeatures: () => Promise<void>;
  fetchUsers: (filters?: any) => Promise<void>;
  fetchUserGroups: () => Promise<void>;
  fetchKeys: () => Promise<void>;

  // Profile actions
  addProfile: (profile: Omit<MockedProfile, 'id'>) => Promise<void>;
  updateProfile: (id: string, profile: Partial<MockedProfile>) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  addRole: (profileId: string, role: MockedRole) => void;
  updateRole: (profileId: string, roleId: string, role: Partial<MockedRole>) => void;
  deleteRole: (profileId: string, roleId: string) => void;
  addFeatureAccess: (profileId: string, access: MockedFeatureAccess) => void;
  
  // Feature actions
  addFeature: (feature: Omit<MockedFeature, 'id'>, parentId?: string | null) => Promise<void>;
  updateFeature: (id: string, feature: Partial<MockedFeature>) => Promise<void>;
  deleteFeature: (id: string) => Promise<void>;
  
  // User actions
  addUser: (user: Omit<MockedUser, 'id'>) => Promise<void>;
  updateUser: (id: string, user: Partial<MockedUser>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  addLicense: (userId: string, license: MockedLicense) => void;
  updateLicense: (userId: string, licenseId: string, license: Partial<MockedLicense>) => void;
  deleteLicense: (userId: string, licenseId: string) => void;
  
  // User Group actions
  addUserGroup: (group: Omit<MockedUserGroup, 'id'>, parentId?: string | null) => Promise<void>;
  updateUserGroup: (id: string, group: Partial<MockedUserGroup>) => Promise<void>;
  deleteUserGroup: (id: string) => Promise<void>;
  
  // Key actions
  addKey: (key: Omit<MockedPPKKey, 'id'>) => Promise<void>;
  updateKey: (id: string, key: Partial<MockedPPKKey>) => Promise<void>;
  deleteKey: (id: string) => Promise<void>;
  rotateKey: (id: string) => Promise<void>;

  // Dashboard stats
  getDashboardStats: () => any;
}

export const useDataStore = create<DataStore>()(
  persist(
    (set, get) => ({
      profiles: initialProfiles,
      features: initialFeatures,
      users: initialUsers,
      userGroups: initialUserGroups,
      keys: initialKeys,
      
      loading: {
        profiles: false,
        features: false,
        users: false,
        userGroups: false,
        keys: false,
      },

      // Fetch actions
      fetchProfiles: async () => {
        const useMockData = useConfigStore.getState().useMockData;
        if (useMockData) {
          set({ profiles: initialProfiles });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, profiles: true } }));
        try {
          const response = await profilesApi.getAll();
          set({ profiles: response.data });
        } catch (error) {
          console.error('Error fetching profiles:', error);
        } finally {
          set((state) => ({ loading: { ...state.loading, profiles: false } }));
        }
      },

      fetchFeatures: async () => {
        const useMockData = useConfigStore.getState().useMockData;
        if (useMockData) {
          set({ features: initialFeatures });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, features: true } }));
        try {
          const features = await featuresApi.getAll();
          set({ features });
        } catch (error) {
          console.error('Error fetching features:', error);
        } finally {
          set((state) => ({ loading: { ...state.loading, features: false } }));
        }
      },

      fetchUsers: async (filters) => {
        const useMockData = useConfigStore.getState().useMockData;
        if (useMockData) {
          set({ users: initialUsers });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, users: true } }));
        try {
          const users = await usersApi.getAll(filters);
          set({ users });
        } catch (error) {
          console.error('Error fetching users:', error);
        } finally {
          set((state) => ({ loading: { ...state.loading, users: false } }));
        }
      },

      fetchUserGroups: async () => {
        const useMockData = useConfigStore.getState().useMockData;
        if (useMockData) {
          set({ userGroups: initialUserGroups });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, userGroups: true } }));
        try {
          const userGroups = await groupsApi.getAll();
          set({ userGroups });
        } catch (error) {
          console.error('Error fetching user groups:', error);
        } finally {
          set((state) => ({ loading: { ...state.loading, userGroups: false } }));
        }
      },

      fetchKeys: async () => {
        const useMockData = useConfigStore.getState().useMockData;
        if (useMockData) {
          set({ keys: initialKeys });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, keys: true } }));
        try {
          const keys = await keysApi.getAll();
          set({ keys });
        } catch (error) {
          console.error('Error fetching keys:', error);
        } finally {
          set((state) => ({ loading: { ...state.loading, keys: false } }));
        }
      },

      // Profile actions
      addProfile: async (profileData) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          const profile = { ...profileData, id: Date.now().toString() } as MockedProfile;
          set((state) => ({ profiles: [...state.profiles, profile] }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, profiles: true } }));
        try {
          const profile = await profilesApi.create(profileData);
          set((state) => ({ profiles: [...state.profiles, profile] }));
        } catch (error) {
          console.error('Error adding profile:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, profiles: false } }));
        }
      },
      
      updateProfile: async (id, profile) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({
            profiles: state.profiles.map((p) => (p.id === id ? { ...p, ...profile } : p)),
          }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, profiles: true } }));
        try {
          await profilesApi.update(id, profile);
          set((state) => ({
            profiles: state.profiles.map((p) => (p.id === id ? { ...p, ...profile } : p)),
          }));
        } catch (error) {
          console.error('Error updating profile:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, profiles: false } }));
        }
      },
      
      deleteProfile: async (id) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({ profiles: state.profiles.filter((p) => p.id !== id) }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, profiles: true } }));
        try {
          await profilesApi.delete(id);
          set((state) => ({ profiles: state.profiles.filter((p) => p.id !== id) }));
        } catch (error) {
          console.error('Error deleting profile:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, profiles: false } }));
        }
      },
      
      addRole: (profileId, role) =>
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === profileId ? { ...p, roles: [...p.roles, role] } : p
          ),
        })),
      
      updateRole: (profileId, roleId, role) =>
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === profileId
              ? { ...p, roles: p.roles.map((r) => (r.id === roleId ? { ...r, ...role } : r)) }
              : p
          ),
        })),
      
      deleteRole: (profileId, roleId) =>
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === profileId ? { ...p, roles: p.roles.filter((r) => r.id !== roleId) } : p
          ),
        })),
      
      addFeatureAccess: (profileId, access) =>
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === profileId ? { ...p, featureAccess: [...p.featureAccess, access] } : p
          ),
        })),

      // Feature actions
      addFeature: async (featureData, parentId) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          const feature = { ...featureData, id: Date.now().toString() } as MockedFeature;
          set((state) => {
            if (!parentId) {
              return { features: [...state.features, feature] };
            }
            
            const addToParent = (features: MockedFeature[]): MockedFeature[] =>
              features.map((f) =>
                f.id === parentId
                  ? { ...f, children: [...(f.children || []), feature] }
                  : f.children
                  ? { ...f, children: addToParent(f.children) }
                  : f
              );
            
            return { features: addToParent(state.features) };
          });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, features: true } }));
        try {
          const feature = await featuresApi.create(featureData);
          set((state) => {
            if (!parentId) {
              return { features: [...state.features, feature] };
            }
            
            const addToParent = (features: MockedFeature[]): MockedFeature[] =>
              features.map((f) =>
                f.id === parentId
                  ? { ...f, children: [...(f.children || []), feature] }
                  : f.children
                  ? { ...f, children: addToParent(f.children) }
                  : f
              );
            
            return { features: addToParent(state.features) };
          });
        } catch (error) {
          console.error('Error adding feature:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, features: false } }));
        }
      },
      
      updateFeature: async (id, feature) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => {
            const updateInTree = (features: MockedFeature[]): MockedFeature[] =>
              features.map((f) =>
                f.id === id
                  ? { ...f, ...feature }
                  : f.children
                  ? { ...f, children: updateInTree(f.children) }
                  : f
              );
            
            return { features: updateInTree(state.features) };
          });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, features: true } }));
        try {
          await featuresApi.update(id, feature);
          set((state) => {
            const updateInTree = (features: MockedFeature[]): MockedFeature[] =>
              features.map((f) =>
                f.id === id
                  ? { ...f, ...feature }
                  : f.children
                  ? { ...f, children: updateInTree(f.children) }
                  : f
              );
            
            return { features: updateInTree(state.features) };
          });
        } catch (error) {
          console.error('Error updating feature:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, features: false } }));
        }
      },
      
      deleteFeature: async (id) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => {
            const deleteFromTree = (features: MockedFeature[]): MockedFeature[] =>
              features
                .filter((f) => f.id !== id)
                .map((f) => (f.children ? { ...f, children: deleteFromTree(f.children) } : f));
            
            return { features: deleteFromTree(state.features) };
          });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, features: true } }));
        try {
          await featuresApi.delete(id);
          set((state) => {
            const deleteFromTree = (features: MockedFeature[]): MockedFeature[] =>
              features
                .filter((f) => f.id !== id)
                .map((f) => (f.children ? { ...f, children: deleteFromTree(f.children) } : f));
            
            return { features: deleteFromTree(state.features) };
          });
        } catch (error) {
          console.error('Error deleting feature:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, features: false } }));
        }
      },

      // User actions
      addUser: async (userData) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          const user = { ...userData, id: Date.now().toString() } as MockedUser;
          set((state) => ({ users: [...state.users, user] }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, users: true } }));
        try {
          const user = await usersApi.create(userData);
          set((state) => ({ users: [...state.users, user] }));
        } catch (error) {
          console.error('Error adding user:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, users: false } }));
        }
      },
      
      updateUser: async (id, user) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({
            users: state.users.map((u) => (u.id === id ? { ...u, ...user } : u)),
          }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, users: true } }));
        try {
          await usersApi.update(id, user);
          set((state) => ({
            users: state.users.map((u) => (u.id === id ? { ...u, ...user } : u)),
          }));
        } catch (error) {
          console.error('Error updating user:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, users: false } }));
        }
      },
      
      deleteUser: async (id) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({ users: state.users.filter((u) => u.id !== id) }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, users: true } }));
        try {
          await usersApi.delete(id);
          set((state) => ({ users: state.users.filter((u) => u.id !== id) }));
        } catch (error) {
          console.error('Error deleting user:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, users: false } }));
        }
      },
      
      addLicense: (userId, license) =>
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, licenses: [...u.licenses, license] } : u
          ),
        })),
      
      updateLicense: (userId, licenseId, license) =>
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  licenses: u.licenses.map((l) => (l.id === licenseId ? { ...l, ...license } : l)),
                }
              : u
          ),
        })),
      
      deleteLicense: (userId, licenseId) =>
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, licenses: u.licenses.filter((l) => l.id !== licenseId) } : u
          ),
        })),

      // User Group actions
      addUserGroup: async (groupData, parentId) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          const group = { ...groupData, id: Date.now().toString() } as MockedUserGroup;
          set((state) => {
            if (!parentId) {
              return { userGroups: [...state.userGroups, group] };
            }
            
            const addToParent = (groups: MockedUserGroup[]): MockedUserGroup[] =>
              groups.map((g) =>
                g.id === parentId
                  ? { ...g, children: [...(g.children || []), group] }
                  : g.children
                  ? { ...g, children: addToParent(g.children) }
                  : g
              );
            
            return { userGroups: addToParent(state.userGroups) };
          });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, userGroups: true } }));
        try {
          const group = await groupsApi.create(groupData);
          set((state) => {
            if (!parentId) {
              return { userGroups: [...state.userGroups, group] };
            }
            
            const addToParent = (groups: MockedUserGroup[]): MockedUserGroup[] =>
              groups.map((g) =>
                g.id === parentId
                  ? { ...g, children: [...(g.children || []), group] }
                  : g.children
                  ? { ...g, children: addToParent(g.children) }
                  : g
              );
            
            return { userGroups: addToParent(state.userGroups) };
          });
        } catch (error) {
          console.error('Error adding user group:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, userGroups: false } }));
        }
      },
      
      updateUserGroup: async (id, group) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => {
            const updateInTree = (groups: MockedUserGroup[]): MockedUserGroup[] =>
              groups.map((g) =>
                g.id === id
                  ? { ...g, ...group }
                  : g.children
                  ? { ...g, children: updateInTree(g.children) }
                  : g
              );
            
            return { userGroups: updateInTree(state.userGroups) };
          });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, userGroups: true } }));
        try {
          await groupsApi.update(id, group);
          set((state) => {
            const updateInTree = (groups: MockedUserGroup[]): MockedUserGroup[] =>
              groups.map((g) =>
                g.id === id
                  ? { ...g, ...group }
                  : g.children
                  ? { ...g, children: updateInTree(g.children) }
                  : g
              );
            
            return { userGroups: updateInTree(state.userGroups) };
          });
        } catch (error) {
          console.error('Error updating user group:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, userGroups: false } }));
        }
      },
      
      deleteUserGroup: async (id) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => {
            const deleteFromTree = (groups: MockedUserGroup[]): MockedUserGroup[] =>
              groups
                .filter((g) => g.id !== id)
                .map((g) => (g.children ? { ...g, children: deleteFromTree(g.children) } : g));
            
            return { userGroups: deleteFromTree(state.userGroups) };
          });
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, userGroups: true } }));
        try {
          await groupsApi.delete(id);
          set((state) => {
            const deleteFromTree = (groups: MockedUserGroup[]): MockedUserGroup[] =>
              groups
                .filter((g) => g.id !== id)
                .map((g) => (g.children ? { ...g, children: deleteFromTree(g.children) } : g));
            
            return { userGroups: deleteFromTree(state.userGroups) };
          });
        } catch (error) {
          console.error('Error deleting user group:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, userGroups: false } }));
        }
      },

      // Key actions
      addKey: async (keyData) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          const key = { ...keyData, id: Date.now().toString() } as MockedPPKKey;
          set((state) => ({ keys: [...state.keys, key] }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, keys: true } }));
        try {
          const key = await keysApi.create(keyData);
          set((state) => ({ keys: [...state.keys, key] }));
        } catch (error) {
          console.error('Error adding key:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, keys: false } }));
        }
      },
      
      updateKey: async (id, key) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({
            keys: state.keys.map((k) => (k.id === id ? { ...k, ...key } : k)),
          }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, keys: true } }));
        try {
          await keysApi.update(id, key);
          set((state) => ({
            keys: state.keys.map((k) => (k.id === id ? { ...k, ...key } : k)),
          }));
        } catch (error) {
          console.error('Error updating key:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, keys: false } }));
        }
      },
      
      deleteKey: async (id) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({ keys: state.keys.filter((k) => k.id !== id) }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, keys: true } }));
        try {
          await keysApi.delete(id);
          set((state) => ({ keys: state.keys.filter((k) => k.id !== id) }));
        } catch (error) {
          console.error('Error deleting key:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, keys: false } }));
        }
      },
      
      rotateKey: async (id) => {
        const useMockData = useConfigStore.getState().useMockData;
        
        if (useMockData) {
          set((state) => ({
            keys: state.keys.map((k) =>
              k.id === id
                ? { ...k, ...generateKeyPair(), lastRotated: new Date().toISOString().split('T')[0] }
                : k
            ),
          }));
          return;
        }
        
        set((state) => ({ loading: { ...state.loading, keys: true } }));
        try {
          const rotatedKey = await keysApi.rotate(id);
          set((state) => ({
            keys: state.keys.map((k) => (k.id === id ? rotatedKey : k)),
          }));
        } catch (error) {
          console.error('Error rotating key:', error);
          throw error;
        } finally {
          set((state) => ({ loading: { ...state.loading, keys: false } }));
        }
      },

      // Dashboard stats
      getDashboardStats: () => {
        const state = get();
        const totalLicenses = state.users.reduce((acc, user) => acc + user.licenses.length, 0);
        const expiringLicenses = state.users.reduce(
          (acc, user) => acc + user.licenses.filter((l) => l.status === 'expiring').length,
          0
        );
        const activeUsers = state.users.filter((user) =>
          user.licenses.some((l) => l.status === 'active')
        ).length;

        return {
          totalLicenses,
          expiringLicenses,
          profilesCount: state.profiles.length,
          featuresCount: state.features.length,
          activeUsers,
        };
      },
    }),
    {
      name: 'license-management-data',
    }
  )
);
