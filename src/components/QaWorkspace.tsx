import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  Edit3,
  Folder,
  FolderOpen,
  Info,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { ChatRole } from '../data/chatSessionsData';
import {
  INITIAL_QA_FORMS,
  INITIAL_QA_INTERACTIONS,
  INITIAL_QA_NOTIFICATIONS,
  INITIAL_SAMPLE_CRITERIA,
  QA_AGENTS,
  type QaChannel,
  type QaCriterion,
  type QaCriterionType,
  type QaDeductMode,
  type QaEvalStatus,
  type QaInteraction,
  type QaNotification,
  type QaResult,
  type QaScoringForm,
} from '../data/qaModuleData';
import { QaInteractionDetail } from './QaInteractionDetail';
import {
  AddFromSampleModal,
  AssignQaModal,
  QaCriterionModal,
  QaFormModal,
  QaGroupModal,
  QaStatusPopup,
  RejectEvalModal,
  type QaPopupState,
} from './QaModals';

export type QaSection = 'inbound' | 'outbound' | 'forms' | 'sample-criteria';

interface QaWorkspaceProps {
  section: QaSection;
  role: ChatRole;
  onNotify?: (msg: string) => void;
}

function getNowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/2026 ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

function EvalStatusBadge({ status }: { status: QaEvalStatus }) {
  const styles: Record<QaEvalStatus, string> = {
    'Chưa phân công': 'bg-slate-100 text-slate-600',
    'Đã phân công': 'bg-blue-50 text-blue-700',
    Nháp: 'bg-slate-100 text-slate-700',
    'Chờ duyệt': 'bg-amber-50 text-amber-700',
    'Đã chấm': 'bg-emerald-50 text-emerald-700',
    'Chấm lại': 'bg-orange-50 text-orange-700',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function ResultBadge({ result }: { result?: QaResult }) {
  if (!result) return null;
  const styles: Record<QaResult, string> = {
    Đạt: 'bg-emerald-600 text-white',
    'Không đạt': 'bg-red-100 text-red-700',
    'Rất tệ': 'bg-red-600 text-white',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-bold whitespace-nowrap ${styles[result]}`}
    >
      {result}
    </span>
  );
}

export const QaWorkspace: React.FC<QaWorkspaceProps> = ({ section, role, onNotify }) => {
  const currentUser = 'ba.tuann';

  // Core QA state
  const [interactions, setInteractions] = useState<QaInteraction[]>(INITIAL_QA_INTERACTIONS);
  const [forms, setForms] = useState<QaScoringForm[]>(INITIAL_QA_FORMS);
  const [samples, setSamples] = useState<QaCriterion[]>(INITIAL_SAMPLE_CRITERIA);
  const [notifications, setNotifications] = useState<QaNotification[]>(INITIAL_QA_NOTIFICATIONS);
  const [notifOpen, setNotifOpen] = useState(false);

  // Detail drilldown
  const [detailId, setDetailId] = useState<string | null>(null);

  // Inbound & Outbound list tabs
  const [ibTab, setIbTab] = useState<'new' | 'assigned'>('new');
  const [obTab, setObTab] = useState<'new' | 'assigned'>('new');
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  // Filters (Inbound)
  const [ibDateRange, setIbDateRange] = useState('01/11/2026 - 15/12/2026');
  const [ibChannel, setIbChannel] = useState<'all' | QaChannel>('all');
  const [ibCode, setIbCode] = useState('');
  const [ibSender, setIbSender] = useState('');
  const [ibUnit, setIbUnit] = useState('all');
  const [ibAgent, setIbAgent] = useState('all');
  const [ibWorkcode, setIbWorkcode] = useState('all');
  const [ibDurMin, setIbDurMin] = useState('');
  const [ibDurMax, setIbDurMax] = useState('');
  const [ibEmail, setIbEmail] = useState('');
  const [ibMailbox, setIbMailbox] = useState('all');
  const [ibEvalStatus, setIbEvalStatus] = useState<'all' | QaEvalStatus>('all');
  const [ibResult, setIbResult] = useState<'all' | QaResult>('all');
  const [ibRebuttal, setIbRebuttal] = useState<'all' | 'yes' | 'no'>('all');
  const [ibQa, setIbQa] = useState('all');

  // Filters (Outbound)
  const [obDateRange, setObDateRange] = useState('01/11/2026 - 15/12/2026');
  const [obCampaign, setObCampaign] = useState('all');
  const [obUcid, setObUcid] = useState('');
  const [obPhone, setObPhone] = useState('');
  const [obUnit, setObUnit] = useState('all');
  const [obAgent, setObAgent] = useState('all');
  const [obCallStatus, setObCallStatus] = useState('all');
  const [obCallResult, setObCallResult] = useState('all');
  const [obEvalStatus, setObEvalStatus] = useState<'all' | QaEvalStatus>('all');
  const [obResult, setObResult] = useState<'all' | QaResult>('all');
  const [obRebuttal, setObRebuttal] = useState<'all' | 'yes' | 'no'>('all');
  const [obQa, setObQa] = useState('all');

  // Forms management state
  const [formSearchName, setFormSearchName] = useState('');
  const [formSearchStatus, setFormSearchStatus] = useState<'all' | 'Đang áp dụng' | 'Nháp'>(
    'all'
  );
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  // Sample criteria management state
  const [sampleName, setSampleName] = useState('');
  const [sampleType, setSampleType] = useState<'all' | QaCriterionType>('all');
  const [sampleDeductMode, setSampleDeductMode] = useState<'all' | QaDeductMode>('all');

  // Modals
  const [popup, setPopup] = useState<QaPopupState | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [formModalState, setFormModalState] = useState<{
    mode: 'create' | 'edit';
    form?: QaScoringForm;
  } | null>(null);
  const [groupModalState, setGroupModalState] = useState<{
    mode: 'create' | 'edit';
    groupId?: string;
    name?: string;
  } | null>(null);
  const [criterionModalState, setCriterionModalState] = useState<{
    target: 'form' | 'sample';
    mode: 'create' | 'edit';
    groupId?: string;
    criterion?: QaCriterion;
  } | null>(null);
  const [addSampleModalOpen, setAddSampleModalOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const activeDetail = useMemo(
    () => interactions.find((i) => i.id === detailId) ?? null,
    [interactions, detailId]
  );

  // Filtered Inbound Rows
  const ibRows = useMemo(() => {
    return interactions.filter((item) => {
      if (item.direction !== 'IB') return false;
      if (ibTab === 'new' && item.evalStatus !== 'Chưa phân công') return false;
      if (ibTab === 'assigned' && item.evalStatus === 'Chưa phân công') return false;
      if (ibChannel !== 'all' && item.channel !== ibChannel) return false;
      if (ibCode.trim() && !item.code.toLowerCase().includes(ibCode.trim().toLowerCase())) {
        return false;
      }
      if (
        ibSender.trim() &&
        !item.senderOrPhone.toLowerCase().includes(ibSender.trim().toLowerCase())
      ) {
        return false;
      }
      if (ibUnit !== 'all' && item.agentUnit !== ibUnit) return false;
      if (ibAgent !== 'all' && item.agent !== ibAgent) return false;
      if (ibWorkcode !== 'all' && item.workcode !== ibWorkcode) return false;
      if (ibDurMin.trim() && (item.durationSec ?? -1) < Number(ibDurMin)) return false;
      if (ibDurMax.trim() && (item.durationSec ?? 999999) > Number(ibDurMax)) return false;
      if (
        ibEmail.trim() &&
        (item.channel !== 'Email' ||
          !item.senderOrPhone.toLowerCase().includes(ibEmail.trim().toLowerCase()))
      ) {
        return false;
      }
      if (ibMailbox !== 'all' && item.mailbox !== ibMailbox) return false;
      if (ibTab === 'assigned') {
        if (ibEvalStatus !== 'all' && item.evalStatus !== ibEvalStatus) return false;
        if (ibResult !== 'all' && item.result !== ibResult) return false;
        if (ibRebuttal === 'yes' && !item.hasRebuttal) return false;
        if (ibRebuttal === 'no' && item.hasRebuttal) return false;
        if (role !== 'agent' && ibQa !== 'all' && item.qaAssignee !== ibQa) return false;
      }
      return true;
    });
  }, [
    interactions,
    ibTab,
    ibChannel,
    ibCode,
    ibSender,
    ibUnit,
    ibAgent,
    ibWorkcode,
    ibDurMin,
    ibDurMax,
    ibEmail,
    ibMailbox,
    ibEvalStatus,
    ibResult,
    ibRebuttal,
    ibQa,
    role,
  ]);

  // Filtered Outbound Rows
  const obRows = useMemo(() => {
    return interactions.filter((item) => {
      if (item.direction !== 'OB') return false;
      if (obTab === 'new' && item.evalStatus !== 'Chưa phân công') return false;
      if (obTab === 'assigned' && item.evalStatus === 'Chưa phân công') return false;
      if (obCampaign !== 'all' && item.campaign !== obCampaign) return false;
      if (obUcid.trim() && !item.code.toLowerCase().includes(obUcid.trim().toLowerCase())) {
        return false;
      }
      if (
        obPhone.trim() &&
        !item.senderOrPhone.toLowerCase().includes(obPhone.trim().toLowerCase())
      ) {
        return false;
      }
      if (obUnit !== 'all' && item.agentUnit !== obUnit) return false;
      if (obAgent !== 'all' && item.agent !== obAgent) return false;
      if (obCallStatus !== 'all' && item.callStatus !== obCallStatus) return false;
      if (obCallResult !== 'all' && item.callResult !== obCallResult) return false;
      if (obTab === 'assigned') {
        if (obEvalStatus !== 'all' && item.evalStatus !== obEvalStatus) return false;
        if (obResult !== 'all' && item.result !== obResult) return false;
        if (obRebuttal === 'yes' && !item.hasRebuttal) return false;
        if (obRebuttal === 'no' && item.hasRebuttal) return false;
        if (role !== 'agent' && obQa !== 'all' && item.qaAssignee !== obQa) return false;
      }
      return true;
    });
  }, [
    interactions,
    obTab,
    obCampaign,
    obUcid,
    obPhone,
    obUnit,
    obAgent,
    obCallStatus,
    obCallResult,
    obEvalStatus,
    obResult,
    obRebuttal,
    obQa,
    role,
  ]);

  // Actions: Nhận chấm, Phân công, Duyệt, Từ chối
  const handleClaim = () => {
    if (selectedRowIds.length === 0) {
      setPopup({
        variant: 'warning',
        title: 'Thông báo',
        message: 'Vui lòng chọn tương tác để tiếp tục thao tác.',
        confirmLabel: 'Vâng',
      });
      return;
    }
    const now = getNowTimestamp();
    setInteractions((prev) =>
      prev.map((item) =>
        selectedRowIds.includes(item.id)
          ? {
              ...item,
              evalStatus: 'Đã phân công',
              qaAssignee: currentUser,
              qaUnit: item.direction === 'IB' ? 'Inbound - QLCL 1' : 'Outbound - QLCL',
              assignedBy: currentUser,
              assignedAt: now,
              draft: undefined,
            }
          : item
      )
    );
    setSelectedRowIds([]);
    onNotify?.('Nhận thành công.');
  };

  const handleOpenAssign = (isReassign: boolean) => {
    if (selectedRowIds.length === 0) {
      setPopup({
        variant: 'warning',
        title: 'Thông báo',
        message: 'Vui lòng chọn tương tác để tiếp tục thao tác.',
        confirmLabel: 'Vâng',
      });
      return;
    }
    if (isReassign) {
      const hasInvalid = interactions
        .filter((i) => selectedRowIds.includes(i.id))
        .some((i) => i.evalStatus === 'Đã chấm' || i.evalStatus === 'Chờ duyệt');
      if (hasInvalid) {
        setPopup({
          variant: 'error',
          title: 'Không thể phân công lại',
          message: 'Chỉ phân công lại được đánh giá chưa chấm.',
          confirmLabel: 'Vâng',
        });
        return;
      }
    }
    setAssignModalOpen(true);
  };

  const handleAssignSave = (selectedQas: string[]) => {
    if (selectedQas.length === 0) {
      setPopup({
        variant: 'warning',
        title: 'Cảnh báo',
        message: 'Vui lòng chọn ít nhất một QM.',
        confirmLabel: 'Vâng',
      });
      return;
    }
    const sorted = QA_AGENTS.filter((a) => selectedQas.includes(a.username)).sort(
      (a, b) => a.pendingCount - b.pendingCount
    );
    const now = getNowTimestamp();
    let idx = 0;
    setInteractions((prev) =>
      prev.map((item) => {
        if (!selectedRowIds.includes(item.id)) return item;
        const target = sorted[idx % sorted.length];
        idx += 1;
        return {
          ...item,
          evalStatus: 'Đã phân công',
          qaAssignee: target.username,
          qaUnit: target.unit,
          assignedBy: currentUser,
          assignedAt: now,
          draft: undefined,
        };
      })
    );
    setAssignModalOpen(false);
    setSelectedRowIds([]);
    onNotify?.('Lưu thành công.');
  };

  const handleBatchApprove = () => {
    if (selectedRowIds.length === 0) {
      setPopup({
        variant: 'warning',
        title: 'Thông báo',
        message: 'Vui lòng chọn tương tác để tiếp tục thao tác.',
        confirmLabel: 'Vâng',
      });
      return;
    }
    const invalid = interactions
      .filter((i) => selectedRowIds.includes(i.id))
      .some((i) => i.evalStatus !== 'Chờ duyệt');
    if (invalid) {
      setPopup({
        variant: 'warning',
        title: 'Không thể duyệt',
        message: 'Tồn tại tương tác có trạng thái không hợp lệ, vui lòng kiểm tra lại',
        confirmLabel: 'Đóng',
      });
      return;
    }
    setInteractions((prev) =>
      prev.map((item) =>
        selectedRowIds.includes(item.id)
          ? {
              ...item,
              evalStatus: 'Đã chấm',
              history: item.history.map((h, i) =>
                i === item.history.length - 1 ? { ...h, approvalResult: 'Đã duyệt' } : h
              ),
            }
          : item
      )
    );
    setSelectedRowIds([]);
    onNotify?.('Duyệt thành công.');
  };

  const handleBatchRejectClick = () => {
    if (selectedRowIds.length === 0) {
      setPopup({
        variant: 'warning',
        title: 'Thông báo',
        message: 'Vui lòng chọn tương tác để tiếp tục thao tác.',
        confirmLabel: 'Vâng',
      });
      return;
    }
    const invalid = interactions
      .filter((i) => selectedRowIds.includes(i.id))
      .some((i) => i.evalStatus !== 'Chờ duyệt');
    if (invalid) {
      setPopup({
        variant: 'warning',
        title: 'Không thể từ chối',
        message: 'Tồn tại tương tác có trạng thái không hợp lệ, vui lòng kiểm tra lại',
        confirmLabel: 'Đóng',
      });
      return;
    }
    setRejectModalOpen(true);
  };

  const handleBatchRejectConfirm = (reason: string) => {
    setInteractions((prev) =>
      prev.map((item) =>
        selectedRowIds.includes(item.id)
          ? {
              ...item,
              evalStatus: 'Chấm lại',
              rejectReason: reason,
              history: item.history.map((h, i) =>
                i === item.history.length - 1
                  ? { ...h, approvalResult: 'Từ chối', rejectReason: reason }
                  : h
              ),
            }
          : item
      )
    );
    setRejectModalOpen(false);
    setSelectedRowIds([]);
    onNotify?.('Từ chối thành công.');
  };

  // Filtered Forms & Active Form Detail
  const filteredForms = useMemo(() => {
    return forms.filter((f) => {
      if (
        formSearchName.trim() &&
        !f.name.toLowerCase().includes(formSearchName.trim().toLowerCase())
      ) {
        return false;
      }
      if (formSearchStatus !== 'all' && f.status !== formSearchStatus) return false;
      return true;
    });
  }, [forms, formSearchName, formSearchStatus]);

  const selectedForm = useMemo(
    () => forms.find((f) => f.id === selectedFormId) ?? null,
    [forms, selectedFormId]
  );

  // Filtered Sample Criteria
  const filteredSamples = useMemo(() => {
    return samples.filter((s) => {
      if (
        sampleName.trim() &&
        !s.name.toLowerCase().includes(sampleName.trim().toLowerCase())
      ) {
        return false;
      }
      if (sampleType !== 'all' && s.type !== sampleType) return false;
      if (sampleDeductMode !== 'all' && s.deductMode !== sampleDeductMode) return false;
      return true;
    });
  }, [samples, sampleName, sampleType, sampleDeductMode]);

  // If viewing detail screen
  if (activeDetail) {
    return (
      <QaInteractionDetail
        interaction={activeDetail}
        forms={forms}
        role={role}
        currentUser={currentUser}
        onBack={() => setDetailId(null)}
        onUpdateInteraction={(updated) =>
          setInteractions((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
        }
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden">
      {/* Header strip with Notification Bell (BUC-05) */}
      <div className="flex shrink-0 items-center justify-between rounded-xl border border-[#DCE4EB] bg-white px-4 py-2 shadow-2xs">
        <div className="flex items-center gap-2 text-[13px] font-bold text-[#152836]">
          <span className="h-2 w-2 rounded-full bg-[#F05A28]" />
          <span>
            {section === 'inbound'
              ? 'QM Inbound · Tương tác & đánh giá'
              : section === 'outbound'
              ? 'QM Outbound · Cuộc gọi & đánh giá'
              : section === 'forms'
              ? 'QM Cấu hình chung · Form chấm điểm'
              : 'QM Cấu hình chung · Tiêu chí mẫu'}
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((p) => !p)}
            aria-label="Cảnh báo QM"
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE4EB] bg-white text-[#173240] hover:bg-[#FAFBFD]"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 z-40 mt-2 w-[360px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-[#EEF2F6] px-3.5 py-2.5 text-[12px]">
                <span className="font-bold text-[#152836]">Cảnh báo phân hệ QM</span>
                <button
                  type="button"
                  onClick={() =>
                    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                  }
                  className="font-semibold text-[#F05A28] hover:underline"
                >
                  Đánh dấu đã đọc
                </button>
              </div>
              <div className="max-h-72 divide-y divide-[#F1F5F9] overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setNotifications((prev) =>
                        prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x))
                      );
                      setNotifOpen(false);
                      if (n.interactionId) setDetailId(n.interactionId);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left hover:bg-[#FAFBFD] ${
                      !n.isRead ? 'bg-[#FFF9F6]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#F05A28]">{n.code}</span>
                      <span className="text-slate-400">{n.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#152836]">
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-slate-600">{n.message}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 1: QA INBOUND */}
      {section === 'inbound' && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
          {/* Search Conditions */}
          <div className="shrink-0 rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
            <h3 className="mb-3 text-[12px] font-bold tracking-wide text-[#F05A28] uppercase">
              ĐIỀU KIỆN TÌM KIẾM
            </h3>
            <div className="grid grid-cols-1 gap-3 text-[12.5px] sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Ngày tương tác</label>
                <input
                  type="text"
                  value={ibDateRange}
                  onChange={(e) => setIbDateRange(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Kênh tiếp nhận</label>
                <select
                  value={ibChannel}
                  onChange={(e) => setIbChannel(e.target.value as 'all' | QaChannel)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Điện thoại">Điện thoại</option>
                  <option value="Chat">Chat</option>
                  <option value="Email">Email</option>
                  <option value="Gọi lại">Gọi lại</option>
                  <option value="App to call">App to call</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Mã tương tác</label>
                <input
                  type="text"
                  value={ibCode}
                  onChange={(e) => setIbCode(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">SĐT / người gửi</label>
                <input
                  type="text"
                  value={ibSender}
                  onChange={(e) => setIbSender(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Đơn vị agent</label>
                <select
                  value={ibUnit}
                  onChange={(e) => setIbUnit(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Inbound - VCB_Hà Nội">Inbound - VCB_Hà Nội</option>
                  <option value="Inbound - VCB_TP Hồ Chí Minh">Inbound - VCB_TP Hồ Chí Minh</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Agent</label>
                <select
                  value={ibAgent}
                  onChange={(e) => setIbAgent(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Lê Nhật Linh">Lê Nhật Linh</option>
                  <option value="Phạm Minh Châu">Phạm Minh Châu</option>
                  <option value="Nguyễn Thu Hà">Nguyễn Thu Hà</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Loại yêu cầu</label>
                <select
                  value={ibWorkcode}
                  onChange={(e) => setIbWorkcode(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Thẻ > Xử lý nghiệp vụ > Khóa Thẻ">Khóa Thẻ</option>
                  <option value="Khiếu nại > Khiếu nại dịch vụ">Khiếu nại dịch vụ</option>
                  <option value="Tra soát > Tra soát giao dịch">Tra soát giao dịch</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">
                  Thời lượng (giây)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    placeholder="Từ"
                    value={ibDurMin}
                    onChange={(e) => setIbDurMin(e.target.value)}
                    className="h-8 w-1/2 rounded-md border border-[#CBD5E1] px-2"
                  />
                  <input
                    type="number"
                    placeholder="Đến"
                    value={ibDurMax}
                    onChange={(e) => setIbDurMax(e.target.value)}
                    className="h-8 w-1/2 rounded-md border border-[#CBD5E1] px-2"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Email gửi</label>
                <input
                  type="text"
                  value={ibEmail}
                  onChange={(e) => setIbEmail(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Hộp thư nhận</label>
                <select
                  value={ibMailbox}
                  onChange={(e) => setIbMailbox(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="cskh@vietcombank.com.vn">cskh@vietcombank.com.vn</option>
                </select>
              </div>

              {ibTab === 'assigned' && (
                <>
                  <div>
                    <label className="mb-1 block font-semibold text-[#173240]">Trạng thái</label>
                    <select
                      value={ibEvalStatus}
                      onChange={(e) =>
                        setIbEvalStatus(e.target.value as 'all' | QaEvalStatus)
                      }
                      className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                    >
                      <option value="all">Tất cả</option>
                      <option value="Đã phân công">Đã phân công</option>
                      <option value="Nháp">Nháp</option>
                      <option value="Chờ duyệt">Chờ duyệt</option>
                      <option value="Đã chấm">Đã chấm</option>
                      <option value="Chấm lại">Chấm lại</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#173240]">Kết quả</label>
                    <select
                      value={ibResult}
                      onChange={(e) => setIbResult(e.target.value as 'all' | QaResult)}
                      className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                    >
                      <option value="all">Tất cả</option>
                      <option value="Đạt">Đạt</option>
                      <option value="Không đạt">Không đạt</option>
                      <option value="Rất tệ">Rất tệ</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#173240]">Phản biện</label>
                    <select
                      value={ibRebuttal}
                      onChange={(e) =>
                        setIbRebuttal(e.target.value as 'all' | 'yes' | 'no')
                      }
                      className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                    >
                      <option value="all">Tất cả</option>
                      <option value="no">Không có</option>
                      <option value="yes">Có</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#173240]">QM chấm</label>
                    <select
                      disabled={role === 'agent'}
                      value={ibQa}
                      onChange={(e) => setIbQa(e.target.value)}
                      className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2 disabled:bg-slate-100"
                    >
                      <option value="all">Tất cả</option>
                      {QA_AGENTS.map((a) => (
                        <option key={a.username} value={a.username}>
                          {a.username}
                        </option>
                      ))}
                      <option value={currentUser}>{currentUser}</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#F05A28] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                <Search size={14} />
                Tìm kiếm
              </button>
              <button
                type="button"
                onClick={() => {
                  setIbChannel('all');
                  setIbCode('');
                  setIbSender('');
                  setIbUnit('all');
                  setIbAgent('all');
                  setIbWorkcode('all');
                  setIbDurMin('');
                  setIbDurMax('');
                  setIbEmail('');
                  setIbMailbox('all');
                  setIbEvalStatus('all');
                  setIbResult('all');
                  setIbRebuttal('all');
                  setIbQa('all');
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE4EB] bg-white px-3.5 text-[12.5px] font-semibold text-[#173240] hover:bg-slate-50"
              >
                <RotateCcw size={14} />
                Làm mới
              </button>
            </div>
          </div>

          {/* Results Card */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xs">
            <div className="flex items-center gap-6 border-b border-[#EEF2F6] px-4 pt-2.5">
              <button
                type="button"
                onClick={() => {
                  setIbTab('new');
                  setSelectedRowIds([]);
                }}
                className={`border-b-2 pb-2 text-[13px] font-bold ${
                  ibTab === 'new'
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Tương tác
              </button>
              <button
                type="button"
                onClick={() => {
                  setIbTab('assigned');
                  setSelectedRowIds([]);
                }}
                className={`border-b-2 pb-2 text-[13px] font-bold ${
                  ibTab === 'assigned'
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Đánh giá
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <div>
                <h4 className="text-[12px] font-bold text-[#F05A28] uppercase">
                  {ibTab === 'new' ? 'DANH SÁCH TƯƠNG TÁC CHỜ PHÂN CÔNG' : 'DANH SÁCH ĐÁNH GIÁ'}
                </h4>
                <p className="text-[12px] text-slate-500">
                  Total: <strong className="text-[#152836]">{ibRows.length}</strong> record(s)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {ibTab === 'assigned' && role === 'sup' && (
                  <>
                    <button
                      type="button"
                      onClick={handleBatchApprove}
                      className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                    >
                      Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={handleBatchRejectClick}
                      className="h-8 rounded-md bg-[#D94A1A] px-3 text-[12px] font-semibold text-white hover:bg-red-700"
                    >
                      Từ chối
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleClaim}
                  className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                >
                  Nhận chấm
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAssign(ibTab === 'assigned')}
                  className="h-8 rounded-md bg-[#D94A1A] px-3 text-[12px] font-semibold text-white hover:bg-red-700"
                >
                  {ibTab === 'new' ? 'Phân công' : 'Phân công lại'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto border-t border-[#EEF2F6]">
              <table className="w-full min-w-[1100px] border-collapse text-left text-[12.5px]">
                <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                  <tr className="border-b border-[#E2E8EE]">
                    <th className="w-9 px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={
                          ibRows.length > 0 &&
                          ibRows.every((r) => selectedRowIds.includes(r.id))
                        }
                        onChange={(e) =>
                          setSelectedRowIds(
                            e.target.checked ? ibRows.map((r) => r.id) : []
                          )
                        }
                        className="h-3.5 w-3.5 accent-[#F05A28]"
                      />
                    </th>
                    <th className="px-2 py-2.5 font-semibold">Actions</th>
                    <th className="px-3 py-2.5 font-semibold">Kênh tiếp nhận</th>
                    <th className="px-3 py-2.5 font-semibold">Mã tương tác</th>
                    <th className="px-3 py-2.5 font-semibold">Ngày tương tác</th>
                    {ibTab === 'assigned' ? (
                      <>
                        <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                        <th className="px-3 py-2.5 font-semibold">Kết quả</th>
                        <th className="px-3 py-2.5 font-semibold">Điểm</th>
                        <th className="px-3 py-2.5 font-semibold">Ngày chấm</th>
                        <th className="px-3 py-2.5 font-semibold">Phản biện</th>
                        <th className="px-3 py-2.5 font-semibold">QM chấm</th>
                        <th className="px-3 py-2.5 font-semibold">Đơn vị</th>
                        <th className="px-3 py-2.5 font-semibold">Người phân công</th>
                      </>
                    ) : (
                      <>
                        <th className="px-3 py-2.5 font-semibold">SĐT / người gửi</th>
                        <th className="px-3 py-2.5 font-semibold">Thời lượng (giây)</th>
                        <th className="px-3 py-2.5 font-semibold">Đơn vị agent</th>
                        <th className="px-3 py-2.5 font-semibold">Agent</th>
                        <th className="px-3 py-2.5 font-semibold">Loại yêu cầu</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {ibRows.length === 0 ? (
                    <tr>
                      <td colSpan={13} className="py-10 text-center text-slate-400">
                        Không có dữ liệu trong bảng
                      </td>
                    </tr>
                  ) : (
                    ibRows.map((r) => (
                      <tr key={r.id} className="hover:bg-[#FAFBFD]">
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selectedRowIds.includes(r.id)}
                            onChange={(e) =>
                              setSelectedRowIds((prev) =>
                                e.target.checked
                                  ? [...prev, r.id]
                                  : prev.filter((id) => id !== r.id)
                              )
                            }
                            className="h-3.5 w-3.5 accent-[#F05A28]"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <button
                            type="button"
                            onClick={() => setDetailId(r.id)}
                            title="Xem chi tiết"
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#F05A28]"
                          >
                            <Info size={15} />
                          </button>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">{r.channel}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailId(r.id)}
                            className="font-semibold text-[#F05A28] hover:underline"
                          >
                            {r.code}
                          </button>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-slate-600">{r.date}</td>
                        {ibTab === 'assigned' ? (
                          <>
                            <td className="px-3 py-2">
                              <EvalStatusBadge status={r.evalStatus} />
                            </td>
                            <td className="px-3 py-2">
                              <ResultBadge result={r.result} />
                            </td>
                            <td className="px-3 py-2 font-semibold">
                              {r.score !== undefined ? r.score : ''}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-slate-600">
                              {r.scoredAt ?? ''}
                            </td>
                            <td className="px-3 py-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  r.hasRebuttal
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {r.hasRebuttal ? 'Có' : 'Không có'}
                              </span>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {role === 'agent' ? '' : r.qaAssignee ?? ''}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-slate-600">
                              {r.qaUnit ?? ''}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {role === 'agent' ? '' : r.assignedBy ?? ''}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-3 py-2">{r.senderOrPhone}</td>
                            <td className="px-3 py-2">{r.durationSec ?? ''}</td>
                            <td className="px-3 py-2 whitespace-nowrap">{r.agentUnit}</td>
                            <td className="px-3 py-2 whitespace-nowrap">{r.agent}</td>
                            <td className="px-3 py-2 text-slate-600">{r.workcode ?? ''}</td>
                          </>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: QA OUTBOUND */}
      {section === 'outbound' && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
          <div className="shrink-0 rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
            <h3 className="mb-3 text-[12px] font-bold tracking-wide text-[#F05A28] uppercase">
              ĐIỀU KIỆN TÌM KIẾM
            </h3>
            <div className="grid grid-cols-1 gap-3 text-[12.5px] sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Ngày tương tác</label>
                <input
                  type="text"
                  value={obDateRange}
                  onChange={(e) => setObDateRange(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Chiến dịch</label>
                <select
                  value={obCampaign}
                  onChange={(e) => setObCampaign(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Pro01 Hien">Pro01 Hien</option>
                  <option value="Pro02 Nhắc nợ">Pro02 Nhắc nợ</option>
                  <option value="Collection_NhacNo_The">Collection_NhacNo_The</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">UCID</label>
                <input
                  type="text"
                  value={obUcid}
                  onChange={(e) => setObUcid(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Số điện thoại</label>
                <input
                  type="text"
                  value={obPhone}
                  onChange={(e) => setObPhone(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Đơn vị agent</label>
                <select
                  value={obUnit}
                  onChange={(e) => setObUnit(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Outbound - VCC Miền Nam">Outbound - VCC Miền Nam</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Agent</label>
                <select
                  value={obAgent}
                  onChange={(e) => setObAgent(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Nguyễn Mai Hiên">Nguyễn Mai Hiên</option>
                  <option value="Lê Lệ Thắm">Lê Lệ Thắm</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Trạng thái gọi</label>
                <select
                  value={obCallStatus}
                  onChange={(e) => setObCallStatus(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Connected">Connected</option>
                  <option value="Tham">Tham</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Kết quả gọi</label>
                <select
                  value={obCallResult}
                  onChange={(e) => setObCallResult(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Hứa thanh toán">Hứa thanh toán</option>
                  <option value="Hẹn gọi lại">Hẹn gọi lại</option>
                  <option value="Không nghe máy">Không nghe máy</option>
                </select>
              </div>

              {obTab === 'assigned' && (
                <>
                  <div>
                    <label className="mb-1 block font-semibold text-[#173240]">Trạng thái</label>
                    <select
                      value={obEvalStatus}
                      onChange={(e) =>
                        setObEvalStatus(e.target.value as 'all' | QaEvalStatus)
                      }
                      className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                    >
                      <option value="all">Tất cả</option>
                      <option value="Đã phân công">Đã phân công</option>
                      <option value="Nháp">Nháp</option>
                      <option value="Chờ duyệt">Chờ duyệt</option>
                      <option value="Đã chấm">Đã chấm</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#173240]">QM chấm</label>
                    <select
                      disabled={role === 'agent'}
                      value={obQa}
                      onChange={(e) => setObQa(e.target.value)}
                      className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2 disabled:bg-slate-100"
                    >
                      <option value="all">Tất cả</option>
                      {QA_AGENTS.map((a) => (
                        <option key={a.username} value={a.username}>
                          {a.username}
                        </option>
                      ))}
                      <option value={currentUser}>{currentUser}</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#F05A28] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                <Search size={14} />
                Tìm kiếm
              </button>
              <button
                type="button"
                onClick={() => {
                  setObCampaign('all');
                  setObUcid('');
                  setObPhone('');
                  setObUnit('all');
                  setObAgent('all');
                  setObCallStatus('all');
                  setObCallResult('all');
                  setObEvalStatus('all');
                  setObResult('all');
                  setObRebuttal('all');
                  setObQa('all');
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE4EB] bg-white px-3.5 text-[12.5px] font-semibold text-[#173240] hover:bg-slate-50"
              >
                <RotateCcw size={14} />
                Làm mới
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xs">
            <div className="flex items-center gap-6 border-b border-[#EEF2F6] px-4 pt-2.5">
              <button
                type="button"
                onClick={() => {
                  setObTab('new');
                  setSelectedRowIds([]);
                }}
                className={`border-b-2 pb-2 text-[13px] font-bold ${
                  obTab === 'new'
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Cuộc gọi
              </button>
              <button
                type="button"
                onClick={() => {
                  setObTab('assigned');
                  setSelectedRowIds([]);
                }}
                className={`border-b-2 pb-2 text-[13px] font-bold ${
                  obTab === 'assigned'
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Đánh giá
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <div>
                <h4 className="text-[12px] font-bold text-[#F05A28] uppercase">
                  {obTab === 'new' ? 'DANH SÁCH CUỘC GỌI CHƯA PHÂN CÔNG' : 'DANH SÁCH ĐÁNH GIÁ'}
                </h4>
                <p className="text-[12px] text-slate-500">
                  Total: <strong className="text-[#152836]">{obRows.length}</strong> record(s)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {obTab === 'assigned' && role === 'sup' && (
                  <>
                    <button
                      type="button"
                      onClick={handleBatchApprove}
                      className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                    >
                      Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={handleBatchRejectClick}
                      className="h-8 rounded-md bg-[#D94A1A] px-3 text-[12px] font-semibold text-white hover:bg-red-700"
                    >
                      Từ chối
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleClaim}
                  className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                >
                  Nhận chấm
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAssign(obTab === 'assigned')}
                  className="h-8 rounded-md bg-[#D94A1A] px-3 text-[12px] font-semibold text-white hover:bg-red-700"
                >
                  {obTab === 'new' ? 'Phân công' : 'Phân công lại'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto border-t border-[#EEF2F6]">
              <table className="w-full min-w-[1100px] border-collapse text-left text-[12.5px]">
                <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                  <tr className="border-b border-[#E2E8EE]">
                    <th className="w-9 px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={
                          obRows.length > 0 &&
                          obRows.every((r) => selectedRowIds.includes(r.id))
                        }
                        onChange={(e) =>
                          setSelectedRowIds(
                            e.target.checked ? obRows.map((r) => r.id) : []
                          )
                        }
                        className="h-3.5 w-3.5 accent-[#F05A28]"
                      />
                    </th>
                    <th className="px-2 py-2.5 font-semibold">Actions</th>
                    <th className="px-3 py-2.5 font-semibold">UCID</th>
                    <th className="px-3 py-2.5 font-semibold">Ngày tương tác</th>
                    <th className="px-3 py-2.5 font-semibold">Chiến dịch</th>
                    {obTab === 'assigned' ? (
                      <>
                        <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                        <th className="px-3 py-2.5 font-semibold">Kết quả</th>
                        <th className="px-3 py-2.5 font-semibold">Điểm</th>
                        <th className="px-3 py-2.5 font-semibold">Ngày chấm</th>
                        <th className="px-3 py-2.5 font-semibold">Phản biện</th>
                        <th className="px-3 py-2.5 font-semibold">QM chấm</th>
                        <th className="px-3 py-2.5 font-semibold">Đơn vị</th>
                      </>
                    ) : (
                      <>
                        <th className="px-3 py-2.5 font-semibold">Số điện thoại</th>
                        <th className="px-3 py-2.5 font-semibold">Khách hàng</th>
                        <th className="px-3 py-2.5 font-semibold">Agent</th>
                        <th className="px-3 py-2.5 font-semibold">Đơn vị agent</th>
                        <th className="px-3 py-2.5 font-semibold">Thời lượng</th>
                        <th className="px-3 py-2.5 font-semibold">Trạng thái gọi</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {obRows.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-10 text-center text-slate-400">
                        Không có dữ liệu trong bảng
                      </td>
                    </tr>
                  ) : (
                    obRows.map((r) => (
                      <tr key={r.id} className="hover:bg-[#FAFBFD]">
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selectedRowIds.includes(r.id)}
                            onChange={(e) =>
                              setSelectedRowIds((prev) =>
                                e.target.checked
                                  ? [...prev, r.id]
                                  : prev.filter((id) => id !== r.id)
                              )
                            }
                            className="h-3.5 w-3.5 accent-[#F05A28]"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <button
                            type="button"
                            onClick={() => setDetailId(r.id)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#F05A28]"
                          >
                            <Info size={15} />
                          </button>
                        </td>
                        <td className="px-3 py-2 font-mono text-[12px]">
                          <button
                            type="button"
                            onClick={() => setDetailId(r.id)}
                            className="font-semibold text-[#F05A28] hover:underline"
                          >
                            {r.code}
                          </button>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-slate-600">{r.date}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{r.campaign}</td>
                        {obTab === 'assigned' ? (
                          <>
                            <td className="px-3 py-2">
                              <EvalStatusBadge status={r.evalStatus} />
                            </td>
                            <td className="px-3 py-2">
                              <ResultBadge result={r.result} />
                            </td>
                            <td className="px-3 py-2 font-semibold">
                              {r.score !== undefined ? r.score : ''}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-slate-600">
                              {r.scoredAt ?? ''}
                            </td>
                            <td className="px-3 py-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  r.hasRebuttal
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {r.hasRebuttal ? 'Có' : 'Không có'}
                              </span>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {role === 'agent' ? '' : r.qaAssignee ?? ''}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-slate-600">
                              {r.qaUnit ?? ''}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-3 py-2">{r.senderOrPhone}</td>
                            <td className="px-3 py-2 whitespace-nowrap">{r.customerName}</td>
                            <td className="px-3 py-2 whitespace-nowrap">{r.agent}</td>
                            <td className="px-3 py-2 whitespace-nowrap">{r.agentUnit}</td>
                            <td className="px-3 py-2">{r.durationLabel}</td>
                            <td className="px-3 py-2 whitespace-nowrap">{r.callStatus}</td>
                          </>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: FORM CHẤM ĐIỂM (BUC-03) */}
      {section === 'forms' && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-12">
          {/* Left: Filter + Form List */}
          <div className="flex min-h-0 flex-col gap-3 overflow-hidden lg:col-span-5">
            <div className="shrink-0 rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
              <h3 className="mb-3 text-[12px] font-bold text-[#F05A28] uppercase">
                ĐIỀU KIỆN TÌM KIẾM
              </h3>
              <div className="grid grid-cols-2 gap-3 text-[12.5px]">
                <div>
                  <label className="mb-1 block font-semibold text-[#173240]">Tên</label>
                  <input
                    type="text"
                    value={formSearchName}
                    onChange={(e) => setFormSearchName(e.target.value)}
                    className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#173240]">Trạng thái</label>
                  <select
                    value={formSearchStatus}
                    onChange={(e) =>
                      setFormSearchStatus(
                        e.target.value as 'all' | 'Đang áp dụng' | 'Nháp'
                      )
                    }
                    className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                  >
                    <option value="all">Tất cả</option>
                    <option value="Đang áp dụng">Đang áp dụng</option>
                    <option value="Nháp">Nháp</option>
                  </select>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormSearchName('');
                    setFormSearchStatus('all');
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#DCE4EB] bg-white px-3 text-[12px] font-semibold text-[#173240] hover:bg-slate-50"
                >
                  <RotateCcw size={13} />
                  Làm mới
                </button>
                <button
                  type="button"
                  onClick={() => setFormModalState({ mode: 'create' })}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                >
                  <Plus size={14} />
                  Thêm form
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xs">
              <div className="border-b border-[#EEF2F6] px-4 py-2.5">
                <h3 className="text-[12px] font-bold text-[#F05A28] uppercase">
                  DANH SÁCH FORM
                </h3>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                    <tr className="border-b border-[#E2E8EE]">
                      <th className="px-3 py-2 font-semibold">Actions</th>
                      <th className="px-3 py-2 font-semibold">Tên</th>
                      <th className="px-3 py-2 font-semibold">Trạng thái</th>
                      <th className="px-3 py-2 font-semibold">Chiều</th>
                      <th className="px-3 py-2 font-semibold">Ngày tạo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F6]">
                    {filteredForms.map((f) => (
                      <tr
                        key={f.id}
                        className={`cursor-pointer hover:bg-[#FAFBFD] ${
                          selectedFormId === f.id ? 'bg-[#FFF5F0]' : ''
                        }`}
                        onClick={() => {
                          setSelectedFormId(f.id);
                          setSelectedGroupId(null);
                        }}
                      >
                        <td className="px-3 py-2">
                          <Info size={15} className="text-slate-500" />
                        </td>
                        <td className="px-3 py-2 font-semibold text-[#152836]">{f.name}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              f.status === 'Đang áp dụng'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {f.status === 'Đang áp dụng' && <Check size={11} />}
                            {f.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">{f.direction}</td>
                        <td className="px-3 py-2 whitespace-nowrap text-slate-500">
                          {f.createdAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-[#EEF2F6] px-4 py-2 text-[12px] text-slate-500">
                Total: <strong>{filteredForms.length}</strong> record(s)
              </div>
            </div>
          </div>

          {/* Right: Form Detail + Groups & Criteria */}
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto lg:col-span-7">
            <div className="rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-2.5">
                <h3 className="text-[12px] font-bold text-[#F05A28] uppercase">
                  CHI TIẾT FORM
                </h3>
                {selectedForm && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormModalState({ mode: 'edit', form: selectedForm })
                      }
                      className="h-7 rounded border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-semibold text-[#173240] hover:bg-slate-50"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForms((prev) =>
                          prev.map((f) =>
                            f.id === selectedForm.id
                              ? {
                                  ...f,
                                  status:
                                    f.status === 'Đang áp dụng' ? 'Nháp' : 'Đang áp dụng',
                                }
                              : f
                          )
                        );
                        onNotify?.(
                          selectedForm.status === 'Đang áp dụng'
                            ? 'Đã ngừng áp dụng form.'
                            : 'Đã áp dụng form.'
                        );
                      }}
                      className="h-7 rounded border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-semibold text-[#173240] hover:bg-slate-50"
                    >
                      {selectedForm.status === 'Đang áp dụng' ? 'Ngừng áp dụng' : 'Áp dụng'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPopup({
                          variant: 'confirm',
                          title: 'Bạn có chắc không ?',
                          message: `Xoá "${selectedForm.name}" cùng toàn bộ nội dung bên trong?`,
                          confirmLabel: 'Đồng ý',
                          cancelLabel: 'Hủy bỏ',
                          onConfirm: () => {
                            setForms((prev) =>
                              prev.filter((f) => f.id !== selectedForm.id)
                            );
                            setSelectedFormId(null);
                            setPopup(null);
                            onNotify?.('Đã xóa form.');
                          },
                        })
                      }
                      className="h-7 rounded border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      Xoá
                    </button>
                  </div>
                )}
              </div>

              {!selectedForm ? (
                <p className="py-8 text-center text-[13px] text-slate-400">
                  Chọn một form ở danh sách bên trái để xem chi tiết.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-y-1.5 text-[12.5px]">
                  <span className="text-slate-500">Tên</span>
                  <span className="font-semibold text-[#152836]">{selectedForm.name}</span>
                  <span className="text-slate-500">Trạng thái</span>
                  <span className="font-semibold text-[#152836]">{selectedForm.status}</span>
                  <span className="text-slate-500">Điểm chuẩn</span>
                  <span className="font-semibold text-[#152836]">
                    {selectedForm.passScore}
                  </span>
                  <span className="text-slate-500">Điểm ngưỡng Rất tệ</span>
                  <span className="font-semibold text-[#152836]">
                    {selectedForm.veryBadThreshold ?? '—'}
                  </span>
                  <span className="text-slate-500">Chiều</span>
                  <span className="font-semibold text-[#152836]">
                    {selectedForm.direction}
                  </span>
                  <span className="text-slate-500">Kênh áp dụng</span>
                  <span className="font-semibold text-[#152836]">
                    {selectedForm.channel || 'Tất cả'}
                  </span>
                  <span className="text-slate-500">Mô tả</span>
                  <span className="text-[#152836]">{selectedForm.description || '—'}</span>
                </div>
              )}
            </div>

            {selectedForm && (
              <div className="flex-1 rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
                <h3 className="text-[12px] font-bold text-[#F05A28] uppercase">
                  NHÓM VÀ TIÊU CHÍ
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGroupModalState({ mode: 'create' })}
                    className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                  >
                    Thêm nhóm
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCriterionModalState({
                        target: 'form',
                        mode: 'create',
                        groupId: selectedGroupId ?? selectedForm.groups[0]?.id,
                      })
                    }
                    className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                  >
                    Thêm tiêu chí
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddSampleModalOpen(true)}
                    className="h-8 rounded-md bg-[#F05A28] px-3 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
                  >
                    Thêm từ tiêu chí mẫu
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {selectedForm.groups.length === 0 ? (
                    <p className="py-6 text-center text-[12.5px] text-slate-400">
                      Form chưa có nhóm tiêu chí nào.
                    </p>
                  ) : (
                    selectedForm.groups.map((g, gIdx) => {
                      const isCollapsed = !!collapsedGroups[g.id];
                      const maxDeduct = g.criteria.reduce(
                        (s, c) =>
                          s +
                          (c.type === 'Điểm trừ'
                            ? c.deductMode === 'Trừ cố định'
                              ? c.fixedDeduct ?? 0
                              : c.maxScore ?? 0
                            : 0),
                        0
                      );
                      const maxAdd = g.criteria.reduce(
                        (s, c) => s + (c.type === 'Điểm cộng' ? c.maxScore ?? 0 : 0),
                        0
                      );

                      return (
                        <div
                          key={g.id}
                          className="rounded-lg border border-[#E2E8EE] bg-[#FAFBFD]"
                        >
                          <div
                            onClick={() => setSelectedGroupId(g.id)}
                            className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-[12.5px] ${
                              selectedGroupId === g.id ? 'bg-[#FFF4EE]' : ''
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCollapsedGroups((p) => ({ ...p, [g.id]: !p[g.id] }));
                                }}
                                className="flex h-4 w-4 items-center justify-center rounded border border-slate-300 bg-white text-[11px] font-bold text-slate-600"
                              >
                                {isCollapsed ? '+' : '−'}
                              </button>
                              {isCollapsed ? (
                                <Folder size={15} className="text-amber-500" />
                              ) : (
                                <FolderOpen size={15} className="text-amber-500" />
                              )}
                              <span className="font-bold text-[#152836]">{g.name}</span>
                              <span className="text-[11.5px] text-slate-500">
                                — Điểm trừ tối đa: {maxDeduct}
                                {maxAdd > 0 ? ` · Điểm cộng tối đa: ${maxAdd}` : ''}
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-1 text-slate-500">
                              <button
                                type="button"
                                title="Thêm tiêu chí vào nhóm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCriterionModalState({
                                    target: 'form',
                                    mode: 'create',
                                    groupId: g.id,
                                  });
                                }}
                                className="rounded p-1 hover:bg-white hover:text-[#F05A28]"
                              >
                                <Plus size={13} />
                              </button>
                              <button
                                type="button"
                                title="Sửa nhóm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setGroupModalState({
                                    mode: 'edit',
                                    groupId: g.id,
                                    name: g.name,
                                  });
                                }}
                                className="rounded p-1 hover:bg-white hover:text-[#173240]"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={gIdx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setForms((prev) =>
                                    prev.map((f) => {
                                      if (f.id !== selectedForm.id) return f;
                                      const arr = [...f.groups];
                                      [arr[gIdx - 1], arr[gIdx]] = [arr[gIdx], arr[gIdx - 1]];
                                      return { ...f, groups: arr };
                                    })
                                  );
                                }}
                                className="rounded p-1 disabled:opacity-30"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={gIdx === selectedForm.groups.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setForms((prev) =>
                                    prev.map((f) => {
                                      if (f.id !== selectedForm.id) return f;
                                      const arr = [...f.groups];
                                      [arr[gIdx], arr[gIdx + 1]] = [arr[gIdx + 1], arr[gIdx]];
                                      return { ...f, groups: arr };
                                    })
                                  );
                                }}
                                className="rounded p-1 disabled:opacity-30"
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                title="Xoá nhóm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPopup({
                                    variant: 'confirm',
                                    title: 'Bạn có chắc không ?',
                                    message: `Xoá "${g.name}" cùng toàn bộ nội dung bên trong?`,
                                    confirmLabel: 'Đồng ý',
                                    cancelLabel: 'Hủy bỏ',
                                    onConfirm: () => {
                                      setForms((prev) =>
                                        prev.map((f) =>
                                          f.id === selectedForm.id
                                            ? {
                                                ...f,
                                                groups: f.groups.filter((x) => x.id !== g.id),
                                              }
                                            : f
                                        )
                                      );
                                      setPopup(null);
                                    },
                                  });
                                }}
                                className="rounded p-1 hover:bg-white hover:text-red-600"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          {!isCollapsed && (
                            <div className="divide-y divide-[#EEF2F6] border-t border-[#E2E8EE] bg-white pl-8">
                              {g.criteria.map((c, cIdx) => (
                                <div
                                  key={c.id}
                                  className="flex items-center justify-between gap-2 px-3 py-2 text-[12px]"
                                >
                                  <div className="min-w-0">
                                    <span className="font-medium text-[#152836]">
                                      {c.name}
                                    </span>
                                    <span className="ml-1.5 text-slate-500">
                                      — {c.type} ·{' '}
                                      {c.type === 'Điểm cộng'
                                        ? `${c.minScore ?? 0} – ${c.maxScore ?? 0}`
                                        : c.deductMode === 'Trừ cố định'
                                        ? `Trừ cố định ${c.fixedDeduct ?? 0}`
                                        : `Trừ trong khoảng ${c.minScore ?? 0} – ${
                                            c.maxScore ?? 0
                                          }`}
                                      {c.required ? ' · Bắt buộc' : ''}
                                    </span>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-1 text-slate-400">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCriterionModalState({
                                          target: 'form',
                                          mode: 'edit',
                                          groupId: g.id,
                                          criterion: c,
                                        })
                                      }
                                      className="rounded p-1 hover:bg-slate-100 hover:text-[#173240]"
                                    >
                                      <Edit3 size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={cIdx === 0}
                                      onClick={() =>
                                        setForms((prev) =>
                                          prev.map((f) => {
                                            if (f.id !== selectedForm.id) return f;
                                            return {
                                              ...f,
                                              groups: f.groups.map((grp) => {
                                                if (grp.id !== g.id) return grp;
                                                const arr = [...grp.criteria];
                                                [arr[cIdx - 1], arr[cIdx]] = [
                                                  arr[cIdx],
                                                  arr[cIdx - 1],
                                                ];
                                                return { ...grp, criteria: arr };
                                              }),
                                            };
                                          })
                                        )
                                      }
                                      className="rounded p-1 disabled:opacity-30"
                                    >
                                      <ArrowUp size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={cIdx === g.criteria.length - 1}
                                      onClick={() =>
                                        setForms((prev) =>
                                          prev.map((f) => {
                                            if (f.id !== selectedForm.id) return f;
                                            return {
                                              ...f,
                                              groups: f.groups.map((grp) => {
                                                if (grp.id !== g.id) return grp;
                                                const arr = [...grp.criteria];
                                                [arr[cIdx], arr[cIdx + 1]] = [
                                                  arr[cIdx + 1],
                                                  arr[cIdx],
                                                ];
                                                return { ...grp, criteria: arr };
                                              }),
                                            };
                                          })
                                        )
                                      }
                                      className="rounded p-1 disabled:opacity-30"
                                    >
                                      <ArrowDown size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setForms((prev) =>
                                          prev.map((f) => {
                                            if (f.id !== selectedForm.id) return f;
                                            return {
                                              ...f,
                                              groups: f.groups.map((grp) =>
                                                grp.id === g.id
                                                  ? {
                                                      ...grp,
                                                      criteria: grp.criteria.filter(
                                                        (x) => x.id !== c.id
                                                      ),
                                                    }
                                                  : grp
                                              ),
                                            };
                                          })
                                        )
                                      }
                                      className="rounded p-1 hover:bg-red-50 hover:text-red-600"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: TIÊU CHÍ MẪU (SUC-04.2) */}
      {section === 'sample-criteria' && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
          <div className="shrink-0 rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
            <h3 className="mb-3 text-[12px] font-bold text-[#F05A28] uppercase">
              ĐIỀU KIỆN TÌM KIẾM
            </h3>
            <div className="grid grid-cols-1 gap-3 text-[12.5px] sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Tên</label>
                <input
                  type="text"
                  value={sampleName}
                  onChange={(e) => setSampleName(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#CBD5E1] px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Loại tiêu chí</label>
                <select
                  value={sampleType}
                  onChange={(e) =>
                    setSampleType(e.target.value as 'all' | QaCriterionType)
                  }
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Điểm trừ">Điểm trừ</option>
                  <option value="Điểm cộng">Điểm cộng</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">Kiểu điểm trừ</label>
                <select
                  value={sampleDeductMode}
                  onChange={(e) =>
                    setSampleDeductMode(e.target.value as 'all' | QaDeductMode)
                  }
                  className="h-8 w-full rounded-md border border-[#CBD5E1] bg-white px-2"
                >
                  <option value="all">Tất cả</option>
                  <option value="Trừ cố định">Trừ cố định</option>
                  <option value="Trừ trong khoảng">Trừ trong khoảng</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#F05A28] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                <Search size={14} />
                Tìm kiếm
              </button>
              <button
                type="button"
                onClick={() => {
                  setSampleName('');
                  setSampleType('all');
                  setSampleDeductMode('all');
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE4EB] bg-white px-3.5 text-[12.5px] font-semibold text-[#173240] hover:bg-slate-50"
              >
                <RotateCcw size={14} />
                Làm mới
              </button>
              <button
                type="button"
                onClick={() =>
                  setCriterionModalState({ target: 'sample', mode: 'create' })
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#F05A28] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                <Plus size={14} />
                Thêm mới
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xs">
            <div className="border-b border-[#EEF2F6] px-4 py-2.5">
              <h3 className="text-[12px] font-bold text-[#F05A28] uppercase">
                DANH SÁCH TIÊU CHÍ MẪU
              </h3>
              <p className="text-[12px] text-slate-500">
                Total: <strong className="text-[#152836]">{filteredSamples.length}</strong>{' '}
                record(s)
              </p>
            </div>
            <div className="flex-1 overflow-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-[12.5px]">
                <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                  <tr className="border-b border-[#E2E8EE]">
                    <th className="w-20 px-3 py-2.5 font-semibold">Thao tác</th>
                    <th className="px-3 py-2.5 font-semibold">Tên</th>
                    <th className="px-3 py-2.5 font-semibold">Loại tiêu chí</th>
                    <th className="px-3 py-2.5 font-semibold">Kiểu điểm trừ</th>
                    <th className="px-3 py-2.5 font-semibold">Điểm trừ</th>
                    <th className="px-3 py-2.5 font-semibold">Điểm tối thiểu</th>
                    <th className="px-3 py-2.5 font-semibold">Điểm tối đa</th>
                    <th className="px-3 py-2.5 font-semibold">Bắt buộc</th>
                    <th className="px-3 py-2.5 font-semibold">Có đào tạo</th>
                    <th className="px-3 py-2.5 font-semibold">Ngày tạo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {filteredSamples.map((s) => (
                    <tr key={s.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <button
                            type="button"
                            onClick={() =>
                              setCriterionModalState({
                                target: 'sample',
                                mode: 'edit',
                                criterion: s,
                              })
                            }
                            className="rounded p-1 hover:bg-slate-100 hover:text-[#173240]"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPopup({
                                variant: 'confirm',
                                title: 'Bạn có chắc không ?',
                                message: `Bạn có chắc muốn xoá "${s.name}"?`,
                                confirmLabel: 'Đồng ý',
                                cancelLabel: 'Hủy bỏ',
                                onConfirm: () => {
                                  setSamples((prev) => prev.filter((x) => x.id !== s.id));
                                  setPopup(null);
                                  onNotify?.('Xóa thành công.');
                                },
                              })
                            }
                            className="rounded p-1 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-[#152836]">{s.name}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            s.type === 'Điểm trừ'
                              ? 'bg-[#FFF4EE] text-[#D45B27]'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {s.type}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{s.deductMode ?? ''}</td>
                      <td className="px-3 py-2.5">{s.fixedDeduct ?? ''}</td>
                      <td className="px-3 py-2.5">{s.minScore ?? ''}</td>
                      <td className="px-3 py-2.5">{s.maxScore ?? ''}</td>
                      <td className="px-3 py-2.5">{s.required ? 'Có' : 'Không'}</td>
                      <td className="px-3 py-2.5">{s.hasTraining ? 'Có' : 'Không'}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-500">
                        {s.createdAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {popup && <QaStatusPopup popup={popup} onClose={() => setPopup(null)} />}
      {assignModalOpen && (
        <AssignQaModal
          agents={QA_AGENTS}
          onSave={handleAssignSave}
          onClose={() => setAssignModalOpen(false)}
        />
      )}
      {rejectModalOpen && (
        <RejectEvalModal
          onConfirm={handleBatchRejectConfirm}
          onClose={() => setRejectModalOpen(false)}
        />
      )}
      {formModalState && (
        <QaFormModal
          mode={formModalState.mode}
          initial={formModalState.form}
          existingNames={forms.map((f) => f.name)}
          onSave={(data) => {
            if (formModalState.mode === 'create') {
              const newForm: QaScoringForm = {
                id: `form-${Date.now()}`,
                ...data,
                status: 'Nháp',
                createdAt: getNowTimestamp().slice(0, 16),
                groups: [],
              };
              setForms((prev) => [newForm, ...prev]);
              setSelectedFormId(newForm.id);
              onNotify?.('Đã tạo form mới.');
            } else if (formModalState.form) {
              setForms((prev) =>
                prev.map((f) =>
                  f.id === formModalState.form?.id ? { ...f, ...data } : f
                )
              );
              onNotify?.('Đã cập nhật form.');
            }
            setFormModalState(null);
          }}
          onClose={() => setFormModalState(null)}
        />
      )}
      {groupModalState && selectedForm && (
        <QaGroupModal
          mode={groupModalState.mode}
          initialName={groupModalState.name}
          onSave={(name) => {
            if (groupModalState.mode === 'create') {
              const newGroup = { id: `g-${Date.now()}`, name, criteria: [] };
              setForms((prev) =>
                prev.map((f) =>
                  f.id === selectedForm.id
                    ? { ...f, groups: [...f.groups, newGroup] }
                    : f
                )
              );
              onNotify?.('Đã thêm nhóm.');
            } else if (groupModalState.groupId) {
              setForms((prev) =>
                prev.map((f) =>
                  f.id === selectedForm.id
                    ? {
                        ...f,
                        groups: f.groups.map((g) =>
                          g.id === groupModalState.groupId ? { ...g, name } : g
                        ),
                      }
                    : f
                )
              );
              onNotify?.('Đã cập nhật nhóm.');
            }
            setGroupModalState(null);
          }}
          onClose={() => setGroupModalState(null)}
        />
      )}
      {criterionModalState && (
        <QaCriterionModal
          title={
            criterionModalState.target === 'sample'
              ? criterionModalState.mode === 'create'
                ? 'Thêm tiêu chí mẫu'
                : 'Sửa tiêu chí mẫu'
              : criterionModalState.mode === 'create'
              ? 'Thêm tiêu chí'
              : 'Sửa tiêu chí'
          }
          initial={criterionModalState.criterion}
          onSave={(data) => {
            if (criterionModalState.target === 'sample') {
              if (criterionModalState.mode === 'create') {
                setSamples((prev) => [
                  { id: `sc-${Date.now()}`, ...data, createdAt: getNowTimestamp() },
                  ...prev,
                ]);
                onNotify?.('Lưu thành công.');
              } else if (criterionModalState.criterion) {
                setSamples((prev) =>
                  prev.map((s) =>
                    s.id === criterionModalState.criterion?.id ? { ...s, ...data } : s
                  )
                );
                onNotify?.('Lưu thành công.');
              }
            } else if (selectedForm && criterionModalState.groupId) {
              if (criterionModalState.mode === 'create') {
                const newC: QaCriterion = { id: `c-${Date.now()}`, ...data };
                setForms((prev) =>
                  prev.map((f) =>
                    f.id === selectedForm.id
                      ? {
                          ...f,
                          groups: f.groups.map((g) =>
                            g.id === criterionModalState.groupId
                              ? { ...g, criteria: [...g.criteria, newC] }
                              : g
                          ),
                        }
                      : f
                  )
                );
                onNotify?.('Đã thêm tiêu chí.');
              } else if (criterionModalState.criterion) {
                setForms((prev) =>
                  prev.map((f) =>
                    f.id === selectedForm.id
                      ? {
                          ...f,
                          groups: f.groups.map((g) =>
                            g.id === criterionModalState.groupId
                              ? {
                                  ...g,
                                  criteria: g.criteria.map((c) =>
                                    c.id === criterionModalState.criterion?.id
                                      ? { ...c, ...data }
                                      : c
                                  ),
                                }
                              : g
                          ),
                        }
                      : f
                  )
                );
                onNotify?.('Đã cập nhật tiêu chí.');
              }
            }
            setCriterionModalState(null);
          }}
          onClose={() => setCriterionModalState(null)}
        />
      )}
      {addSampleModalOpen && selectedForm && (
        <AddFromSampleModal
          samples={samples}
          onSave={(sample) => {
            const targetGroupId = selectedGroupId ?? selectedForm.groups[0]?.id;
            if (!targetGroupId) {
              onNotify?.('Vui lòng tạo ít nhất 1 nhóm trước khi thêm tiêu chí.');
              setAddSampleModalOpen(false);
              return;
            }
            const cloned: QaCriterion = {
              ...sample,
              id: `c-${Date.now()}`,
            };
            setForms((prev) =>
              prev.map((f) =>
                f.id === selectedForm.id
                  ? {
                      ...f,
                      groups: f.groups.map((g) =>
                        g.id === targetGroupId
                          ? { ...g, criteria: [...g.criteria, cloned] }
                          : g
                      ),
                    }
                  : f
              )
            );
            setAddSampleModalOpen(false);
            onNotify?.('Đã thêm tiêu chí từ tiêu chí mẫu.');
          }}
          onClose={() => setAddSampleModalOpen(false)}
        />
      )}
    </div>
  );
};
