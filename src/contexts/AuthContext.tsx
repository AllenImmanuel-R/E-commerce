import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'buyer' | 'seller';
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: 'buyer' | 'seller') => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const getApiBase = () => '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true
  });

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return;
    }
    (async () => {
      try {
        const res = await fetch(`${getApiBase()}/auth/me`, {
          headers: { 'Content-Type': 'application/json', ...getAuthHeader() }
        });
        if (!res.ok) throw new Error('Session invalid');
        const data = await res.json();
        const user = data.user || data;
        const authUser: User = {
          id: user._id || user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatar,
        };
        setAuthState({ user: authUser, isLoading: false });
      } catch {
        localStorage.removeItem('auth_token');
        window.dispatchEvent(new Event('auth_token_updated'));
        setAuthState({ user: null, isLoading: false });
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const res = await fetch(`${getApiBase()}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || 'Login failed');
      }
      const data = await res.json();
      const { user, token } = data as { user: any; token: string };
      if (token) {
        localStorage.setItem('auth_token', token);
        window.dispatchEvent(new Event('auth_token_updated'));
      }
      const authUser: User = {
        id: user._id || user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      };
      setAuthState({ user: authUser, isLoading: false });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string, role: 'buyer' | 'seller') => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const res = await fetch(`${getApiBase()}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || 'Registration failed');
      }
      const data = await res.json();
      const { user, token } = data as { user: any; token: string };
      if (token) {
        localStorage.setItem('auth_token', token);
        window.dispatchEvent(new Event('auth_token_updated'));
      }
      const authUser: User = {
        id: user._id || user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      };
      setAuthState({ user: authUser, isLoading: false });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('auth_token');
      window.dispatchEvent(new Event('auth_token_updated'));
    } finally {
      setAuthState({ user: null, isLoading: false });
    }
  };

  return (
    <AuthContext.Provider value={{
      user: authState.user,
      isLoading: authState.isLoading,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};