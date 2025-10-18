/**
 * API service for Active Directory data
 */
import axios from 'axios';
import type { DashboardStats, ADUser, ADComputer, ADGroup, ApiResponse, PaginationParams } from '../types/index';
import { EnhancedApiService } from '../utils/errorHandling';
import { apiLogger } from '../utils/logger';

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Enhanced API service instance
const enhancedApiService = new EnhancedApiService();

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    apiLogger.logRequest(config.method?.toUpperCase() || 'GET', config.url || '', config.data);
    return config;
  },
  (error) => {
    apiLogger.logError('REQUEST', 'Unknown', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    apiLogger.logResponse(
      response.config.method?.toUpperCase() || 'GET', 
      response.config.url || '', 
      response.status, 
      response.data
    );
    return response;
  },
  (error) => {
    apiLogger.logError(
      error.config?.method?.toUpperCase() || 'UNKNOWN', 
      error.config?.url || 'Unknown', 
      error
    );
    return Promise.reject(error);
  }
);

export const apiService = {
  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    return enhancedApiService.request(
      () => api.get('/dashboard/').then(response => response.data),
      'getDashboardStats',
      { retries: 3, timeout: 10000, offlineCheck: true }
    );
  },

  // Users
  getUsers: async (params?: PaginationParams): Promise<ApiResponse<ADUser>> => {
    const response = await api.get('/users/', { params });
    return response.data;
  },

  getUser: async (distinguishedName: string): Promise<ADUser> => {
    const response = await api.get(`/users/${encodeURIComponent(distinguishedName)}/`);
    return response.data;
  },

  // Computers
  getComputers: async (params?: PaginationParams): Promise<ApiResponse<ADComputer>> => {
    const response = await api.get('/computers/', { params });
    return response.data;
  },

  getComputer: async (distinguishedName: string): Promise<ADComputer> => {
    const response = await api.get(`/computers/${encodeURIComponent(distinguishedName)}/`);
    return response.data;
  },

  // Groups
  getGroups: async (params?: PaginationParams): Promise<ApiResponse<ADGroup>> => {
    const response = await api.get('/groups/', { params });
    return response.data;
  },

  getGroup: async (distinguishedName: string): Promise<ADGroup> => {
    const response = await api.get(`/groups/${encodeURIComponent(distinguishedName)}/`);
    return response.data;
  },

};

export default api;
