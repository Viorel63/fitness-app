import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { login as apiLogin, register as apiRegister, getMe } from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // При запуске — проверяем сохранённый токен
    const checkToken = async () => {
      try {
        const token = await SecureStore.getItemAsync('token');
        if (token) {
          const { data } = await getMe();
          setUser(data);
        }
      } catch {
        await SecureStore.deleteItemAsync('token');
      } finally {
        setLoading(false);
      }
    };
    checkToken();
  }, []);

  const login = async (email, password) => {
    const { data } = await apiLogin({ email, password });
    await SecureStore.setItemAsync('token', data.access_token);
    const me = await getMe();
    setUser(me.data);
  };

  const register = async (formData) => {
    await apiRegister(formData);
    await login(formData.email, formData.password);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
