/**
 * Custom hook for TanStack Table functionality
 */
import { useState } from 'react';
import {
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getPaginationRowModel,
  type SortingState,
  type ColumnDef,
} from '@tanstack/react-table';

export interface UseTableOptions<T> {
  data              : T[];
  columns           : ColumnDef<T>[];
  enableSorting?    : boolean;
  enablePagination? : boolean;
  pageSize?         : number;
}

export function useTable<T>({
  data,
  columns,
  enableSorting = true,
  enablePagination = true,
  pageSize = 20,
}: UseTableOptions<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel       : getCoreRowModel(),
    getSortedRowModel     : enableSorting ? getSortedRowModel() : undefined,
    getPaginationRowModel : enablePagination ? getPaginationRowModel() : undefined,
    onSortingChange       : setSorting,
    state: {
      sorting,
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  return {
    table,
    sorting,
    setSorting,
  };
}
