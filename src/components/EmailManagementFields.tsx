import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Paperclip, X } from 'lucide-react';
import { emailAgents } from '../data/emailManagementData';

export const emailInput = 'w-full min-w-0 rounded-md border border-[#DCE4EB] bg-white px-2.5 py-1.5 text-[12px] outline-none focus-visible:border-[#D45B27]';
export const emailButton = 'inline-flex items-center justify-center gap-1.5 rounded-md border border-[#DCE4EB] bg-white px-2.5 py-1.5 text-[12px] font-semibold hover:bg-[#F1F5F8] disabled:opacity-50';
export const emailPrimary = 'inline-flex items-center justify-center gap-1.5 rounded-md bg-[#D45B27] px-2.5 py-1.5 text-[12px] font-semibold text-white enabled:hover:bg-[#B54820] disabled:opacity-50';
export const emailHeading = 'text-xs font-bold uppercase tracking-wide text-[#A83E17]';

export function formatEmailDate(value?: string) {
  if (!value) return '—';
  const [date, time] = value.split('T');
  return `${date.split('-').reverse().join('/')} ${time?.slice(0, 8) ?? ''}`.trim();
}

export function EmailField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 content-start gap-1 text-[12px] font-semibold text-[#345064]">{label}{children}</label>;
}

export function EmailMetadata({ fields }: { fields: [string, string][] }) {
  return (
    <dl className="grid gap-x-5 gap-y-2 text-[12px] sm:grid-cols-2">
      {fields.map(([label, value]) => (
        <div key={label} className="grid min-w-0 grid-cols-[7rem_1fr] gap-2">
          <dt className="font-semibold text-[#345064]">{label}</dt>
          <dd className="break-words">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EmailBody({ body, attachments, label = 'Nội dung' }: { body?: string; attachments?: string[]; label?: string }) {
  return (
    <>
      <div className="flex min-h-40 flex-1 flex-col gap-1">
        <p className="text-[12px] font-semibold text-[#345064]">{label}</p>
        <div className="min-h-32 flex-1 whitespace-pre-wrap break-words rounded-lg border border-[#DCE4EB] bg-white p-3 text-[13px] leading-relaxed">
          {body}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[12px]">
        <span className="inline-flex items-center gap-1 font-semibold text-[#345064]"><Paperclip size={14} /> File đính kèm</span>
        {attachments?.length ? attachments.map(name => <span key={name} className="break-all rounded bg-[#EDF3F6] px-2 py-1">{name}</span>) : <span>—</span>}
      </div>
    </>
  );
}

export function EmailDialog({ title, children, onClose, wide = false }: {
  title: string; children: ReactNode; onClose: () => void; wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}
      className={`m-auto max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] overflow-auto rounded-xl bg-white p-0 text-[#152836] shadow-xl backdrop:bg-[#152836]/40 ${wide ? 'w-[46rem]' : 'w-96'}`}>
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-[#D45B27] px-4 py-2.5 text-white">
        <h2 id={titleId} className="text-sm font-bold">{title}</h2>
        <button type="button" aria-label="Đóng" className="rounded p-1 hover:bg-white/20" onClick={onClose}><X size={16} /></button>
      </header>
      <div className="space-y-3 p-4">{children}</div>
    </dialog>
  );
}

const emailTeams = [
  { name: 'Chăm sóc khách hàng', agents: [emailAgents[0], emailAgents[1]] },
  { name: 'Tra soát', agents: [emailAgents[2]] },
];

export function AssignEmailDialog({ title, excludedAgents = [], onSave, onClose }: {
  title: string; excludedAgents?: string[]; onSave: (agent: string) => void; onClose: () => void;
}) {
  const [team, setTeam] = useState('');
  const [agent, setAgent] = useState('');
  const agents = emailTeams.find(item => item.name === team)?.agents ?? [];
  return (
    <EmailDialog title={title} onClose={onClose}>
      <form className="space-y-3" onSubmit={event => {
        event.preventDefault();
        if (agent && !excludedAgents.includes(agent)) onSave(agent);
      }}>
        <EmailField label="Đơn vị xử lý">
          <select required className={emailInput} value={team} onChange={event => { setTeam(event.target.value); setAgent(''); }}>
            <option value="">--Chọn--</option>
            {emailTeams.map(item => <option key={item.name}>{item.name}</option>)}
          </select>
        </EmailField>
        <EmailField label="Người xử lý">
          <select required disabled={!team} className={emailInput} value={agent} onChange={event => setAgent(event.target.value)}>
            <option value="">--Chọn--</option>
            {agents.map(value => <option key={value} disabled={excludedAgents.includes(value)}>{value}</option>)}
          </select>
        </EmailField>
        <div className="flex justify-end gap-2">
          <button type="button" className={emailButton} onClick={onClose}>Hủy</button>
          <button type="submit" className={emailPrimary} disabled={!agent}>Lưu</button>
        </div>
      </form>
    </EmailDialog>
  );
}
