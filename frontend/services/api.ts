import axios, { AxiosInstance, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const BASE_URL = Platform.select({
  ios: 'http://localhost:3000/api',
  android: 'http://10.0.2.2:3000/api',
  default: 'http://localhost:3000/api'
});

class ApiService {
  private client: AxiosInstance;
  private retryCount = 3;

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        const token = await SecureStore.getItemAsync('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest: any = error.config;

        // Retry logic
        if (!originalRequest._retry && originalRequest._retryCount < this.retryCount) {
          originalRequest._retry = true;
          originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;
          
          await new Promise(resolve => setTimeout(resolve, 1000 * originalRequest._retryCount));
          return this.client(originalRequest);
        }

        // Handle 401 unauthorized
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync('authToken');
          // Trigger logout in auth store
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      return {
        message: (error.response.data as any)?.message || 'Server error',
        code: error.response.status.toString(),
        details: error.response.data,
      };
    } else if (error.request) {
      return {
        message: 'Network error. Please check your connection.',
        code: 'NETWORK_ERROR',
      };
    }
    return {
      message: error.message || 'Unknown error',
      code: 'UNKNOWN_ERROR',
    };
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  async register(userData: any) {
    const response = await this.client.post('/auth/register', userData);
    return response.data;
  }

  // User endpoints
  async getProfile() {
    const response = await this.client.get('/users/profile');
    return response.data;
  }

  async updateProfile(data: any) {
    const response = await this.client.patch('/users/profile', data);
    return response.data;
  }

  // Preferences endpoints
  async getPreferences() {
    const response = await this.client.get('/preferences');
    return response.data;
  }

  async createPreferences(data: any) {
    const response = await this.client.post('/preferences', data);
    return response.data;
  }

  async updatePreferences(id: string, data: any) {
    const response = await this.client.patch(`/preferences/${id}`, data);
    return response.data;
  }

  async updateNotifications(data: any) {
    const response = await this.client.patch('/notifications', data);
    return response.data;
  }
}

export default new ApiService();