import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await api.post('/users/login', { email, password });
      const token = response.data.token;
      await AsyncStorage.setItem('userToken', token);
      setUserToken(token);
      await fetchProfile(token);
    } catch (e) {
      console.log('Login error:', e);
      throw new Error('Failed to log in');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    setUserToken(null);
    setUserInfo(null);
    await AsyncStorage.removeItem('userToken');
    setIsLoading(false);
  };

  // REFRESH FUNCTION to get latest user data
  const refetchUserInfo = async () => {
    try {
      const response = await api.get('/users/me');
      setUserInfo(response.data);
    } catch (e) {
      console.log('Refetch user info error:', e);
    }
  };

  const fetchProfile = async (token) => {
    try {
        const response = await api.get('/users/me', {
            headers: { Authorization: `Bearer ${token}` }
        });
        setUserInfo(response.data);
    } catch (e) {
        console.log('Fetch profile error:', e);
        await logout();
    }
  };

  const isLoggedIn = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        setUserToken(token);
        await fetchProfile(token);
      }
    } catch (e) {
      console.log('isLoggedIn error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    isLoggedIn();
  }, []);

  return (
    <AuthContext.Provider value={{ login, logout, isLoading, userToken, userInfo, refetchUserInfo }}>
      {children}
    </AuthContext.Provider>
  );
};