import { useId, useState } from 'react';
import { Clock3, FileText, PanelRightClose, PanelRightOpen, Plus, RotateCcw, Search } from 'lucide-react';
import {
  ChatSessionRecord,
  LinkedCustomerProfile,
  ManualInteractionItem,
  TicketContactItem,
} from '../data/chatSessionsData';
import { stripVietnameseAccents } from '../data/menuConfig';
import {
  buildUcxAttentionRows,
  EMPTY_UCX_IDENTITY_FILTERS,
  UCX_ATTENTION_PRODUCTS,
  UCX_IDENTITY_FILTER_FIELDS,
  type UcxAttentionTabKey,
  type UcxIdentityFilterState,
} from '../data/ucxIdentityData';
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

const columnClass = 'px-2 py-2 text-left font-semibold whitespace-nowrap';
const cellClass = 'px-2 py-2.5';
const pageSize = 10;
const identificationTabs = [
  { id: 'info', label: 'Thông tin khách hàng' },
  { id: 'products', label: 'Sản phẩm dịch vụ' },
] as const;
type IdentificationTab = typeof identificationTabs[number]['id'];

function normalizeSearchValue(value: string, isPhone = false) {
  const normalized = stripVietnameseAccents(value.trim());
  return isPhone ? normalized.replace(/[\s().-]/g, '') : normalized;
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
  const [searchInput, setSearchInput] = useState<UcxIdentityFilterState>(() => ({
    ...EMPTY_UCX_IDENTITY_FILTERS,
    phone: customer.phone || '',
  }));
  const [appliedSearch, setAppliedSearch] = useState<UcxIdentityFilterState | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [historyProfileId, setHistoryProfileId] = useState<string>();
  const [attentionTab, setAttentionTab] = useState<UcxAttentionTabKey>('digibank');
  const [page, setPage] = useState(1);

  const profiles = session.linkedCustomers.filter((profile) => {
    if (!appliedSearch) return true;
    const match = (fieldVal: string | undefined, query: string, isPhone = false) =>
      !query.trim() || normalizeSearchValue(fieldVal ?? '', isPhone).includes(normalizeSearchValue(query, isPhone));

    if (!match(profile.cif, appliedSearch.cif)) return false;
    if (!match(profile.phone, appliedSearch.phone, true)) return false;
    if (!match(profile.email, appliedSearch.email)) return false;
    if (!match(profile.name, appliedSearch.customerName)) return false;
    if (appliedSearch.dataValue.trim()) {
      const idVal = profile.identityDocument ?? '';
      if (!match(idVal, appliedSearch.dataValue)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(profiles.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const firstRow = (currentPage - 1) * pageSize;
  const visibleProfiles = profiles.slice(firstRow, firstRow + pageSize);

  const selectedProfile =
    session.linkedCustomers.find((item) => item.id === historyProfileId) ?? customer;
  const activeAttentionProduct =
    UCX_ATTENTION_PRODUCTS.find((item) => item.key === attentionTab) ?? UCX_ATTENTION_PRODUCTS[0];
  const attentionRows = buildUcxAttentionRows(
    activeAttentionProduct.key,
    selectedProfile.cif,
    selectedProfile.phone,
    selectedProfile.branch
  );

  const resetSearch = () => {
    setSearchInput({
      ...EMPTY_UCX_IDENTITY_FILTERS,
      phone: customer.phone || '',
    });
    setAppliedSearch(null);
    setPage(1);
  };

  const interactionRows: ReadonlyArray<readonly [string, string]> = [
    ['Kênh tiếp nhận', session.channelLabel ? `Chat · ${session.channelLabel}` : 'Chat'],
    ['Tiếp nhận từ', selectedProfile.phone || session.senderId || '—'],
    ['SenderId', session.senderId],
  ];

  return (
    <aside
      aria-label="Định danh khách hàng"
      style={{ width }}
      className="flex h-full shrink-0 flex-col overflow-hidden bg-[#FDFDFD] text-[#2E5578]"
    >
      <div
        role="tablist"
        aria-label="Thông tin khách hàng và sản phẩm"
        className="flex shrink-0 gap-4 overflow-x-auto border-b border-[#E2E8EE] px-3"
      >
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
              onKeyDown={(event) => {
                const lastIndex = identificationTabs.length - 1;
                let nextIndex: number;
                switch (event.key) {
                  case 'ArrowLeft':
                    nextIndex = index === 0 ? lastIndex : index - 1;
                    break;
                  case 'ArrowRight':
                    nextIndex = index === lastIndex ? 0 : index + 1;
                    break;
                  case 'Home':
                    nextIndex = 0;
                    break;
                  case 'End':
                    nextIndex = lastIndex;
                    break;
                  default:
                    return;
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

      {/* Tab 1: UCX V55/V73 Customer Identification + Contact History Timeline */}
      <div
        id={`${tabId}-info-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-info-tab`}
        className={activeTab === 'info' ? 'grid min-h-0 flex-1' : 'hidden'}
        style={{
          gridTemplateColumns: historyOpen
            ? `minmax(240px, ${profileShare}fr) 6px minmax(180px, ${1 - profileShare}fr)`
            : 'minmax(0, 1fr)',
        }}
      >
        <section className="min-w-0 overflow-y-auto px-3.5 py-3 sidebar-scroll">
          {/* 1. THÔNG TIN TƯƠNG TÁC + V73 Verification Badges */}
          <div className="mb-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[11px] font-bold uppercase text-[#C84312]">
                Thông tin tương tác
              </h2>
              <button
                type="button"
                aria-expanded={historyOpen}
                onClick={() => onHistoryVisibilityChange(!historyOpen)}
                className="ml-auto inline-flex min-h-[25px] items-center gap-1 whitespace-nowrap rounded-[5px] border border-[#DCE4EB] bg-white px-2 py-1 text-[10.5px] font-semibold text-[#2E5578] hover:bg-[#EFF5F9]"
              >
                {historyOpen ? (
                  <PanelRightClose size={13} aria-hidden="true" />
                ) : (
                  <PanelRightOpen size={13} aria-hidden="true" />
                )}
                {historyOpen ? 'Ẩn lịch sử liên hệ' : 'Lịch sử liên hệ'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-x-4 gap-y-2 md:grid-cols-2">
              {interactionRows.map(([label, value]) => {
                const isFullRow = label === 'SenderId';
                return (
                  <div
                    key={label}
                    className={`grid min-w-0 items-center gap-1.5 ${
                      isFullRow
                        ? 'col-span-full grid-cols-[minmax(92px,42%)_minmax(0,1fr)] md:grid-cols-[minmax(92px,calc(21%-4px))_minmax(0,1fr)]'
                        : 'grid-cols-[minmax(92px,42%)_minmax(0,1fr)]'
                    }`}
                  >
                    <label className="text-[11px] font-bold text-[#315c7c]">{label}</label>
                    <div
                      title={value}
                      className="min-w-0 truncate rounded-[4px] border border-[#e0e5e9] bg-[#f9fafb] px-2 py-1.5 text-[11px] text-[#52718a]"
                    >
                      {value}
                    </div>
                  </div>
                );
              })}
              <div className="col-span-full flex flex-col gap-1">
                <label className="text-[11px] font-bold text-[#315c7c]">
                  Nội dung cần hỗ trợ
                </label>
                <textarea
                  disabled
                  readOnly
                  value={session.interactionNote || session.lastMessagePreview || ''}
                  aria-label="Nội dung cần hỗ trợ"
                  className="h-[46px] w-full resize-none rounded-[4px] border border-[#e0e5e9] bg-[#f4f5f6] px-2.5 py-1.5 text-[11px] text-[#657b8b]"
                />
              </div>
            </div>
          </div>

          {/* 2. THÔNG TIN KHÁCH HÀNG + V55 12-field Advanced Search */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-bold uppercase text-[#C84312]">
                Thông tin khách hàng
              </h3>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Tìm hồ sơ khách hàng"
                  aria-expanded={showSearch}
                  title="Mở / thu gọn bộ lọc nâng cao"
                  onClick={() => {
                    setShowSearch((prev) => !prev);
                    if (showSearch) resetSearch();
                  }}
                  className={`grid size-6 place-items-center rounded text-white transition-colors ${
                    showSearch
                      ? 'bg-[#C84312] ring-2 ring-[#F76522]/30'
                      : 'bg-[#F76522] hover:bg-[#C84312]'
                  }`}
                >
                  <Search size={13} aria-hidden="true" />
                </button>
                {onCreateGuest && (
                  <button
                    type="button"
                    onClick={() => {
                      resetSearch();
                      setHistoryProfileId(undefined);
                      onCreateGuest();
                    }}
                    className="inline-flex h-6 items-center gap-1 whitespace-nowrap rounded bg-[#F76522] px-2 text-[11px] font-semibold uppercase text-white hover:bg-[#C84312]"
                  >
                    <Plus size={13} aria-hidden="true" /> Tạo KHVL
                  </button>
                )}
              </div>
            </div>

            {showSearch && (
              <form
                aria-label="Tìm hồ sơ khách hàng nâng cao"
                onSubmit={(event) => {
                  event.preventDefault();
                  setAppliedSearch({ ...searchInput });
                  setPage(1);
                }}
                onReset={(event) => {
                  event.preventDefault();
                  resetSearch();
                }}
                className="mt-2.5 mb-3 rounded-[5px] border border-[#e5ebf0] bg-[#fafcfd] p-2.5"
              >
                <div className="grid grid-cols-2 items-end gap-x-3 gap-y-2 xl:grid-cols-4">
                  {UCX_IDENTITY_FILTER_FIELDS.map((field) => {
                    const value = searchInput[field.key];
                    return (
                      <label
                        key={field.key}
                        className="flex min-w-0 flex-col gap-1 text-[10px] font-bold leading-tight text-[#315c7c]"
                      >
                        <span title={field.label}>{field.label}</span>
                        {field.type === 'select' ? (
                          <select
                            name={field.key}
                            value={value}
                            onChange={(event) =>
                              setSearchInput((prev) => ({
                                ...prev,
                                [field.key]: event.target.value,
                              }))
                            }
                            className="h-[29px] w-full min-w-0 cursor-pointer rounded-[4px] border border-[#d5dfe6] bg-white px-1.5 text-[11px] font-normal leading-none text-[#49687f] focus:border-[#C34B1E] focus:outline-none"
                          >
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type}
                            name={field.key}
                            inputMode={field.key === 'phone' ? 'tel' : undefined}
                            value={value}
                            onChange={(event) =>
                              setSearchInput((prev) => ({
                                ...prev,
                                [field.key]: event.target.value,
                              }))
                            }
                            className="h-[29px] w-full min-w-0 rounded-[4px] border border-[#d5dfe6] bg-white px-2 text-[11px] font-normal text-[#49687f] focus:border-[#C34B1E] focus:outline-none"
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex flex-wrap justify-end gap-1.5">
                  <button
                    type="submit"
                    className="inline-flex h-7 items-center gap-1 rounded bg-[#F76522] px-2.5 text-[11px] font-semibold text-white hover:bg-[#C84312]"
                  >
                    <Search size={13} aria-hidden="true" /> Tìm kiếm
                  </button>
                  <button
                    type="reset"
                    className="inline-flex h-7 items-center gap-1 rounded border border-[#d5dfe6] bg-white px-2.5 text-[11px] font-semibold text-[#315c7c] hover:bg-[#eff5f9]"
                  >
                    <RotateCcw size={13} aria-hidden="true" /> Làm mới
                  </button>
                </div>
              </form>
            )}

            <div
              className="mt-2 overflow-x-auto rounded-[5px] border border-[#e5ebf0]"
              tabIndex={0}
              role="region"
              aria-label="Bảng thông tin khách hàng"
            >
              <table
                aria-label="Hồ sơ khách hàng theo SenderID"
                className="w-full min-w-[580px] border-collapse text-[11px]"
              >
                <thead className="border-b border-[#dbe5eb] bg-[#eff3f6] text-[#315c7c]">
                  <tr>
                    <th scope="col" className="w-[62px] px-2 py-2">
                      <span className="sr-only">Thao tác</span>
                    </th>
                    <th scope="col" className={columnClass}>
                      CIF
                    </th>
                    <th scope="col" className={columnClass}>
                      Tên khách hàng
                    </th>
                    <th scope="col" className={columnClass}>
                      Số điện thoại
                    </th>
                    <th scope="col" className={columnClass}>
                      Giới tính
                    </th>
                    <th scope="col" className={columnClass}>
                      Phân loại
                    </th>
                    <th scope="col" className={columnClass}>
                      CMND/CCCD/PP
                    </th>
                    <th scope="col" className={columnClass}>
                      Ngày sinh
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8eef3] bg-white">
                  {visibleProfiles.map((profile) => {
                    const isSelected = selectedProfile.id === profile.id;
                    return (
                      <tr
                        key={profile.id}
                        onClick={() => {
                          setHistoryProfileId(profile.id);
                          onHistoryVisibilityChange(true);
                        }}
                        className={`cursor-pointer ${
                          isSelected ? 'bg-[#fff4ed]' : 'hover:bg-[#f5f8fa]'
                        }`}
                      >
                        <td className="px-2 py-2">
                          <div className="flex items-center gap-1">
                            {onSelectCustomer && (
                              <button
                                type="button"
                                title="Chọn hồ sơ / Tạo Ticket"
                                aria-label={`Chọn hồ sơ ${profile.name}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHistoryProfileId(profile.id);
                                  onSelectCustomer(profile.id);
                                }}
                                className="grid size-6 place-items-center rounded bg-[#F76522] text-white hover:bg-[#C84312]"
                              >
                                <FileText size={13} aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Xem lịch sử liên hệ của khách hàng"
                              aria-label={`Xem lịch sử ${profile.name}`}
                              aria-pressed={historyProfileId === profile.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setHistoryProfileId(profile.id);
                                onHistoryVisibilityChange(true);
                              }}
                              className="grid size-6 place-items-center rounded bg-[#F99B35] text-white hover:bg-[#DA7715] aria-pressed:ring-2 aria-pressed:ring-[#B85E14]"
                            >
                              <Clock3 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                        <td className={`${cellClass} font-mono tabular-nums whitespace-nowrap`}>
                          {profile.cif || '—'}
                        </td>
                        <td className={`${cellClass} whitespace-nowrap`}>
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={(e) => {
                              e.stopPropagation();
                              setHistoryProfileId(profile.id);
                              onSelectCustomer?.(profile.id);
                            }}
                            className="font-medium text-[#2E5578] hover:underline"
                          >
                            {profile.name}
                          </button>
                        </td>
                        <td className={`${cellClass} whitespace-nowrap tabular-nums`}>
                          {profile.phone || '—'}
                        </td>
                        <td className={`${cellClass} whitespace-nowrap`}>
                          {profile.gender ?? '—'}
                        </td>
                        <td className={`${cellClass} whitespace-nowrap`}>
                          {profile.customerType ?? '—'}
                        </td>
                        <td className={`${cellClass} whitespace-nowrap`}>
                          {profile.identityDocument ?? '—'}
                        </td>
                        <td className={`${cellClass} whitespace-nowrap`}>
                          {profile.birthDate ?? '—'}
                        </td>
                      </tr>
                    );
                  })}
                  {profiles.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-2 py-5 text-center text-[#8095a5]">
                        Không có khách hàng phù hợp.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {profiles.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-[#52718a]">
                <p>
                  Hiển thị từ {firstRow + 1} đến {firstRow + visibleProfiles.length} trong{' '}
                  {profiles.length} mục
                </p>
                <nav
                  aria-label="Phân trang hồ sơ"
                  className="flex items-center gap-2 [&>button:disabled]:text-slate-400 [&>button:enabled:hover]:underline"
                >
                  <button type="button" disabled={currentPage === 1} onClick={() => setPage(1)}>
                    Trang đầu
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Trước
                  </button>
                  <strong aria-current="page" className="text-[#C84312]">
                    {currentPage}
                  </strong>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Kế
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(totalPages)}
                  >
                    Cuối
                  </button>
                </nav>
              </div>
            )}
          </div>

          {/* 3. SẢN PHẨM DỊCH VỤ CẦN LƯU Ý (UCX V55 Attention Panel) */}
          <section className="mt-5 pb-3">
            <h3 className="mb-2.5 text-[11px] font-bold uppercase text-[#C84312]">
              Sản phẩm dịch vụ cần lưu ý
            </h3>

            <div
              role="tablist"
              aria-label="Nhóm sản phẩm dịch vụ cần lưu ý"
              className="flex items-stretch gap-0.5 overflow-x-auto border-b border-[#f4d5c3]"
            >
              {UCX_ATTENTION_PRODUCTS.map((prod) => {
                const isActive = prod.key === activeAttentionProduct.key;
                return (
                  <button
                    key={prod.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setAttentionTab(prod.key)}
                    className={`shrink-0 border-b-2 px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                      isActive
                        ? 'border-[#f36627] bg-[#fff6ef] text-[#e65b24]'
                        : 'border-transparent bg-white text-[#486a83] hover:bg-[#fff1e6] hover:text-[#e65b24]'
                    }`}
                  >
                    {prod.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 overflow-hidden rounded-[5px] border border-[#f0ad83] bg-white">
              <div className="flex items-center justify-between gap-2 bg-[#f36627] px-3 py-2 text-[11.5px] font-bold text-white">
                <span>Lịch sử giao dịch của dịch vụ {activeAttentionProduct.name}</span>
                <span className="whitespace-nowrap text-[10px] font-medium text-[#fff4ed]">
                  {attentionRows.length} bản ghi
                </span>
              </div>
              <div className="max-h-[235px] overflow-auto">
                <table className="w-max min-w-full border-collapse whitespace-nowrap text-[10.5px] text-[#365c78]">
                  <thead>
                    <tr>
                      {activeAttentionProduct.columns.map((col) => (
                        <th
                          key={col}
                          className="sticky top-0 z-[1] border-r border-b border-[#f0edea] bg-[#fff0e6] px-2.5 py-2 text-left font-bold text-[#994b24] last:border-r-0"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {attentionRows.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className="odd:bg-white even:bg-[#fffaf7] hover:bg-[#fff1e6]"
                      >
                        {activeAttentionProduct.columns.map((col) => (
                          <td
                            key={col}
                            title={row[col] ?? ''}
                            className="max-w-[200px] truncate border-r border-b border-[#f0edea] px-2.5 py-2 last:border-r-0"
                          >
                            {row[col] ?? ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </section>

        {historyOpen && (
          <>
            <HorizontalPaneResizeHandle
              label="Đổi độ rộng giữa định danh và lịch sử liên hệ"
              side="left"
              onResize={(profileWidth, availableWidth) => {
                const minShare = 180 / availableWidth;
                onResizeProfile(
                  Math.min(1 - minShare, Math.max(minShare, profileWidth / availableWidth))
                );
              }}
              onReset={() => onResizeProfile(0.6)}
            />

            <section
              aria-label="Lịch sử liên hệ"
              className="min-w-0 overflow-y-auto px-3 py-3 sidebar-scroll"
            >
              <h2 className="mb-3 text-[11px] font-bold uppercase text-[#C84312]">
                Lịch sử liên hệ
              </h2>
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

      {/* Tab 2: Sản phẩm dịch vụ của kênh chat (giữ nguyên) */}
      <div
        id={`${tabId}-products-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-products-tab`}
        className={
          activeTab === 'products' ? 'min-h-0 flex-1 overflow-y-auto sidebar-scroll' : 'hidden'
        }
        tabIndex={0}
      >
        <ChatProductsServices customer={customer} />
      </div>
    </aside>
  );
}
