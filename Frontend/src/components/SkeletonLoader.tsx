/**
 * Skeleton Loading Components for better UX
 */
import React from 'react';
import './SkeletonLoader.css';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
  children?: React.ReactNode;
}

const Skeleton: React.FC<SkeletonProps> = ({ 
  width = '100%', 
  height = '1rem', 
  className = '',
  children 
}) => (
  <div 
    className={`skeleton ${className}`}
    style={{ width, height }}
  >
    {children}
  </div>
);

// Skeleton Card Component
export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton-card ${className}`}>
    <Skeleton height="1.5rem" width="60%" />
    <Skeleton height="1rem" width="100%" />
    <Skeleton height="1rem" width="80%" />
    <Skeleton height="1rem" width="90%" />
  </div>
);

// Skeleton Table Component
export const SkeletonTable: React.FC<{ rows?: number; columns?: number }> = ({ 
  rows = 5, 
  columns = 4 
}) => (
  <div className="skeleton-table">
    <div className="skeleton-table__header">
      {Array.from({ length: columns }).map((_, index) => (
        <Skeleton key={index} height="2.5rem" width="100%" />
      ))}
    </div>
    <div className="skeleton-table__body">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="skeleton-table__row">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} height="3rem" width="100%" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

// Skeleton List Component
export const SkeletonList: React.FC<{ items?: number }> = ({ items = 5 }) => (
  <div className="skeleton-list">
    {Array.from({ length: items }).map((_, index) => (
      <div key={index} className="skeleton-list__item">
        <Skeleton height="1.5rem" width="70%" />
        <Skeleton height="1rem" width="40%" />
        <Skeleton height="2rem" width="80px" />
      </div>
    ))}
  </div>
);

// Skeleton User Detail Component
export const SkeletonUserDetail: React.FC = () => (
  <div className="skeleton-user-detail">
    <div className="skeleton-user-detail__header">
      <Skeleton height="2rem" width="120px" />
      <div className="skeleton-user-info">
        <Skeleton height="80px" width="80px" className="skeleton-avatar" />
        <div className="skeleton-user-details">
          <Skeleton height="2rem" width="200px" />
          <Skeleton height="1rem" width="300px" />
          <Skeleton height="1.5rem" width="80px" />
        </div>
      </div>
    </div>
    
    <div className="skeleton-tabs">
      <Skeleton height="3rem" width="120px" />
      <Skeleton height="3rem" width="150px" />
      <Skeleton height="3rem" width="140px" />
      <Skeleton height="3rem" width="130px" />
    </div>
    
    <div className="skeleton-content">
      <div className="skeleton-info-grid">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  </div>
);

// Skeleton Dashboard Component
export const SkeletonDashboard: React.FC = () => (
  <div className="skeleton-dashboard">
    <div className="skeleton-dashboard__header">
      <Skeleton height="2rem" width="300px" />
      <Skeleton height="1rem" width="200px" />
    </div>
    
    <div className="skeleton-dashboard__stats">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="skeleton-stat-card">
          <Skeleton height="3rem" width="3rem" className="skeleton-icon" />
          <div className="skeleton-stat-content">
            <Skeleton height="1.5rem" width="80px" />
            <Skeleton height="2rem" width="60px" />
          </div>
        </div>
      ))}
    </div>
    
    <div className="skeleton-dashboard__content">
      <SkeletonCard />
    </div>
  </div>
);

// Loading State with Progress
interface LoadingWithProgressProps {
  message?: string;
  progress?: number;
  estimatedTime?: string;
}

export const LoadingWithProgress: React.FC<LoadingWithProgressProps> = ({ 
  message = "Loading...", 
  progress = 0,
  estimatedTime 
}) => (
  <div className="loading-with-progress">
    <div className="loading-spinner"></div>
    <div className="loading-content">
      <h3>{message}</h3>
      {progress > 0 && (
        <div className="progress-bar">
          <div 
            className="progress-bar__fill" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
      {estimatedTime && (
        <p className="estimated-time">Estimated time: {estimatedTime}</p>
      )}
    </div>
  </div>
);

// Error State with Retry
interface ErrorWithRetryProps {
  message: string;
  onRetry?: () => void;
  details?: string;
}

export const ErrorWithRetry: React.FC<ErrorWithRetryProps> = ({ 
  message, 
  onRetry,
  details 
}) => (
  <div className="error-with-retry">
    <div className="error-icon">⚠️</div>
    <div className="error-content">
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {details && (
        <details className="error-details">
          <summary>Error Details</summary>
          <pre>{details}</pre>
        </details>
      )}
      {onRetry && (
        <button className="retry-button" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  </div>
);

export default Skeleton;
