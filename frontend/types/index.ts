// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  phone: string;
  role: 'user' | 'admin';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Preferences Types
export interface Preferences {
  id: string;
  userId: string;
  dataSharing: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  reminderFrequency: 'hourly' | 'daily' | 'weekly';
  preferredMetrics: string[];
  theme: 'light' | 'dark' | 'auto';
  language: string;
  createdAt: Date;
  updatedAt: Date;
}

// Smart Recommendation Types
export interface SmartRecommendation {
  id: string;
  title: string;
  description: string;
  metric: string;
  priority: 'high' | 'medium' | 'low';
  category?: 'metrics' | 'notifications' | 'profile' | 'privacy';
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

// API Error Types
export interface ApiError {
  message: string;
  code: string;
  details?: any;
  statusCode?: number;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  age: number;
  phone?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// State Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export interface SettingsState {
  preferences: Preferences | null;
  loading: boolean;
  error: string | null;
  syncPending: boolean;
  
  // Actions
  fetchPreferences: () => Promise<void>;
  updatePreference: (key: string, value: any) => Promise<void>;
  syncOfflineChanges: () => Promise<void>;
  clearError: () => void;
}

// Offline Sync Types
export interface OfflineUpdate {
  id: string;
  endpoint: string;
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  data: any;
  timestamp: number;
}

// Audit Log Types
export interface AuditLog {
  id: string;
  userId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT';
  resource: string;
  resourceId?: string;
  changes?: {
    before?: any;
    after?: any;
  };
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  age: string;
  phone: string;
}

export interface ProfileFormData {
  name: string;
  age: string;
  phone: string;
}

export interface PasswordChangeFormData {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

// Notification Types
export interface NotificationSettings {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  reminderFrequency: 'hourly' | 'daily' | 'weekly';
}

// Health Metrics Types
export interface HealthMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  category: 'vitals' | 'activity' | 'nutrition' | 'sleep';
}

// Usage Analytics Types
export interface UsagePattern {
  preferredEditTime: number; // Hour of day (0-23)
  toggleFrequency: number; // Times per week
  mostUsedFeatures: string[];
  sessionDuration: number; // Minutes
}

// Component Props Types
export interface SettingToggleProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  icon?: keyof typeof import('@expo/vector-icons/Ionicons')['glyphMap'];
}

export interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
  color?: string;
}

export interface NotificationToastProps {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  visible: boolean;
  duration?: number;
  onHide?: () => void;
}

// Navigation Types
export type RootStackParamList = {
  index: undefined;
  'auth/login': undefined;
  'auth/register': undefined;
  'settings/index': undefined;
  '+not-found': undefined;
};

// Utility Types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncFunction<T = void> = () => Promise<T>;