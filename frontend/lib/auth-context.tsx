"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from './api-client';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  isAuthenticated: boolean;
  username: string | null;
  login: (token: string, username: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  username: null,
  login: () => {},
  logout: () => {},
  loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    const token = apiClient.getToken();
    const savedUsername = typeof window !== 'undefined' 
      ? localStorage.getItem('oceanbank_username') 
      : null;

    if (token && savedUsername) {
      setIsAuthenticated(true);
      setUsername(savedUsername);
    }
    setLoading(false);
  }, []);

  const login = (token: string, user: string) => {
    apiClient.setToken(token);
    setIsAuthenticated(true);
    setUsername(user);
    if (typeof window !== 'undefined') {
      localStorage.setItem('oceanbank_username', user);
    }
  };

  const logout = () => {
    apiClient.clearToken();
    setIsAuthenticated(false);
    setUsername(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('oceanbank_username');
    }
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, username, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
