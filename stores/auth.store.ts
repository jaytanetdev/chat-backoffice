"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  userId: string | null;
  username: string | null;
  role: string | null;

  setAuth: (data: {
    token: string;
    refreshToken: string;
    userId: string;
    username: string;
    role: string;
  }) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      refreshToken: null,
      userId: null,
      username: null,
      role: null,

      setAuth: (data) =>
        set({
          token: data.token,
          refreshToken: data.refreshToken,
          userId: data.userId,
          username: data.username,
          role: data.role,
        }),

      logout: () =>
        set({ token: null, refreshToken: null, userId: null, username: null, role: null }),

      isAuthenticated: () => !!get().token,
    }),
    { name: "bo-auth-storage" }
  )
);
