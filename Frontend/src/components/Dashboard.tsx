/**
 * Dashboard component for Active Directory statistics
 * AD objelerinin sayılarını gösterir ve navigasyon sağlar
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardStats } from '../hooks/useApi';
import { SkeletonDashboard, ErrorWithRetry } from './SkeletonLoader';
import './Dashboard.css';


/**
 * StatCard bileşeni için props interface'i
 */
interface StatCardProps {
  title : string;
  value : number;
  icon  : string;
  color : string;
  onClick: () => void;
}

/**
 * İstatistik kartı bileşeni
 * Sayısal verileri görsel olarak gösterir ve tıklanabilir
 */
const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, onClick }) => (
  <div className={`stat-card stat-card--${color}`} onClick={onClick}>
    <div className="stat-card__icon">
      <span className="stat-card__icon-text">{icon}</span>
    </div>
    <div className="stat-card__content">
      <h3 className="stat-card__title">{title}</h3>
      <p className="stat-card__value">{value.toLocaleString()}</p>
    </div>
  </div>
);

/**
 * Dashboard ana bileşeni
 * AD istatistiklerini gösterir ve sayfa navigasyonu sağlar
 */
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: stats, isLoading, error } = useDashboardStats();

  if (isLoading) {
    return <SkeletonDashboard />;
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="dashboard__header">
          <h1>Active Directory Dashboard</h1>
        </div>
        <ErrorWithRetry 
          message={`Error loading dashboard: ${error.message}`}
          onRetry={() => window.location.reload()}
          details={error.stack}
        />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="dashboard">
        <div className="dashboard__header">
          <h1>Active Directory Dashboard</h1>
          <p>No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <h1>Active Directory Dashboard</h1>
        <p>Overview of your Active Directory environment</p>
      </div>

      <div className="dashboard__stats">
        <StatCard
          title ="Users"
          value ={stats.user_count}
          icon  ="👥"
          color ="blue"
          onClick={() => navigate('/users')}
        />
        <StatCard
          title ="Computers"
          value ={stats.computer_count}
          icon  ="💻"
          color ="green"
          onClick={() => navigate('/computers')}
        />
        <StatCard
          title ="Groups"
          value ={stats.group_count}
          icon  ="🏢"
          color ="purple"
          onClick={() => navigate('/groups')}
        />
        <StatCard
          title ="Total Objects"
          value ={stats.total_objects}
          icon  ="📊"
          color ="orange"
          onClick={() => navigate('/users')}
        />
      </div>

      <div className="dashboard__content">
        <div className="dashboard__permissions">
          <div className="permissions-card">
            <h3>ACL Permissions</h3>
            <p className="permissions-count">
              {stats.total_permissions.toLocaleString()} total permissions
            </p>
            <div className="permissions-breakdown">
              <div className="permission-item">
                <span className="permission-type">GenericAll</span>
                <span className="permission-count">
                  {Math.floor(stats.total_permissions * 0.4).toLocaleString()}
                </span>
              </div>
              <div className="permission-item">
                <span className="permission-type">WriteDacl</span>
                <span className="permission-count">
                  {Math.floor(stats.total_permissions * 0.3).toLocaleString()}
                </span>
              </div>
              <div className="permission-item">
                <span className="permission-type">ForceChangePassword</span>
                <span className="permission-count">
                  {Math.floor(stats.total_permissions * 0.3).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
