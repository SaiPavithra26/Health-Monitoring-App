import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    router.replace('/auth/login');
  };

  if (!isAuthenticated) {
    return null; // Show nothing while redirecting
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#ec4899', '#8b5cf6', '#3b82f6']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="heart" size={60} color="white" />
            <Text style={styles.title}>Health Monitor</Text>
            <Text style={styles.subtitle}>Welcome back, {user?.name || 'User'}!</Text>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="footsteps" size={32} color="#8b5cf6" />
              <Text style={styles.statValue}>8,432</Text>
              <Text style={styles.statLabel}>Steps Today</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="heart-circle" size={32} color="#ec4899" />
              <Text style={styles.statValue}>72 BPM</Text>
              <Text style={styles.statLabel}>Heart Rate</Text>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="moon" size={32} color="#3b82f6" />
              <Text style={styles.statValue}>7.5 hrs</Text>
              <Text style={styles.statLabel}>Sleep</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="flame" size={32} color="#f97316" />
              <Text style={styles.statValue}>1,840</Text>
              <Text style={styles.statLabel}>Calories</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings" size={24} color="#8b5cf6" />
            <Text style={styles.settingsButtonText}>Manage Settings</Text>
            <Ionicons name="chevron-forward" size={24} color="#8b5cf6" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Ionicons name="log-out" size={20} color="#ef4444" />
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 5,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 18,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  settingsButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#8b5cf6',
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fca5a5',
    marginLeft: 8,
  },
});