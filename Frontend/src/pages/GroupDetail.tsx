/**
 * GroupDetail component for displaying detailed group information and ACL permissions
 */
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGroup } from '../hooks/useApi';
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
import './GroupDetail.css';

// Column helper for permissions table
const columnHelper = createColumnHelper<any>();

const GroupDetail: React.FC = () => {
  const { distinguishedName } = useParams<{ distinguishedName: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'permissions' | 'members' | 'history'>('overview');
  const [sorting, setSorting] = useState<SortingState>([]);
  
  const { data: group, isLoading, error } = useGroup(distinguishedName || '');
  
  // ACL Permissions from group data
  const permissions = group?.permissions || [];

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
      <div className="group-detail">
        <div className="group-detail__header">
          <button className="back-button" onClick={() => navigate('/groups')}>
            ← Back to Groups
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

  if (!group) {
    return (
      <div className="group-detail">
        <div className="group-detail__header">
          <button className="back-button" onClick={() => navigate('/groups')}>
            ← Back to Groups
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group-detail">
      <div className="group-detail__header">
        <button className="back-button" onClick={() => navigate('/groups')}>
          ← Back to Groups
        </button>
        <div className="group-info">
          <div className="group-avatar">
            <span className="group-avatar__text">
              {group.name?.charAt(0).toUpperCase() || 'G'}
            </span>
          </div>
          <div className="group-details">
            <h1>{group.name || 'Unknown Group'}</h1>
            <p className="group-dn">{group.distinguished_name}</p>
            <div className="group-status">
              <span className={`status-badge status-badge--${group.enabled ? 'active' : 'inactive'}`}>
                {group.enabled ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="group-detail__tabs">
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
          className={`tab-button ${activeTab === 'members' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('members')}
        >
          Group Members
        </button>
        <button 
          className={`tab-button ${activeTab === 'history' ? 'tab-button--active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Change History
        </button>
      </div>

      <div className="group-detail__content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="info-grid">
              <div className="info-card">
                <h3>Basic Information</h3>
                <div className="info-item">
                  <span className="info-label">Group Name:</span>
                  <span className="info-value">{group.name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Description:</span>
                  <span className="info-value">{group.description || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Group Type:</span>
                  <span className="info-value">{group.group_type || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Scope:</span>
                  <span className="info-value">{group.scope || 'N/A'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Membership Information</h3>
                <div className="info-item">
                  <span className="info-label">Member Count:</span>
                  <span className="info-value">{group.member_count || 0}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Nested Groups:</span>
                  <span className="info-value">{group.nested_group_count || 0}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Direct Members:</span>
                  <span className="info-value">{group.direct_member_count || 0}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Security Enabled:</span>
                  <span className="info-value">{group.security_enabled ? 'Yes' : 'No'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Account Information</h3>
                <div className="info-item">
                  <span className="info-label">Object SID:</span>
                  <span className="info-value">{group.object_sid || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Created:</span>
                  <span className="info-value">
                    {group.when_created ? new Date(group.when_created).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Modified:</span>
                  <span className="info-value">
                    {group.when_changed ? new Date(group.when_changed).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Managed By:</span>
                  <span className="info-value">{group.managed_by || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'permissions' && (
          <div className="permissions-tab">
            <div className="permissions-header">
              <h3>ACL Permissions</h3>
              <p>Access Control List permissions for this group</p>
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
                    <p>No ACL permissions found for this group</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="members-tab">
            <div className="members-header">
              <h3>Group Members</h3>
              <p>Users and groups that are members of this group</p>
            </div>
            
            <div className="members-list">
              {(group as any).members && (group as any).members.length > 0 ? (
                (group as any).members.map((member: any, index: number) => (
                  <div key={index} className="member-item">
                    <div className="member-info">
                      <span className="member-name">{member.name || member.distinguished_name}</span>
                      <span className="member-type">{member.object_type || 'User'}</span>
                    </div>
                    <div className="member-actions">
                      <button 
                        className="action-button action-button--small"
                        onClick={() => {
                          if (member.object_type === 'Group') {
                            navigate(`/groups/${encodeURIComponent(member.distinguished_name)}`);
                          } else {
                            navigate(`/users/${encodeURIComponent(member.distinguished_name)}`);
                          }
                        }}
                      >
                        View {member.object_type === 'Group' ? 'Group' : 'User'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">
                  <p>No members found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-tab">
            <div className="history-header">
              <h3>Change History</h3>
              <p>Recent changes to this group</p>
            </div>
            
            <div className="history-timeline">
              {(group as any).history && (group as any).history.length > 0 ? (
                (group as any).history.map((event: any, index: number) => (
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

export default GroupDetail;
