import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/services/adminApi";
import { getAuthToken, setAuthToken } from "@/lib/api";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null | undefined;
  isLoading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const token = getAuthToken();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "me"],
    queryFn: () => adminApi.me(),
    enabled: !!token,
    retry: false,
  });

  const value = useMemo(
    () => ({
      user: token ? data?.data : null,
      isLoading: !!token && isLoading,
      logout: () => {
        setAuthToken(null);
        queryClient.clear();
        window.location.assign("/admin/login");
      },
    }),
    [token, data, isLoading, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
