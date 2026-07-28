import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { api } from '@/lib/api';

const TOKEN_KEY = 'gryph_gardens_token';

export type SessionUser = {
  id: number | 'guest';
  email: string | null;
  username: string;
  points: number;
  gardenTiles: (string | null)[];
  completedTasks: Record<string, boolean>;
};

type AuthState = {
  user: SessionUser | null;
  token: string | null;
  isGuest: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, username: string, password: string) => Promise<void>;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);
        if (savedToken) {
          const { user: freshUser } = await api.me(savedToken);
          setToken(savedToken);
          setUser(freshUser);
        }
      } catch {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { token: newToken, user: loggedInUser } = await api.login(email, password);
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(loggedInUser);
    setIsGuest(false);
  };

  const signUp = async (email: string, username: string, password: string) => {
    const { token: newToken, user: newUser } = await api.signup(email, username, password);
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
    setIsGuest(false);
  };

  const continueAsGuest = () => {
    setIsGuest(true);
    setToken(null);
    setUser({
      id: 'guest',
      email: null,
      username: 'Guest',
      points: 0,
      gardenTiles: Array(81).fill(null),
      completedTasks: {},
    });
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setIsGuest(false);
  };

  return (
    <AuthContext.Provider value={{ user, token, isGuest, isLoading, signIn, signUp, continueAsGuest, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}