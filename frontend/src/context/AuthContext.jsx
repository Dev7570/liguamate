/**
 * Auth Context — Manages user authentication state via httpOnly cookie sessions
 */

import { createContext, useCallback, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

function normalizeProfile(profile) {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    english_level: profile.english_level,
    goal: profile.goal,
    avatar_emoji: profile.avatar_emoji,
    target_language: profile.target_language || 'English',
    companion: profile.companion,
    auth_provider: profile.auth_provider || 'local',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const profile = await api.getProfile();
    const userData = normalizeProfile(profile);
    setUser(userData);
    localStorage.setItem('linguamate_user', JSON.stringify(userData));
    return userData;
  }, []);

  useEffect(() => {
    let active = true;
    const savedUser = localStorage.getItem('linguamate_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        api.clearSessionCache();
      }
    }

    api
      .getProfile()
      .then((profile) => {
        if (!active) return;
        const userData = normalizeProfile(profile);
        setUser(userData);
        localStorage.setItem('linguamate_user', JSON.stringify(userData));
      })
      .catch(() => {
        if (!active) return;
        api.clearSessionCache();
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const result = await api.login(email, password, rememberMe);
    try {
      await refreshUser();
    } catch {
      setUser({ id: result.user_id, name: result.name });
    }
    return result;
  };

  const signup = async (data) => {
    const result = await api.signup(data);
    try {
      await refreshUser();
    } catch {
      setUser({ id: result.user_id, name: result.name });
    }
    return result;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      api.clearSessionCache();
    }
    setUser(null);
  };

  const updateUser = (newUserData) => {
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    localStorage.setItem('linguamate_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        refreshUser,
        updateUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
