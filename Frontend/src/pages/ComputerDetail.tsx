/**
 * ComputerDetail component for displaying detailed computer information and ACL permissions
 */
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useComputer } from '../hooks/useApi';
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
import './ComputerDetail.css';

// Column helper for permissions table
const columnHelper = createColumnHelper<any>();

const ComputerDetail: React.FC = () => {
  const { distinguishedName } = useParams<{ distinguishedName: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'permissions' | 'users' | 'history'>('overview');
  const [sorting, setSorting] = useState<SortingState>([]);
  
  const { data: computer, isLoading, error } = useComputer(distinguishedName || '');
  
  // ACL Permissions from computer data
  const permissions = computer?.permissions || [];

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
      <div className="computer-detail">
        <div className="computer-detail__header">
          <button className="back-button" onClick={() => navigate('/computers')}>
            ← Back to Computers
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

  if (!computer) {
    return (
      <div className="computer-detail">
        <div className="computer-detail__header">
          <button className="back-button" onClick={() => navigate('/computers')}>
            ← Back to Computers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="computer-detail">
      <div className="computer-detail__header">
        <button className="back-button" onClick={() => navigate('/computers')}>
          ← Back to Computers
        </button>
        <div className="computer-info">
          <div className="computer-avatar">
            <span className="computer-avatar__text">
              {computer.name?.charAt(0).toUpperCase() || 'C'}
            </span>
          </div>
          <div className="computer-details">
            <h1>{computer.name || 'Unknown Computer'}</h1>
            <p className="computer-dn">{computer.distinguished_name}</p>
            <div className="computer-status">
              <span className={`status-badge status-badge--${computer.enabled ? 'active' : 'inactive'}`}>
                {computer.enabled ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="computer-detail__tabs">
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
          className={`tab-button ${activeTab === 'users' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Logged Users
        </button>
        <button 
          className={`tab-button ${activeTab === 'history' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Change History
        </button>
      </div>

      <div className="computer-detail__content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="info-grid">
              <div className="info-card">
                <h3>Basic Information</h3>
                <div className="info-item">
                  <span className="info-label">Computer Name:</span>
                  <span className="info-value">{computer.name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Operating System:</span>
                  <span className="info-value">{computer.operating_system || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">OS Version:</span>
                  <span className="info-value">{computer.os_version || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Service Pack:</span>
                  <span className="info-value">{computer.service_pack || 'N/A'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Network Information</h3>
                <div className="info-item">
                  <span className="info-label">IP Address:</span>
                  <span className="info-value">{computer.ip_address || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">MAC Address:</span>
                  <span className="info-value">{computer.mac_address || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">DNS Name:</span>
                  <span className="info-value">{computer.dns_name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Domain:</span>
                  <span className="info-value">{computer.domain || 'N/A'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Account Information</h3>
                <div className="info-item">
                  <span className="info-label">Object SID:</span>
                  <span className="info-value">{computer.object_sid || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Created:</span>
                  <span className="info-value">
                    {computer.when_created ? new Date(computer.when_created).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Logon:</span>
                  <span className="info-value">
                    {computer.last_logon ? new Date(computer.last_logon).toLocaleDateString() : 'Never'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Password Last Set:</span>
                  <span className="info-value">
                    {computer.pwd_last_set ? new Date(computer.pwd_last_set).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'permissions' && (
          <div className="permissions-tab">
            <div className="permissions-header">
              <h3>ACL Permissions</h3>
              <p>Access Control List permissions for this computer</p>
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
                    <p>No ACL permissions found for this computer</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-tab">
            <div className="users-header">
              <h3>Logged Users</h3>
              <p>Users who have logged into this computer</p>
            </div>
            
            <div className="users-list">
              {(computer as any).users && (computer as any).users.length > 0 ? (
                (computer as any).users.map((user: any, index: number) => (
                  <div key={index} className="user-item">
                    <div className="user-info">
                      <span className="user-name">{user.name || user.distinguished_name}</span>
                      <span className="user-session">{user.session_status || 'Active Session'}</span>
                    </div>
                    <div className="user-actions">
                      <button 
                        className="action-button action-button--small"
                        onClick={() => navigate(`/users/${encodeURIComponent(user.distinguished_name)}`)}
                      >
                        View User
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">
                  <p>No logged users found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-tab">
            <div className="history-header">
              <h3>Change History</h3>
              <p>Recent changes to this computer account</p>
            </div>
            
            <div className="history-timeline">
              {(computer as any).history && (computer as any).history.length > 0 ? (
                (computer as any).history.map((event: any, index: number) => (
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

export default ComputerDetail;
