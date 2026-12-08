import { createContext, useContext } from 'react';
import type { AccountCredentials } from '../data/auth/AccountCredentials';
import type { AuthenticatedUser } from '../data/auth/AuthenticatedUser';
import type { CatechistCredentials } from '../data/auth/CatechistCredentials';

export type AuthContextValue = {
  auth: AuthenticatedUser | null;
  loadingAuth: boolean;
  authError: string | null;
  username: string | null;
  fullName: string | null;
  isAuthenticated: boolean;
  signIn(credentials: AccountCredentials): Promise<void>;
  signInCatechist(credentials: CatechistCredentials): Promise<AuthenticatedUser>;
  logout(): Promise<void>;
  hasRole(role: string): boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext deve ser usado dentro de AuthProvider');
  return context;
}
