import { create } from 'zustand';
import { User, AuthState } from '../types';
import apiService from '../services/api';
import * as SecureStore from 'expo-secure-store';
import { saveToStorage, removeFromStorage } from '../services/storage';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    try {
      const response = await apiService.login(email, password);
      const { user, token } = response;

      // Store token securely
      await SecureStore.setItemAsync('authToken', token);
      await saveToStorage('user', user);

      set({ user, token, isAuthenticated: true });
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('authToken');
    await removeFromStorage('user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateProfile: async (data: Partial<User>) => {
    try {
      const updated = await apiService.updateProfile(data);
      set({ user: updated });
      await saveToStorage('user', updated);
    } catch (error: any) {
      throw new Error(error.message || 'Profile update failed');
    }
  },
}));