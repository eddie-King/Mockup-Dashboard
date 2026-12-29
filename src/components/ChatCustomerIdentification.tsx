import { useId, useState } from 'react';
import { Clock3, FileText, PanelRightClose, PanelRightOpen, Plus, RotateCcw, Search } from 'lucide-react';
import {
  ChatSessionRecord,
  LinkedCustomerProfile,
  ManualInteractionItem,
  TicketContactItem,
} from '../data/chatSessionsData';
import { stripVietnameseAccents } from '../data/menuConfig';
import { ContactHistoryTimeline } from './ContactHistoryTimeline';
import { ChatProductsServices } from './ChatProductsServices';
import { HorizontalPaneResizeHandle } from './HorizontalPaneResizeHandle';

interface ChatCustomerIdentificationProps {
  session: ChatSessionRecord;
  customer: LinkedCustomerProfile;
  ticketsByCustomer: Record<string, TicketContactItem[]>;
  manualInteractions: ManualInteractionItem[];
  width: string;
  historyOpen: boolean;
  onHistoryVisibilityChange: (open: boolean) => void;
  profileShare: number;
  onResizeProfile: (share: number) => void;
  onSelectCustomer?: (id: string) => void;
  onCreateGuest?: () => void;
  onOpenTicket?: (code: string) => void;
}

const columnClass = 'px-2 py-2 text-left font-semibold';
const cellClass = 'px-2 py-2.5';
const pageSize = 10;
const identificationTabs = [
  { id: 'info', label: 'Thông tin khách hàng' },
  { id: 'products', label: 'Sản phẩm dịch vụ' },
] as const;
type IdentificationTab = typeof identificationTabs[number]['id'];
const searchFields = [
  { key: 'cif', label: 'Mã KH' },
  { key: 'identityDocument', label: 'CMND/CCCD/PP' },
  { key: 'phone', label: 'Số điện thoại' },
  { key: 'name', label: 'Khách hàng' },
] as const;
type SearchField = typeof searchFields[number]['key'];
const emptySearch: Record<SearchField, string> = { cif: '', identityDocument: '', phone: '', name: '' };

function normalizeSearchValue(field: SearchField, value: string) {
  const normalized = stripVietnameseAccents(value.trim());
  return field === 'phone' ? normalized.replace(/[\s().-]/g, '') : normalized;
}

export function ChatCustomerIdentification({
  session,
  customer,
  ticketsByCustomer,
  manualInteractions,
  width,
  historyOpen,
  onHistoryVisibilityChange,
  profileShare,
  onResizeProfile,
  onSelectCustomer,
  onCreateGuest,
  onOpenTicket,
}: ChatCustomerIdentificationProps) {
  const tabId = useId();
  const [activeTab, setActiveTab] = useState<IdentificationTab>('info');
  const [searchInput, setSearchInput] = useState(emptySearch);
  const [appliedSearch, setAppliedSearch] = useState(emptySearch);
  const [showSearch, setShowSearch] = useState(false);
  const [historyProfileId, setHistoryProfileId] = useState<string>();
  const [page, setPage] = useState(1);
  const searchCriteria = searchFields.map(({ key }) => ({
    key,
    value: normalizeSearchValue(key, appliedSearch[key]),
  }));
  const profiles = session.linkedCustomers.filter((profile) =>
    searchCriteria.every(({ key, value }) => normalizeSearchValue(key, profile[key] ?? '').includes(value))
  );
  const totalPages = Math.max(1, Math.ceil(profiles.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const firstRow = (currentPage - 1) * pageSize;
  const visibleProfiles = profiles.slice(firstRow, firstRow + pageSize);

  const resetSearch = () => {
    setSearchInput(emptySearch);
    setAppliedSearch(emptySearch);
    setPage(1);
  };

  return (
    <aside
      aria-label="Định danh khách hàng"
      style={{ width }}
      className="flex h-full shrink-0 flex-col overflow-hidden bg-[#FDFDFD] text-[#2E5578]"
    >
      <div role="tablist" aria-label="Thông tin khách hàng và sản phẩm" className="flex shrink-0 gap-4 overflow-x-auto border-b border-[#E2E8EE] px-3">
        {identificationTabs.map(({ id, label }, index) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              id={`${tabId}-${id}-tab`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${tabId}-${id}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveTab(id)}
              onKeyDown={event => {
                const lastIndex = identificationTabs.length - 1;
                let nextIndex: number;
                switch (event.key) {
                  case 'ArrowLeft': nextIndex = index === 0 ? lastIndex : index - 1; break;
                  case 'ArrowRight': nextIndex = index === lastIndex ? 0 : index + 1; break;
                  case 'Home': nextIndex = 0; break;
                  case 'End': nextIndex = lastIndex; break;
                  default: return;
                }
                event.preventDefault();
                const nextTab = identificationTabs[nextIndex].id;
                setActiveTab(nextTab);
                document.getElementById(`${tabId}-${nextTab}-tab`)?.focus();
              }}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-2 text-[12px] font-semibold text-slate-600 hover:text-slate-900 aria-selected:border-[#D45B27] aria-selected:text-[#C84312]"
            >
              {label}
            </button>
          );
        })}
      </div>
      <div
        id={`${tabId}-info-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-info-tab`}
        className={activeTab === 'info' ? 'grid min-h-0 flex-1' : 'hidden'}
        style={{
          gridTemplateColumns: historyOpen
            ? `minmax(145px, ${profileShare}fr) 6px minmax(145px, ${1 - profileShare}fr)`
            : 'minmax(0, 1fr)',
        }}
      >
        <section className="min-w-0 overflow-y-auto px-3 py-3 sidebar-scroll">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[11px] font-bold uppercase text-[#C84312]">Thông tin tương tác</h2>
            <button
              type="button"
              aria-expanded={historyOpen}
              onClick={() => onHistoryVisibilityChange(!historyOpen)}
              className="ml-auto inline-flex items-center gap-1.5 rounded border border-[#DCE4EB] px-2 py-1 text-[11px] font-semibold hover:bg-[#EFF5F9]"
            >
              {historyOpen ? <PanelRightClose size={14} aria-hidden="true" /> : <PanelRightOpen size={14} aria-hidden="true" />}
              {historyOpen ? 'Ẩn lịch sử liên hệ' : 'Lịch sử liên hệ'}
            </button>
          </div>
          <dl className="mt-2 grid grid-cols-[minmax(76px,1fr)_minmax(0,3fr)] gap-x-3 gap-y-1.5 text-[12px]">
            <dt className="font-semibold">SenderId</dt>
            <dd className="break-all">{session.senderId}</dd>
            <dt className="font-semibold">Kênh tiếp nhận</dt>
            <dd>Chat</dd>
          </dl>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[11px] font-bold uppercase text-[#C84312]">Thông tin khách hàng</h3>
            <div className="ml-auto flex items-center gap-1">
              <button type="button" aria-label="Tìm hồ sơ khách hàng" aria-expanded={showSearch} onClick={() => { setShowSearch(!showSearch); if (showSearch) resetSearch(); }} className="grid size-6 place-items-center rounded bg-[#F76522] text-white hover:bg-[#C84312]">
                <Search size={14} aria-hidden="true" />
              </button>
              {onCreateGuest && <button type="button" onClick={() => { resetSearch(); setHistoryProfileId(undefined); onCreateGuest(); }} className="inline-flex h-6 items-center gap-1 whitespace-nowrap rounded bg-[#F76522] px-2 text-[11px] font-semibold uppercase text-white hover:bg-[#C84312]">
                <Plus size={13} aria-hidden="true" /> Tạo KHVL
              </button>}
            </div>
          </div>

          {showSearch && (
            <form
              aria-label="Tìm hồ sơ khách hàng"
              onSubmit={(event) => {
                event.preventDefault();
                setAppliedSearch(searchInput);
                setPage(1);
              }}
              onReset={(event) => {
                event.preventDefault();
                resetSearch();
              }}
              className="mt-3"
            >
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,104px),1fr))] gap-x-4 gap-y-2">
                {searchFields.map(({ key, label }) => (
                  <label key={key} className="flex min-w-0 flex-col gap-1 text-[11px] font-semibold">
                    {label}
                    <input
                      type="text"
                      name={key}
                      inputMode={key === 'phone' ? 'tel' : undefined}
                      autoFocus={key === 'cif'}
                      value={searchInput[key]}
                      onChange={(event) => setSearchInput({ ...searchInput, [key]: event.target.value })}
                      className="h-[30px] w-full min-w-0 rounded-[5px] border border-[#C3C3C3] bg-[#FDFDFD] px-2 text-[12px] font-normal focus:border-[#C34B1E] focus:outline-none"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap justify-end gap-1">
                <button type="submit" className="inline-flex h-6 items-center gap-1.5 rounded bg-[#F76522] px-2 text-[11px] font-semibold text-white hover:bg-[#C84312]">
                  <Search size={13} aria-hidden="true" /> Tìm kiếm
                </button>
                <button type="reset" className="inline-flex h-6 items-center gap-1.5 rounded bg-[#F0F2F4] px-2 text-[11px] hover:bg-[#E2E8EE]">
                  <RotateCcw size={13} aria-hidden="true" /> Làm mới
                </button>
              </div>
            </form>
          )}

          <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Bảng thông tin khách hàng">
            <table aria-label="Hồ sơ khách hàng theo SenderID" className="w-full min-w-[540px] border-collapse text-[11px]">
              <thead className="border-b border-[#E8EEF3]">
                <tr>
                  <th scope="col"><span className="sr-only">Thao tác</span></th>
                  <th scope="col" className={columnClass}>CIF</th>
                  <th scope="col" className={columnClass}>Tên khách hàng</th>
                  <th scope="col" className={`${columnClass} whitespace-nowrap`}>Số điện thoại</th>
                  <th scope="col" className={columnClass}>Giới tính</th>
                  <th scope="col" className={columnClass}>Phân loại</th>
                  <th scope="col" className={columnClass}>CMND/CCCD/PP</th>
                  <th scope="col" className={`${columnClass} whitespace-nowrap`}>Ngày sinh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEF3]">
                {visibleProfiles.map((profile) => {
                  const isSelected = historyProfileId === profile.id;
                  return (
                    <tr
                      key={profile.id}
                      onClick={() => {
                        setHistoryProfileId(profile.id);
                        onHistoryVisibilityChange(true);
                      }}
                      className={`cursor-pointer ${isSelected ? 'bg-[#F2F4F5]' : 'hover:bg-[#F5F8FA]'}`}
                    >
                      <td className="px-1 py-2">
                        <div className="flex items-center gap-1">
                          {onSelectCustomer && <button type="button" aria-label={`Chọn hồ sơ ${profile.name}`} onClick={() => onSelectCustomer(profile.id)} className="grid size-6 place-items-center rounded bg-[#F76522] text-white hover:bg-[#C84312]"><FileText size={14} aria-hidden="true" /></button>}
                          <button type="button" aria-label={`Xem lịch sử ${profile.name}`} aria-pressed={isSelected} className="grid size-6 place-items-center rounded bg-[#F99B35] text-white hover:bg-[#DA7715] aria-pressed:ring-2 aria-pressed:ring-[#B85E14]"><Clock3 size={14} aria-hidden="true" /></button>
                        </div>
                      </td>
                      <td className={`${cellClass} font-mono tabular-nums`}>{profile.cif || '—'}</td>
                      <td className={cellClass}>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelectCustomer?.(profile.id)}
                          className="text-left hover:underline"
                        >
                          {profile.name}
                        </button>
                      </td>
                      <td className={`${cellClass} whitespace-nowrap tabular-nums`}>{profile.phone || '—'}</td>
                      <td className={cellClass}>{profile.gender ?? '—'}</td>
                      <td className={cellClass}>{profile.customerType ?? '—'}</td>
                      <td className={`${cellClass} whitespace-nowrap`}>{profile.identityDocument ?? '—'}</td>
                      <td className={`${cellClass} whitespace-nowrap`}>{profile.birthDate ?? '—'}</td>
                    </tr>
                  );
                })}
                {profiles.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-2 py-3 text-center text-slate-500">
                      Không tìm thấy hồ sơ phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {profiles.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px]">
              <p>Hiển thị từ {firstRow + 1} đến {firstRow + visibleProfiles.length} trong {profiles.length} mục</p>
              <nav aria-label="Phân trang hồ sơ" className="flex items-center gap-2 [&>button:disabled]:text-slate-500 [&>button:enabled:hover]:underline">
                <button type="button" disabled={currentPage === 1} onClick={() => setPage(1)}>Trang đầu</button>
                <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Trước</button>
                <strong aria-current="page">{currentPage}</strong>
                <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>Kế</button>
                <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(totalPages)}>Cuối</button>
              </nav>
            </div>
          )}
        </section>

        {historyOpen && (
          <>
            <HorizontalPaneResizeHandle
              label="Đổi độ rộng giữa định danh và lịch sử liên hệ"
              side="left"
              onResize={(profileWidth, availableWidth) => {
                const minShare = 145 / availableWidth;
                onResizeProfile(Math.min(1 - minShare, Math.max(minShare, profileWidth / availableWidth)));
              }}
              onReset={() => onResizeProfile(0.5)}
            />

            <section aria-label="Lịch sử liên hệ" className="min-w-0 overflow-y-auto px-3 py-3 sidebar-scroll">
              <h2 className="mb-3 text-[11px] font-bold uppercase text-[#C84312]">Lịch sử liên hệ</h2>
              <ContactHistoryTimeline
                key={historyProfileId ?? session.id}
                session={session}
                customer={customer}
                tickets={ticketsByCustomer[customer.id] ?? []}
                ticketsByCustomer={ticketsByCustomer}
                manualInteractions={manualInteractions}
                onOpenTicketCode={onOpenTicket}
                layout="identification"
                profileFilterId={historyProfileId}
              />
            </section>
          </>
        )}
      </div>
      <div
        id={`${tabId}-products-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-products-tab`}
        className={activeTab === 'products' ? 'min-h-0 flex-1 overflow-y-auto sidebar-scroll' : 'hidden'}
        tabIndex={0}
      >
        <ChatProductsServices customer={customer} />
      </div>
    </aside>
  );
}
