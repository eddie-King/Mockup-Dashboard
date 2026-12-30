import { useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, LockKeyhole, Search } from 'lucide-react';
import type { LinkedCustomerProfile } from '../../data/chatSessionsData';

export type SpdvProduct = {
  id: string;
  name: string;
  status: string;
  currency: string;
  amount: string;
  accountNumber: string;
  oldAccountNumber?: string;
  cardNumber?: string;
  rowNumber: number;
  creditAccountLocked?: boolean;
};

export type SpdvApiState = 'ready' | 'clarify' | 'missing';

export const spdvFieldClass =
  'min-h-8 min-w-0 rounded-lg border border-[#DCE4EB] bg-white px-2.5 py-1.5 text-[12px] text-[#334E63] focus-visible:outline-2 focus-visible:outline-[#D45B27] read-only:bg-[#F1F5F8]';
export const spdvHeadingClass =
  'flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE4EB] bg-[#F1F5F8] px-3 py-2 text-[12px] font-bold text-[#173240]';
export const spdvBtnPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-md bg-[#D45B27] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#BC4C1D] disabled:opacity-50';
export const spdvBtnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-md border border-[#DCE4EB] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50';

export function SpdvApiBadge({ state, note }: { state: SpdvApiState; note?: string }) {
  if (state === 'ready') return null;
  const label = state === 'missing' ? 'Chưa có API · Mock' : 'Chờ xác nhận API · Mock';
  return (
    <span
      title={note}
      className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
    >
      <AlertCircle size={11} aria-hidden="true" />
      {label}
    </span>
  );
}

export function SpdvSubTabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
  nested = false,
}: {
  tabs: ReadonlyArray<{ id: T; label: string; apiState?: SpdvApiState }>;
  active: T;
  onChange: (id: T) => void;
  label: string;
  nested?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={
        nested
          ? 'flex flex-wrap gap-1.5 px-3 py-2.5'
          : 'flex flex-wrap gap-x-3 border-b border-[#E2E8EE] bg-[#F8FAFC] px-3'
      }
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={
            nested
              ? 'inline-flex max-w-full items-center gap-1.5 break-words rounded-md border border-[#DCE4EB] bg-white px-2.5 py-1.5 text-left text-[11.5px] font-medium text-slate-600 hover:border-[#D45B27] aria-pressed:border-[#E9AD8F] aria-pressed:bg-[#FFF5EE] aria-pressed:text-[#A83E17]'
              : 'inline-flex items-center gap-1 whitespace-nowrap border-b-2 border-transparent px-0.5 py-2 text-[11.5px] font-semibold text-slate-600 hover:text-[#A83E17] aria-pressed:border-[#D45B27] aria-pressed:text-[#A83E17]'
          }
        >
          <span>{tab.label}</span>
          {tab.apiState && tab.apiState !== 'ready' && (
            <span
              className="inline-block size-1.5 shrink-0 rounded-full bg-amber-500"
              title={tab.apiState === 'missing' ? 'Chưa có API' : 'Chờ xác nhận API'}
            />
          )}
        </button>
      ))}
    </div>
  );
}

export function SpdvFieldGrid({
  fields,
}: {
  fields: ReadonlyArray<{ label: string; value: string; important?: boolean; mono?: boolean }>;
}) {
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 @min-[590px]:grid-cols-2">
      {fields.map(({ label, value, important, mono }) => (
        <div
          key={label}
          className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 text-[11.5px]"
        >
          <dt className={`break-words text-slate-600 ${important ? 'font-semibold' : ''}`}>
            {label}
          </dt>
          <dd
            className={`min-h-7 min-w-0 break-words rounded-md border border-[#E2E8EE] bg-[#F8FAFC] px-2 py-1.5 font-medium text-[#173240] ${
              mono ? 'font-mono' : ''
            }`}
          >
            {value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function SpdvDataTable({
  label,
  columns,
  rows,
  emptyMessage = 'Không có dữ liệu phù hợp.',
}: {
  label: string;
  columns: readonly string[];
  rows: ReactNode[][];
  emptyMessage?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#E2E8EE]">
      <table aria-label={label} className="w-full min-w-max text-left text-[11.5px]">
        <thead className="bg-[#F1F5F8] text-slate-600">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="whitespace-nowrap px-2.5 py-2 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E8EEF3] bg-white">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-[#FAFBFD]">
              {row.map((val, cIdx) => (
                <td key={columns[cIdx]} className="whitespace-nowrap px-2.5 py-2 text-[#173240]">
                  {val === '' || val === null || val === undefined ? '—' : val}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-5 text-center text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export interface SpdvSearchFieldDef {
  name: string;
  label: string;
  type?: 'text' | 'date' | 'month' | 'select';
  defaultValue?: string;
  readOnly?: boolean;
  options?: readonly string[];
  mono?: boolean;
}

export function SpdvSearchCard({
  title = 'Thông tin tìm kiếm',
  fields,
  apiState,
  apiNote,
  onSearch,
}: {
  title?: string;
  fields: readonly SpdvSearchFieldDef[];
  apiState?: SpdvApiState;
  apiNote?: string;
  onSearch: (values: Record<string, string>) => void;
}) {
  const [key, setKey] = useState(0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    fields.forEach((f) => {
      values[f.name] = String(data.get(f.name) ?? '').trim();
    });
    onSearch(values);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
      <div className={spdvHeadingClass}>
        <span>{title}</span>
        {apiState && <SpdvApiBadge state={apiState} note={apiNote} />}
      </div>
      <form key={key} onSubmit={handleSubmit} className="p-3">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-x-3 gap-y-2">
          {fields.map((field) => (
            <label
              key={field.name}
              className="grid min-w-0 gap-1 text-[11px] font-semibold text-[#465E70]"
            >
              <span>{field.label}</span>
              {field.type === 'select' ? (
                <select
                  name={field.name}
                  defaultValue={field.defaultValue ?? ''}
                  className={`w-full ${spdvFieldClass}`}
                >
                  <option value="">Tất cả</option>
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="relative block">
                  {field.readOnly && (
                    <LockKeyhole
                      size={12}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-500"
                    />
                  )}
                  <input
                    name={field.name}
                    type={field.type ?? 'text'}
                    defaultValue={field.defaultValue ?? ''}
                    readOnly={field.readOnly}
                    className={`w-full ${spdvFieldClass} ${field.readOnly ? 'pl-7' : ''} ${
                      field.mono ? 'font-mono' : ''
                    }`}
                  />
                </span>
              )}
            </label>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setKey((k) => k + 1);
              onSearch({});
            }}
            className={spdvBtnSecondary}
          >
            Làm mới
          </button>
          <button type="submit" className={spdvBtnPrimary}>
            <Search size={13} aria-hidden="true" /> Tìm kiếm
          </button>
        </div>
      </form>
    </section>
  );
}

export interface SpdvActionFieldDef {
  name: string;
  label: string;
  required?: boolean;
  type?: 'text' | 'number' | 'date' | 'month' | 'select';
  defaultValue?: string;
  readOnly?: boolean;
  options?: readonly string[];
  mono?: boolean;
}

export function SpdvSimActionForm({
  title,
  actionLabel,
  apiName,
  apiState = 'ready',
  note,
  fields,
  customer,
  onDone,
}: {
  title: string;
  actionLabel: string;
  apiName?: string;
  apiState?: SpdvApiState;
  note?: string;
  fields: readonly SpdvActionFieldDef[];
  customer?: LinkedCustomerProfile;
  onDone?: (values: Record<string, string>) => void;
}) {
  const [result, setResult] = useState<string>('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    fields.forEach((f) => {
      values[f.name] = String(data.get(f.name) ?? '').trim();
    });
    onDone?.(values);
    setResult(
      `Đã ghi nhận tác nghiệp mô phỏng "${actionLabel}"${
        customer?.cif ? ` cho CIF ${customer.cif}` : ''
      }${apiName ? ` (API: ${apiName})` : ''}.`
    );
  };

  return (
    <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
      <div className={spdvHeadingClass}>
        <span>{title}</span>
        <SpdvApiBadge state={apiState} note={apiName} />
      </div>
      <form onSubmit={handleSubmit} onChange={() => setResult('')} className="space-y-3 p-3">
        {note && (
          <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-800">
            {note}
          </p>
        )}
        <div className="grid grid-cols-1 gap-x-4 gap-y-2 @min-[590px]:grid-cols-2">
          {fields.map((field) => (
            <label
              key={field.name}
              className="grid min-w-0 gap-1 text-[11px] font-semibold text-slate-600"
            >
              <span>
                {field.label}
                {field.required && (
                  <span aria-hidden="true" className="ml-0.5 text-rose-600">
                    *
                  </span>
                )}
              </span>
              {field.type === 'select' ? (
                <select
                  name={field.name}
                  required={field.required}
                  defaultValue={field.defaultValue ?? field.options?.[0] ?? ''}
                  className={`w-full ${spdvFieldClass}`}
                >
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={field.name}
                  type={field.type ?? 'text'}
                  required={field.required}
                  readOnly={field.readOnly}
                  defaultValue={field.defaultValue ?? ''}
                  className={`w-full ${spdvFieldClass} ${field.mono ? 'font-mono' : ''}`}
                />
              )}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {apiName && (
            <span className="mr-auto font-mono text-[10.5px] text-slate-500">API: {apiName}</span>
          )}
          <button type="submit" className={spdvBtnPrimary}>
            {actionLabel}
          </button>
        </div>
        {result && (
          <p
            role="status"
            className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11.5px] text-emerald-800"
          >
            {result}
          </p>
        )}
      </form>
    </section>
  );
}

export function spdvInDateRange(isoDate: string, from?: string, to?: string): boolean {
  if (from && isoDate < from) return false;
  if (to && isoDate > to) return false;
  return true;
}

export function spdvFormatDate(isoDate: string): string {
  const parts = isoDate.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : isoDate;
}

export function spdvMaskCard(cardNumber?: string, fallbackId?: string): string {
  if (cardNumber) return `${cardNumber.slice(0, 6)}••••••${cardNumber.slice(-4)}`;
  return fallbackId ?? '•••• 6842';
}
