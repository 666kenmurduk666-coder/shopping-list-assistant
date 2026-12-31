import React, { createContext, useState, useEffect, useContext } from 'react';
import { getUser, saveUser, clearUser } from '../services/storage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const savedUser = await getUser();
      setUser(savedUser);
      setLoading(false);
    };
    loadUser();
  }, []);

  const signIn = async (email, password) => {
    // Simple local auth - just save the user
    const user = { email, id: email };
    await saveUser(user);
    setUser(user);
    return { data: user, error: null };
  };

  const signUp = async (email, password) => {
    // Simple local auth - just save the user
    const user = { email, id: email };
    await saveUser(user);
    setUser(user);
    return { data: user, error: null };
  };

  const logout = async () => {
    await clearUser();
    setUser(null);
    return { error: null };
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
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