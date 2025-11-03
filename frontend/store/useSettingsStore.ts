
import { create } from 'zustand';
import { Preferences, SettingsState } from '../types';
import apiService from '../services/api';
import { saveToStorage, getFromStorage } from '../services/storage';

interface OfflineUpdate {
  id: string;
  key: string;
  value: any;
  timestamp: number;
}

export const useSettingsStore = create<SettingsState & {
  offlineQueue: OfflineUpdate[];
  addToOfflineQueue: (key: string, value: any) => void;
  syncOfflineChanges: () => Promise<void>;
}>((set, get) => ({
  preferences: null,
  loading: false,
  error: null,
  syncPending: false,
  offlineQueue: [],

  fetchPreferences: async () => {
    set({ loading: true, error: null });
    try {
      // Try to fetch from API
      const data = await apiService.getPreferences();
      set({ preferences: data, loading: false });
      
      // Cache locally
      await saveToStorage('preferences', data);
    } catch (error: any) {
      // Fallback to cached data
      const cached = await getFromStorage('preferences');
      if (cached) {
        set({ 
          preferences: cached, 
          loading: false,
          error: 'Using offline data'
        });
      } else {
        set({ 
          loading: false, 
          error: error.message || 'Failed to fetch preferences' 
        });
      }
    }
  },

  updatePreference: async (key: string, value: any) => {
    const { preferences } = get();
    if (!preferences) return;

    // Optimistic update
    const updated = { ...preferences, [key]: value };
    set({ preferences: updated });

    try {
      // Try to sync with server
      const response = await apiService.updatePreferences(preferences.id, { [key]: value });
      set({ preferences: response });
      await saveToStorage('preferences', response);
    } catch (error: any) {
      // Add to offline queue if failed
      get().addToOfflineQueue(key, value);
      console.log('Added to offline queue:', key);
    }
  },

  addToOfflineQueue: (key: string, value: any) => {
    const update: OfflineUpdate = {
      id: Date.now().toString(),
      key,
      value,
      timestamp: Date.now(),
    };
    set(state => ({
      offlineQueue: [...state.offlineQueue, update],
      syncPending: true
    }));
    saveToStorage('offlineQueue', [...get().offlineQueue, update]);
  },

  syncOfflineChanges: async () => {
    const { offlineQueue, preferences } = get();
    if (offlineQueue.length === 0 || !preferences) return;

    set({ syncPending: true });

    try {
      // Batch update all offline changes
      const updates = offlineQueue.reduce((acc, item) => {
        acc[item.key] = item.value;
        return acc;
      }, {} as any);

      await apiService.updatePreferences(preferences.id, updates);
      
      // Clear queue on success
      set({ offlineQueue: [], syncPending: false });
      await saveToStorage('offlineQueue', []);
      
      // Refresh preferences
      await get().fetchPreferences();
    } catch (error) {
      console.error('Sync failed:', error);
      set({ syncPending: false });
    }
  },
}));


