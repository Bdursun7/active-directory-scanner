/**
 * Reusable Pagination component
 */
import type { Table as TanStackTable } from '@tanstack/react-table';
import './Pagination.css';

interface PaginationProps<T> {
  table: TanStackTable<T>;
  className?: string;
}

export function Pagination<T>({ table, className = '' }: PaginationProps<T>) {
  const {
    getCanPreviousPage,
    getCanNextPage,
    previousPage,
    nextPage,
    getPageCount,
    setPageIndex,
    getState,
  } = table;

  const { pagination } = getState();
  const { pageIndex } = pagination;
  const pageCount = getPageCount();

  if (pageCount <= 1) {
    return null;
  }

  return (
    <div className={`pagination ${className}`}>
      <div className="pagination__info">
        Sayfa {pageIndex + 1} / {pageCount}
      </div>
      
      <div className="pagination__controls">
        <button
          className="pagination__button"
          onClick={() => setPageIndex(0)}
          disabled={!getCanPreviousPage()}
        >
          İlk
        </button>
        
        <button
          className="pagination__button"
          onClick={() => previousPage()}
          disabled={!getCanPreviousPage()}
        >
          Önceki
        </button>
        
        <button
          className="pagination__button"
          onClick={() => nextPage()}
          disabled={!getCanNextPage()}
        >
          Sonraki
        </button>
        
        <button
          className="pagination__button"
          onClick={() => setPageIndex(pageCount - 1)}
          disabled={!getCanNextPage()}
        >
          Son
        </button>
      </div>
    </div>
  );
}
