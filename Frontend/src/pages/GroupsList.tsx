/**
 * GroupsList component with TanStack Table
 */
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGroups } from '../hooks/useApi';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getPaginationRowModel,
  type SortingState,
} from '@tanstack/react-table';
import type { ADGroup } from '../types';
import { SkeletonTable, ErrorWithRetry } from '../components/SkeletonLoader';
import './GroupsList.css';

const columnHelper = createColumnHelper<ADGroup>();

const GroupsList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const { data: groups, isLoading, error } = useGroups({ page: currentPage, page_size: pageSize });
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Group Name',
        cell: (info) => {
          const group = info.row.original;
          return (
            <div className="group-info">
              <div className="group-info__name">{group.name || group.distinguished_name}</div>
              <div className="group-info__type">{group.object_type}</div>
            </div>
          );
        },
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('group_type', {
        header: 'Group Type',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('scope', {
        header: 'Scope',
        cell: (info) => info.getValue() || 'N/A',
      }),
      columnHelper.accessor('member_count', {
        header: 'Members',
        cell: (info) => info.getValue() || 0,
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
            onClick={() => navigate(`/groups/${encodeURIComponent(info.row.original.distinguished_name)}`)}
          >
            View Details
          </button>
        ),
      }),
    ],
    [navigate]
  );

  const table = useReactTable({
    data: groups?.results || [],
    columns,
    state: {
      sorting,
    },
    onSortingChange       : setSorting,
    getCoreRowModel       : getCoreRowModel(),
    getSortedRowModel     : getSortedRowModel(),
    getPaginationRowModel : getPaginationRowModel(),
    pageCount: groups?.count ? Math.ceil(groups.count / pageSize) : 0,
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
      <div className="groups-list">
        <div className="groups-list__header">
          <h1>Active Directory Groups</h1>
          <p>Loading groups...</p>
        </div>
        <SkeletonTable rows={10} columns={5} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="groups-list">
        <div className="groups-list__header">
          <h1>Active Directory Groups</h1>
        </div>
        <ErrorWithRetry 
          message={`Error loading groups: ${error.message}`}
          onRetry={() => window.location.reload()}
          details={error.stack}
        />
      </div>
    );
  }

  if (!groups || !groups.results || groups.results.length === 0) {
    return (
      <div className="groups-list">
        <div className="groups-list__header">
          <h1>Active Directory Groups</h1>
          <p>No groups found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="groups-list">
      <div className="groups-list__header">
        <h1>Active Directory Groups</h1>
        <p>Total groups: {groups.count}</p>
      </div>


      <div className="groups-list__content">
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
              groups?.count || 0
            )}{' '}
            of {groups?.count || 0} entries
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

export default GroupsList;
