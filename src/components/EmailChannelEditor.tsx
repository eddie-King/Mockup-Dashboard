import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { channelCancelButtonClass, channelConnectionButtonClass, channelSaveButtonClass } from './channelButtonStyles';

export const emailClassifications = ['Inbound', 'Outbound', 'Inbound & Outbound'] as const;
export type EmailClassification = typeof emailClassifications[number];
type Direction = 'inbound' | 'outbound';
type MailSettings = { address: string; server: string; port: string; ssl: boolean; displayName: string };

export type EmailSettings = {
  name: string;
  active: boolean;
  classification: EmailClassification;
  inbound: MailSettings;
  outbound: MailSettings;
};

export function initialEmailSettings(address: string, account: string, classification: EmailClassification): EmailSettings {
  const domain = address.split('@')[1];
  const microsoft = account === 'Microsoft 365';
  return {
    name: address,
    active: true,
    classification,
    inbound: {
      address, server: microsoft ? 'outlook.office365.com' : domain ? 'mail.' + domain : '',
      port: '995', ssl: true, displayName: '',
    },
    outbound: {
      address, server: microsoft ? 'smtp.office365.com' : domain ? 'mail.' + domain : '',
      port: '587', ssl: true, displayName: address,
    },
  };
}

const directions = [
  { id: 'inbound', label: 'Gửi vào' },
  { id: 'outbound', label: 'Gửi ra' },
] as const;

const labelClass = 'block space-y-1 text-xs font-semibold text-[#315B76]';
const requiredMark = <span aria-hidden="true" className="text-red-700"> *</span>;
const inputClass = 'h-8 w-full rounded-md border border-[#C9D6E1] bg-white px-2.5 text-xs font-normal text-[#173240] focus-visible:outline-2 focus-visible:outline-[#CC511E]';

function validateMail(settings: MailSettings) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.address.trim())) return 'Nhập địa chỉ Email hợp lệ.';
  if (!settings.server.trim()) return 'Nhập địa chỉ Mail Server.';
  const port = Number(settings.port);
  if (!/^\d+$/.test(settings.port) || port < 1 || port > 65535) return 'Port phải là số nguyên từ 1 đến 65535.';
  return '';
}

export function EmailChannelEditor({ initialSettings, onClose, onSave }: {
  initialSettings: EmailSettings;
  onClose: () => void;
  onSave: (settings: EmailSettings, connectionChecked: boolean) => string | undefined;
}) {
  const [draft, setDraft] = useState(initialSettings);
  const [direction, setDirection] = useState<Direction>(initialSettings.classification === 'Outbound' ? 'outbound' : 'inbound');
  const [passwords, setPasswords] = useState({ inbound: '', outbound: '' });
  const [testedDirections, setTestedDirections] = useState<Direction[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; valid: boolean } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const settings = draft[direction];
  const outbound = direction === 'outbound';
  const requiredDirections: Direction[] = draft.classification === 'Inbound & Outbound'
    ? ['inbound', 'outbound']
    : [draft.classification === 'Outbound' ? 'outbound' : 'inbound'];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function invalidateTest() {
    setTestedDirections((previous) => previous.filter((tested) => tested !== direction));
    setFeedback(null);
  }

  function updateMail<K extends keyof MailSettings>(key: K, value: MailSettings[K]) {
    setDraft({ ...draft, [direction]: { ...settings, [key]: value } });
    invalidateTest();
  }

  function checkConnection() {
    const error = validateMail(settings) || (!passwords[direction].trim() ? 'Nhập mật khẩu để kiểm tra kết nối.' : '');
    if (error) {
      setFeedback({ text: error, valid: false });
      return;
    }
    setTestedDirections((previous) => previous.includes(direction) ? previous : [...previous, direction]);
    setFeedback({ text: 'Thông tin hợp lệ trong bản mô phỏng.', valid: true });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setFeedback({ text: 'Nhập tên cấu hình.', valid: false });
      return;
    }
    for (const requiredDirection of requiredDirections) {
      const error = validateMail(draft[requiredDirection]);
      if (error) {
        setDirection(requiredDirection);
        setFeedback({ text: error, valid: false });
        return;
      }
    }
    const error = onSave(draft, requiredDirections.every((item) => testedDirections.includes(item)));
    if (error) setFeedback({ text: error, valid: false });
    else dialogRef.current?.close();
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="email-editor-title"
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[500px] overflow-y-auto rounded-lg bg-white text-[#152836] shadow-xl backdrop:bg-slate-900/35">
      <form noValidate onSubmit={submit}>
        <div className="flex items-center justify-between gap-3 bg-[#BF4719] px-4 py-2 text-white">
          <h3 id="email-editor-title" className="text-sm font-bold">Cấu hình Email</h3>
          <button type="button" aria-label="Đóng" className="rounded p-1 hover:bg-white/20" onClick={() => dialogRef.current?.close()}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-2.5 p-4">
          <label className={labelClass}>Tên cấu hình{requiredMark}
            <input required className={inputClass} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label className={labelClass}>Phân loại
            <select className={inputClass} value={draft.classification} onChange={(event) => {
              const classification = event.target.value as EmailClassification;
              setDraft({ ...draft, classification });
              if (classification !== 'Inbound & Outbound') setDirection(classification === 'Outbound' ? 'outbound' : 'inbound');
              setFeedback(null);
            }}>
              <option value="Inbound & Outbound">All</option>
              <option value="Inbound">Inbound</option>
              <option value="Outbound">Outbound</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#315B76]">
            <input type="checkbox" className="accent-[#BF4719]" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
            Hoạt động
          </label>
        </div>
        <div role="group" aria-label="Chiều Email" className="flex gap-2 border-b border-[#DCE6EF] px-4">
          {directions.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={direction === id} onClick={() => {
              setDirection(id);
              setFeedback(null);
            }} className="border-b-2 border-transparent px-2 py-2 text-xs font-semibold text-[#315B76] aria-pressed:border-[#BF4719] aria-pressed:text-[#BF4719]">
              {label}
            </button>
          ))}
        </div>
        <div className="space-y-2.5 p-4">
          <label className={labelClass}>Địa chỉ Email{requiredMark}
            <input required type="email" className={inputClass} value={settings.address} onChange={(event) => updateMail('address', event.target.value)} />
          </label>
          <label className={labelClass}>Mật khẩu{requiredMark}
            <input type="password" autoComplete="off" className={inputClass} value={passwords[direction]} onChange={(event) => {
              setPasswords({ ...passwords, [direction]: event.target.value });
              invalidateTest();
            }} />
          </label>
          {outbound && (
            <label className={labelClass}>Tên hiển thị
              <input className={inputClass} value={settings.displayName} onChange={(event) => updateMail('displayName', event.target.value)} />
            </label>
          )}
          <label className={labelClass}>Mail Server{requiredMark}
            <input required className={inputClass} value={settings.server} onChange={(event) => updateMail('server', event.target.value)} />
          </label>
          <label className={labelClass}>Port{requiredMark}
            <input required type="number" min={1} max={65535} className={inputClass} value={settings.port} onChange={(event) => updateMail('port', event.target.value)} />
          </label>
          <label className={labelClass}>{outbound ? 'Kiểu gửi' : 'Kiểu nhận'}{requiredMark}
            <input readOnly className={inputClass + ' read-only:bg-[#F3F6F8]'} value={outbound ? 'SMTP' : 'POP3'} />
          </label>
          <label className="flex items-center gap-2 text-xs text-[#315B76]">
            <input type="checkbox" className="accent-[#BF4719]" checked={settings.ssl} onChange={(event) => updateMail('ssl', event.target.checked)} />
            {outbound ? 'Kích hoạt SMTP qua SSL' : 'SSL'}
          </label>
          {feedback && <p role={feedback.valid ? 'status' : 'alert'} className={feedback.valid ? 'text-xs text-emerald-700' : 'text-xs text-red-700'}>{feedback.text}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 px-4 pb-4">
          <button type="button" className={channelConnectionButtonClass} onClick={checkConnection}><Check size={14} aria-hidden="true" /> Kiểm tra kết nối</button>
          <button type="button" className={channelCancelButtonClass} onClick={() => dialogRef.current?.close()}>Hủy bỏ</button>
          <button type="submit" className={channelSaveButtonClass}><Check size={14} aria-hidden="true" /> Lưu</button>
        </div>
      </form>
    </dialog>
  );
}
