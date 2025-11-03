import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuthStore } from '../../store/useAuthStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import recommendationEngine from '../../services/recommendations';
import { Ionicons } from '@expo/vector-icons';

const profileSchema = yup.object().shape({
  name: yup.string().required('Name is required').min(2, 'Name too short'),
  age: yup.number().required('Age is required').min(1).max(120),
  phone: yup.string().matches(/^\+?[\d\s-()]+$/, 'Invalid phone number'),
});

export default function SettingsScreen() {
  const { user, updateProfile, logout } = useAuthStore();
  const { preferences, loading, error, fetchPreferences, updatePreference, syncOfflineChanges, syncPending } = useSettingsStore();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'privacy' | 'notifications' | 'account'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      age: user?.age || 0,
      phone: user?.phone || '',
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (preferences) {
      const recs = recommendationEngine.generateRecommendations(preferences);
      setRecommendations(recs);
    }
  }, [preferences]);

  const loadData = async () => {
    await fetchPreferences();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    if (syncPending) {
      await syncOfflineChanges();
    }
    setRefreshing(false);
  };

  const onSubmitProfile = async (data: any) => {
    try {
      await updateProfile(data);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleTogglePreference = async (key: string, value: boolean) => {
    await updatePreference(key, value);
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout, style: 'destructive' },
      ]
    );
  };

  const TabButton = ({ id, icon, label }: any) => (
    <TouchableOpacity
      onPress={() => setActiveTab(id)}
      className={`flex-1 py-3 px-2 rounded-xl items-center ${
        activeTab === id ? 'bg-purple-500' : 'bg-gray-100'
      }`}
    >
      <Ionicons name={icon} size={20} color={activeTab === id ? 'white' : '#666'} />
      <Text className={`text-xs mt-1 ${activeTab === id ? 'text-white' : 'text-gray-600'}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  if (loading && !preferences) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#9333ea" />
        <Text className="mt-4 text-gray-600">Loading settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      className="flex-1 bg-gradient-to-br from-blue-50 to-purple-50"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#9333ea']} />
      }
    >
      {/* Header */}
      <View className="bg-white rounded-b-3xl shadow-lg p-6 mb-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-full">
              <Ionicons name="heart" size={24} color="white" />
            </View>
            <View className="ml-3">
              <Text className="text-2xl font-bold text-gray-800">Settings</Text>
              <Text className="text-gray-600">Manage your preferences</Text>
            </View>
          </View>
          {syncPending && (
            <TouchableOpacity onPress={syncOfflineChanges} className="bg-yellow-100 px-3 py-2 rounded-lg">
              <Text className="text-yellow-700 text-xs font-semibold">Sync Pending</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Recommendations Banner */}
      {recommendations.length > 0 && preferences?.dataSharing && (
        <View className="mx-4 mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 shadow-md">
          <View className="flex-row items-start">
            <Ionicons name="bulb" size={20} color="white" />
            <View className="ml-3 flex-1">
              <Text className="text-white font-semibold mb-2">Smart Recommendations</Text>
              {recommendations.slice(0, 2).map((rec: any) => (
                <Text key={rec.id} className="text-white text-sm mb-1">
                  • {rec.title}
                </Text>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Tabs */}
      <View className="mx-4 mb-4 bg-white rounded-2xl p-2 shadow-md flex-row gap-2">
        <TabButton id="profile" icon="person" label="Profile" />
        <TabButton id="privacy" icon="shield-checkmark" label="Privacy" />
        <TabButton id="notifications" icon="notifications" label="Notifications" />
        <TabButton id="account" icon="lock-closed" label="Account" />
      </View>

      {/* Content */}
      <View className="mx-4 mb-6 bg-white rounded-2xl p-6 shadow-md">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <View>
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-semibold text-gray-800">Profile Information</Text>
              <TouchableOpacity
                onPress={() => {
                  if (isEditing) {
                    reset();
                  }
                  setIsEditing(!isEditing);
                }}
                className="bg-purple-500 px-4 py-2 rounded-lg"
              >
                <Text className="text-white font-medium">{isEditing ? 'Cancel' : 'Edit'}</Text>
              </TouchableOpacity>
            </View>

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <View className="mb-4">
                  <Text className="text-gray-600 mb-2">Full Name</Text>
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    editable={isEditing}
                    className={`bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 ${!isEditing && 'opacity-60'}`}
                  />
                  {errors.name && <Text className="text-red-500 text-sm mt-1">{errors.name.message}</Text>}
                </View>
              )}
            />

            <Controller
              control={control}
              name="age"
              render={({ field: { onChange, value } }) => (
                <View className="mb-4">
                  <Text className="text-gray-600 mb-2">Age</Text>
                  <TextInput
                    value={value?.toString()}
                    onChangeText={(text) => onChange(parseInt(text) || 0)}
                    keyboardType="numeric"
                    editable={isEditing}
                    className={`bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 ${!isEditing && 'opacity-60'}`}
                  />
                  {errors.age && <Text className="text-red-500 text-sm mt-1">{errors.age.message}</Text>}
                </View>
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <View className="mb-4">
                  <Text className="text-gray-600 mb-2">Phone</Text>
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    keyboardType="phone-pad"
                    editable={isEditing}
                    className={`bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 ${!isEditing && 'opacity-60'}`}
                  />
                  {errors.phone && <Text className="text-red-500 text-sm mt-1">{errors.phone.message}</Text>}
                </View>
              )}
            />

            {isEditing && (
              <TouchableOpacity
                onPress={handleSubmit(onSubmitProfile)}
                className="bg-green-500 py-3 rounded-lg items-center"
              >
                <Text className="text-white font-semibold">Save Changes</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && preferences && (
          <View>
            <Text className="text-xl font-semibold text-gray-800 mb-4">Privacy Settings</Text>
            
            <View className="bg-gray-50 p-4 rounded-lg mb-4">
              <View className="flex-row justify-between items-center">
                <View className="flex-1">
                  <Text className="font-medium text-gray-800">Health Data Sharing</Text>
                  <Text className="text-sm text-gray-600 mt-1">
                    Share anonymized health data for research
                  </Text>
                </View>
                <Switch
                  value={preferences.dataSharing}
                  onValueChange={(value) => handleTogglePreference('dataSharing', value)}
                  trackColor={{ false: '#d1d5db', true: '#9333ea' }}
                  thumbColor="white"
                />
              </View>
            </View>

            <View className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <Text className="text-sm text-gray-600">
                🔒 Your data is encrypted and stored securely. We never share personal information without consent.
              </Text>
            </View>

            {preferences.dataSharing && (
              <View className="mt-4 bg-purple-50 p-4 rounded-lg">
                <Text className="font-medium text-purple-800 mb-2">Completion Score</Text>
                <View className="bg-white rounded-full h-4 overflow-hidden">
                  <View 
                    className="bg-purple-500 h-full"
                    style={{ width: `${recommendationEngine.calculateCompletionScore(preferences)}%` }}
                  />
                </View>
                <Text className="text-sm text-purple-600 mt-2">
                  {recommendationEngine.calculateCompletionScore(preferences)}% complete
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && preferences && (
          <View>
            <Text className="text-xl font-semibold text-gray-800 mb-4">Notification Preferences</Text>
            
            {[
              { key: 'pushNotifications', label: 'Push Notifications', desc: 'Receive alerts on your device', icon: 'notifications' },
              { key: 'emailNotifications', label: 'Email Notifications', desc: 'Get updates via email', icon: 'mail' },
              { key: 'smsNotifications', label: 'SMS Notifications', desc: 'Receive text messages', icon: 'chatbubble' },
            ].map((item) => (
              <View key={item.key} className="bg-gray-50 p-4 rounded-lg mb-3">
                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center flex-1">
                    <Ionicons name={item.icon as any} size={20} color="#9333ea" />
                    <View className="ml-3 flex-1">
                      <Text className="font-medium text-gray-800">{item.label}</Text>
                      <Text className="text-sm text-gray-600">{item.desc}</Text>
                    </View>
                  </View>
                  <Switch
                    value={preferences[item.key as keyof typeof preferences] as boolean}
                    onValueChange={(value) => handleTogglePreference(item.key, value)}
                    trackColor={{ false: '#d1d5db', true: '#9333ea' }}
                    thumbColor="white"
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <View>
            <Text className="text-xl font-semibold text-gray-800 mb-4">Account Actions</Text>
            
            <TouchableOpacity className="border-2 border-purple-500 rounded-lg p-4 mb-3 flex-row items-center justify-center">
              <Ionicons name="lock-closed" size={20} color="#9333ea" />
              <Text className="text-purple-500 font-medium ml-2">Change Password</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={handleLogout}
              className="bg-gradient-to-r from-red-500 to-pink-500 rounded-lg p-4 flex-row items-center justify-center"
            >
              <Ionicons name="log-out" size={20} color="white" />
              <Text className="text-white font-medium ml-2">Sign Out</Text>
            </TouchableOpacity>

            <View className="bg-gray-50 rounded-lg p-4 mt-4">
              <Text className="text-sm text-gray-600 text-center">
                Need help? Contact support@healthapp.com
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}