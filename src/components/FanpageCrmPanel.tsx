import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  History,
  PanelRightClose,
  Plus,
  Search,
  User,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  CRM_CUSTOMER_DIRECTORY,
  DEFAULT_FANPAGE_WORKCODE,
  FanpageComment,
  FanpageCustomerProfile,
  FanpageInteractionRecord,
} from '../data/fanpageData';
import { stripVietnameseAccents } from '../data/menuConfig';

interface FanpageCrmPanelProps {
  comment: FanpageComment | null;
  interactions: FanpageInteractionRecord[];
  onSwitchActiveCustomer: (commentId: string, customerId: string) => void;
  onAssignNewCustomer: (commentId: string, profile: FanpageCustomerProfile) => void;
  onViewCommentInOriginalPost: (postId: string, commentId: string) => void;
  onOpenManualInteraction: (prefillComment?: FanpageComment | null) => void;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

type CrmTab = 'profile' | 'interactions';

export const FanpageCrmPanel: React.FC<FanpageCrmPanelProps> = ({
  comment,
  interactions,
  onSwitchActiveCustomer,
  onAssignNewCustomer,
  onViewCommentInOriginalPost,
  onOpenManualInteraction,
  onClose,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<CrmTab>('profile');
  const [copiedSender, setCopiedSender] = useState(false);
  const [showReassign, setShowReassign] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCustomer = useMemo(() => {
    if (!comment) return null;
    return (
      comment.linkedCustomers.find((c) => c.id === comment.activeCustomerId) ??
      comment.linkedCustomers[0] ??
      null
    );
  }, [comment]);

  const customerInteractions = useMemo(() => {
    if (!activeCustomer) return interactions.slice(0, 5);
    return interactions.filter(
      (it) =>
        it.customerId === activeCustomer.id ||
        (comment && it.senderId === comment.senderId)
    );
  }, [activeCustomer, comment, interactions]);

  const directoryMatches = useMemo(() => {
    const q = stripVietnameseAccents(searchQuery.trim());
    if (!q) return CRM_CUSTOMER_DIRECTORY.slice(0, 4);
    return CRM_CUSTOMER_DIRECTORY.filter((c) =>
      stripVietnameseAccents(`${c.name} ${c.cif} ${c.phone} ${c.email}`).includes(q)
    );
  }, [searchQuery]);

  const handleCopySender = (senderId: string) => {
    navigator.clipboard?.writeText(senderId).catch(() => {});
    setCopiedSender(true);
    window.setTimeout(() => setCopiedSender(false), 1400);
    onNotify?.(`Đã sao chép SenderID: ${senderId}`);
  };

  if (!comment) {
    return (
      <aside className="h-full bg-white flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5E9F2] flex items-center justify-between">
          <span className="text-[13px] font-bold text-slate-900">Hồ sơ & Tương tác</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Thu gọn bảng hồ sơ"
          >
            <PanelRightClose size={15} />
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <User size={28} className="text-slate-300 mb-2" />
          <p className="text-[13px] font-semibold text-slate-700">
            Chọn một bình luận để xem hồ sơ khách hàng
          </p>
          <p className="text-[12px] text-slate-500 mt-1">
            Bạn vẫn có thể tạo tương tác thủ công độc lập khi chưa chọn phiên tiếp nhận.
          </p>
          <button
            type="button"
            onClick={() => onOpenManualInteraction(null)}
            className="mt-4 h-9 px-4 rounded-lg bg-[#F05A28] hover:bg-[#D94A1A] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus size={14} />
            Tạo tương tác thủ công
          </button>
        </div>
      </aside>
    );
  }

  const hasMultipleLinkedCustomers = comment.linkedCustomers.length > 1;

  return (
    <aside className="h-full bg-white flex flex-col overflow-hidden">
      {/* Top context bar */}
      <div className="px-3.5 py-2.5 border-b border-[#E5E9F2] bg-[#FAFBFD] flex items-center justify-between gap-2 shrink-0">
        <div className="text-[12px] font-semibold text-slate-700 truncate">
          {DEFAULT_FANPAGE_WORKCODE}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
          title="Thu gọn ngăn phải"
          aria-label="Thu gọn ngăn phải"
        >
          <PanelRightClose size={15} />
        </button>
      </div>

      {/* Tab strip */}
      <div className="border-b border-[#E5E9F2] flex items-center shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex-1 h-10 text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-[#EA580C] text-slate-900 bg-[#FFFDFB]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <User size={14} />
          <span>Khách hàng ({comment.linkedCustomers.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('interactions')}
          className={`flex-1 h-10 text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'interactions'
              ? 'border-[#EA580C] text-slate-900 bg-[#FFFDFB]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History size={14} />
          <span>Tương tác ({customerInteractions.length})</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto sidebar-scroll divide-y divide-[#E5E9F2]">
        {activeTab === 'profile' ? (
          <>
            {/* Facebook SenderID & Username block */}
            <div className="px-4 py-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-slate-500">
                  Định danh Facebook
                </span>
                <span className="text-[11.5px] font-mono tabular-nums text-slate-500">
                  {comment.commentCode}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-slate-900 truncate">
                    {comment.authorName}
                  </div>
                  <div className="text-[12px] text-slate-500 font-mono truncate">
                    {comment.authorUsername}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopySender(comment.senderId)}
                  className="h-7 px-2.5 rounded-md border border-[#DCE3EE] bg-[#F8FAFC] hover:bg-slate-100 text-[11px] font-mono text-slate-700 inline-flex items-center gap-1 shrink-0"
                  title="Sao chép SenderID"
                >
                  {copiedSender ? (
                    <Check size={12} className="text-[#16A34A]" />
                  ) : (
                    <Copy size={12} className="text-slate-400" />
                  )}
                  <span>{comment.senderId}</span>
                </button>
              </div>
            </div>

            {/* STT 47: Multi-profile SenderID resolution */}
            {hasMultipleLinkedCustomers && (
              <div className="px-4 py-3.5 bg-white">
                <div className="text-[12.5px] font-bold text-slate-800 mb-2">
                  Hồ sơ gắn SenderID ({comment.linkedCustomers.length})
                </div>

                <div className="space-y-1.5">
                  {comment.linkedCustomers.map((cust) => {
                    const isSelected = cust.id === activeCustomer?.id;
                    return (
                      <button
                        key={cust.id}
                        type="button"
                        onClick={() => {
                          onSwitchActiveCustomer(comment.id, cust.id);
                          onNotify?.(
                            `Đã chọn hồ sơ ${cust.name} (${cust.cif}).`
                          );
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                          isSelected
                            ? 'bg-[#F8FAFC] border-slate-900'
                            : 'bg-white border-[#E5E9F2] hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-bold text-slate-900 truncate">
                            {cust.name}
                          </span>
                          {isSelected && (
                            <span className="text-[11px] font-semibold text-[#3B49DF] whitespace-nowrap">
                              Đang chọn
                            </span>
                          )}
                        </div>
                        <div className="text-[11.5px] text-slate-500 mt-0.5 font-mono tabular-nums">
                          {cust.cif} · {cust.phone} · {cust.segment}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Customer Profile Details */}
            {activeCustomer && (
              <div className="px-4 py-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-slate-800">
                    <UserCheck size={14} className="text-[#16A34A]" />
                    <span>Hồ sơ đang gắn</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReassign((p) => !p)}
                    className="text-[12px] font-semibold text-[#3B49DF] hover:underline whitespace-nowrap"
                  >
                    {showReassign ? 'Đóng tìm kiếm' : 'Đổi / Gán hồ sơ'}
                  </button>
                </div>

                <dl className="grid grid-cols-1 gap-2 text-[12.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Họ tên</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {activeCustomer.name}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Mã CIF</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-800">
                      {activeCustomer.cif}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Số điện thoại</dt>
                    <dd className="font-mono tabular-nums text-slate-800">
                      {activeCustomer.phone}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="text-slate-800 truncate max-w-[180px]">
                      {activeCustomer.email}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Phân khúc</dt>
                    <dd className="font-semibold text-slate-900">
                      {activeCustomer.segment}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Chi nhánh</dt>
                    <dd className="text-slate-700 text-right">{activeCustomer.branch}</dd>
                  </div>
                </dl>

                {/* Reassign Search Box */}
                {showReassign && (
                  <div className="pt-2.5 border-t border-slate-100 space-y-2">
                    <div className="relative">
                      <Search
                        size={13.5}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Tìm theo tên, CIF hoặc SĐT..."
                        className="w-full h-8 pl-8 pr-3 text-[12px] bg-[#F8FAFC] border border-[#DCE3EE] rounded-lg focus:outline-none focus:bg-white focus:border-[#3B49DF]"
                      />
                    </div>
                    <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
                      {directoryMatches.map((cand) => (
                        <div
                          key={cand.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD]"
                        >
                          <div className="min-w-0">
                            <div className="text-[12px] font-semibold text-slate-900 truncate">
                              {cand.name}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 truncate">
                              {cand.cif} · {cand.phone}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onAssignNewCustomer(comment.id, cand);
                              setShowReassign(false);
                            }}
                            className="h-7 px-2.5 rounded-md bg-[#3B49DF] hover:bg-[#2E3AC4] text-white text-[11px] font-semibold shrink-0 inline-flex items-center gap-1"
                          >
                            <UserPlus size={11} />
                            Gán
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Secondary linked profiles preview (STT 55) */}
            {comment.linkedSecondaryProfiles.length > 0 && (
              <div className="px-4 py-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-800">
                  <Users size={13.5} className="text-slate-500" />
                  <span>
                    Hồ sơ phụ liên kết ({comment.linkedSecondaryProfiles.length})
                  </span>
                </div>
                <div className="space-y-1.5">
                  {comment.linkedSecondaryProfiles.map((sec) => (
                    <div
                      key={sec.id}
                      className="px-3 py-2 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] text-[11.5px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-800">
                          {sec.username}
                        </span>
                        <span
                          className={`font-semibold ${
                            sec.isBlocked ? 'text-[#DC2626]' : 'text-slate-500'
                          }`}
                        >
                          {sec.isBlocked ? 'Đã chặn' : 'Đang liên kết'}
                        </span>
                      </div>
                      <div className="text-slate-500 mt-0.5">{sec.relationReason}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* INTERACTIONS TAB (STT 44, 47, 51) */
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[12.5px] font-bold text-slate-900">
                Lịch sử tương tác Fanpage
              </div>
              <button
                type="button"
                onClick={() => onOpenManualInteraction(comment)}
                className="h-7 px-2.5 rounded-md bg-[#F05A28] hover:bg-[#D94A1A] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus size={12} />
                Tạo thủ công
              </button>
            </div>

            {customerInteractions.length === 0 ? (
              <div className="py-8 text-center text-[12px] text-slate-500 border border-dashed border-slate-200 rounded-lg px-4">
                Chưa có tương tác nào được lưu cho hồ sơ này. Hệ thống sẽ tự động tạo tương tác với workcode mặc định khi bạn phản hồi bình luận.
              </div>
            ) : (
              <div className="space-y-2.5">
                {customerInteractions.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-bold text-slate-900">
                        {item.code}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        {item.createdAt}
                      </span>
                    </div>

                    <div className="text-[11.5px] text-slate-500">
                      <span className="font-semibold text-slate-700">{item.workcode}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span>{item.isManual ? 'Thủ công' : 'Tự động'}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span>{item.agentUsername}</span>
                    </div>

                    <p className="text-[12px] text-slate-700 bg-white border border-slate-100 rounded-md px-2.5 py-1.5 line-clamp-2">
                      “{item.commentSnippet}”
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] font-mono text-slate-500">
                        Bài viết: {item.postCode}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onViewCommentInOriginalPost(item.postId, item.commentId)
                        }
                        className="text-[11.5px] font-semibold text-[#3B49DF] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <ExternalLink size={12} />
                        Xem bình luận trên bài gốc
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
