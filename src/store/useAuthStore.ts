import { create } from "zustand";
import { queryClient } from "../utils/queryClient";
import { ApiError } from "../api/config/apiError";
import { login, LoginData, logout } from "../api/auth/authentication";
import { fetchMyProfile } from "../api/users/profile";

export type AuthStatus =
  | "idle"
  | "checking"
  | "signing-in"
  | "signed-in"
  | "signed-out";

interface AuthSlice {
  status: AuthStatus;
  isAuthenticated: boolean;
  error: ApiError | null;

  sessionPromise: Promise<boolean> | null;

  verifySession(): Promise<boolean>;
  signIn(creds: LoginData): Promise<boolean>;
  signOut(): Promise<void>;
  clearError(): void;
}

export const useAuthStore = create<AuthSlice>((set, get) => ({
  status: "idle",
  isAuthenticated: false,
  error: null,
  sessionPromise: null,

  async verifySession() {
    const { isAuthenticated, sessionPromise } = get();
    if (isAuthenticated) return true;
    if (sessionPromise) return sessionPromise;

    const p = (async () => {
      set({ status: "checking", error: null });
      try {
        const res = await fetchMyProfile();
        if (!res.success)
          throw new ApiError(res.error ?? "Session invalid", 401);

        queryClient.setQueryData(["profile"], res.data);

        set({
          status: "signed-in",
          isAuthenticated: true,
          sessionPromise: null,
        });
        return true;
      } catch (e) {
        set({
          status: "signed-out",
          isAuthenticated: false,
          error: e as ApiError,
          sessionPromise: null,
        });
        return false;
      }
    })();

    set({ sessionPromise: p });
    return p;
  },

  async signIn(creds) {
    set({ status: "signing-in", error: null });
    try {
      const res = await login(creds);
      if (!res.success) throw new ApiError(res.error ?? "Login failed", 400);

      fetchMyProfile().then(
        (r) => r.success && queryClient.setQueryData(["profile"], r.data)
      );

      set({ status: "signed-in", isAuthenticated: true });
      return true;
    } catch (e) {
      set({
        status: "signed-out",
        isAuthenticated: false,
        error: e as ApiError,
      });
      return false;
    }
  },

  async signOut() {
    set({ status: "checking" });
    try {
      await logout();
    } finally {
      queryClient.removeQueries({ queryKey: ["profile"] });
      set({ status: "signed-out", isAuthenticated: false, error: null });
    }
  },

  clearError() {
    set({ error: null });
  },
}));
