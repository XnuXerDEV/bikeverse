import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  clearSession,
  loginUser,
  readSession,
  registerUser,
  writeSession,
  type AuthResult,
  type LoginInput,
  type RegisterInput,
  type User,
} from './auth';

type AuthContextValue = {
  user: User | null;
  register: (input: RegisterInput) => AuthResult;
  login: (input: LoginInput) => AuthResult;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession);

  const register = useCallback((input: RegisterInput): AuthResult => {
    const result = registerUser(input);
    if (result.ok) {
      writeSession(result.user);
      setUser(result.user);
    }
    return result;
  }, []);

  const login = useCallback((input: LoginInput): AuthResult => {
    const result = loginUser(input);
    if (result.ok) {
      writeSession(result.user);
      setUser(result.user);
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ user, register, login, logout }), [user, register, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return context;
}
