/**
 * Reusable Table component with TanStack Table
 */
import {
  flexRender,
  type Table as TanStackTable,
} from '@tanstack/react-table';
import './Table.css';

interface TableProps<T> {
  table: TanStackTable<T>;
  className?: string;
  onRowClick?: (row: T) => void;
}

export function Table<T>({ table, className = '', onRowClick }: TableProps<T>) {
  return (
    <div className={`table-container ${className}`}>
      <table className="table">
        <thead className="table__header">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id} className="table__header-row">
              {headerGroup.headers.map(header => (
                <th
                  key={header.id}
                  className="table__header-cell"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  <div className="table__header-content">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.getIsSorted() && (
                      <span className="table__sort-indicator">
                        {header.column.getIsSorted() === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="table__body">
          {table.getRowModel().rows.map(row => (
            <tr
              key={row.id}
              className="table__row"
              onClick={() => onRowClick?.(row.original)}
            >
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="table__cell">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
