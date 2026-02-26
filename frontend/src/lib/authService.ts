import { apiClient } from "./apiClient";

export interface AuthUser {
  id: string;
  email: string;
  role: "user" | "admin" | "super_admin";
  full_name?: string;
  avatar_url?: string;
}

type AuthSession = {
  user: {
    id: string;
    email: string;
  };
  profile: {
    id: string;
    user_id: string;
    role: "user" | "admin" | "super_admin";
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
  };
  token?: string;
};

type AuthStateChangeCallback = (_event: string, session: AuthSession | null) => void;

const listeners = new Set<AuthStateChangeCallback>();

const notifyAuthChange = async (event: string) => {
  const session = await authService.getCurrentUser();
  listeners.forEach((callback) => callback(event, session as AuthSession | null));
};

export const authService = {
  async signIn(email: string, password: string) {
    const session = await apiClient.post<AuthSession>("/auth/signin", { email, password });
    if (session.token) {
      apiClient.setAuthToken(session.token);
    }

    await notifyAuthChange("SIGNED_IN");
    return { user: session.user, profile: session.profile };
  },

  async signUp(email: string, password: string, fullName?: string) {
    const session = await apiClient.post<AuthSession>("/auth/signup", {
      email,
      password,
      full_name: fullName,
    });

    if (session.token) {
      apiClient.setAuthToken(session.token);
    }

    await notifyAuthChange("SIGNED_UP");
    return session;
  },

  async signOut() {
    try {
      await apiClient.post<void>("/auth/signout");
    } finally {
      apiClient.setAuthToken(null);
      await notifyAuthChange("SIGNED_OUT");
    }
  },

  async getCurrentUser() {
    const token = apiClient.getAuthToken();
    if (!token) {
      return null;
    }

    try {
      const session = await apiClient.get<AuthSession>("/auth/me");
      if (session.token) {
        apiClient.setAuthToken(session.token);
      }

      return {
        user: session.user,
        profile: session.profile,
      };
    } catch {
      apiClient.setAuthToken(null);
      return null;
    }
  },

  async isAdmin(): Promise<boolean> {
    const current = await this.getCurrentUser();
    return current?.profile?.role === "admin" || current?.profile?.role === "super_admin";
  },

  async isSuperAdmin(): Promise<boolean> {
    const current = await this.getCurrentUser();
    return current?.profile?.role === "super_admin";
  },

  onAuthStateChange(callback: AuthStateChangeCallback) {
    listeners.add(callback);

    return {
      data: {
        subscription: {
          unsubscribe: () => listeners.delete(callback),
        },
      },
    };
  },

  async resetPassword(email: string) {
    await apiClient.post<{ message: string }>("/auth/reset-password", { email });
  },

  async updateUserMetadata(metadata: Record<string, any>) {
    const profile = await apiClient.put<any>("/auth/metadata", metadata);
    await notifyAuthChange("USER_UPDATED");
    return { user: null, profile };
  },
};

export const adminLogin = async (email: string, password: string): Promise<boolean> => {
  try {
    const result = await authService.signIn(email, password);
    return result.profile.role === "admin" || result.profile.role === "super_admin";
  } catch (error) {
    console.error("Admin login failed:", error);
    return false;
  }
};

export const adminLogout = async (): Promise<void> => {
  try {
    await authService.signOut();
  } catch (error) {
    console.error("Admin logout failed:", error);
  }
};
