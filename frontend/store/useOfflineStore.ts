import { create } from 'zustand';
import { saveToStorage, getFromStorage } from '../services/storage';
import NetInfo from '@react-native-community/netinfo';

interface OfflineUpdate {
  id: string;
  endpoint: string;
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  data: any;
  timestamp: number;
}

interface OfflineState {
  queue: OfflineUpdate[];
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncTime: number | null;
  
  // Actions
  addToQueue: (update: Omit<OfflineUpdate, 'id' | 'timestamp'>) => void;
  removeFromQueue: (id: string) => void;
  clearQueue: () => void;
  syncQueue: () => Promise<void>;
  setOnlineStatus: (status: boolean) => void;
  initializeNetworkListener: () => void;
  loadQueue: () => Promise<void>;
}

export const useOfflineStore = create<OfflineState>((set, get) => ({
  queue: [],
  isOnline: true,
  isSyncing: false,
  lastSyncTime: null,

  // Add item to offline queue
  addToQueue: (update) => {
    const newUpdate: OfflineUpdate = {
      ...update,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };

    set((state) => {
      const newQueue = [...state.queue, newUpdate];
      saveToStorage('offlineQueue', newQueue);
      return { queue: newQueue };
    });

    console.log('📦 Added to offline queue:', newUpdate.endpoint);
  },

  // Remove item from queue
  removeFromQueue: (id) => {
    set((state) => {
      const newQueue = state.queue.filter((item) => item.id !== id);
      saveToStorage('offlineQueue', newQueue);
      return { queue: newQueue };
    });
  },

  // Clear entire queue
  clearQueue: () => {
    set({ queue: [] });
    saveToStorage('offlineQueue', []);
    console.log('🗑️ Offline queue cleared');
  },

  // Sync all queued items
  syncQueue: async () => {
    const { queue, isOnline } = get();

    if (!isOnline) {
      console.log('⚠️ Cannot sync: Device is offline');
      return;
    }

    if (queue.length === 0) {
      console.log('✅ No items to sync');
      return;
    }

    set({ isSyncing: true });
    console.log(`🔄 Syncing ${queue.length} items...`);

    const failedItems: OfflineUpdate[] = [];

    for (const item of queue) {
      try {
        // Import api dynamically to avoid circular dependency
        const apiService = require('../services/api').default;
        
        // Make the API call based on method
        switch (item.method) {
          case 'POST':
            await apiService.client.post(item.endpoint, item.data);
            break;
          case 'PATCH':
            await apiService.client.patch(item.endpoint, item.data);
            break;
          case 'PUT':
            await apiService.client.put(item.endpoint, item.data);
            break;
          case 'DELETE':
            await apiService.client.delete(item.endpoint);
            break;
        }

        console.log(`✅ Synced: ${item.endpoint}`);
        get().removeFromQueue(item.id);
      } catch (error) {
        console.error(`❌ Failed to sync ${item.endpoint}:`, error);
        failedItems.push(item);
      }
    }

    set({ 
      isSyncing: false,
      lastSyncTime: Date.now(),
      queue: failedItems,
    });

    if (failedItems.length > 0) {
      console.warn(`⚠️ ${failedItems.length} items failed to sync`);
      saveToStorage('offlineQueue', failedItems);
    } else {
      console.log('🎉 All items synced successfully!');
    }
  },

  // Set online/offline status
  setOnlineStatus: (status) => {
    set({ isOnline: status });
    
    // Auto-sync when coming back online
    if (status && get().queue.length > 0) {
      console.log('📡 Device back online. Starting auto-sync...');
      setTimeout(() => get().syncQueue(), 1000);
    }
  },

  // Initialize network listener
  initializeNetworkListener: () => {
    NetInfo.addEventListener((state) => {
      const isConnected = state.isConnected ?? false;
      get().setOnlineStatus(isConnected);
      
      if (isConnected) {
        console.log('✅ Network connected');
      } else {
        console.log('❌ Network disconnected');
      }
    });
  },

  // Load queue from storage on app start
  loadQueue: async () => {
    const savedQueue = await getFromStorage('offlineQueue');
    if (savedQueue && Array.isArray(savedQueue)) {
      set({ queue: savedQueue });
      console.log(`📥 Loaded ${savedQueue.length} items from offline queue`);
    }
  },
}));