import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { UserProfile } from '@/types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isFirstLogin: boolean;
  login: () => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  completeSetup: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER: UserProfile = {
  id: 'demo-user-001',
  name: 'Movie Enthusiast',
  email: 'user@example.com',
  picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=movie',
  favoriteGenres: ['Sci-Fi', 'Drama', 'Thriller'],
  watchlist: [],
  watched: [],
  ratings: {}
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isFirstLogin, setIsFirstLogin] = useState(false);

  useEffect(() => {
    // Check for saved session
    const savedUser = localStorage.getItem('cinematch_user');
    const setupComplete = localStorage.getItem('cinematch_setup_complete');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsFirstLogin(!setupComplete);
    }
  }, []);

  const login = () => {
    // Simulate Google OAuth login
    setUser(DEMO_USER);
    localStorage.setItem('cinematch_user', JSON.stringify(DEMO_USER));
    
    // Check if API keys are set up
    const apiKeys = localStorage.getItem('cinematch_api_keys');
    if (!apiKeys) {
      setIsFirstLogin(true);
    }
  };

  const logout = () => {
    setUser(null);
    setIsFirstLogin(false);
    localStorage.removeItem('cinematch_user');
    localStorage.removeItem('cinematch_setup_complete');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...updates };
      setUser(updated);
      localStorage.setItem('cinematch_user', JSON.stringify(updated));
    }
  };

  const completeSetup = () => {
    setIsFirstLogin(false);
    localStorage.setItem('cinematch_setup_complete', 'true');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isFirstLogin,
      login,
      logout,
      updateProfile,
      completeSetup
    }}>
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
