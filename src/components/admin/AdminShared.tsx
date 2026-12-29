import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { ADMIN_WORKCODE_OPTIONS } from '../../data/adminConfigData';

export const ADMIN_BTN_PRIMARY =
  'inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] bg-[#F76522] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#D45116] disabled:opacity-50';
export const ADMIN_BTN_OUTLINE =
  'inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border border-[#F76522] bg-white px-3 text-[12px] font-semibold text-[#F76522] transition-colors hover:bg-[#FFF5EE]';
export const ADMIN_BTN_SECONDARY =
  'inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border border-[#D4DFE6] bg-white px-3 text-[12px] font-semibold text-[#315C7C] transition-colors hover:bg-[#EFF5F9]';
export const ADMIN_INPUT =
  'h-[32px] w-full rounded-[5px] border border-[#CFD9E0] bg-white px-2.5 text-[12.5px] text-[#28485F] placeholder:text-slate-400 focus:border-[#F76522] focus:outline-none';
export const ADMIN_LABEL = 'mb-1 block text-[12px] font-semibold text-[#315C7C]';
export const ADMIN_SECTION_TITLE = 'text-[12.5px] font-bold uppercase tracking-wide text-[#F76522]';
export const ADMIN_CARD = 'rounded-lg border border-[#E1E8EE] bg-white shadow-2xs';

interface AdminModalProps {
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AdminModal({
  title,
  onClose,
  maxWidthClass = 'max-w-[680px]',
  children,
  footer,
}: AdminModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-lg bg-white shadow-2xl`}
      >
        <div className="flex shrink-0 items-center justify-between bg-[#F76522] px-4 py-2.5 text-white">
          <h3 className="text-[14px] font-bold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid size-7 place-items-center rounded hover:bg-white/20"
          >
            <X size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#E6EDF2] bg-[#FAFBFD] px-4 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface AdminPaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  compact?: boolean;
}

export function AdminPagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  compact = false,
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(total, safePage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5ECF1] px-3 py-2 text-[11.5px] text-[#52718A]">
      <span>
        Tổng số: <strong className="text-[#28485F]">{total}</strong> bản ghi
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {onPageSizeChange && !compact && (
          <label className="inline-flex items-center gap-1">
            <span>Số dòng:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-6 rounded border border-[#CFD9E0] bg-white px-1 text-[11px]"
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <span>
          <strong>{start}</strong> đến <strong>{end}</strong> trên <strong>{total}</strong>
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
            className="grid size-6 place-items-center rounded hover:bg-[#EFF5F9] disabled:opacity-35"
            aria-label="Trang đầu"
          >
            <ChevronsLeft size={13} />
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="grid size-6 place-items-center rounded hover:bg-[#EFF5F9] disabled:opacity-35"
            aria-label="Trang trước"
          >
            <ChevronLeft size={13} />
          </button>
          <span className="px-1.5 text-[11.5px]">
            Trang <strong>{safePage}</strong> / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            className="grid size-6 place-items-center rounded hover:bg-[#EFF5F9] disabled:opacity-35"
            aria-label="Trang kế"
          >
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            className="grid size-6 place-items-center rounded hover:bg-[#EFF5F9] disabled:opacity-35"
            aria-label="Trang cuối"
          >
            <ChevronsRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmDeleteModalProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDeleteModal({ message, onConfirm, onCancel }: ConfirmDeleteModalProps) {
  return (
    <AdminModal
      title="Xác nhận xóa"
      onClose={onCancel}
      maxWidthClass="max-w-[440px]"
      footer={
        <>
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-8 items-center justify-center rounded-[5px] bg-rose-600 px-3 text-[12px] font-semibold text-white hover:bg-rose-700"
          >
            Xác nhận xóa
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle size={18} />
        </div>
        <p className="pt-1 text-[13px] leading-relaxed text-[#28485F]">{message}</p>
      </div>
    </AdminModal>
  );
}

interface WorkcodePickerModalProps {
  selected: string[];
  onClose: () => void;
  onConfirm: (selected: string[]) => void;
}

export function WorkcodePickerModal({
  selected,
  onClose,
  onConfirm,
}: WorkcodePickerModalProps) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>(selected);
  const filtered = ADMIN_WORKCODE_OPTIONS.filter((wc) =>
    wc.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggle = (wc: string) =>
    setPicked((prev) => (prev.includes(wc) ? prev.filter((x) => x !== wc) : [...prev, wc]));

  return (
    <AdminModal
      title="Danh sách Workcode"
      onClose={onClose}
      maxWidthClass="max-w-[780px]"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <span className="text-[12px] text-[#52718A]">
            Đã chọn: <strong className="text-[#F76522]">{picked.length}</strong> workcode
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className={ADMIN_BTN_SECONDARY}>
              Hủy
            </button>
            <button
              type="button"
              onClick={() => onConfirm(picked)}
              className={ADMIN_BTN_PRIMARY}
            >
              <Plus size={14} /> Chọn
            </button>
          </div>
        </div>
      }
    >
      <div className="mb-3">
        <label className={ADMIN_LABEL}>Tên Workcode</label>
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm"
            className={`${ADMIN_INPUT} pr-8`}
          />
          <Search size={14} className="pointer-events-none absolute top-2.5 right-2.5 text-[#F76522]" />
        </div>
      </div>
      <div className="mb-2 flex items-center justify-between text-[12px] text-[#52718A]">
        <span>
          Tổng số: <strong className="text-[#28485F]">{filtered.length}</strong> bản ghi
        </span>
        <button
          type="button"
          onClick={() => setQuery('')}
          className="grid size-7 place-items-center rounded border border-[#D4DFE6] hover:bg-[#EFF5F9]"
          title="Làm mới"
        >
          <RotateCcw size={13} />
        </button>
      </div>
      <div className="max-h-[340px] overflow-y-auto rounded border border-[#E1E8EE]">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 bg-[#EFF3F6] text-left text-[#315C7C]">
            <tr>
              <th className="w-10 border-b border-[#DCE4EB] px-3 py-2">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && filtered.every((wc) => picked.includes(wc))}
                  onChange={(e) =>
                    setPicked(
                      e.target.checked
                        ? Array.from(new Set([...picked, ...filtered]))
                        : picked.filter((wc) => !filtered.includes(wc))
                    )
                  }
                  aria-label="Chọn tất cả"
                />
              </th>
              <th className="border-b border-[#DCE4EB] px-3 py-2 font-semibold">Tên Workcode</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECF1F5]">
            {filtered.map((wc) => (
              <tr
                key={wc}
                onClick={() => toggle(wc)}
                className="cursor-pointer hover:bg-[#FFF5EE]"
              >
                <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={picked.includes(wc)}
                    onChange={() => toggle(wc)}
                  />
                </td>
                <td className="px-3 py-2 text-[#28485F]">{wc}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={2} className="px-3 py-6 text-center text-slate-400">
                  Không tìm thấy Workcode phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminModal>
  );
}
