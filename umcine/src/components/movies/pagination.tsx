import { cn } from "../../utils/cn";
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const lastPage = Math.min(totalPages, 500);
  if (lastPage < 2) return null;
  const start = Math.max(1, Math.min(currentPage - 2, lastPage - 4));
  const pages = Array.from({ length: Math.min(5, lastPage) }, (_, index) => start + index);
  return (
    <nav aria-label="페이지 선택" className="mt-10 flex justify-center gap-2">
      <button type="button" aria-label="이전 페이지" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)} className="h-9 w-9 disabled:text-gray-300">‹</button>
      {pages.map((page) => (
        <button key={page} type="button" aria-current={page === currentPage ? "page" : undefined} onClick={() => onPageChange(page)}
          className={cn("h-9 w-9 rounded-md text-sm", page === currentPage && "bg-[#191b20] text-white")}>{page}</button>
      ))}
      <button type="button" aria-label="다음 페이지" disabled={currentPage >= lastPage} onClick={() => onPageChange(currentPage + 1)} className="h-9 w-9 disabled:text-gray-300">›</button>
    </nav>
  );
}
