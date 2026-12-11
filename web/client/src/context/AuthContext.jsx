import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "@/services/auth.service";

const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await getCurrentUser();
      setUser(response?.data || null);
      return response?.data || null;
    } catch (error) {
      if (error?.response?.status !== 401) {
        console.error("Failed to fetch current user:", error);
      }
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      if (error?.response?.status !== 401) {
        console.error("Logout error:", error);
      }
    } finally {
      setUser(null);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, fetchCurrentUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
