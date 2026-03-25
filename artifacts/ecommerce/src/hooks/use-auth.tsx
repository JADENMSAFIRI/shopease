import { createContext, useContext, useEffect, ReactNode } from "react";
import { useGetMe, getGetMeQueryKey, type User } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { setAuthTokenGetter } from "@workspace/api-client-react/custom-fetch";

// Ensure custom fetch always has the token
setAuthTokenGetter(() => localStorage.getItem("token"));

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  
  const { data: user, isLoading, error } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  useEffect(() => {
    if (error) {
      // Invalid token
      localStorage.removeItem("token");
      queryClient.setQueryData(getGetMeQueryKey(), null);
    }
  }, [error, queryClient]);

  const logout = () => {
    localStorage.removeItem("token");
    queryClient.setQueryData(getGetMeQueryKey(), null);
    queryClient.invalidateQueries();
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user: user || null, 
        isLoading: isLoading && !!token, 
        isAuthenticated: !!user,
        logout 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
