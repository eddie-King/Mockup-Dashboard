import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import type { ChatRole } from '../data/chatSessionsData';
import type {
  QaCriterion,
  QaCriterionScore,
  QaInteraction,
  QaResult,
  QaScoringAttempt,
  QaScoringForm,
} from '../data/qaModuleData';
import {
  QaStatusPopup,
  RejectEvalModal,
  ScoringAttemptDetailModal,
  type QaPopupState,
} from './QaModals';

interface QaInteractionDetailProps {
  interaction: QaInteraction;
  forms: QaScoringForm[];
  role: ChatRole;
  currentUser: string;
  onBack: () => void;
  onUpdateInteraction: (updated: QaInteraction) => void;
  onNotify?: (msg: string) => void;
}

const WAVEFORM_HEIGHTS = [
  14, 24, 18, 34, 20, 12, 28, 38, 16, 22, 32, 14, 26, 40, 22, 15, 30, 18, 25, 36, 12, 28, 19,
  33, 24, 14, 29, 35, 16, 22, 38, 20, 13, 27, 31, 18, 24, 36, 15, 21, 29, 12, 26, 33, 18, 22,
  14, 28,
];

function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getNowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/2026 ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

export const QaInteractionDetail: React.FC<QaInteractionDetailProps> = ({
  interaction,
  forms,
  role,
  currentUser,
  onBack,
  onUpdateInteraction,
  onNotify,
}) => {
  const [leftTab, setLeftTab] = useState<'interaction' | 'scoring-info'>('interaction');
  const [rightTab, setRightTab] = useState<'scoring' | 'history' | 'discussion'>('scoring');

  // Audio player state
  const totalAudioSec = interaction.durationSec ?? 75;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState('1x');

  // Notes state
  const [noteInput, setNoteInput] = useState('');
  const [attachTimestamp, setAttachTimestamp] = useState(true);

  // Discussion state
  const [rebuttalInput, setRebuttalInput] = useState('');

  // Matching forms
  const eligibleForms = useMemo(() => {
    const dirLabel = interaction.direction === 'IB' ? 'Inbound (IB)' : 'Outbound (OB)';
    const exact = forms.filter(
      (f) =>
        f.status === 'Đang áp dụng' &&
        f.direction === dirLabel &&
        (!f.channel || f.channel === interaction.channel)
    );
    if (exact.length > 0) return exact;
    return forms.filter((f) => f.status === 'Đang áp dụng');
  }, [forms, interaction.direction, interaction.channel]);

  const initialFormId =
    interaction.draft?.formId ??
    interaction.history[interaction.history.length - 1]?.formId ??
    eligibleForms[0]?.id ??
    forms[0]?.id ??
    '';

  const [selectedFormId, setSelectedFormId] = useState<string>(initialFormId);
  const activeForm = useMemo(
    () => forms.find((f) => f.id === selectedFormId) ?? eligibleForms[0] ?? forms[0],
    [forms, eligibleForms, selectedFormId]
  );

  // Criterion values state
  const [values, setValues] = useState<
    Record<string, { violated: boolean; scoreInput: string }>
  >(() => interaction.draft?.values ?? {});
  const [generalComment, setGeneralComment] = useState(
    interaction.draft?.generalComment ??
      interaction.history[interaction.history.length - 1]?.generalComment ??
      ''
  );

  // Modals
  const [popup, setPopup] = useState<QaPopupState | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [detailAttempt, setDetailAttempt] = useState<QaScoringAttempt | null>(null);

  // Audio playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const speedNum = parseFloat(playbackSpeed.replace('x', '')) || 1;
    const interval = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= totalAudioSec) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, Math.round(1000 / speedNum));
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackSpeed, totalAudioSec]);

  const isScoredReadOnly =
    interaction.evalStatus === 'Đã chấm' || interaction.evalStatus === 'Chờ duyệt';
  const canScore =
    !isScoredReadOnly &&
    (interaction.evalStatus === 'Đã phân công' ||
      interaction.evalStatus === 'Nháp' ||
      interaction.evalStatus === 'Chấm lại');
  const canApprove = interaction.evalStatus === 'Chờ duyệt' && role === 'sup';

  // Compute live score
  const scoreSummary = useMemo(() => {
    if (!activeForm) {
      return { totalDeduct: 0, totalAdd: 0, totalScore: 100, result: 'Đạt' as QaResult, hasViolation: false };
    }
    let totalDeduct = 0;
    let totalAdd = 0;
    let hasViolation = false;

    for (const group of activeForm.groups) {
      for (const c of group.criteria) {
        const st = values[c.id];
        if (c.type === 'Điểm cộng') {
          const val = parseFloat(st?.scoreInput ?? '');
          if (!Number.isNaN(val) && val >= (c.minScore ?? 0) && val <= (c.maxScore ?? 0)) {
            totalAdd += val;
          }
        } else if (st?.violated) {
          hasViolation = true;
          if (c.deductMode === 'Trừ cố định') {
            totalDeduct += c.fixedDeduct ?? 0;
          } else {
            const val = parseFloat(st.scoreInput ?? '');
            if (!Number.isNaN(val) && val >= (c.minScore ?? 0) && val <= (c.maxScore ?? 0)) {
              totalDeduct += val;
            }
          }
        }
      }
    }

    const totalScore = Math.max(0, 100 - totalDeduct + totalAdd);
    let result: QaResult = 'Đạt';
    if (
      activeForm.veryBadThreshold !== undefined &&
      totalScore < activeForm.veryBadThreshold
    ) {
      result = 'Rất tệ';
    } else if (totalScore < activeForm.passScore) {
      result = 'Không đạt';
    }
    return { totalDeduct, totalAdd, totalScore, result, hasViolation };
  }, [activeForm, values]);

  const handleAddNote = () => {
    if (!noteInput.trim()) {
      setPopup({
        variant: 'warning',
        title: 'Không thể thêm ghi chú',
        message: 'Vui lòng nhập ghi chú',
        confirmLabel: 'Đóng',
      });
      return;
    }
    const newNote = {
      id: `n-${Date.now()}`,
      timeSec: interaction.channel === 'Điện thoại' && attachTimestamp ? currentSec : undefined,
      content: noteInput.trim(),
      author: currentUser,
      createdAt: getNowTimestamp(),
    };
    const updated: QaInteraction = {
      ...interaction,
      notes: [newNote, ...interaction.notes],
    };
    onUpdateInteraction(updated);
    // BR09: Auto-append note to generalComment if still editable
    if (canScore) {
      setGeneralComment((prev) =>
        prev.trim() ? `${prev.trim()}\n${noteInput.trim()}` : noteInput.trim()
      );
    }
    setNoteInput('');
    onNotify?.('Đã thêm ghi chú.');
  };

  const handleCriterionViolationChange = (c: QaCriterion, violated: boolean) => {
    setValues((prev) => ({
      ...prev,
      [c.id]: { violated, scoreInput: prev[c.id]?.scoreInput ?? '' },
    }));
    if (violated) {
      setGeneralComment((prev) =>
        prev.includes(c.name)
          ? prev
          : prev.trim()
          ? `${prev.trim()}\nVi phạm: ${c.name}`
          : `Vi phạm: ${c.name}`
      );
    }
  };

  const validateNumericRanges = (): string | null => {
    if (!activeForm) return null;
    for (const g of activeForm.groups) {
      for (const c of g.criteria) {
        const st = values[c.id];
        if (c.type === 'Điểm cộng') {
          if (st?.scoreInput?.trim()) {
            const val = Number(st.scoreInput);
            if (
              Number.isNaN(val) ||
              val < (c.minScore ?? 0) ||
              val > (c.maxScore ?? 0)
            ) {
              return `Điểm của tiêu chí "${c.name}" phải trong khoảng ${c.minScore ?? 0} – ${
                c.maxScore ?? 0
              }`;
            }
          }
        } else if (st?.violated && c.deductMode === 'Trừ trong khoảng') {
          if (!st.scoreInput?.trim()) {
            return `Vui lòng nhập điểm trừ của tiêu chí "${c.name}"`;
          }
          const val = Number(st.scoreInput);
          if (
            Number.isNaN(val) ||
            val < (c.minScore ?? 0) ||
            val > (c.maxScore ?? 0)
          ) {
            return `Điểm của tiêu chí "${c.name}" phải trong khoảng ${c.minScore ?? 0} – ${
              c.maxScore ?? 0
            }`;
          }
        }
      }
    }
    return null;
  };

  const handleSaveDraft = () => {
    const rangeErr = validateNumericRanges();
    if (rangeErr) {
      setPopup({
        variant: 'warning',
        title: 'Không thể lưu nháp',
        message: rangeErr,
        confirmLabel: 'Đóng',
      });
      return;
    }
    const now = getNowTimestamp().slice(0, 16);
    onUpdateInteraction({
      ...interaction,
      evalStatus: 'Nháp',
      draft: {
        formId: activeForm?.id ?? '',
        savedAt: now,
        generalComment,
        values,
      },
    });
    setPopup({
      variant: 'success',
      title: 'Thành công',
      message: 'Lưu nháp thành công.',
      confirmLabel: 'Đóng',
    });
  };

  const handleSaveFinalClick = () => {
    const rangeErr = validateNumericRanges();
    if (rangeErr) {
      setPopup({
        variant: 'warning',
        title: 'Không thể lưu',
        message: rangeErr,
        confirmLabel: 'Đóng',
      });
      return;
    }
    if (scoreSummary.hasViolation && !generalComment.trim()) {
      setPopup({
        variant: 'warning',
        title: 'Không thể lưu',
        message: 'Vui lòng nhập Nhận xét chung',
        confirmLabel: 'Đóng',
      });
      return;
    }
    setPopup({
      variant: 'confirm',
      title: 'Bạn có chắc không ?',
      message: 'Lưu kết quả chấm? Sau khi lưu không sửa được.',
      confirmLabel: 'Đồng ý',
      cancelLabel: 'Hủy bỏ',
      onConfirm: () => {
        setPopup(null);
        commitFinalScore();
      },
    });
  };

  const commitFinalScore = () => {
    if (!activeForm) return;
    const now = getNowTimestamp();
    const items: QaCriterionScore[] = [];
    for (const g of activeForm.groups) {
      for (const c of g.criteria) {
        const st = values[c.id];
        if (c.type === 'Điểm cộng') {
          const val = parseFloat(st?.scoreInput ?? '') || 0;
          items.push({
            criterionId: c.id,
            criterionName: c.name,
            type: c.type,
            score: val,
          });
        } else if (st?.violated) {
          const val =
            c.deductMode === 'Trừ cố định'
              ? c.fixedDeduct ?? 0
              : parseFloat(st.scoreInput ?? '') || 0;
          items.push({
            criterionId: c.id,
            criterionName: c.name,
            type: c.type,
            violated: true,
            deductLabel:
              c.deductMode === 'Trừ cố định' ? `Vi phạm (−${val})` : 'Vi phạm',
            score: val,
          });
        } else {
          items.push({
            criterionId: c.id,
            criterionName: c.name,
            type: c.type,
            violated: false,
            deductLabel: 'Không vi phạm',
            score: 0,
          });
        }
      }
    }

    const attempt: QaScoringAttempt = {
      attempt: interaction.history.length + 1,
      scoredAt: now,
      scorer: currentUser,
      formId: activeForm.id,
      formName: activeForm.name,
      result: scoreSummary.result,
      score: scoreSummary.totalScore,
      generalComment: generalComment.trim(),
      items,
    };

    const nextStatus = scoreSummary.result === 'Rất tệ' ? 'Chờ duyệt' : 'Đã chấm';
    onUpdateInteraction({
      ...interaction,
      evalStatus: nextStatus,
      result: scoreSummary.result,
      score: scoreSummary.totalScore,
      scoredAt: now,
      qaAssignee: interaction.qaAssignee ?? currentUser,
      draft: undefined,
      history: [...interaction.history, attempt],
    });
    onNotify?.(
      nextStatus === 'Chờ duyệt'
        ? 'Đã lưu và gửi duyệt kết quả chấm (Rất tệ).'
        : 'Đã lưu kết quả chấm điểm.'
    );
  };

  const handleSendRebuttal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rebuttalInput.trim()) {
      setPopup({
        variant: 'warning',
        title: 'Không thể gửi',
        message: 'Vui lòng nhập nội dung phản biện',
        confirmLabel: 'Đóng',
      });
      return;
    }
    const newItem = {
      id: `d-${Date.now()}`,
      username: currentUser,
      roleLabel: role === 'sup' ? 'LĐP' : 'QM',
      createdAt: getNowTimestamp(),
      content: rebuttalInput.trim(),
    };
    onUpdateInteraction({
      ...interaction,
      hasRebuttal: true,
      discussions: [...interaction.discussions, newItem],
    });
    setRebuttalInput('');
    onNotify?.('Đã gửi phản biện.');
  };

  const handleApprove = () => {
    const updatedHistory = interaction.history.map((h, idx) =>
      idx === interaction.history.length - 1
        ? { ...h, approvalResult: 'Đã duyệt' as const }
        : h
    );
    onUpdateInteraction({
      ...interaction,
      evalStatus: 'Đã chấm',
      history: updatedHistory,
    });
    onNotify?.('Duyệt thành công.');
  };

  const handleRejectConfirm = (reason: string) => {
    const updatedHistory = interaction.history.map((h, idx) =>
      idx === interaction.history.length - 1
        ? { ...h, approvalResult: 'Từ chối' as const, rejectReason: reason }
        : h
    );
    onUpdateInteraction({
      ...interaction,
      evalStatus: 'Chấm lại',
      rejectReason: reason,
      history: updatedHistory,
    });
    setRejectModalOpen(false);
    onNotify?.('Từ chối thành công.');
  };

  const latestAttempt = interaction.history[interaction.history.length - 1];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Breadcrumb */}
      <div className="mb-2.5 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-1.5 text-[12.5px] text-slate-500">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 font-semibold text-[#173240] hover:text-[#F05A28]"
          >
            <ArrowLeft size={14} />
            {interaction.direction === 'IB'
              ? 'Tương tác & đánh giá'
              : 'Cuộc gọi & đánh giá'}
          </button>
          <ChevronRight size={14} />
          <span className="font-semibold text-[#152836]">Chi tiết tương tác</span>
        </div>
        <span className="font-mono text-[12px] font-semibold text-slate-500">
          {interaction.code}
        </span>
      </div>

      {/* 2-Column Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        {/* LEFT COLUMN: Info + Content + Notes */}
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5 lg:col-span-5">
          {/* Card 1: Thông tin tương tác / Thông tin chấm điểm */}
          <div className="rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-5 border-b border-[#EEF2F6]">
              <button
                type="button"
                onClick={() => setLeftTab('interaction')}
                className={`border-b-2 pb-2 text-[13px] font-bold transition-colors ${
                  leftTab === 'interaction'
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600 hover:text-[#173240]'
                }`}
              >
                Thông tin tương tác
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('scoring-info')}
                className={`border-b-2 pb-2 text-[13px] font-bold transition-colors ${
                  leftTab === 'scoring-info'
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600 hover:text-[#173240]'
                }`}
              >
                Thông tin chấm điểm
              </button>
            </div>

            {leftTab === 'interaction' ? (
              interaction.direction === 'IB' ? (
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12.5px]">
                  <div>
                    <p className="text-[11.5px] text-slate-400">Kênh tiếp nhận</p>
                    <p className="font-semibold text-[#152836]">{interaction.channel}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Mã tương tác</p>
                    <p className="font-semibold text-[#F05A28]">{interaction.code}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Ngày tương tác</p>
                    <p className="font-medium text-[#152836]">{interaction.date}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">SĐT / người gửi</p>
                    <p className="truncate font-medium text-[#152836]">
                      {interaction.senderOrPhone}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Agent</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.agent} ({interaction.agentUsername})
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Đơn vị agent</p>
                    <p className="font-medium text-[#152836]">{interaction.agentUnit}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Loại yêu cầu</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.workcode ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Thời lượng (giây)</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.durationSec ?? '—'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12.5px]">
                  <div>
                    <p className="text-[11.5px] text-slate-400">UCID</p>
                    <p className="truncate font-mono text-[12px] font-semibold text-[#152836]">
                      {interaction.code}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Ngày tương tác</p>
                    <p className="font-medium text-[#152836]">{interaction.date}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Chiến dịch</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.campaign ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Số điện thoại</p>
                    <p className="font-medium text-[#152836]">{interaction.senderOrPhone}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Khách hàng</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.customerName ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Agent</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.agent} ({interaction.agentUsername})
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Đơn vị agent</p>
                    <p className="font-medium text-[#152836]">{interaction.agentUnit}</p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Thời lượng (giây)</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.durationLabel ?? interaction.durationSec ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Trạng thái gọi</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.callStatus ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Kết quả gọi</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.callResult ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Nguyên nhân</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.callReason ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11.5px] text-slate-400">Lần gọi / Gọi lại</p>
                    <p className="font-medium text-[#152836]">
                      {interaction.callAttempt ?? 1} · {interaction.isCallback ?? 'Không'}
                    </p>
                  </div>
                </div>
              )
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12.5px]">
                <div>
                  <p className="text-[11.5px] text-slate-400">Trạng thái</p>
                  <p className="font-semibold text-[#152836]">{interaction.evalStatus}</p>
                </div>
                <div>
                  <p className="text-[11.5px] text-slate-400">QM chấm</p>
                  <p className="font-semibold text-[#152836]">
                    {role === 'agent' ? '—' : interaction.qaAssignee ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-slate-400">Ngày phân công</p>
                  <p className="font-medium text-[#152836]">
                    {interaction.assignedAt ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-slate-400">Kết quả</p>
                  <p className="font-semibold text-[#152836]">{interaction.result ?? '—'}</p>
                </div>
                <div>
                  <p className="text-[11.5px] text-slate-400">Điểm</p>
                  <p className="font-semibold text-[#152836]">
                    {interaction.score !== undefined ? interaction.score : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-slate-400">Ngày chấm</p>
                  <p className="font-medium text-[#152836]">
                    {interaction.scoredAt ?? '—'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Nội dung tương tác */}
          <div className="rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
            <h3 className="text-[12px] font-bold tracking-wide text-[#F05A28] uppercase">
              NỘI DUNG TƯƠNG TÁC
            </h3>

            {interaction.channel === 'Điện thoại' && (
              <div className="mt-2">
                <p className="mb-2 text-[11.5px] text-slate-400">Ghi âm mẫu (dữ liệu demo).</p>
                <div className="flex h-16 items-center gap-[3px] rounded-lg bg-[#FAFBFD] px-2">
                  {WAVEFORM_HEIGHTS.map((h, i) => {
                    const progressIdx = Math.floor(
                      (currentSec / Math.max(1, totalAudioSec)) * WAVEFORM_HEIGHTS.length
                    );
                    const active = i <= progressIdx;
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Tua tới ${Math.floor((i / WAVEFORM_HEIGHTS.length) * totalAudioSec)} giây`}
                        onClick={() =>
                          setCurrentSec(
                            Math.floor((i / WAVEFORM_HEIGHTS.length) * totalAudioSec)
                          )
                        }
                        className={`flex-1 rounded-full transition-colors ${
                          active ? 'bg-[#F05A28]' : 'bg-[#F6B296]/70 hover:bg-[#F05A28]/70'
                        }`}
                        style={{ height: `${h}px` }}
                      />
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#F05A28] text-white hover:bg-[#D94A1A]"
                    aria-label={isPlaying ? 'Tạm dừng' : 'Phát ghi âm'}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                  <span className="font-mono text-[12.5px] font-semibold text-[#173240]">
                    {formatMmSs(currentSec)} / {formatMmSs(totalAudioSec)}
                  </span>
                  <div className="ml-auto flex items-center gap-1.5 text-[12px] text-slate-500">
                    <span>Tốc độ</span>
                    <select
                      value={playbackSpeed}
                      onChange={(e) => setPlaybackSpeed(e.target.value)}
                      className="h-7 rounded border border-[#CBD5E1] bg-white px-1.5 text-[12px] font-semibold text-[#173240]"
                    >
                      <option value="0.75x">0.75x</option>
                      <option value="1x">1x</option>
                      <option value="1.25x">1.25x</option>
                      <option value="1.5x">1.5x</option>
                      <option value="2x">2x</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {interaction.channel === 'Chat' && (
              <div className="mt-2.5 max-h-72 space-y-2.5 overflow-y-auto pr-1 text-[12.5px]">
                {(interaction.sampleChat ?? []).map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${
                      msg.sender === 'agent' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg border px-3 py-2 ${
                        msg.sender === 'agent'
                          ? 'border-[#F5B08B] bg-[#FFF5F0] text-[#152836]'
                          : 'border-[#DCE4EB] bg-[#FAFBFD] text-[#152836]'
                      }`}
                    >
                      <p className="text-[11px] text-slate-400">
                        {msg.name} · {msg.time}
                      </p>
                      <p className="mt-0.5 leading-snug">{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {interaction.channel === 'Email' && interaction.sampleEmail && (
              <div className="mt-2.5 text-[12.5px]">
                <p className="font-bold text-[#152836]">{interaction.sampleEmail.subject}</p>
                <p className="mt-0.5 text-[11.5px] text-slate-400">
                  {interaction.sampleEmail.from} → {interaction.sampleEmail.to} ·{' '}
                  {interaction.sampleEmail.time}
                </p>
                <div className="mt-2.5 whitespace-pre-line rounded-lg border border-[#E2E8EE] bg-[#FAFBFD] p-3 leading-relaxed text-[#152836]">
                  {interaction.sampleEmail.body}
                </div>
              </div>
            )}
          </div>

          {/* Card 3: Ghi chú */}
          <div className="rounded-xl border border-[#DCE4EB] bg-white p-4 shadow-2xs">
            <h3 className="text-[12px] font-bold tracking-wide text-[#F05A28] uppercase">
              GHI CHÚ
            </h3>
            <div className="mt-2 space-y-2">
              {interaction.notes.length === 0 ? (
                <p className="text-[12.5px] text-slate-400">Chưa có ghi chú.</p>
              ) : (
                interaction.notes.map((n) => (
                  <div
                    key={n.id}
                    className="border-b border-[#F1F5F9] pb-2 text-[12.5px] last:border-b-0"
                  >
                    <div className="flex items-start gap-1.5">
                      {n.timeSec !== undefined && (
                        <button
                          type="button"
                          onClick={() => setCurrentSec(n.timeSec!)}
                          className="font-mono font-bold text-[#F05A28] hover:underline"
                        >
                          [{formatMmSs(n.timeSec)}]
                        </button>
                      )}
                      <span className="text-[#152836]">{n.content}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>
                        {n.author} · {n.createdAt}
                      </span>
                      {n.author === currentUser && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateInteraction({
                              ...interaction,
                              notes: interaction.notes.filter((x) => x.id !== n.id),
                            })
                          }
                          className="font-semibold text-[#F05A28] hover:underline"
                        >
                          Xoá
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <textarea
              rows={2}
              maxLength={255}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Nội dung ghi chú..."
              className="mt-3 w-full rounded-md border border-[#CBD5E1] p-2.5 text-[12.5px] focus:border-[#F05A28] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              {interaction.channel === 'Điện thoại' ? (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#173240]">
                  <input
                    type="checkbox"
                    checked={attachTimestamp}
                    onChange={(e) => setAttachTimestamp(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#F05A28]"
                  />
                  <span>Gán mốc thời gian đang phát ({formatMmSs(currentSec)})</span>
                </label>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={handleAddNote}
                className="h-8 rounded-md bg-[#F05A28] px-3.5 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                Thêm ghi chú
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Chấm điểm / Lịch sử chấm / Trao đổi */}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xs lg:col-span-7">
          <div className="flex shrink-0 items-center gap-6 border-b border-[#E2E8EE] px-5 pt-3">
            {(
              [
                { id: 'scoring', label: 'Chấm điểm' },
                { id: 'history', label: 'Lịch sử chấm' },
                { id: 'discussion', label: 'Trao đổi' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id)}
                className={`border-b-2 pb-2.5 text-[13px] font-bold transition-colors ${
                  rightTab === t.id
                    ? 'border-[#F05A28] text-[#F05A28]'
                    : 'border-transparent text-slate-600 hover:text-[#173240]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* RIGHT TAB 1: CHẤM ĐIỂM */}
          {rightTab === 'scoring' && activeForm && (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 text-[13px]">
                {/* Form Selector */}
                <div>
                  <label className="mb-1 block text-[12.5px] font-bold text-[#173240]">
                    Form chấm điểm
                  </label>
                  <select
                    disabled={isScoredReadOnly}
                    value={activeForm.id}
                    onChange={(e) => {
                      setSelectedFormId(e.target.value);
                      setValues({});
                    }}
                    className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] disabled:bg-slate-50"
                  >
                    {eligibleForms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  {isScoredReadOnly && latestAttempt ? (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-slate-600">
                      <span>
                        Người chấm:{' '}
                        <strong className="text-[#152836]">
                          {role === 'agent' ? '—' : latestAttempt.scorer}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>{latestAttempt.scoredAt}</span>
                      <span>·</span>
                      <span>
                        Điểm: <strong className="text-[#152836]">{latestAttempt.score}</strong>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          latestAttempt.result === 'Đạt'
                            ? 'bg-emerald-600 text-white'
                            : latestAttempt.result === 'Không đạt'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-red-600 text-white'
                        }`}
                      >
                        {latestAttempt.result}
                      </span>
                      {interaction.evalStatus === 'Chờ duyệt' && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                          Trạng thái: Chờ duyệt
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-[12px] text-slate-500">
                      Điểm chuẩn: <strong>{activeForm.passScore}</strong>
                      {activeForm.veryBadThreshold !== undefined && (
                        <>
                          {' '}
                          · Điểm ngưỡng Rất tệ:{' '}
                          <strong>{activeForm.veryBadThreshold}</strong>
                        </>
                      )}
                    </p>
                  )}
                </div>

                {/* Criteria Table */}
                <div className="mt-4 overflow-hidden rounded-lg border border-[#E2E8EE]">
                  <div className="grid grid-cols-12 border-b border-[#E2E8EE] bg-[#FAFBFD] px-3.5 py-2 text-[11px] font-bold text-slate-500 uppercase">
                    <div className="col-span-6">TIÊU CHÍ</div>
                    <div className="col-span-4">MỨC VI PHẠM / ĐIỂM CỘNG</div>
                    <div className="col-span-2 text-right">ĐIỂM TRỪ</div>
                  </div>

                  {activeForm.groups.map((group) => {
                    const maxGroupDeduct = group.criteria.reduce((sum, c) => {
                      if (c.type !== 'Điểm trừ') return sum;
                      return (
                        sum +
                        (c.deductMode === 'Trừ cố định'
                          ? c.fixedDeduct ?? 0
                          : c.maxScore ?? 0)
                      );
                    }, 0);
                    const currentGroupDeduct = group.criteria.reduce((sum, c) => {
                      if (c.type !== 'Điểm trừ') return sum;
                      if (isScoredReadOnly && latestAttempt) {
                        const found = latestAttempt.items.find(
                          (it) => it.criterionId === c.id
                        );
                        return sum + (found?.score ?? 0);
                      }
                      const st = values[c.id];
                      if (!st?.violated) return sum;
                      return (
                        sum +
                        (c.deductMode === 'Trừ cố định'
                          ? c.fixedDeduct ?? 0
                          : parseFloat(st.scoreInput ?? '') || 0)
                      );
                    }, 0);

                    return (
                      <div key={group.id}>
                        <div className="flex items-center justify-between border-b border-[#E2E8EE] bg-[#F1F5F8] px-3.5 py-2 text-[12.5px] font-bold text-[#152836]">
                          <span>{group.name}</span>
                          <span className="text-[11.5px] font-medium text-slate-500">
                            Điểm trừ nhóm: {currentGroupDeduct} / tối đa {maxGroupDeduct}
                          </span>
                        </div>

                        <div className="divide-y divide-[#EEF2F6]">
                          {group.criteria.map((c) => {
                            const st = values[c.id] ?? { violated: false, scoreInput: '' };
                            const attemptItem = isScoredReadOnly
                              ? latestAttempt?.items.find((it) => it.criterionId === c.id)
                              : undefined;
                            const rowDeduct =
                              c.type === 'Điểm cộng'
                                ? ''
                                : isScoredReadOnly
                                ? attemptItem?.score ?? 0
                                : !st.violated
                                ? 0
                                : c.deductMode === 'Trừ cố định'
                                ? c.fixedDeduct ?? 0
                                : parseFloat(st.scoreInput || '0') || 0;

                            return (
                              <div
                                key={c.id}
                                className="grid grid-cols-12 items-center gap-2 px-3.5 py-2.5 text-[12.5px]"
                              >
                                <div className="col-span-6 pr-2">
                                  <p className="font-medium text-[#152836]">
                                    {c.name}
                                    {c.required && (
                                      <span className="ml-1 text-red-600">*</span>
                                    )}
                                  </p>
                                  {c.hasTraining && c.trainingContent && (
                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                      Đào tạo: {c.trainingContent}
                                    </p>
                                  )}
                                </div>

                                <div className="col-span-4">
                                  {isScoredReadOnly ? (
                                    <span className="text-[12.5px] text-slate-700">
                                      {c.type === 'Điểm cộng'
                                        ? attemptItem?.score ?? 0
                                        : attemptItem?.deductLabel ?? 'Không vi phạm'}
                                    </span>
                                  ) : c.type === 'Điểm cộng' ? (
                                    <input
                                      type="number"
                                      step="0.5"
                                      value={st.scoreInput}
                                      onChange={(e) =>
                                        setValues((prev) => ({
                                          ...prev,
                                          [c.id]: {
                                            violated: false,
                                            scoreInput: e.target.value,
                                          },
                                        }))
                                      }
                                      placeholder={`${c.minScore ?? 0} – ${c.maxScore ?? 0}`}
                                      className="h-8 w-full rounded border border-[#CBD5E1] px-2.5 text-[12.5px] focus:border-[#F05A28] focus:outline-none"
                                    />
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <select
                                        value={st.violated ? 'violated' : 'ok'}
                                        onChange={(e) =>
                                          handleCriterionViolationChange(
                                            c,
                                            e.target.value === 'violated'
                                          )
                                        }
                                        className="h-8 flex-1 rounded border border-[#CBD5E1] bg-white px-2 text-[12.5px]"
                                      >
                                        <option value="ok">Không vi phạm</option>
                                        <option value="violated">
                                          {c.deductMode === 'Trừ cố định'
                                            ? `Vi phạm (−${c.fixedDeduct ?? 0})`
                                            : 'Vi phạm'}
                                        </option>
                                      </select>
                                      {st.violated && c.deductMode === 'Trừ trong khoảng' && (
                                        <input
                                          type="number"
                                          step="0.5"
                                          value={st.scoreInput}
                                          onChange={(e) =>
                                            setValues((prev) => ({
                                              ...prev,
                                              [c.id]: {
                                                violated: true,
                                                scoreInput: e.target.value,
                                              },
                                            }))
                                          }
                                          placeholder={`${c.minScore ?? 0}–${c.maxScore ?? 0}`}
                                          className="h-8 w-20 rounded border border-[#CBD5E1] px-2 text-[12.5px] focus:border-[#F05A28] focus:outline-none"
                                        />
                                      )}
                                    </div>
                                  )}
                                </div>

                                <div className="col-span-2 text-right font-semibold text-[#152836]">
                                  {rowDeduct}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* General Comment */}
                <div className="mt-4">
                  <label className="mb-1 block text-[12.5px] font-bold text-[#173240]">
                    Nhận xét chung
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    disabled={isScoredReadOnly}
                    value={generalComment}
                    onChange={(e) => setGeneralComment(e.target.value)}
                    placeholder="Nhập nhận xét chung..."
                    className="w-full rounded-md border border-[#CBD5E1] p-2.5 text-[12.5px] focus:border-[#F05A28] focus:outline-none disabled:bg-slate-50"
                  />
                  {!isScoredReadOnly && (
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Bắt buộc khi có vi phạm.
                    </p>
                  )}
                </div>
              </div>

              {/* Sticky Action Footer */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E2E8EE] bg-[#FAFBFD] px-5 py-3">
                <div className="flex items-center gap-2 text-[13.5px]">
                  {!isScoredReadOnly && (
                    <>
                      <span className="font-semibold text-[#173240]">Điểm (xem trước):</span>
                      <span className="text-[16px] font-extrabold text-[#152836]">
                        {scoreSummary.totalScore}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          scoreSummary.result === 'Đạt'
                            ? 'bg-emerald-600 text-white'
                            : scoreSummary.result === 'Không đạt'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-red-600 text-white'
                        }`}
                      >
                        {scoreSummary.result}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {interaction.draft?.savedAt && !isScoredReadOnly && (
                    <span className="text-[11.5px] text-slate-400">
                      Bản nháp đã lưu {interaction.draft.savedAt}
                    </span>
                  )}
                  {canScore && (
                    <>
                      <button
                        type="button"
                        onClick={handleSaveDraft}
                        className="h-9 rounded-md border border-[#CBD5E1] bg-white px-4 text-[12.5px] font-semibold text-[#173240] hover:bg-slate-50"
                      >
                        Lưu nháp
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveFinalClick}
                        className="h-9 rounded-md bg-[#F05A28] px-4 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
                      >
                        {scoreSummary.result === 'Rất tệ'
                          ? 'Lưu và gửi duyệt'
                          : 'Lưu kết quả chấm'}
                      </button>
                    </>
                  )}
                  {canApprove && (
                    <>
                      <button
                        type="button"
                        onClick={handleApprove}
                        className="h-9 rounded-md bg-[#F05A28] px-4 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
                      >
                        Duyệt
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectModalOpen(true)}
                        className="h-9 rounded-md bg-[#D94A1A] px-4 text-[12.5px] font-semibold text-white hover:bg-red-700"
                      >
                        Từ chối
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* RIGHT TAB 2: LỊCH SỬ CHẤM */}
          {rightTab === 'history' && (
            <div className="flex-1 overflow-auto p-5">
              <div className="overflow-hidden rounded-lg border border-[#E2E8EE]">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead className="bg-[#FAFBFD] text-slate-500">
                    <tr className="border-b border-[#E2E8EE]">
                      <th className="px-3 py-2.5 font-semibold">LẦN</th>
                      <th className="px-3 py-2.5 font-semibold">NGÀY CHẤM</th>
                      <th className="px-3 py-2.5 font-semibold">NGƯỜI CHẤM</th>
                      <th className="px-3 py-2.5 font-semibold">FORM CHẤM ĐIỂM</th>
                      <th className="px-3 py-2.5 font-semibold">KẾT QUẢ</th>
                      <th className="px-3 py-2.5 font-semibold">ĐIỂM</th>
                      <th className="px-3 py-2.5 font-semibold">KẾT QUẢ DUYỆT</th>
                      <th className="px-3 py-2.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F6]">
                    {interaction.history.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-10 text-center text-[12.5px] text-slate-400"
                        >
                          Chưa có lịch sử chấm điểm.
                        </td>
                      </tr>
                    ) : (
                      interaction.history.map((h) => (
                        <tr key={h.attempt} className="hover:bg-[#FAFBFD]">
                          <td className="px-3 py-2.5 font-semibold">{h.attempt}</td>
                          <td className="px-3 py-2.5 text-slate-600">{h.scoredAt}</td>
                          <td className="px-3 py-2.5 text-slate-700">
                            {role === 'agent' ? '—' : h.scorer}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700">{h.formName}</td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                h.result === 'Đạt'
                                  ? 'bg-emerald-600 text-white'
                                  : h.result === 'Không đạt'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-red-600 text-white'
                              }`}
                            >
                              {h.result}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 font-bold">{h.score}</td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {h.approvalResult ?? ''}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => setDetailAttempt(h)}
                              className="h-7 rounded border border-[#CBD5E1] bg-white px-2.5 text-[11.5px] font-semibold text-[#173240] hover:bg-slate-50"
                            >
                              Xem chi tiết lần chấm
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* RIGHT TAB 3: TRAO ĐỔI */}
          {rightTab === 'discussion' && (
            <div className="flex flex-1 flex-col overflow-hidden p-5">
              <h4 className="text-[14px] font-bold text-[#152836]">Trao đổi</h4>
              <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1">
                {interaction.discussions.length === 0 ? (
                  <p className="py-8 text-center text-[12.5px] text-slate-400">
                    Chưa có nội dung trao đổi / phản biện.
                  </p>
                ) : (
                  interaction.discussions.map((d) => (
                    <div key={d.id} className="border-b border-[#F1F5F9] pb-2.5">
                      <p className="text-[11.5px] text-slate-400">
                        <strong className="text-[#173240]">{d.username}</strong> - {d.roleLabel}{' '}
                        · {d.createdAt}
                      </p>
                      <p className="mt-1 text-[13px] text-[#152836]">{d.content}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendRebuttal} className="mt-4 border-t border-[#EEF2F6] pt-3">
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#173240]">
                  Gửi phản biện ({role === 'sup' ? 'LĐP' : 'QM'})
                </label>
                <textarea
                  rows={3}
                  maxLength={255}
                  value={rebuttalInput}
                  onChange={(e) => setRebuttalInput(e.target.value)}
                  placeholder="Nhập nội dung phản biện..."
                  className="w-full rounded-md border border-[#CBD5E1] p-2.5 text-[12.5px] focus:border-[#F05A28] focus:outline-none"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="submit"
                    className="h-9 rounded-md bg-[#F05A28] px-4 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
                  >
                    Gửi phản biện
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {popup && <QaStatusPopup popup={popup} onClose={() => setPopup(null)} />}
      {rejectModalOpen && (
        <RejectEvalModal
          onConfirm={handleRejectConfirm}
          onClose={() => setRejectModalOpen(false)}
        />
      )}
      {detailAttempt && (
        <ScoringAttemptDetailModal
          attempt={detailAttempt}
          onClose={() => setDetailAttempt(null)}
        />
      )}
    </div>
  );
};
