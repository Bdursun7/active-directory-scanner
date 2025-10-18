/**
 * ComputersList component with TanStack Table
 */
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComputers } from '../hooks/useApi';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getPaginationRowModel,
  type SortingState,
} from '@tanstack/react-table';
import type { ADComputer } from '../types';
import { SkeletonTable, ErrorWithRetry } from '../components/SkeletonLoader';
import './ComputersList.css';

const columnHelper = createColumnHelper<ADComputer>();

const ComputersList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const { data: computers, isLoading, error } = useComputers({ page: currentPage, page_size: pageSize });
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Computer Name',
        cell: (info) => {
          const computer = info.row.original;
          return (
            <div className="computer-info">
              <div className="computer-info__name">{computer.name || computer.distinguished_name}</div>
              <div className="computer-info__type">{computer.object_type}</div>
            </div>
          );
        },
      }),
      columnHelper.accessor('operating_system', {
        header: 'Operating System',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('os_version', {
        header: 'OS Version',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('ip_address', {
        header: 'IP Address',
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
      columnHelper.accessor('last_logon', {
        header: 'Last Logon',
        cell: (info) => {
          const value = info.getValue();
          return value ? new Date(value).toLocaleDateString() : 'Never';
        },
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
            onClick={() => navigate(`/computers/${encodeURIComponent(info.row.original.distinguished_name)}`)}
          >
            View Details
          </button>
        ),
      }),
    ],
    [navigate]
  );

  const table = useReactTable({
    data: computers?.results || [],
    columns,
    state: {
      sorting,
    },
    onSortingChange       : setSorting,
    getCoreRowModel       : getCoreRowModel(),
    getSortedRowModel     : getSortedRowModel(),
    getPaginationRowModel : getPaginationRowModel(),
    pageCount: computers?.count ? Math.ceil(computers.count / pageSize) : 0,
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
      <div className="computers-list">
        <div className="computers-list__header">
          <h1>Active Directory Computers</h1>
          <p>Loading computers...</p>
        </div>
        <SkeletonTable rows={10} columns={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="computers-list">
        <div className="computers-list__header">
          <h1>Active Directory Computers</h1>
        </div>
        <ErrorWithRetry 
          message={`Error loading computers: ${error.message}`}
          onRetry={() => window.location.reload()}
          details={error.stack}
        />
      </div>
    );
  }

  if (!computers || !computers.results || computers.results.length === 0) {
    return (
      <div className="computers-list">
        <div className="computers-list__header">
          <h1>Active Directory Computers</h1>
          <p>No computers found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="computers-list">
      <div className="computers-list__header">
        <h1>Active Directory Computers</h1>
        <p>Total computers: {computers.count}</p>
      </div>


      <div className="computers-list__content">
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
              computers?.count || 0
            )}{' '}
            of {computers?.count || 0} entries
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

export default ComputersList;
