/**
 * UserDetail component for displaying detailed user information and ACL permissions
 */
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../hooks/useApi';
import { SkeletonUserDetail, ErrorWithRetry } from '../components/SkeletonLoader';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import './UserDetail.css';

// Column helper for permissions table
const columnHelper = createColumnHelper<any>();

const UserDetail: React.FC = () => {
  const { distinguishedName } = useParams<{ distinguishedName: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'permissions' | 'groups' | 'history'>('overview');
  const [sorting, setSorting] = useState<SortingState>([]);
  
  const { data: user, isLoading, error } = useUser(distinguishedName || '');
  
  // ACL Permissions from user data
  const permissions = user?.permissions || [];

  // Permissions table columns
  const permissionsColumns = useMemo(
    () => [
      columnHelper.accessor('trustee_name', {
        header: 'Trustee',
        cell: (info) => (
          <span className="trustee-name">{info.getValue() || 'N/A'}</span>
        ),
      }),
      columnHelper.accessor('permission_type', {
        header: 'Permission Type',
        cell: (info) => (
          <span className="permission-type">{info.getValue() || 'N/A'}</span>
        ),
      }),
      columnHelper.accessor('access_type', {
        header: 'Access Type',
        cell: (info) => (
          <span className="access-type">{info.getValue() || 'N/A'}</span>
        ),
      }),
      columnHelper.accessor('is_inherited', {
        header: 'Inherited',
        cell: (info) => (
          <StatusBadge status={info.getValue() ? 'success' : 'warning'}>
            {info.getValue() ? 'Yes' : 'No'}
          </StatusBadge>
        ),
      }),
      columnHelper.accessor('permission_type', {
        id: 'risk_level',
        header: 'Risk Level',
        cell: (info) => {
          const permissionType = info.getValue();
          const riskLevel = permissionType === 'GenericAll' ? 'critical' : 
                            permissionType === 'WriteDacl' ? 'high' : 
                            permissionType === 'ForceChangePassword' ? 'medium' : 'low';
          const riskText =  permissionType === 'GenericAll' ? 'CRITICAL' : 
                            permissionType === 'WriteDacl' ? 'HIGH' : 
                            permissionType === 'ForceChangePassword' ? 'MEDIUM' : 'LOW';
          return (
            <span className={`risk-badge risk-badge--${riskLevel}`}>
              {riskText}
            </span>
          );
        },
      }),
    ],
    []
  );

  // Permissions table
  const permissionsTable = useReactTable({
    data: permissions,
    columns: permissionsColumns,
    state: {
      sorting,
    },
    onSortingChange       : setSorting,
    getCoreRowModel       : getCoreRowModel(),
    getSortedRowModel     : getSortedRowModel(),
    getPaginationRowModel : getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  if (isLoading) {
    return <SkeletonUserDetail />;
  }

  if (error) {
    return (
      <div className="user-detail">
        <div className="user-detail__header">
          <button className="back-button" onClick={() => navigate('/users')}>
            ← Back to Users
          </button>
        </div>
        <ErrorWithRetry 
          message={error.message}
          onRetry={() => window.location.reload()}
          details={error.stack}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="user-detail">
        <div className="user-detail__header">
          <button className="back-button" onClick={() => navigate('/users')}>
            ← Back to Users
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-detail">
      <div className="user-detail__header">
        <button className="back-button" onClick={() => navigate('/users')}>
          ← Back to Users
        </button>
        <div className="user-info">
          <div className="user-avatar">
            <span className="user-avatar__text">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="user-details">
            <h1>{user.name || 'Unknown User'}</h1>
            <p className="user-dn">{user.distinguished_name}</p>
            <div className="user-status">
              <span className={`status-badge status-badge--${user.enabled ? 'active' : 'inactive'}`}>
                {user.enabled ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="user-detail__tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-button ${activeTab === 'permissions' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('permissions')}
        >
          ACL Permissions
        </button>
        <button 
          className={`tab-button ${activeTab === 'groups' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          Group Memberships
        </button>
        <button 
          className={`tab-button ${activeTab === 'history' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Change History
        </button>
      </div>

      <div className="user-detail__content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="info-grid">
              <div className="info-card">
                <h3>Basic Information</h3>
                <div className="info-item">
                  <span className="info-label">Display Name:</span>
                  <span className="info-value">{user.name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user.email || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Department:</span>
                  <span className="info-value">{user.department || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Title:</span>
                  <span className="info-value">{user.title || 'N/A'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Account Information</h3>
                <div className="info-item">
                  <span className="info-label">Username:</span>
                  <span className="info-value">{user.sam_account_name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Object SID:</span>
                  <span className="info-value">{user.object_sid || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Created:</span>
                  <span className="info-value">
                    {user.when_created ? new Date(user.when_created).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Logon:</span>
                  <span className="info-value">
                    {user.last_logon ? new Date(user.last_logon).toLocaleDateString() : 'Never'}
                  </span>
                </div>
              </div>

              <div className="info-card">
                <h3>Security Information</h3>
                <div className="info-item">
                  <span className="info-label">Password Last Set:</span>
                  <span className="info-value">
                    {user.pwd_last_set ? new Date(user.pwd_last_set).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Account Locked:</span>
                  <span className="info-value">{user.locked_out ? 'Yes' : 'No'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Password Never Expires:</span>
                  <span className="info-value">{user.pwd_never_expires ? 'Yes' : 'No'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Smart Card Required:</span>
                  <span className="info-value">{user.smart_card_required ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'permissions' && (
          <div className="permissions-tab">
            <div className="permissions-header">
              <h3>ACL Permissions</h3>
              <p>Access Control List permissions for this user</p>
            </div>
            
            {isLoading ? (
              <div className="loading">Loading permissions...</div>
            ) : (
              <div className="permissions-content">
                {permissions && permissions.length > 0 ? (
                  <div className="table-container">
                    <table className="tanstack-table">
                      <thead>
                        {permissionsTable.getHeaderGroups().map(headerGroup => (
                          <tr key={headerGroup.id}>
                            {headerGroup.headers.map(header => (
                              <th key={header.id} className="table-header">
                                {header.isPlaceholder ? null : (
                                  <div
                                    className={`table-header__content ${header.column.getCanSort() ? 'table-header__content--sortable' : ''}`}
                                    onClick={header.column.getToggleSortingHandler()}
                                  >
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                    {header.column.getCanSort() && (
                                      <span className="sort-indicator">
                                        {{
                                          asc: ' ↑',
                                          desc: ' ↓',
                                        }[header.column.getIsSorted() as string] ?? ' ↕'}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </th>
                            ))}
                          </tr>
                        ))}
                      </thead>
                      <tbody>
                        {permissionsTable.getRowModel().rows.map(row => (
                          <tr key={row.id} className="table-row">
                            {row.getVisibleCells().map(cell => (
                              <td key={cell.id} className="table-cell">
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    {/* Pagination */}
                    <div className="table-pagination">
                      <div className="pagination-info">
                        Showing {permissionsTable.getState().pagination.pageIndex * permissionsTable.getState().pagination.pageSize + 1} to{' '}
                        {Math.min(
                          (permissionsTable.getState().pagination.pageIndex + 1) * permissionsTable.getState().pagination.pageSize,
                          permissionsTable.getFilteredRowModel().rows.length
                        )}{' '}
                        of {permissionsTable.getFilteredRowModel().rows.length} entries
                      </div>
                      <div className="pagination-controls">
                        <button
                          onClick={() => permissionsTable.setPageIndex(0)}
                          disabled={!permissionsTable.getCanPreviousPage()}
                          className="pagination-btn"
                        >
                          {'<<'}
                        </button>
                        <button
                          onClick={() => permissionsTable.previousPage()}
                          disabled={!permissionsTable.getCanPreviousPage()}
                          className="pagination-btn"
                        >
                          {'<'}
                        </button>
                        <button
                          onClick={() => permissionsTable.nextPage()}
                          disabled={!permissionsTable.getCanNextPage()}
                          className="pagination-btn"
                        >
                          {'>'}
                        </button>
                        <button
                          onClick={() => permissionsTable.setPageIndex(permissionsTable.getPageCount() - 1)}
                          disabled={!permissionsTable.getCanNextPage()}
                          className="pagination-btn"
                        >
                          {'>>'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="no-data">
                    <p>No ACL permissions found for this user</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'groups' && (
          <div className="groups-tab">
            <div className="groups-header">
              <h3>Group Memberships</h3>
              <p>Groups this user is a member of</p>
            </div>
            
            <div className="groups-list">
              {(user as any).groups && (user as any).groups.length > 0 ? (
                (user as any).groups.map((group: any, index: number) => (
                  <div key={index} className="group-item">
                    <div className="group-info">
                      <span className="group-name">{group.name || group.distinguished_name}</span>
                      <span className="group-type">{group.group_type || 'Security Group'}</span>
                    </div>
                    <div className="group-actions">
                      <button 
                        className="action-button action-button--small"
                        onClick={() => navigate(`/groups/${encodeURIComponent(group.distinguished_name)}`)}
                      >
                        View Group
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">
                  <p>No group memberships found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-tab">
            <div className="history-header">
              <h3>Change History</h3>
              <p>Recent changes to this user account</p>
            </div>
            
            <div className="history-timeline">
              {(user as any).history && (user as any).history.length > 0 ? (
                (user as any).history.map((event: any, index: number) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <span className="timeline-title">{event.title || 'System Event'}</span>
                        <span className="timeline-date">
                          {event.date ? new Date(event.date).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                      <p className="timeline-description">{event.description || 'No description available'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">
                  <p style={{ color: '#000' }}>No change history found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetail;
