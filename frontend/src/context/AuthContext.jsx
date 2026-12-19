import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setUnauthorizedHandler } from "../services/api";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from "../services/authService";

const USER_STORAGE_KEY = "jobportal_user";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistUser(user) {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Provides authentication state and actions across the application.
 * Relies on backend cookie JWT + persisted user metadata in localStorage.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());

  const clearSession = useCallback(() => {
    setUser(null);
    persistUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    if (!readStoredUser()) return;
    let cancelled = false;
    getCurrentUser({ skipAuthRedirect: true })
      .then((res) => {
        if (!cancelled && res?.user) {
          setUser(res.user);
          persistUser(res.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(async ({ email, password, role }) => {
    const data = await loginUser({ email, password, role });
    // Backend returns { user, success, message } when complete; fallback stores email/role if user omitted
    const resolvedUser = data?.user || { email, role, fullname: email.split("@")[0] };
    setUser(resolvedUser);
    persistUser(resolvedUser);
    return { ...data, user: resolvedUser };
  }, []);

  const register = useCallback(async (payload) => {
    return registerUser(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (payload) => {
    const data = await updateUserProfile(payload);
    if (data?.user) {
      setUser(data.user);
      persistUser(data.user);
    }
    return data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isStudent: user?.role === "student",
      isRecruiter: user?.role === "recruiter",
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
      updateProfile,
      clearSession,
    }),
    [user, login, register, logout, updateProfile, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Access current auth state and helpers.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
