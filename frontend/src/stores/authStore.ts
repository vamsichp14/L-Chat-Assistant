import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /** Normalised, lowercase roles extracted from the Keycloak access token. */
  roles: string[];
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setUser: (user: User | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  /** Replaces the current roles array with the provided normalised roles. */
  setRoles: (roles: string[]) => void;
  /** Wipes roles from state — called on logout or session expiry. */
  clearRoles: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      roles: [],

      login: async (_username: string, _password: string) => {
        // TODO: implement login for basic auth
        return false;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, roles: [] });
      },

      setUser: (user) => {
        set({ user });
      },

      setAuthenticated: (isAuthenticated) => {
        set({ isAuthenticated });
      },

      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }));
      },

      setRoles: (roles) => {
        set({ roles: Array.from(new Set(roles)).sort() });
      },

      clearRoles: () => {
        set({ roles: [] });
      },
    }),
    {
      name: "auth-storage",
    }
  )
);
