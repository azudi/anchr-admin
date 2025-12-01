import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  StateStorage
} from "zustand/middleware";
import { Role } from "@/types/user";

interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: Role[];
}

interface AuthState {
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  setCredentials: (payload: {
    accessToken: string;
    refreshToken?: string;
    user: AuthUser;
  }) => void;
  clearCredentials: () => void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: undefined,
      refreshToken: undefined,
      user: undefined,
      setCredentials: ({ accessToken, refreshToken, user }) =>
        set({ accessToken, refreshToken, user }),
      clearCredentials: () =>
        set({
          accessToken: undefined,
          refreshToken: undefined,
          user: undefined
        })
    }),
    {
      name: "super-admin-session",
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? noopStorage : window.localStorage
      )
    }
  )
);
