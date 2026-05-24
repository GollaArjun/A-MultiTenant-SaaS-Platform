import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User, OrgSummary, AuthTokens } from '../types';
import { authAPI } from '../api/endpoints';

interface AuthContextType {
  user: User | null;
  tokens: AuthTokens | null;
  organizations: OrgSummary[];
  currentOrg: OrgSummary | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; first_name: string; last_name: string; password: string; password_confirm: string }) => Promise<void>;
  logout: () => void;
  setCurrentOrg: (org: OrgSummary) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [organizations, setOrganizations] = useState<OrgSummary[]>([]);
  const [currentOrg, setCurrentOrgState] = useState<OrgSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore auth state from localStorage
    const storedTokens = localStorage.getItem('tokens');
    const storedUser = localStorage.getItem('user');
    const storedOrgs = localStorage.getItem('organizations');
    const storedOrg = localStorage.getItem('current_org_data');

    if (storedTokens && storedUser) {
      setTokens(JSON.parse(storedTokens));
      setUser(JSON.parse(storedUser));
      if (storedOrgs) setOrganizations(JSON.parse(storedOrgs));
      if (storedOrg) setCurrentOrgState(JSON.parse(storedOrg));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authAPI.login(email, password);
    const { user: userData, tokens: tokenData, organizations: orgs } = response.data;

    setUser(userData);
    setTokens(tokenData);
    setOrganizations(orgs);

    localStorage.setItem('tokens', JSON.stringify(tokenData));
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('organizations', JSON.stringify(orgs));

    // Auto-select first org
    if (orgs.length > 0) {
      setCurrentOrgState(orgs[0]);
      localStorage.setItem('current_org', orgs[0].id);
      localStorage.setItem('current_org_data', JSON.stringify(orgs[0]));
    }
  };

  const register = async (data: { email: string; first_name: string; last_name: string; password: string; password_confirm: string }) => {
    const response = await authAPI.register(data);
    const { user: userData, tokens: tokenData } = response.data;

    setUser(userData);
    setTokens(tokenData);

    localStorage.setItem('tokens', JSON.stringify(tokenData));
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setTokens(null);
    setOrganizations([]);
    setCurrentOrgState(null);

    localStorage.removeItem('tokens');
    localStorage.removeItem('user');
    localStorage.removeItem('organizations');
    localStorage.removeItem('current_org');
    localStorage.removeItem('current_org_data');
  };

  const setCurrentOrg = (org: OrgSummary) => {
    setCurrentOrgState(org);
    localStorage.setItem('current_org', org.id);
    localStorage.setItem('current_org_data', JSON.stringify(org));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        organizations,
        currentOrg,
        isAuthenticated: !!tokens,
        isLoading,
        login,
        register,
        logout,
        setCurrentOrg,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
