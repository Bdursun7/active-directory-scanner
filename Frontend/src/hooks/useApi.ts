/**
 * Custom hooks for API data fetching using React Query
 */
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import type { PaginationParams } from '../types/index';

// Dashboard hooks
export const useDashboardStats = () => {
  return useQuery({
    queryKey  : ['dashboard', 'stats'],
    queryFn   : apiService.getDashboardStats,
    staleTime : 5 * 60 * 1000, // 5 minutes
  });
};

// Users hooks
export const useUsers = (params?: PaginationParams) => {
  return useQuery({
    queryKey  : ['users', params],
    queryFn   : () => apiService.getUsers(params),
    staleTime : 2 * 60 * 1000, // 2 minutes
  });
};

export const useUser = (distinguishedName: string) => {
  return useQuery({
    queryKey  : ['user', distinguishedName],
    queryFn   : () => apiService.getUser(distinguishedName),
    enabled   : !!distinguishedName,
    staleTime : 5 * 60 * 1000, // 5 minutes
  });
};

// Computers hooks
export const useComputers = (params?: PaginationParams) => {
  return useQuery({
    queryKey  : ['computers', params],
    queryFn   : () => apiService.getComputers(params),
    staleTime : 2 * 60 * 1000, // 2 minutes
  });
};

export const useComputer = (distinguishedName: string) => {
  return useQuery({
    queryKey  : ['computer', distinguishedName],
    queryFn   : () => apiService.getComputer(distinguishedName),
    enabled   : !!distinguishedName,
    staleTime : 5 * 60 * 1000, // 5 minutes
  });
};

// Groups hooks
export const useGroups = (params?: PaginationParams) => {
  return useQuery({
    queryKey  : ['groups', params],
    queryFn   : () => apiService.getGroups(params),
    staleTime : 2 * 60 * 1000, // 2 minutes
  });
};

export const useGroup = (distinguishedName: string) => {
  return useQuery({
    queryKey  : ['group', distinguishedName],
    queryFn   : () => apiService.getGroup(distinguishedName),
    enabled   : !!distinguishedName,
    staleTime : 5 * 60 * 1000, // 5 minutes
  });
};
