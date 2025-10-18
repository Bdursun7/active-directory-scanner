/**
 * Reusable Status Badge component
 */
import React from 'react';
import './StatusBadge.css';

export type StatusType = 'active' | 'inactive' | 'enabled' | 'disabled' | 'success' | 'warning' | 'error';

interface StatusBadgeProps {
  status: StatusType;
  children: React.ReactNode;
  className?: string;
}

export function StatusBadge({ status, children, className = '' }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status} ${className}`}>
      {children}
    </span>
  );
}
