import { useState, type FormEvent } from 'react';
import { ArrowLeft, Link2, List, Plus, Search, Send } from 'lucide-react';
import { stripVietnameseAccents } from '../data/menuConfig';
import {
  currentEmailAgent, emailStatusLabels, type EmailCustomer, type EmailReply, type ManagedEmail,
} from '../data/emailManagementData';
import type { ChatRole } from '../data/chatSessionsData';
import {
  AssignEmailDialog, EmailBody, EmailDialog, EmailField, EmailMetadata, emailButton,
  emailHeading, emailInput, emailPrimary, formatEmailDate,
} from './EmailManagementFields';

type DialogName = 'reply' | 'transfer' | 'thread' | 'link' | 'ticket' | 'customer' | 'search' | 'reject';
const cellClass = 'whitespace-nowrap px-2.5 py-2';

function EmailCustomerTable({ customers, selected, onSelect }: {
  customers: EmailCustomer[]; selected?: string; onSelect: (customer: EmailCustomer) => void;
}) {
  return (
    <div className="overflow-auto rounded-md border border-[#DCE4EB]">
      <table className="w-full min-w-max text-left text-[12px]">
        <thead className="bg-[#E9F0F4] text-[#345064]">
          <tr>{['Mã KH', 'Tên khách hàng', 'Số điện thoại', 'Ngày sinh', 'CMND/CCCD/PP'].map(label =>
            <th key={label} scope="col" className={cellClass}>{label}</th>
          )}</tr>
        </thead>
        <tbody>
          {customers.map(customer => (
            <tr key={customer.id} className={selected === customer.id ? 'bg-[#FFF2E9]' : 'border-b border-[#E8EEF3]'}>
              <td className={cellClass}>
                <button type="button" onClick={() => onSelect(customer)} className="text-blue-700 underline">{customer.id}</button>
              </td>
              {[customer.name, customer.phone, customer.birth, customer.identity].map((value, index) =>
                <td key={index} className={cellClass}>{value || '—'}</td>
              )}
            </tr>
          ))}
          {customers.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-slate-500">Không có dữ liệu</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const templates = [
  { title: 'Xác nhận tiếp nhận yêu cầu', body: 'Kính chào {name},\n\nChúng tôi đã tiếp nhận yêu cầu và sẽ phản hồi sau khi kiểm tra.\n\nTrân trọng.' },
  { title: 'Đề nghị bổ sung thông tin', body: 'Kính chào {name},\n\nVui lòng cung cấp thêm thông tin để chúng tôi có thể hỗ trợ anh/chị.\n\nTrân trọng.' },
];

function ReplyDialog({ email, customer, onClose, onSubmit }: {
  email: ManagedEmail; customer?: EmailCustomer; onClose: () => void;
  onSubmit: (reply: EmailReply, forApproval: boolean) => void;
}) {
  const [draft, setDraft] = useState<EmailReply>(email.reply && !email.reply.sentAt ? email.reply : {
    from: email.to, to: email.from, cc: email.cc,
    subject: `RE: ${email.subject} (${email.interactionId})`, body: '', attachments: [],
  });
  const [error, setError] = useState('');

  function setField(field: keyof EmailReply, value: string | string[]) {
    setDraft(previous => ({ ...previous, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.body.trim() || !draft.subject.trim()) {
      setError('Vui lòng nhập tiêu đề và nội dung phản hồi.');
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    onSubmit({ ...draft, subject: draft.subject.trim(), body: draft.body.trim() }, submitter?.value === 'approval');
  }

  return (
    <EmailDialog title="Gửi email cho khách hàng" wide onClose={onClose}>
      <form className="space-y-3" onSubmit={submit}>
        <EmailField label="Email mẫu">
          <select className={emailInput} defaultValue="" onChange={event => {
            const template = templates.find(item => item.title === event.target.value);
            if (template) setField('body', template.body.replace('{name}', customer?.name ?? 'anh/chị'));
          }}>
            <option value="">--Chọn--</option>
            {templates.map(item => <option key={item.title}>{item.title}</option>)}
          </select>
        </EmailField>
        <div className="grid gap-3 sm:grid-cols-2">
          <EmailField label="Email nhận *">
            <input type="email" required className={emailInput} value={draft.to} onChange={event => setField('to', event.target.value)} />
          </EmailField>
          <EmailField label="CC">
            <input type="email" multiple className={emailInput} value={draft.cc} onChange={event => setField('cc', event.target.value)} />
          </EmailField>
        </div>
        <EmailField label="Email gửi *">
          <input type="email" required className={emailInput} value={draft.from} onChange={event => setField('from', event.target.value)} />
        </EmailField>
        <EmailField label="Tiêu đề *">
          <input required className={emailInput} value={draft.subject} onChange={event => setField('subject', event.target.value)} />
        </EmailField>
        <EmailField label="Nội dung *">
          <textarea required rows={7} className={emailInput} value={draft.body} onChange={event => setField('body', event.target.value)} />
        </EmailField>
        <EmailField label="File đính kèm">
          <input type="file" multiple className={emailInput} onChange={event => {
            setField('attachments', [...new Set([...draft.attachments, ...Array.from(event.target.files ?? [], file => file.name)])]);
            event.target.value = '';
          }} />
        </EmailField>
        {draft.attachments.map(name => <button key={name} type="button" className={emailButton}
          onClick={() => setField('attachments', draft.attachments.filter(value => value !== name))}>{name} ×</button>)}
        {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} className={emailButton}>Hủy</button>
          <button type="submit" value="approval" className={emailButton}>Gửi duyệt</button>
          <button type="submit" value="send" className={emailPrimary}><Send size={14} /> Gửi email</button>
        </div>
      </form>
    </EmailDialog>
  );
}

function EmailThread({ emails, onClose }: { emails: ManagedEmail[]; onClose: () => void }) {
  const messages = emails.flatMap(email => [
    { ...email, outgoing: false },
    ...(email.reply?.sentAt ? [{ id: `${email.id}-reply`, ...email.reply, outgoing: true }] : []),
  ]).sort((left, right) => (left.sentAt ?? '').localeCompare(right.sentAt ?? ''));
  return (
    <EmailDialog title="Danh sách email" wide onClose={onClose}>
      {messages.map(message => (
        <details key={message.id} className={`rounded-lg border p-3 text-[12px] ${message.outgoing ? 'border-orange-100 bg-orange-50' : 'border-sky-100 bg-sky-50'}`}>
          <summary className="cursor-pointer font-semibold">{message.subject} · {formatEmailDate(message.sentAt)}</summary>
          <div className="mt-3 space-y-3">
            <EmailMetadata fields={[[ 'Từ', message.from ], ['Đến', message.to]]} />
            <EmailBody body={message.body} attachments={message.attachments} />
          </div>
        </details>
      ))}
    </EmailDialog>
  );
}

export function EmailInteraction({ email, emails, customers, role, onBack, onUpdate, onCreateCustomer, onNotify }: {
  email: ManagedEmail; emails: ManagedEmail[]; customers: EmailCustomer[]; role: ChatRole;
  onBack: () => void; onUpdate: (fields: Partial<ManagedEmail>) => void; onCreateCustomer: (customer: EmailCustomer) => void; onNotify: (message: string) => void;
}) {
  const [dialog, setDialog] = useState<DialogName>();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [replyBody, setReplyBody] = useState(email.reply?.body ?? '');
  const [view, setView] = useState<'detail' | 'ticket'>('detail');
  const customer = customers.find(item => email.customerId ? item.id === email.customerId : item.from === email.from);
  const canWork = email.status === 'processing';
  const pending = email.status === 'approval' ? email.reply : undefined;
  const canReview = Boolean(pending) && role === 'sup';
  const closeDialog = () => setDialog(undefined);
  const showDialog = (name: DialogName) => { setQuery(''); setDialog(name); };
  const complete = (fields: Partial<ManagedEmail>, message: string) => {
    onUpdate(fields);
    onNotify(message);
    closeDialog();
    onBack();
  };
  const linkedEmails = emails.filter(item => item.id === email.id || (email.interactionId && item.interactionId === email.interactionId));
  const matching = (value: string) => stripVietnameseAccents(value).includes(stripVietnameseAccents(query.trim()));
  const oldInteractions = dialog === 'link' ? [...new Map(emails
    .filter(item => item.interactionId && item.interactionId !== email.interactionId && matching(`${item.interactionId} ${item.from} ${item.subject}`))
    .map(item => [item.interactionId, item])).values()] : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-[#DCE4EB] px-3 py-2">
        <button type="button" onClick={onBack} className={emailButton}><ArrowLeft size={14} /> Quay lại</button>
        <h2 className={emailHeading}>Xử lý Email</h2>
        <span className="text-xs text-slate-600">{email.interactionId} · {emailStatusLabels[email.status]}</span>
      </header>
      <div className="grid min-h-0 flex-1 divide-y divide-[#DCE4EB] overflow-y-auto lg:grid-cols-[minmax(320px,2fr)_minmax(0,3fr)] lg:grid-rows-1 lg:divide-x lg:divide-y-0 lg:overflow-hidden">
        <section className="flex min-w-0 flex-col gap-4 overflow-auto p-3" aria-label="Thông tin tương tác và khách hàng">
          <h3 className={emailHeading}>Thông tin tương tác</h3>
          <EmailMetadata fields={[[ 'Tiếp nhận từ email', email.from ], ['Kênh tiếp nhận', 'Email']]} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={emailHeading}>Thông tin khách hàng</h3>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" aria-label="Tìm khách hàng" className={emailButton} onClick={() => showDialog('search')}><Search size={14} /></button>
              {canWork && <button type="button" className={emailPrimary} onClick={() => showDialog('customer')}><Plus size={14} /> Tạo KHVL</button>}
            </div>
          </div>
          <EmailCustomerTable customers={customer ? [customer] : []} selected={email.customerId}
            onSelect={item => { if (canWork) onUpdate({ customerId: item.id }); }} />
        </section>
        <section className="flex min-h-[440px] min-w-0 flex-col gap-3 overflow-auto p-3 lg:min-h-0" aria-label="Nội dung tiếp nhận">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={emailHeading}>Nội dung tiếp nhận</h3>
            {canWork && <div className="flex flex-wrap gap-2">
              <button type="button" className={emailButton} onClick={() => showDialog('link')}><Link2 size={14} /> Gắn tương tác cũ</button>
              {!email.ticket && <button type="button" className={emailButton} onClick={() => showDialog('ticket')}><Plus size={14} /> Tạo Ticket</button>}
            </div>}
          </div>
          {email.ticket && <div className="flex gap-2">
            <button type="button" aria-pressed={view === 'detail'} className={emailButton} onClick={() => setView('detail')}>Chi tiết tương tác</button>
            <button type="button" aria-pressed={view === 'ticket'} className={emailButton} onClick={() => setView('ticket')}>Ticket liên quan</button>
          </div>}
          {view === 'ticket' && email.ticket ? (
            <EmailMetadata fields={[[ 'Tiêu đề', email.ticket.subject ], ['Nội dung', email.ticket.description ]]} />
          ) : <>
            <EmailMetadata fields={[
              ['Email gửi', email.from], ['Email nhận', email.to], ['Ngày KH gửi', formatEmailDate(email.sentAt)],
              ['CC', email.cc], ['Tiêu đề', email.subject], ['Người xử lý', email.agent],
            ]} />
            <EmailBody body={email.body} attachments={email.attachments} />
            {email.status === 'processing' && email.rejectionReason && <EmailMetadata fields={[[ 'Lý do từ chối', email.rejectionReason ]]} />}
            {pending && <div className="space-y-2 rounded-lg border border-[#DCE4EB] p-3">
              <h4 className="text-xs font-bold text-[#345064]">Phản hồi chờ duyệt</h4>
              <EmailMetadata fields={[[ 'Email nhận', pending.to ], ['Tiêu đề', pending.subject ]]} />
              {editing && canReview ? <EmailField label="Nội dung phản hồi">
                <textarea className={emailInput} rows={5} value={replyBody} onChange={event => setReplyBody(event.target.value)} />
              </EmailField> : <EmailBody body={pending.body} attachments={pending.attachments} label="Nội dung phản hồi" />}
            </div>}
          </>}
          <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-[#DCE4EB] pt-2">
            <button type="button" className={emailButton} onClick={() => showDialog('thread')}><List size={14} /> Tải email</button>
            {canWork && <>
              <button type="button" className={emailButton} onClick={() => showDialog('reply')}>Gửi ra khách hàng</button>
              <button type="button" className={emailButton} onClick={() => showDialog('transfer')}>Chuyển xử lý</button>
              <button type="button" className={emailPrimary} onClick={() => complete({ status: 'processed' }, 'Đã đánh dấu email là Đã xử lý.')}>Đánh dấu đã xử lý</button>
            </>}
            {canReview && pending && <>
              <button type="button" className={emailButton} onClick={() => showDialog('reject')}>Từ chối</button>
              <button type="button" className={emailButton} onClick={() => { setView('detail'); setEditing(true); }}>Chỉnh sửa</button>
              <button type="button" className={emailPrimary} disabled={editing && !replyBody.trim()} onClick={() => {
                const now = new Date().toISOString();
                complete({ status: 'processed', reviewer: currentEmailAgent, reviewedAt: now, reply: { ...pending, body: editing ? replyBody.trim() : pending.body, sentAt: now } }, 'Đã duyệt và ghi nhận gửi email trong bản mô phỏng.');
              }}>Duyệt và gửi</button>
            </>}
          </div>
        </section>
      </div>
      {dialog === 'thread' && <EmailThread emails={linkedEmails} onClose={closeDialog} />}
      {dialog === 'transfer' && <AssignEmailDialog title="Chuyển xử lý" excludedAgents={[email.agent]} onClose={closeDialog}
        onSave={agent => complete({ agent, status: 'received' }, `Đã chuyển email cho ${agent}.`)} />}
      {dialog === 'reply' && <ReplyDialog email={email} customer={customer} onClose={closeDialog} onSubmit={(reply, forApproval) => {
        const now = new Date().toISOString();
        complete(forApproval
          ? { reply, status: 'approval', reviewer: '', submittedAt: now, reviewedAt: undefined, rejectionReason: undefined }
          : { reply: { ...reply, sentAt: now }, status: 'processed', rejectionReason: undefined },
        forApproval ? 'Đã gửi email chờ duyệt.' : 'Đã ghi nhận gửi email trong bản mô phỏng.');
      }} />}
      {dialog === 'search' && <EmailDialog title="Tìm khách hàng" wide onClose={closeDialog}>
        <EmailField label="Tìm theo mã, họ tên, email hoặc số điện thoại">
          <input className={emailInput} value={query} onChange={event => setQuery(event.target.value)} />
        </EmailField>
        <EmailCustomerTable customers={customers.filter(item => matching(`${item.id} ${item.name} ${item.from} ${item.phone}`))}
          onSelect={item => { if (canWork) onUpdate({ customerId: item.id }); closeDialog(); }} />
      </EmailDialog>}
      {dialog === 'link' && <EmailDialog title="Gắn tương tác cũ" wide onClose={closeDialog}>
        <EmailField label="Tìm theo mã tương tác, email hoặc tiêu đề">
          <input className={emailInput} value={query} onChange={event => setQuery(event.target.value)} />
        </EmailField>
        <div className="max-h-56 space-y-1 overflow-auto">
          {oldInteractions.length === 0 && <p className="p-3 text-center text-xs text-slate-500">Không có dữ liệu</p>}
          {oldInteractions.map(item => (
              <button type="button" key={item.id} className={`${emailButton} w-full justify-start text-left`}
                onClick={() => { onUpdate({ interactionId: item.interactionId }); closeDialog(); onNotify('Đã gắn tương tác cũ.'); }}>
                {item.interactionId} · {item.from} · {item.subject}
              </button>
            ))}
        </div>
      </EmailDialog>}
      {dialog === 'ticket' && <EmailTextForm title="Tạo Ticket" label="Nội dung" subject={email.subject} onClose={closeDialog}
        onSave={(description, subject) => {
          if (!subject) return;
          onUpdate({ ticket: { subject, description } });
          setView('ticket');
          closeDialog();
          onNotify('Đã tạo ticket cho tương tác.');
        }} />}
      {dialog === 'reject' && canReview && <EmailTextForm title="Từ chối email" label="Lý do từ chối" onClose={closeDialog}
        onSave={rejectionReason => complete({ status: 'rejected', reviewer: currentEmailAgent, reviewedAt: new Date().toISOString(), rejectionReason }, 'Đã từ chối email.')} />}
      {dialog === 'customer' && <EmailDialog title="Tạo khách hàng vãng lai" onClose={closeDialog}>
        <form className="space-y-3" onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = String(data.get('name') ?? '').trim();
          if (!name) return;
          const item = {
            id: `KHVL-${email.id}-${customers.length + 1}`, from: email.from,
            name, phone: String(data.get('phone') ?? '').trim(), birth: '', identity: '',
          };
          onCreateCustomer(item);
          onUpdate({ customerId: item.id });
          closeDialog();
          onNotify('Đã lưu thông tin khách hàng vãng lai.');
        }}>
          <EmailField label="Họ và tên *"><input name="name" required className={emailInput} /></EmailField>
          <EmailField label="Email"><input readOnly value={email.from} className={emailInput} /></EmailField>
          <EmailField label="Số điện thoại"><input type="tel" name="phone" className={emailInput} /></EmailField>
          <div className="flex justify-end"><button type="submit" className={emailPrimary}>Lưu</button></div>
        </form>
      </EmailDialog>}
    </div>
  );
}

function EmailTextForm({ title, label, subject, onClose, onSave }: {
  title: string; label: string; subject?: string; onClose: () => void; onSave: (text: string, subject?: string) => void;
}) {
  const [error, setError] = useState(false);
  return (
    <EmailDialog title={title} onClose={onClose}>
      <form className="space-y-3" onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const value = String(data.get('text') ?? '').trim();
        const enteredSubject = String(data.get('subject') ?? '').trim();
        if (!value || (subject !== undefined && !enteredSubject)) { setError(true); return; }
        onSave(value, enteredSubject);
      }}>
        {subject !== undefined && <EmailField label="Tiêu đề *"><input name="subject" required defaultValue={subject} className={emailInput} /></EmailField>}
        <EmailField label={`${label} *`}><textarea name="text" required rows={4} className={emailInput} /></EmailField>
        {error && <p role="alert" className="text-xs text-red-700">Vui lòng nhập các trường bắt buộc.</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={emailButton} onClick={onClose}>Hủy</button>
          <button type="submit" className={emailPrimary}>Lưu</button>
        </div>
      </form>
    </EmailDialog>
  );
}
