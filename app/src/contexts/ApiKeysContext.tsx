import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { ApiKeys } from '@/types';

interface ApiKeysContextType {
  apiKeys: ApiKeys;
  hasRequiredKeys: boolean;
  updateApiKeys: (keys: Partial<ApiKeys>) => void;
  clearApiKeys: () => void;
  getTMDBKey: () => string | undefined;
  getYouTubeKey: () => string | undefined;
  getOpenAIKey: () => string | undefined;
}

const ApiKeysContext = createContext<ApiKeysContextType | undefined>(undefined);

export function ApiKeysProvider({ children }: { children: ReactNode }) {
  const [apiKeys, setApiKeys] = useState<ApiKeys>({});

  useEffect(() => {
    // Load saved API keys from localStorage
    const savedKeys = localStorage.getItem('cinematch_api_keys');
    if (savedKeys) {
      try {
        setApiKeys(JSON.parse(savedKeys));
      } catch (e) {
        console.error('Failed to parse API keys:', e);
      }
    }
  }, []);

  const updateApiKeys = (keys: Partial<ApiKeys>) => {
    const updated = { ...apiKeys, ...keys };
    setApiKeys(updated);
    localStorage.setItem('cinematch_api_keys', JSON.stringify(updated));
  };

  const clearApiKeys = () => {
    setApiKeys({});
    localStorage.removeItem('cinematch_api_keys');
  };

  const getTMDBKey = () => apiKeys.tmdb;
  const getYouTubeKey = () => apiKeys.youtube;
  const getOpenAIKey = () => apiKeys.openai;

  // TMDB key is required for full functionality
  const hasRequiredKeys = !!apiKeys.tmdb;

  return (
    <ApiKeysContext.Provider value={{
      apiKeys,
      hasRequiredKeys,
      updateApiKeys,
      clearApiKeys,
      getTMDBKey,
      getYouTubeKey,
      getOpenAIKey
    }}>
      {children}
    </ApiKeysContext.Provider>
  );
}

export function useApiKeys() {
  const context = useContext(ApiKeysContext);
  if (context === undefined) {
    throw new Error('useApiKeys must be used within an ApiKeysProvider');
  }
  return context;
}
