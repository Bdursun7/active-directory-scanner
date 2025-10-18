/**
 * Users List page component with TanStack Table
 * User listesini TanStack Table ile gösterir, sıralama ve sayfalama özellikleri içerir
 */
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsers } from '../hooks/useApi';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getPaginationRowModel,
  type SortingState,
} from '@tanstack/react-table';
import type { ADUser } from '../types';
import { SkeletonTable, ErrorWithRetry } from '../components/SkeletonLoader';
import './UsersList.css';

/**
 * TanStack Table column helper
 */
const columnHelper = createColumnHelper<ADUser>();

/**
 * Users List sayfası
 * User listesini TanStack Table ile gösterir
 */
const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const { data: usersData, isLoading, error } = useUsers({ page: currentPage, page_size: pageSize });
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Name',
        cell: (info) => {
          const user = info.row.original;
          return (
            <div className="user-info">
              <div className="user-info__name">{user.name || user.distinguished_name}</div>
              <div className="user-info__type">{user.object_type}</div>
            </div>
          );
        },
      }),
      columnHelper.accessor('object_sid', {
        header: 'Object SID',
        cell: (info) => (
          <code className="sid-code">{info.getValue()}</code>
        ),
      }),
      columnHelper.accessor('service_principal_name', {
        header: 'Service Principal Name',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('email', {
        header: 'Email',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('department', {
        header: 'Department',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('enabled', {
        header: 'Status',
        cell: (info) => (
          <span className={`status-badge ${info.getValue() ? 'status-badge--enabled' : 'status-badge--disabled'}`}>
            {info.getValue() ? 'Enabled' : 'Disabled'}
          </span>
        ),
      }),
      columnHelper.accessor('when_created', {
        header: 'Created',
        cell: (info) => new Date(info.getValue()).toLocaleDateString(),
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => (
          <button 
            className="action-btn action-btn--primary"
            onClick={() => navigate(`/users/${encodeURIComponent(info.row.original.distinguished_name)}`)}
          >
            View Details
          </button>
        ),
      }),
    ],
    [navigate]
  );

  const table = useReactTable({
    data: usersData?.results || [],
    columns,
    state: {
      sorting,
    },
    onSortingChange       : setSorting,
    getCoreRowModel       : getCoreRowModel(),
    getSortedRowModel     : getSortedRowModel(),
    getPaginationRowModel : getPaginationRowModel(),
    pageCount: usersData?.count ? Math.ceil(usersData.count / pageSize) : 0,
    manualPagination: true,
    initialState: {
      pagination: {
        pageIndex: currentPage - 1,
        pageSize: pageSize,
      },
    },
  });

  if (isLoading) {
    return (
      <div className="users-list">
        <div className="users-list__header">
          <h1>Active Directory Users</h1>
          <p>Loading users...</p>
        </div>
        <SkeletonTable rows={10} columns={7} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="users-list">
        <div className="users-list__header">
          <h1>Active Directory Users</h1>
        </div>
        <ErrorWithRetry 
          message={`Error loading users: ${error.message}`}
          onRetry={() => window.location.reload()}
          details={error.stack}
        />
      </div>
    );
  }

  if (!usersData || !usersData.results) {
    return (
      <div className="users-list">
        <div className="users-list__header">
          <h1>Active Directory Users</h1>
          <p>No users found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="users-list">
      <div className="users-list__header">
        <h1>Active Directory Users</h1>
        <p>Total users: {usersData.count}</p>
      </div>


      <div className="users-list__content">
        <div className="table-container">
          <table className="tanstack-table">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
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
              {table.getRowModel().rows.map(row => (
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
        </div>

        {/* Pagination */}
        <div className="table-pagination">
          <div className="pagination-info">
            Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              usersData?.count || 0
            )}{' '}
            of {usersData?.count || 0} entries
          </div>
          <div className="pagination-controls">
            <button
              onClick={() => {
                setCurrentPage(1);
                table.setPageIndex(0);
              }}
              disabled={!table.getCanPreviousPage()}
              className="pagination-btn"
            >
              {'<<'}
            </button>
            <button
              onClick={() => {
                setCurrentPage(currentPage - 1);
                table.previousPage();
              }}
              disabled={!table.getCanPreviousPage()}
              className="pagination-btn"
            >
              {'<'}
            </button>
            <span className="pagination-page">
              Page {currentPage} of {table.getPageCount()}
            </span>
            <button
              onClick={() => {
                setCurrentPage(currentPage + 1);
                table.nextPage();
              }}
              disabled={!table.getCanNextPage()}
              className="pagination-btn"
            >
              {'>'}
            </button>
            <button
              onClick={() => {
                setCurrentPage(table.getPageCount());
                table.setPageIndex(table.getPageCount() - 1);
              }}
              disabled={!table.getCanNextPage()}
              className="pagination-btn"
            >
              {'>>'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersList;
