import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';

export default function RootLayout() {
  const { token } = useAuthStore();
  const { syncOfflineChanges, syncPending } = useSettingsStore();

  useEffect(() => {
    // Sync offline changes when app starts
    if (token && syncPending) {
      syncOfflineChanges();
    }
  }, [token]);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#9333ea',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ 
          title: 'Health App',
          headerShown: true
        }} 
      />
      <Stack.Screen 
        name="auth/login" 
        options={{ 
          title: 'Login',
          headerShown: true
        }} 
      />
      <Stack.Screen 
        name="auth/register" 
        options={{ 
          title: 'Register',
          headerShown: true
        }} 
      />
      <Stack.Screen 
        name="settings/index" 
        options={{ 
          title: 'Settings',
          headerShown: true
        }} 
      />
    </Stack>
  );
}