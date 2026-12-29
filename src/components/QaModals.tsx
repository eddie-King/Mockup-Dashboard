import React, { useState } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import type {
  QaAgentOption,
  QaChannel,
  QaCriterion,
  QaCriterionType,
  QaDeductMode,
  QaDirection,
  QaScoringAttempt,
  QaScoringForm,
} from '../data/qaModuleData';

export interface QaPopupState {
  variant: 'confirm' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
}

export const QaStatusPopup: React.FC<{
  popup: QaPopupState;
  onClose: () => void;
}> = ({ popup, onClose }) => {
  const isSuccess = popup.variant === 'success';
  const isError = popup.variant === 'error';
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[440px] rounded-xl bg-white px-6 py-7 text-center shadow-2xl">
        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-4 ${
            isSuccess
              ? 'border-emerald-100 text-emerald-600'
              : isError
              ? 'border-blue-100 text-blue-700'
              : 'border-amber-100 text-[#F05A28]'
          }`}
        >
          {isSuccess ? (
            <Check size={28} strokeWidth={3} />
          ) : isError ? (
            <X size={28} strokeWidth={3} />
          ) : (
            <AlertCircle size={28} strokeWidth={2.4} />
          )}
        </div>
        <h3 className="text-[19px] font-bold text-[#152836]">{popup.title}</h3>
        <p className="mt-2 text-[13.5px] text-slate-600">{popup.message}</p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (popup.onConfirm) {
                popup.onConfirm();
              } else {
                onClose();
              }
            }}
            className="h-9 rounded-md bg-[#F05A28] px-5 text-[13px] font-semibold text-white hover:bg-[#D94A1A]"
          >
            {popup.confirmLabel ?? (popup.variant === 'confirm' ? 'Đồng ý' : 'Đóng')}
          </button>
          {popup.variant === 'confirm' && (
            <button
              type="button"
              onClick={onClose}
              className="text-[13px] font-semibold text-blue-600 hover:underline"
            >
              {popup.cancelLabel ?? 'Hủy bỏ'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const AssignQaModal: React.FC<{
  agents: QaAgentOption[];
  onSave: (selectedUsernames: string[]) => void;
  onClose: () => void;
}> = ({ agents, onSave, onClose }) => {
  const [selected, setSelected] = useState<string[]>([]);
  const allChecked = agents.length > 0 && selected.length === agents.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[680px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">Chọn QA nhận việc</h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <div className="p-5 text-[13px]">
          <p className="mb-3 text-[12.5px] text-slate-600">
            Việc được chia cho QA đang có ít việc chưa chấm nhất.
          </p>
          <div className="max-h-72 overflow-y-auto rounded-lg border border-[#E2E8EE]">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="bg-[#FAFBFD] text-slate-600">
                <tr className="border-b border-[#E2E8EE]">
                  <th className="w-10 px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={(e) =>
                        setSelected(e.target.checked ? agents.map((a) => a.username) : [])
                      }
                      className="h-4 w-4 accent-[#F05A28]"
                    />
                  </th>
                  <th className="px-3 py-2.5 font-semibold">QA CHẤM</th>
                  <th className="px-3 py-2.5 font-semibold">ĐƠN VỊ</th>
                  <th className="px-3 py-2.5 text-right font-semibold">VIỆC CHƯA CHẤM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {agents.map((ag) => (
                  <tr key={ag.username} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={selected.includes(ag.username)}
                        onChange={(e) =>
                          setSelected((prev) =>
                            e.target.checked
                              ? [...prev, ag.username]
                              : prev.filter((u) => u !== ag.username)
                          )
                        }
                        className="h-4 w-4 accent-[#F05A28]"
                      />
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-[#152836]">{ag.username}</td>
                    <td className="px-3 py-2.5 text-slate-600">{ag.unit}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-[#173240]">
                      {ag.pendingCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] bg-white px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="button"
              onClick={() => onSave(selected)}
              className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
            >
              Lưu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RejectEvalModal: React.FC<{
  onConfirm: (reason: string) => void;
  onClose: () => void;
}> = ({ onConfirm, onClose }) => {
  const [reason, setReason] = useState('');
  const [errorPopup, setErrorPopup] = useState(false);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
        <div className="w-full max-w-[480px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#EEF2F6] px-5 py-3.5">
            <h3 className="text-[15px] font-bold text-[#152836]">Từ chối kết quả chấm</h3>
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={17} />
            </button>
          </div>
          <div className="p-5 text-[13px]">
            <label className="mb-1.5 block font-semibold text-[#173240]">
              Lý do từ chối <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              maxLength={250}
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do từ chối"
              className="w-full rounded-md border border-[#CBD5E1] p-2.5 focus:border-[#F05A28] focus:outline-none"
            />
            <div className="mt-1 text-right text-[11.5px] text-slate-400">
              {reason.length}/250
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-md border border-[#CBD5E1] bg-white px-4 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!reason.trim()) {
                    setErrorPopup(true);
                    return;
                  }
                  onConfirm(reason.trim());
                }}
                className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
              >
                Từ chối
              </button>
            </div>
          </div>
        </div>
      </div>
      {errorPopup && (
        <QaStatusPopup
          popup={{
            variant: 'warning',
            title: 'Không thể từ chối',
            message: 'Vui lòng nhập lý do từ chối',
            confirmLabel: 'Đóng',
          }}
          onClose={() => setErrorPopup(false)}
        />
      )}
    </>
  );
};

export const QaFormModal: React.FC<{
  mode: 'create' | 'edit';
  initial?: QaScoringForm;
  existingNames: string[];
  onSave: (data: {
    name: string;
    passScore: number;
    veryBadThreshold?: number;
    direction: QaDirection;
    channel: QaChannel | '';
    description: string;
  }) => void;
  onClose: () => void;
}> = ({ mode, initial, existingNames, onSave, onClose }) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [passScore, setPassScore] = useState(
    initial?.passScore !== undefined ? String(initial.passScore) : ''
  );
  const [veryBad, setVeryBad] = useState(
    initial?.veryBadThreshold !== undefined ? String(initial.veryBadThreshold) : ''
  );
  const [direction, setDirection] = useState<QaDirection>(
    initial?.direction ?? 'Inbound (IB)'
  );
  const [channel, setChannel] = useState<QaChannel | ''>(initial?.channel ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !passScore.trim()) {
      setErr('Vui lòng nhập đầy đủ Tên form và Điểm chuẩn.');
      return;
    }
    const pScore = Number(passScore);
    if (Number.isNaN(pScore) || pScore < 0) {
      setErr('Điểm chuẩn phải là số không âm.');
      return;
    }
    let vbScore: number | undefined;
    if (veryBad.trim()) {
      vbScore = Number(veryBad);
      if (Number.isNaN(vbScore) || vbScore < 0 || vbScore >= pScore) {
        setErr('Điểm ngưỡng Rất tệ phải là số không âm và nhỏ hơn Điểm chuẩn.');
        return;
      }
    }
    if (
      existingNames.some(
        (n) =>
          n.toLowerCase() === name.trim().toLowerCase() &&
          n.toLowerCase() !== (initial?.name ?? '').toLowerCase()
      )
    ) {
      setErr('Tên form đã tồn tại.');
      return;
    }
    onSave({
      name: name.trim(),
      passScore: pScore,
      veryBadThreshold: vbScore,
      direction,
      channel,
      description: description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[520px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">
            {mode === 'create' ? 'Thêm form' : 'Sửa form'}
          </h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5 p-5 text-[13px]">
          {err && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {err}
            </p>
          )}
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">
              Tên <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              maxLength={250}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">
              Điểm chuẩn <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              value={passScore}
              onChange={(e) => setPassScore(e.target.value)}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">Điểm ngưỡng Rất tệ</label>
            <input
              type="number"
              value={veryBad}
              onChange={(e) => setVeryBad(e.target.value)}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">
              Chiều <span className="text-red-600">*</span>
            </label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as QaDirection)}
              className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
            >
              <option value="Inbound (IB)">Inbound (IB)</option>
              <option value="Outbound (OB)">Outbound (OB)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">Kênh áp dụng</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as QaChannel | '')}
              className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
            >
              <option value="">-- Chọn kênh --</option>
              <option value="Điện thoại">Điện thoại</option>
              <option value="Chat">Chat</option>
              <option value="Email">Email</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">Mô tả</label>
            <textarea
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-[#CBD5E1] p-2.5 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const QaGroupModal: React.FC<{
  mode: 'create' | 'edit';
  initialName?: string;
  onSave: (name: string) => void;
  onClose: () => void;
}> = ({ mode, initialName = '', onSave, onClose }) => {
  const [name, setName] = useState(initialName);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[460px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">
            {mode === 'create' ? 'Thêm nhóm' : 'Sửa nhóm'}
          </h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onSave(name.trim());
          }}
          className="space-y-4 p-5 text-[13px]"
        >
          <div>
            <label className="mb-1.5 block font-semibold text-[#173240]">
              Tên nhóm <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              maxLength={250}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên nhóm"
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const QaCriterionModal: React.FC<{
  title: string;
  initial?: QaCriterion;
  onSave: (criterion: Omit<QaCriterion, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}> = ({ title, initial, onSave, onClose }) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<QaCriterionType>(initial?.type ?? 'Điểm trừ');
  const [deductMode, setDeductMode] = useState<QaDeductMode>(
    initial?.deductMode ?? 'Trừ cố định'
  );
  const [fixedDeduct, setFixedDeduct] = useState(
    initial?.fixedDeduct !== undefined ? String(initial.fixedDeduct) : ''
  );
  const [minScore, setMinScore] = useState(
    initial?.minScore !== undefined ? String(initial.minScore) : ''
  );
  const [maxScore, setMaxScore] = useState(
    initial?.maxScore !== undefined ? String(initial.maxScore) : ''
  );
  const [required, setRequired] = useState(initial?.required ?? false);
  const [hasTraining, setHasTraining] = useState(initial?.hasTraining ?? false);
  const [trainingContent, setTrainingContent] = useState(initial?.trainingContent ?? '');
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErr('Vui lòng nhập tên tiêu chí.');
      return;
    }
    if (type === 'Điểm trừ' && deductMode === 'Trừ cố định') {
      const val = Number(fixedDeduct);
      if (!fixedDeduct.trim() || Number.isNaN(val) || val < 0) {
        setErr('Điểm trừ phải là số không âm.');
        return;
      }
      onSave({
        name: name.trim(),
        type,
        deductMode,
        fixedDeduct: val,
        required,
        hasTraining,
        trainingContent: hasTraining ? trainingContent.trim() : undefined,
      });
      return;
    }

    const min = Number(minScore);
    const max = Number(maxScore);
    if (
      !minScore.trim() ||
      !maxScore.trim() ||
      Number.isNaN(min) ||
      Number.isNaN(max) ||
      min < 0 ||
      min > max
    ) {
      setErr('Điểm tối thiểu và tối đa không hợp lệ (tối thiểu >= 0 và <= tối đa).');
      return;
    }
    onSave({
      name: name.trim(),
      type,
      deductMode: type === 'Điểm trừ' ? deductMode : undefined,
      minScore: min,
      maxScore: max,
      required,
      hasTraining,
      trainingContent: hasTraining ? trainingContent.trim() : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[600px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5 p-5 text-[13px]">
          {err && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {err}
            </p>
          )}
          <div>
            <label className="mb-1 block font-semibold text-[#173240]">
              Tên <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên tiêu chí"
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[#173240]">
                Loại tiêu chí <span className="text-red-600">*</span>
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as QaCriterionType)}
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
              >
                <option value="Điểm trừ">Điểm trừ</option>
                <option value="Điểm cộng">Điểm cộng</option>
              </select>
            </div>
            {type === 'Điểm trừ' && (
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">
                  Kiểu điểm trừ <span className="text-red-600">*</span>
                </label>
                <select
                  value={deductMode}
                  onChange={(e) => setDeductMode(e.target.value as QaDeductMode)}
                  className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
                >
                  <option value="Trừ cố định">Trừ cố định</option>
                  <option value="Trừ trong khoảng">Trừ trong khoảng</option>
                </select>
              </div>
            )}
          </div>

          {type === 'Điểm trừ' && deductMode === 'Trừ cố định' ? (
            <div className="max-w-xs">
              <label className="mb-1 block font-semibold text-[#173240]">
                Điểm trừ <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                step="0.5"
                value={fixedDeduct}
                onChange={(e) => setFixedDeduct(e.target.value)}
                placeholder="Nhập điểm trừ"
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">
                  {type === 'Điểm trừ' ? 'Điểm trừ tối thiểu' : 'Điểm tối thiểu'}{' '}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={minScore}
                  onChange={(e) => setMinScore(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#173240]">
                  {type === 'Điểm trừ' ? 'Điểm trừ tối đa' : 'Điểm tối đa'}{' '}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={maxScore}
                  onChange={(e) => setMaxScore(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-6 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#173240]">
              <input
                type="checkbox"
                checked={required}
                onChange={(e) => setRequired(e.target.checked)}
                className="h-4 w-4 accent-[#F05A28]"
              />
              Bắt buộc
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#173240]">
              <input
                type="checkbox"
                checked={hasTraining}
                onChange={(e) => setHasTraining(e.target.checked)}
                className="h-4 w-4 accent-[#F05A28]"
              />
              Có đào tạo
            </label>
          </div>

          {hasTraining && (
            <div>
              <label className="mb-1 block font-semibold text-[#173240]">Nội dung đào tạo</label>
              <textarea
                rows={3}
                maxLength={500}
                value={trainingContent}
                onChange={(e) => setTrainingContent(e.target.value)}
                className="w-full rounded-md border border-[#CBD5E1] p-2.5 focus:border-[#F05A28] focus:outline-none"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AddFromSampleModal: React.FC<{
  samples: QaCriterion[];
  onSave: (sample: QaCriterion) => void;
  onClose: () => void;
}> = ({ samples, onSave, onClose }) => {
  const [selectedId, setSelectedId] = useState('');
  const [err, setErr] = useState(false);

  const formatSample = (s: QaCriterion) => {
    if (s.type === 'Điểm cộng') {
      return `${s.name} — Điểm cộng · ${s.minScore ?? 0} – ${s.maxScore ?? 0}`;
    }
    if (s.deductMode === 'Trừ cố định') {
      return `${s.name} — Điểm trừ · Trừ cố định ${s.fixedDeduct ?? 0}`;
    }
    return `${s.name} — Điểm trừ · Trừ trong khoảng ${s.minScore ?? 0} – ${s.maxScore ?? 0}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[540px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">Thêm từ tiêu chí mẫu</h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <div className="space-y-4 p-5 text-[13px]">
          <div>
            <label className="mb-1.5 block font-semibold text-[#173240]">
              Tiêu chí mẫu <span className="text-red-600">*</span>
            </label>
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setErr(false);
              }}
              className={`h-9 w-full rounded-md border bg-white px-3 ${
                err ? 'border-red-500' : 'border-[#CBD5E1]'
              }`}
            >
              <option value="">-- Chọn tiêu chí mẫu --</option>
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {formatSample(s)}
                </option>
              ))}
            </select>
            {err && (
              <p className="mt-1 text-[11.5px] text-red-600">Vui lòng chọn 1 tiêu chí mẫu.</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="button"
              onClick={() => {
                const found = samples.find((s) => s.id === selectedId);
                if (!found) {
                  setErr(true);
                  return;
                }
                onSave(found);
              }}
              className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
            >
              Lưu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ScoringAttemptDetailModal: React.FC<{
  attempt: QaScoringAttempt;
  onClose: () => void;
}> = ({ attempt, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="flex max-h-[86vh] w-full max-w-[760px] flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">
            Lần {attempt.attempt} · {attempt.formName}
          </h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-[13px]">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-slate-600">
            <span>
              Người chấm: <strong className="text-[#152836]">{attempt.scorer}</strong>
            </span>
            <span>·</span>
            <span>{attempt.scoredAt}</span>
            <span>·</span>
            <span>
              Điểm: <strong className="text-[#152836]">{attempt.score}</strong>
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                attempt.result === 'Đạt'
                  ? 'bg-emerald-600 text-white'
                  : attempt.result === 'Không đạt'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-red-600 text-white'
              }`}
            >
              {attempt.result}
            </span>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E2E8EE]">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="bg-[#FAFBFD] text-slate-500">
                <tr className="border-b border-[#E2E8EE]">
                  <th className="px-3 py-2 font-semibold">TIÊU CHÍ</th>
                  <th className="px-3 py-2 font-semibold">MỨC VI PHẠM / ĐIỂM CỘNG</th>
                  <th className="px-3 py-2 text-right font-semibold">ĐIỂM TRỪ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {attempt.items.map((item) => (
                  <tr key={item.criterionId}>
                    <td className="px-3 py-2 font-medium text-[#152836]">
                      {item.criterionName}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {item.type === 'Điểm cộng' ? item.score : item.deductLabel ?? 'Không vi phạm'}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-[#152836]">
                      {item.type === 'Điểm cộng' ? '' : item.score}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <p className="mb-1 text-[12px] font-semibold text-[#173240]">Nhận xét chung</p>
            <div className="rounded-md border border-[#DCE4EB] bg-[#FAFBFD] p-3 text-[13px] text-slate-700">
              {attempt.generalComment || '—'}
            </div>
          </div>
        </div>
        <div className="flex justify-end border-t border-[#EEF2F6] bg-[#FAFBFD] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-md border border-[#CBD5E1] bg-white px-4 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
