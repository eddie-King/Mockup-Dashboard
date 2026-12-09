import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Columns3, Pencil, RotateCcw } from 'lucide-react';
import { INITIAL_AGENTS, INITIAL_MONITOR_AGENTS } from '../data/mockDashboardData';
import { stripVietnameseAccents } from '../data/menuConfig';

const defaultLimits = { acw: true, acwSeconds: '10', earlyAcw: true, chats: '5', transferSeconds: '30', conversationMinutes: '15', emails: '30' };
const limitsKey = 'csm.receiving-limits.v1';
const accountsKey = 'csm.receiving-accounts.v1';
const channelColumns = [
  { id: 'voice', label: 'Tiếp nhận call' },
  { id: 'email', label: 'Tiếp nhận Email' },
  { id: 'chat', label: 'Tiếp nhận chat' },
] as const;
const optionalColumns = [
  { id: 'name', label: 'Họ tên' },
  ...channelColumns,
  { id: 'ext', label: 'Số máy nhánh' },
  { id: 'branch', label: 'Chi nhánh' },
] as const;
type AccountColumn = typeof optionalColumns[number]['id'];
type Account = {
  username: string; name: string; ext: string; branch: string;
  voice: boolean; email: boolean; chat: boolean;
};
const names = new Map(INITIAL_AGENTS.map(({ username, name }) => [username, name]));
const demoAccounts: Account[] = INITIAL_MONITOR_AGENTS.map((agent) => ({
  username: agent.username, name: names.get(agent.username) ?? '',
  ext: agent.ext ?? '', branch: agent.queues.join(', '),
  voice: agent.voiceEnabled, email: agent.emailEnabled, chat: agent.chatEnabled,
}));

const panel = 'rounded-xl border border-[#DCE6EF] bg-white';
const input = 'h-8 rounded-md border border-[#C9D6E1] bg-white px-2.5 text-xs focus-visible:outline-2 focus-visible:outline-[#CC511E]';
const saveButton = 'rounded-md bg-[#BF4719] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A93D14]';
const iconButton = 'grid size-7 place-items-center rounded-md border border-[#DCE6EF] text-[#315B76] hover:bg-[#EDF3F6] disabled:opacity-40';
const cell = 'border-r border-[#E5EDF3] px-3 py-2 text-left last:border-r-0';

function readSaved<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-label={label} aria-checked={checked} onClick={onChange}
      className="group relative block h-4 w-8 shrink-0 rounded-full bg-[#C7D2DE] transition-colors aria-checked:bg-[#188047] focus-visible:outline-2 focus-visible:outline-[#CC511E]">
      <span aria-hidden="true" className="absolute top-0.5 left-0.5 size-3 rounded-full bg-white shadow-xs transition-transform group-aria-checked:translate-x-4" />
    </button>
  );
}

function LimitField({ label, unit, value, min = 1, onChange }: {
  label: string; unit: string; value: string; min?: number; onChange?: (value: string) => void;
}) {
  return (
    <label className="grid grid-cols-[minmax(0,1fr)_3.75rem_3.5rem] items-center gap-2 text-xs text-[#405D70]">
      <span>{label}</span>
      <input type="number" min={min} max={9999} step={1} required readOnly={!onChange} value={value}
        onChange={(event) => onChange?.(event.target.value)} className={input + ' w-full text-center read-only:bg-[#EEF3F6]'} />
      <span>{unit}</span>
    </label>
  );
}

export function ReceivingLimits({ onNotify }: { onNotify: (message: string) => void }) {
  const [limits, setLimits] = useState(() => ({ ...defaultLimits, ...readSaved(limitsKey, defaultLimits) }));
  const [accounts, setAccounts] = useState(() => readSaved(accountsKey, demoAccounts));
  const [query, setQuery] = useState('');
  const [ascending, setAscending] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [columns, setColumns] = useState<AccountColumn[]>(optionalColumns.map(({ id }) => id));
  const [editing, setEditing] = useState<Account | null>(null);
  const accountDialog = useRef<HTMLDialogElement>(null);
  const matching = accounts.filter(({ username, name }) =>
    stripVietnameseAccents(username + ' ' + name).includes(stripVietnameseAccents(query.trim()))
  ).sort((a, b) => (ascending ? 1 : -1) * a.username.localeCompare(b.username, 'vi'));
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * pageSize;
  const shown = matching.slice(pageStart, pageStart + pageSize);
  const visibleColumns = optionalColumns.filter(({ id }) => columns.includes(id));

  function persist(key: string, data: unknown, message: string) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      onNotify(message);
    } catch {
      onNotify('Không lưu được cấu hình trong trình duyệt.');
    }
  }

  function updateAccount(account: Account) {
    setAccounts((previous) => previous.map((item) => item.username === account.username ? account : item));
  }

  return (
    <main id="receiving-limits" className="min-h-0 flex-1 overflow-auto bg-[#F3F6F8] p-4 sm:p-5">
      <div className={panel + ' max-w-[1260px] space-y-4 p-4 sm:p-5'}>
        <h2 className="border-b border-[#E6EDF2] pb-4 text-sm font-bold text-[#214E68]">Cấu hình giới hạn tiếp nhận &amp; Tài khoản Agent</h2>

        <form className={panel} onSubmit={(event) => {
          event.preventDefault();
          persist(limitsKey, limits, 'Đã lưu giới hạn tiếp nhận.');
        }}>
          <div className="border-b border-[#E6EDF2] px-4 py-2.5">
            <h3 className="text-sm font-semibold">Giới hạn mặc định mỗi Agent</h3>
          </div>
          <div className="grid divide-y divide-[#E6EDF2] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            <section aria-label="Cuộc gọi" className="space-y-2.5 p-4">
              <h4 className="text-xs font-bold text-[#214E68]">Cuộc gọi</h4>
              <LimitField label="Cố định tại một thời điểm" unit="cuộc gọi" value="1" />
              <div className="flex items-center justify-between gap-2 text-xs text-[#405D70]">
                <span>Bật ACW Inbound</span>
                <Switch label="Bật ACW Inbound" checked={limits.acw} onChange={() => setLimits({ ...limits, acw: !limits.acw })} />
              </div>
              <LimitField label="Thời gian ACW" unit="giây" min={0} value={limits.acwSeconds} onChange={(value) => setLimits({ ...limits, acwSeconds: value })} />
              <label className="flex items-center gap-2 text-xs text-[#405D70]">
                <input type="checkbox" className="accent-[#BF4719]" checked={limits.earlyAcw} onChange={(event) => setLimits({ ...limits, earlyAcw: event.target.checked })} />
                Cho phép kết thúc ACW sớm
              </label>
            </section>
            <section aria-label="Chat" className="space-y-2.5 p-4">
              <h4 className="text-xs font-bold text-[#214E68]">Chat</h4>
              <LimitField label="Số lượng tin nhắn đồng thời" unit="tin nhắn" value={limits.chats} onChange={(value) => setLimits({ ...limits, chats: value })} />
              <LimitField label="Timeout transfer chat" unit="giây" value={limits.transferSeconds} onChange={(value) => setLimits({ ...limits, transferSeconds: value })} />
              <LimitField label="Timeout Conversation" unit="phút" value={limits.conversationMinutes} onChange={(value) => setLimits({ ...limits, conversationMinutes: value })} />
            </section>
            <section aria-label="Email" className="space-y-2.5 p-4">
              <h4 className="text-xs font-bold text-[#214E68]">Email</h4>
              <LimitField label="Số lượng email đồng thời" unit="email" value={limits.emails} onChange={(value) => setLimits({ ...limits, emails: value })} />
            </section>
          </div>
          <div className="flex justify-end px-4 pt-1 pb-3">
            <button type="submit" className={saveButton}>Lưu</button>
          </div>
        </form>

        <div className={panel + ' p-3.5'}>
          <label className="block max-w-xs space-y-1.5 text-xs font-semibold text-[#315B76]">
            Tài khoản
            <input type="search" value={query} placeholder="Tìm theo tên đăng nhập hoặc họ tên" className={input + ' w-full font-normal'}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </label>
        </div>

        <section aria-label="Tài khoản Agent" className={panel + ' space-y-3 p-3.5'}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#405D70]">
            <p>Tổng số <strong>{matching.length}</strong> bản ghi</p>
            <div className="flex gap-2">
              <details className="relative">
                <summary className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-[#DCE6EF] px-2 hover:bg-[#EDF3F6]">
                  <Columns3 size={13} aria-hidden="true" /> Cột hiển thị
                </summary>
                <div className="absolute top-8 right-0 z-10 w-44 space-y-2 rounded-md border border-[#DCE6EF] bg-white p-3 shadow-md">
                  {optionalColumns.map(({ id, label }) => (
                    <label key={id} className="flex items-center gap-2">
                      <input type="checkbox" checked={columns.includes(id)} className="accent-[#BF4719]"
                        onChange={() => setColumns((previous) => previous.includes(id) ? previous.filter((column) => column !== id) : [...previous, id])} />
                      {label}
                    </label>
                  ))}
                </div>
              </details>
              <button type="button" aria-label="Tải lại tài khoản đã lưu" title="Tải lại tài khoản đã lưu" className={iconButton} onClick={() => {
                setAccounts(readSaved(accountsKey, demoAccounts));
                setPage(1);
              }}><RotateCcw size={13} aria-hidden="true" /></button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-md border border-[#DCE6EF]">
            <table className="w-full min-w-max text-xs" aria-label="Danh sách tài khoản Agent">
              <thead className="bg-[#E9F0F5] text-[#214E68]">
                <tr>
                  <th scope="col" className={cell}>Hành động</th>
                  <th scope="col" className={cell} aria-sort={ascending ? 'ascending' : 'descending'}>
                    <button type="button" className="flex items-center gap-2" onClick={() => { setAscending(!ascending); setPage(1); }}>
                      Tên đăng nhập {ascending ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />}
                    </button>
                  </th>
                  {visibleColumns.map(({ id, label }) => <th key={id} scope="col" className={cell}>{label}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDF3]">
                {shown.map((account) => (
                  <tr key={account.username} className="hover:bg-[#F9FBFC]">
                    <td className={cell}>
                      <button type="button" className="rounded p-1 text-[#315B76] hover:bg-[#EDF3F6]" aria-label={'Chỉnh sửa ' + account.username}
                        onClick={() => { setEditing(account); accountDialog.current?.showModal(); }}><Pencil size={13} aria-hidden="true" /></button>
                    </td>
                    <th scope="row" className={cell + ' font-semibold'}>{account.username}</th>
                    {visibleColumns.map(({ id, label }) => (
                      <td key={id} className={cell}>
                        {id === 'voice' || id === 'email' || id === 'chat'
                          ? <Switch label={label + ' · ' + account.username} checked={account[id]} onChange={() => updateAccount({ ...account, [id]: !account[id] })} />
                          : account[id] || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
                {!shown.length && <tr><td colSpan={visibleColumns.length + 2} className="p-6 text-center text-[#536B7C]">Không tìm thấy tài khoản phù hợp.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-[#405D70]">
            <label className="flex items-center gap-2">Số dòng
              <select value={pageSize} className={input} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
                {[10, 20, 50].map((size) => <option key={size}>{size}</option>)}
              </select>
            </label>
            <span>{matching.length ? pageStart + 1 : 0}–{pageStart + shown.length} / {matching.length}</span>
            <button type="button" aria-label="Trang đầu" className={iconButton} disabled={currentPage === 1} onClick={() => setPage(1)}><ChevronsLeft size={14} /></button>
            <button type="button" aria-label="Trang trước" className={iconButton} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={14} /></button>
            <span>Trang {currentPage} / {pageCount}</span>
            <button type="button" aria-label="Trang sau" className={iconButton} disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={14} /></button>
            <button type="button" aria-label="Trang cuối" className={iconButton} disabled={currentPage === pageCount} onClick={() => setPage(pageCount)}><ChevronsRight size={14} /></button>
          </div>
          <div className="flex justify-end">
            <button type="button" className={saveButton} onClick={() => persist(accountsKey, accounts, 'Đã lưu cấu hình tài khoản Agent.')}>Lưu</button>
          </div>
        </section>
      </div>

      <dialog ref={accountDialog} onClose={() => setEditing(null)} aria-labelledby="edit-agent-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-white shadow-xl backdrop:bg-slate-900/35">
        {editing && <form onSubmit={(event) => { event.preventDefault(); updateAccount(editing); accountDialog.current?.close(); }}>
          <h3 id="edit-agent-title" className="rounded-t-lg bg-[#BF4719] px-4 py-2.5 text-sm font-bold text-white">Chỉnh sửa tài khoản {editing.username}</h3>
          <div className="space-y-3 p-4">
            {([{ id: 'name', label: 'Họ tên' }, { id: 'ext', label: 'Số máy nhánh' }, { id: 'branch', label: 'Chi nhánh' }] as const).map(({ id, label }) => (
              <label key={id} className="block space-y-1 text-xs font-semibold text-[#315B76]">{label}
                <input className={input + ' w-full font-normal'} value={editing[id]} onChange={(event) => setEditing({ ...editing, [id]: event.target.value })} />
              </label>
            ))}
            {channelColumns.map(({ id, label }) => (
              <div key={id} className="flex items-center justify-between text-xs text-[#315B76]">
                <span>{label}</span><Switch label={label} checked={editing[id]} onChange={() => setEditing({ ...editing, [id]: !editing[id] })} />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <button type="button" className="rounded-md border border-[#DCE6EF] px-3 text-xs" onClick={() => accountDialog.current?.close()}>Hủy bỏ</button>
              <button type="submit" className={saveButton}>Áp dụng</button>
            </div>
          </div>
        </form>}
      </dialog>
    </main>
  );
}
