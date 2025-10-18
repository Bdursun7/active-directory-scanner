/**
 * Application constants
 * Uygulama genelinde kullanılan sabit değerler
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const PAGINATION_DEFAULTS = {
  PAGE_SIZE     : 20,
  MAX_PAGE_SIZE : 100,
} as const;

export const TABLE_CONFIG = {
  ENABLE_SORTING    : true,
  ENABLE_PAGINATION : true,
  ENABLE_FILTERING  : false,
} as const;

export const STATUS_TYPES = {
  ACTIVE    : 'active',
  INACTIVE  : 'inactive',
  ENABLED   : 'enabled',
  DISABLED  : 'disabled',
  SUCCESS   : 'success',
  WARNING   : 'warning',
  ERROR     : 'error',
} as const;

export const ROUTES = {
  DASHBOARD       : '/',
  USERS           : '/users',
  COMPUTERS       : '/computers',
  GROUPS          : '/groups',
  USER_DETAIL     : '/users/:id',
  COMPUTER_DETAIL : '/computers/:id',
  GROUP_DETAIL    : '/groups/:id',
} as const;

export const API_ENDPOINTS = {
  DASHBOARD : '/dashboard/',
  USERS     : '/users/',
  COMPUTERS : '/computers/',
  GROUPS    : '/groups/',
} as const;
