import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Columns3, Info,
  Mail, MailX, RotateCcw, Save, Search,
} from 'lucide-react';
import {
  currentEmailAgent, emailAgents, emailFolders, emailMailboxes, emailStatusLabels, initialEmailCustomers, initialManagedEmails,
  type ManagedEmail, type ManagedEmailStatus,
} from '../data/emailManagementData';
import { stripVietnameseAccents } from '../data/menuConfig';

import type { ChatRole } from '../data/chatSessionsData';
import { EmailInteraction } from './EmailInteraction';
import {
  AssignEmailDialog, EmailBody, EmailDialog, EmailField, EmailMetadata, formatEmailDate,
  emailButton as buttonClass, emailHeading as headingClass, emailInput as inputClass, emailPrimary as primaryButton,
} from './EmailManagementFields';

const defaultFilters = { agent: '', mailbox: '', status: 'unreceived', type: 'regular', from: '', start: '2026-10-21', end: '2026-11-20', query: '' };
type EmailFilters = typeof defaultFilters;
type PageSize = 10 | 20 | 50;

const statusStyles: Record<ManagedEmailStatus, string> = {
  received: 'bg-blue-50 text-blue-800',
  processing: 'bg-sky-50 text-sky-800',
  spam: 'bg-red-50 text-red-800',
  processed: 'bg-emerald-50 text-emerald-800',
  error: 'bg-red-50 text-red-800',
  approval: 'bg-amber-50 text-amber-900',
  rejected: 'bg-red-50 text-red-800',
  unreceived: 'bg-slate-100 text-slate-700',
};

function matchesEmail(email: ManagedEmail, filters: EmailFilters) {
  const date = email.sentAt.slice(0, 10);
  const normalized = (value: string) => stripVietnameseAccents(value.trim());
  return (!filters.agent || email.agent === filters.agent)
    && (!filters.mailbox || email.to === filters.mailbox)
    && (!filters.status || email.status === filters.status || email.statusBeforeSpam === filters.status)
    && (!filters.type || (email.status === 'spam') === (filters.type === 'spam'))
    && (!filters.from || normalized(email.from).includes(normalized(filters.from)))
    && (!filters.start || date >= filters.start)
    && (!filters.end || date <= filters.end)
    && (!filters.query || normalized(`${email.subject} ${email.body}`).includes(normalized(filters.query)));
}

function EmailStatus({ status }: { status: ManagedEmailStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusStyles[status]}`}>
    {emailStatusLabels[status]}
  </span>;
}

function EmailPagination({ total, page, size, onPage, onSize }: {
  total: number; page: number; size: PageSize; onPage: (page: number) => void; onSize: (size: PageSize) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / size));
  const actions = [
    { title: 'Trang đầu', index: 0, icon: ChevronsLeft, disabled: page === 0 },
    { title: 'Trang trước', index: page - 1, icon: ChevronLeft, disabled: page === 0 },
    { title: 'Trang sau', index: page + 1, icon: ChevronRight, disabled: page >= totalPages - 1 },
    { title: 'Trang cuối', index: totalPages - 1, icon: ChevronsRight, disabled: page >= totalPages - 1 },
  ];
  const pageButton = ({ title, index, icon: Icon, disabled }: typeof actions[number]) => (
    <button key={title} type="button" aria-label={title} title={title} disabled={disabled}
      onClick={() => onPage(index)} className="grid size-7 place-items-center rounded hover:bg-[#EDF3F6] disabled:opacity-35">
      <Icon size={14} aria-hidden="true" />
    </button>
  );

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 px-2.5 py-2 text-[11.5px] text-slate-600">
      <label className="inline-flex items-center gap-1.5">
        Số dòng
        <select className="rounded border border-[#DCE4EB] bg-white px-1 py-0.5" value={size} onChange={event => onSize(Number(event.target.value) as PageSize)}>
          {[10, 20, 50].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <span>{total ? `${page * size + 1} đến ${Math.min((page + 1) * size, total)} trên ${total}` : '0 bản ghi'}</span>
      <div className="flex items-center" role="group" aria-label="Phân trang email">
        {actions.slice(0, 2).map(pageButton)}
        <span className="whitespace-nowrap px-1">Trang {page + 1} trên {totalPages}</span>
        {actions.slice(2).map(pageButton)}
      </div>
    </div>
  );
}

type EmailColumn = { id: string; label: string; cell: (email: ManagedEmail) => ReactNode };

function EmailList({ emails, folder, compact = false, activeId, selected, onSelect, onOpen, onPreview, onSpam, onRestore }: {
  emails: ManagedEmail[]; folder?: ManagedEmailStatus; compact?: boolean; activeId?: string;
  selected?: string[]; onSelect?: (ids: string[], checked: boolean) => void;
  onOpen: (id: string) => void; onPreview?: (id: string) => void; onSpam?: (id: string) => void; onRestore?: (id: string) => void;
}) {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState<PageSize>(10);
  const [newest, setNewest] = useState(true);
  const [hidden, setHidden] = useState<string[]>([]);
  const columnsMenu = useRef<HTMLDetailsElement>(null);
  const currentPage = Math.min(page, Math.max(0, Math.ceil(emails.length / size) - 1));
  const ordered = [...emails].sort((left, right) => newest
    ? right.sentAt.localeCompare(left.sentAt)
    : left.sentAt.localeCompare(right.sentAt));
  const pageRows = ordered.slice(currentPage * size, (currentPage + 1) * size);
  const selectableRows = pageRows.filter(email => email.status === 'unreceived').map(email => email.id);
  const columns: EmailColumn[] = [
    { id: 'from', label: 'Email gửi', cell: email => email.from },
    ...(!compact ? [
      { id: 'subject', label: 'Tiêu đề', cell: (email: ManagedEmail) => (
        <button type="button" onClick={() => onPreview?.(email.id)} className="text-left font-medium text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900">
          {email.subject}
        </button>
      ) },
      { id: 'body', label: 'Nội dung', cell: (email: ManagedEmail) => <span className="block max-w-64 truncate" title={email.body}>{email.body}</span> },
    ] : []),
    ...(compact ? [{ id: 'date', label: 'Ngày KH gửi', cell: (email: ManagedEmail) => formatEmailDate(email.sentAt) }] : []),
    { id: 'status', label: 'Trạng thái email', cell: email => <EmailStatus status={email.status === 'spam' ? email.statusBeforeSpam ?? 'received' : email.status} /> },
    ...(compact ? [{ id: 'agent', label: 'Agent', cell: (email: ManagedEmail) => email.agent || '—' }] : []),
    ...(folder === 'processed' || folder === 'approval' || folder === 'rejected'
      ? [{ id: 'reviewer', label: 'Người duyệt', cell: (email: ManagedEmail) => email.reviewer || '—' }] : []),
    ...(folder === 'approval' ? [{ id: 'submitted', label: 'Ngày gửi duyệt', cell: (email: ManagedEmail) => formatEmailDate(email.submittedAt) }] : []),
    ...(!compact ? [{ id: 'date', label: 'Ngày KH gửi', cell: (email: ManagedEmail) => formatEmailDate(email.sentAt) }] : []),
    ...(folder === 'spam' ? [{ id: 'type', label: 'Loại email', cell: () => 'Spam' }] : []),
    ...(folder === 'rejected' ? [
      { id: 'reviewed', label: 'Ngày duyệt', cell: (email: ManagedEmail) => formatEmailDate(email.reviewedAt) },
      { id: 'reason', label: 'Lý do từ chối', cell: (email: ManagedEmail) => email.rejectionReason || '—' },
    ] : []),
  ];
  const shownColumns = columns.filter(column => !hidden.includes(column.id));

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {!compact && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-600">
          <span>Tổng số <strong className="text-[#152836]">{emails.length}</strong> bản ghi</span>
          <div className="flex items-center gap-2">
            <details ref={columnsMenu} className="relative">
              <summary className={`${buttonClass} cursor-pointer list-none`}><Columns3 size={13} aria-hidden="true" /> Cột hiển thị</summary>
              <div className="absolute right-0 z-10 mt-1 grid w-48 gap-2 rounded-md border border-[#DCE4EB] bg-white p-3 shadow-md">
                {columns.map(column => (
                  <label key={column.id} className="flex items-center gap-2">
                    <input type="checkbox" className="accent-[#D45B27]" checked={!hidden.includes(column.id)}
                      onChange={event => setHidden(previous => event.target.checked
                        ? previous.filter(id => id !== column.id) : [...previous, column.id])} />
                    {column.label}
                  </label>
                ))}
              </div>
            </details>
            <button type="button" aria-label="Làm mới danh sách" title="Làm mới danh sách" className={buttonClass} onClick={() => {
              setPage(0);
              setNewest(true);
              if (columnsMenu.current) columnsMenu.current.open = false;
            }}><RotateCcw size={14} aria-hidden="true" /></button>
          </div>
        </div>
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-[#DCE4EB]">
        <div className="min-h-0 flex-1 overflow-auto">
          <table aria-label={compact ? 'Danh sách email xử lý' : 'Danh sách email theo trạng thái'} className="w-full min-w-max border-collapse text-left text-[12px]">
            <thead className="sticky top-0 z-[1] bg-[#E9F0F4] text-[#345064]">
              <tr>
                {compact && <th scope="col" className="px-2 py-2">
                  <input type="checkbox" aria-label="Chọn email có thể phân công trên trang" className="accent-[#D45B27]"
                    disabled={selectableRows.length === 0} checked={selectableRows.length > 0 && selectableRows.every(id => selected?.includes(id))}
                    onChange={event => onSelect?.(selectableRows, event.target.checked)} />
                </th>}
                <th scope="col" className="whitespace-nowrap px-2.5 py-2">Hành động</th>
                {shownColumns.map(column => (
                  <th key={column.id} scope="col" aria-sort={column.id === 'date' ? (newest ? 'descending' : 'ascending') : undefined}
                    className="whitespace-nowrap border-l border-[#DCE4EB] px-2.5 py-2 font-semibold">
                    {column.id === 'date' ? <button type="button" onClick={() => { setNewest(value => !value); setPage(0); }}
                      className="inline-flex items-center gap-1">
                      {column.label}{newest ? <ArrowDown size={13} aria-hidden="true" /> : <ArrowUp size={13} aria-hidden="true" />}
                    </button> : column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map(email => (
                <tr key={email.id} className={`border-b border-[#E8EEF3] ${activeId === email.id ? 'bg-[#FFF2E9]' : 'hover:bg-[#F7FAFC]'}`}>
                  {compact && <td className="px-2 py-1.5">
                    {(email.status === 'unreceived') && (
                      <input type="checkbox" aria-label={`Chọn ${email.subject} từ ${email.from}`} className="accent-[#D45B27]"
                        checked={selected?.includes(email.id) ?? false} onChange={event => onSelect?.([email.id], event.target.checked)} />
                    )}
                  </td>}
                  <td className="px-2.5 py-1.5">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => onOpen(email.id)} aria-label={`Xem email ${email.subject}`} title="Xem chi tiết"
                        className="text-[#456A81] hover:text-blue-700"><Info size={15} aria-hidden="true" /></button>
                      {folder === 'received' && <button type="button" onClick={() => onSpam?.(email.id)} aria-label={`Đánh dấu Spam cho ${email.subject}`}
                        title="Đánh dấu Spam" className="text-red-700"><MailX size={15} aria-hidden="true" /></button>}
                      {folder === 'spam' && <button type="button" onClick={() => onRestore?.(email.id)} aria-label={`Khôi phục email ${email.subject}`}
                        title="Bỏ đánh dấu Spam" className="text-[#456A81]"><Mail size={15} aria-hidden="true" /></button>}
                    </div>
                  </td>
                  {shownColumns.map(column => <td key={column.id} className="whitespace-nowrap border-l border-[#EEF3F6] px-2.5 py-1.5">{column.cell(email)}</td>)}
                </tr>
              ))}
              {pageRows.length === 0 && <tr><td colSpan={shownColumns.length + (compact ? 2 : 1)} className="px-3 py-8 text-center text-slate-500">Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="shrink-0 border-t border-[#DCE4EB]">
          <EmailPagination total={emails.length} page={currentPage} size={size} onPage={setPage}
            onSize={value => { setSize(value); setPage(0); }} />
        </div>
      </div>
    </div>
  );
}

function FilterField({ label, name, type = 'text', options, all = '--Chọn--', defaultValue = '' }: {
  label: string; name: string; type?: string; options?: readonly { value: string; label: string }[]; all?: string; defaultValue?: string;
}) {
  return (
    <label className="grid min-w-0 gap-1 text-[11.5px] font-semibold text-[#345064]">
      {label}
      {options ? (
        <select name={name} defaultValue={defaultValue} className={inputClass}>
          <option value="">{all}</option>
          {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : <input name={name} type={type} defaultValue={defaultValue} className={inputClass} />}
    </label>
  );
}

const agentOptions = emailAgents.map(agent => ({ value: agent, label: agent }));
const mailboxOptions = emailMailboxes.map(mailbox => ({ value: mailbox, label: mailbox }));
const filterStatusOptions = Object.entries(emailStatusLabels).map(([value, label]) => ({ value, label }));
const classifyOptions = [{ value: 'regular', label: 'Email thường' }, { value: 'spam', label: 'Spam' }];
const startableStatuses = new Set<ManagedEmailStatus>(['unreceived', 'received', 'rejected', 'error']);

function EmailSummary({ email }: { email?: ManagedEmail }) {
  return (
    <EmailMetadata fields={[
      ['Email gửi', email?.from ?? ''], ['Email nhận', email?.to ?? ''],
      ['Ngày gửi', email ? formatEmailDate(email.sentAt) : ''], ['CC', email?.cc ?? ''],
    ]} />
  );
}

function CommonEmailDetail({ email, isSupervisor, onSave, onWork, onSpam, onRestore, onReview }: {
  email?: ManagedEmail; isSupervisor: boolean; onSave: (fields: Partial<ManagedEmail>) => void;
  onWork: () => void; onSpam: () => void; onRestore: () => void; onReview: () => void;
}) {
  const [priority, setPriority] = useState(email?.priority ?? '');
  const [agent, setAgent] = useState(email?.agent ?? '');
  const canEdit = email?.status === 'unreceived' || email?.status === 'received';
  return (
    <form aria-label="Chi tiết email" className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto" onSubmit={event => {
      event.preventDefault();
      if (!email || !canEdit) return;
      onSave({ priority, agent, status: agent ? 'received' : email.status });
    }}>
      <EmailSummary email={email} />
      <div className="grid gap-2 sm:grid-cols-2">
        <EmailField label="Cấp độ Email">
          <select disabled={!canEdit} value={priority} onChange={event => setPriority(event.target.value)} className={inputClass}>
            <option value="">--Chọn--</option>
            {['Không có', 'Thấp', 'Trung bình', 'Cao'].map(value => <option key={value}>{value}</option>)}
          </select>
        </EmailField>
        <EmailField label="Người xử lý">
          <select disabled={!canEdit} value={agent} onChange={event => setAgent(event.target.value)} className={inputClass}>
            <option value="" disabled={Boolean(email?.agent)}>--Chọn--</option>
            {emailAgents.map(value => <option key={value}>{value}</option>)}
          </select>
        </EmailField>
      </div>
      <EmailMetadata fields={[[ 'Tiêu đề', email?.subject ?? '' ]]} />
      <EmailBody body={email?.body} attachments={email?.attachments} />
      {email && <div className="flex flex-wrap justify-end gap-2 border-t border-[#E8EEF3] pt-2">
        {canEdit && <button type="button" onClick={onSpam} className={`${buttonClass} text-red-700`}><MailX size={14} /> Đánh dấu Spam</button>}
        {email.status === 'spam' && <button type="button" onClick={onRestore} className={buttonClass}><Mail size={14} /> Bỏ đánh dấu Spam</button>}
        {startableStatuses.has(email.status) && <button type="button" onClick={onWork} className={buttonClass}>Xử lý</button>}
        {canEdit && <button type="submit" className={primaryButton}><Save size={14} /> Lưu</button>}
        {email.status === 'approval' && isSupervisor && <button type="button" className={primaryButton} onClick={onReview}>Xem phản hồi chờ duyệt</button>}
      </div>}
    </form>
  );
}

export function EmailManagement({ role, onNotify }: { role: ChatRole; onNotify: (message: string) => void }) {
  const [emails, setEmails] = useState(initialManagedEmails);
  const [customers, setCustomers] = useState(initialEmailCustomers);
  const [mode, setMode] = useState<'personal' | 'common'>('personal');
  const [folder, setFolder] = useState<ManagedEmailStatus>('received');
  const [activeId, setActiveId] = useState<string>();
  const [previewId, setPreviewId] = useState<string>();
  const [interactionId, setInteractionId] = useState<string>();
  const [filters, setFilters] = useState<EmailFilters>(defaultFilters);
  const [filterRevision, setFilterRevision] = useState(0);
  const [filterError, setFilterError] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [batchOpen, setBatchOpen] = useState(false);
  const personalEmails = emails.filter(email => email.agent === currentEmailAgent);
  const activeEmail = emails.find(email => email.id === activeId);
  const preview = emails.find(email => email.id === previewId);
  const interactionEmail = emails.find(email => email.id === interactionId);
  const filteredEmails = emails.filter(email => matchesEmail(email, filters));
  const batchIds = filteredEmails.filter(email => email.status === 'unreceived' && selected.includes(email.id)).map(email => email.id);

  function updateEmail(id: string, fields: Partial<ManagedEmail>) {
    setEmails(previous => previous.map(email => email.id === id ? { ...email, ...fields } : email));
  }

  function openInteraction(id: string) {
    const email = emails.find(item => item.id === id);
    if (!email || email.status === 'spam') return;
    const starting = startableStatuses.has(email.status);
    updateEmail(id, {
      interactionId: email.interactionId ?? `EM-${id}`,
      agent: email.agent || currentEmailAgent,
      status: starting ? 'processing' : email.status,
    });
    setPreviewId(undefined);
    setInteractionId(id);
  }

  function markSpam(email: ManagedEmail) {
    if (email.status !== 'received' && email.status !== 'unreceived') return;
    updateEmail(email.id, { status: 'spam', statusBeforeSpam: email.status });
    onNotify('Đã đánh dấu email là Spam.');
  }

  function restoreEmail(email: ManagedEmail) {
    updateEmail(email.id, { status: email.statusBeforeSpam ?? 'received', statusBeforeSpam: undefined });
    onNotify('Đã bỏ đánh dấu Spam.');
  }

  function searchEmails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(Object.keys(defaultFilters).map(key => [key, String(data.get(key) ?? '').trim()])) as EmailFilters;
    const daySpan = (Date.parse(values.end) - Date.parse(values.start)) / 86_400_000 + 1;
    if (daySpan < 1 || daySpan > 31) {
      setFilterError(daySpan < 1 ? 'Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.' : 'Vui lòng tìm kiếm không quá 31 ngày.');
      return;
    }
    setFilterError('');
    setFilters(values);
    setActiveId(undefined);
    setFilterRevision(value => value + 1);
    setSelected([]);
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
      <nav aria-label="Màn hình quản lý email" className="flex shrink-0 gap-4 border-b border-[#DCE4EB] px-4">
        {([{ id: 'common', label: 'Hòm thư chung' }, { id: 'personal', label: 'Hòm thư cá nhân' }] as const).map(view => (
          <button key={view.id} type="button" aria-pressed={mode === view.id} onClick={() => { setMode(view.id); setInteractionId(undefined); }}
            className="border-b-2 border-transparent px-1 py-2.5 text-[13px] font-semibold text-[#345064] aria-pressed:border-[#D45B27] aria-pressed:text-[#A83E17]">
            {view.label}
          </button>
        ))}
      </nav>
      {interactionEmail && <EmailInteraction key={interactionEmail.id} email={interactionEmail} emails={emails} customers={customers} role={role}
        onBack={() => setInteractionId(undefined)} onNotify={onNotify}
        onUpdate={fields => updateEmail(interactionEmail.id, fields)}
        onCreateCustomer={customer => setCustomers(previous => [...previous, customer])} />}
      <div className={interactionEmail || mode !== 'personal' ? 'hidden' : 'flex min-h-0 flex-1 flex-col gap-3 p-3 sm:flex-row'}>
        <aside aria-label="Trạng thái email" className="flex shrink-0 flex-wrap content-start gap-1 sm:w-36 sm:flex-col">
          {emailFolders.map(({ status }) => (
            <button key={status} type="button" aria-pressed={folder === status} onClick={() => setFolder(status)}
              className="flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] text-[#345064] hover:bg-[#F1F5F8] aria-pressed:bg-[#FFF2E9] aria-pressed:font-bold aria-pressed:text-[#A83E17]">
              {emailStatusLabels[status]}<span className="tabular-nums">{personalEmails.filter(email => email.status === status).length}</span>
            </button>
          ))}
        </aside>
        <EmailList key={folder} emails={personalEmails.filter(email => email.status === folder)} folder={folder}
          onOpen={folder === 'spam' ? setPreviewId : openInteraction} onPreview={setPreviewId}
          onSpam={id => { const email = emails.find(item => item.id === id); if (email) markSpam(email); }}
          onRestore={id => { const email = emails.find(item => item.id === id); if (email) restoreEmail(email); }} />
      </div>
      <div className={interactionEmail || mode !== 'common' ? 'hidden' : 'grid min-h-0 flex-1 divide-y divide-[#DCE4EB] overflow-y-auto lg:grid-cols-[minmax(350px,2fr)_minmax(0,3fr)] lg:grid-rows-1 lg:divide-x lg:divide-y-0 lg:overflow-hidden'}>
        <section aria-label="Danh sách email" className="flex min-h-[440px] min-w-0 flex-col gap-2.5 overflow-auto p-3 lg:min-h-0">
          <h2 className={headingClass}>Danh sách email</h2>
          <form aria-label="Lọc danh sách email" onSubmit={searchEmails} className="grid shrink-0 grid-cols-2 gap-2">
            <FilterField label="Agent" name="agent" options={agentOptions} />
            <FilterField label="Hộp thư" name="mailbox" options={mailboxOptions} />
            <FilterField label="Trạng thái" name="status" options={filterStatusOptions} defaultValue={defaultFilters.status} />
            <FilterField label="Phân loại" name="type" options={classifyOptions} defaultValue={defaultFilters.type} />
            <FilterField label="Email gửi" name="from" />
            <fieldset className="grid min-w-0 grid-cols-2 gap-1">
              <legend className="mb-1 text-[11.5px] font-semibold text-[#345064]">Ngày tạo</legend>
              <input aria-label="Từ ngày" name="start" type="date" required defaultValue={defaultFilters.start} className={inputClass} />
              <input aria-label="Đến ngày" name="end" type="date" required defaultValue={defaultFilters.end} className={inputClass} />
            </fieldset>
            <div className="col-span-2"><FilterField label="Từ khóa" name="query" /></div>
            {filterError && <p role="alert" className="col-span-2 text-[11.5px] text-red-700">{filterError}</p>}
            <div className="col-span-2 flex flex-wrap justify-end gap-2">
              <button type="button" className={primaryButton} disabled={batchIds.length === 0} onClick={() => setBatchOpen(true)}>
                Phân công theo lô{batchIds.length ? ` (${batchIds.length})` : ''}
              </button>
              <button type="submit" className={primaryButton}><Search size={14} /> Tìm kiếm</button>
            </div>
          </form>
          <EmailList key={filterRevision} compact emails={filteredEmails} activeId={activeId} selected={selected} onOpen={setActiveId}
            onSelect={(ids, checked) => setSelected(previous => checked
              ? [...new Set([...previous, ...ids])] : previous.filter(id => !ids.includes(id)))} />
          <p className="text-[11.5px] text-slate-600">Tổng số {filteredEmails.length} bản ghi</p>
        </section>
        <section aria-label="Chi tiết email" className="flex min-h-[440px] min-w-0 flex-col gap-3 overflow-hidden p-3 lg:min-h-0">
          <h2 className={headingClass}>Chi tiết email</h2>
          <CommonEmailDetail key={activeEmail ? `${activeEmail.id}-${activeEmail.status}` : 'empty'} email={activeEmail} isSupervisor={role === 'sup'}
            onSave={fields => { if (activeEmail) { updateEmail(activeEmail.id, fields); onNotify('Đã lưu thông tin email.'); } }}
            onWork={() => activeEmail && openInteraction(activeEmail.id)}
            onReview={() => activeEmail && openInteraction(activeEmail.id)}
            onSpam={() => activeEmail && markSpam(activeEmail)} onRestore={() => activeEmail && restoreEmail(activeEmail)} />
        </section>
      </div>
      {preview && <EmailDialog title="Nội dung chi tiết" wide onClose={() => setPreviewId(undefined)}>
        <EmailSummary email={preview} />
        <EmailMetadata fields={[[ 'Tiêu đề', preview.subject ], ['Trạng thái email', emailStatusLabels[preview.status]]]} />
        <EmailBody body={preview.body} attachments={preview.attachments} />
        {preview.rejectionReason && preview.status === 'rejected' && <EmailMetadata fields={[[ 'Lý do từ chối', preview.rejectionReason ]]} />}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={() => setPreviewId(undefined)}>Đóng</button>
          {preview.status !== 'spam' && <button type="button" className={primaryButton} onClick={() => openInteraction(preview.id)}>
            {startableStatuses.has(preview.status) || preview.status === 'processing' ? 'Xử lý' : 'Xem tương tác'}
          </button>}
        </div>
      </EmailDialog>}
      {batchOpen && <AssignEmailDialog title="Chọn Agent xử lý email" onClose={() => setBatchOpen(false)} onSave={agent => {
        const ids = new Set(batchIds);
        setEmails(previous => previous.map(email => ids.has(email.id) && email.status === 'unreceived' ? { ...email, agent, status: 'received' } : email));
        onNotify(`Đã phân công ${ids.size} email cho ${agent}.`);
        setSelected([]);
        setBatchOpen(false);
      }} />}
    </div>
  );
}
