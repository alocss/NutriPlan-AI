import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../services/api';
import { AuthState, Nutricionista } from '../types';

interface AuthContextValue extends AuthState {
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    nutricionista: null,
    token: null,
    isAuthenticated: false,
  });
  const [loading, setLoading] = useState(true);

  // Carrega sessão do localStorage
  useEffect(() => {
    const token = localStorage.getItem('nutriplan_token');
    const user = localStorage.getItem('nutriplan_user');
    if (token && user) {
      setState({
        token,
        nutricionista: JSON.parse(user) as Nutricionista,
        isAuthenticated: true,
      });
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    const res = await authApi.login({ email, senha });
    const { token, nutricionista } = res.data;
    localStorage.setItem('nutriplan_token', token);
    localStorage.setItem('nutriplan_user', JSON.stringify(nutricionista));
    setState({ token, nutricionista, isAuthenticated: true });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nutriplan_token');
    localStorage.removeItem('nutriplan_user');
    setState({ token: null, nutricionista: null, isAuthenticated: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
