import { useRef, useState, type FormEvent } from 'react';
import { Check, Eye, EyeOff, Facebook, Mail, Minus, Plus, Save, Search, X } from 'lucide-react';
import { FANPAGE_PAGES } from '../data/fanpageData';
import { stripVietnameseAccents } from '../data/menuConfig';
import { EmailChannelEditor, emailClassifications, initialEmailSettings, type EmailSettings } from './EmailChannelEditor';

const channelTypes = [
  { id: 'facebook', label: 'Facebook' },
  { id: 'email', label: 'Email' },
] as const;

const classifications = emailClassifications;
type ChannelType = typeof channelTypes[number]['id'];
type Classification = typeof classifications[number];
type ChannelDetails = {
  name: string;
  account: string;
  classification: Classification;
  appId?: string;
  pageId?: string;
  emailSettings?: EmailSettings;
};
type Channel = ChannelDetails & {
  id: string;
  type: ChannelType;
  connectedAt: number | null;
  connectionStatus?: 'connected' | 'disconnected';
};

const storageKey = 'csm.channel-settings.v1';
const sampleConnectionDate = new Date('2026-07-15T08:00:00+07:00').getTime();
const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});
const facebookDateFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'short', timeStyle: 'medium', timeZone: 'Asia/Ho_Chi_Minh',
});
const sampleFacebookAppId = '900000000000001';
const previousSampleAppId = '679825950136942';
const disconnectedSampleId = 'page-vip';
const sampleFacebookPages: Record<string, { pageId: string; previousPageId: string; connectedOn: string }> = {
  'page-official': { pageId: '910000000000001', previousPageId: '1649836254880507', connectedOn: '2026-11-11T09:26:22+07:00' },
  'page-cskh': { pageId: '910000000000002', previousPageId: '1047736005089181', connectedOn: '2026-12-03T11:34:44+07:00' },
  'page-b2b': { pageId: '910000000000003', previousPageId: '117588527960657', connectedOn: '2026-12-03T11:34:44+07:00' },
  'page-vip': { pageId: '910000000000004', previousPageId: '1220550934468237', connectedOn: '2026-12-08T17:36:15+07:00' },
};
const demoChannels: Channel[] = [
  ...FANPAGE_PAGES.map(({ id, name, handle }): Channel => {
    const sample = sampleFacebookPages[id];
    return {
      id, name, account: handle, type: 'facebook', classification: 'Inbound',
      appId: sample ? sampleFacebookAppId : undefined,
      pageId: sample?.pageId,
      connectedAt: sample ? new Date(sample.connectedOn).getTime() : sampleConnectionDate,
      connectionStatus: id === disconnectedSampleId ? 'disconnected' : 'connected',
    };
  }),
  {
    id: 'email-cskh', name: 'cskh@ucx.vn', account: 'IMAP / SMTP · mail.ucx.vn',
    type: 'email', classification: 'Outbound', connectedAt: sampleConnectionDate,
  },
  {
    id: 'email-baohanh', name: 'baohanh@ucx.vn', account: 'Microsoft 365',
    type: 'email', classification: 'Inbound & Outbound', connectedAt: sampleConnectionDate,
  },
];

const fieldClass = 'h-8 w-full rounded-md border border-[#C9D6E1] bg-white px-2.5 text-xs text-[#173240] focus-visible:outline-2 focus-visible:outline-[#CC511E]';
const primaryButtonClass = 'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#BF4719] px-3 text-xs font-semibold text-white hover:bg-[#A93D14]';
const secondaryButtonClass = 'inline-flex h-7 items-center justify-center rounded-md border border-[#D6E0E8] bg-white px-2.5 text-xs font-semibold text-[#173240] hover:bg-[#EEF3F6]';

function fillFacebookIds(channels: Channel[]): Channel[] {
  const normalized = channels.map((channel) => {
    if (channel.type !== 'facebook') return channel;
    const sample = sampleFacebookPages[channel.id];
    const appId = channel.appId?.trim();
    const pageId = channel.pageId?.trim();
    const legacyPageId = channel.account?.trim();
    return {
      ...channel,
      appId: appId && (!sample || appId !== previousSampleAppId) ? appId : sampleFacebookAppId,
      pageId: pageId && pageId !== sample?.previousPageId
        ? pageId
        : sample?.pageId ?? (legacyPageId && /^\d+$/.test(legacyPageId) ? legacyPageId : undefined),
      connectedAt: channel.connectedAt ?? (sample ? new Date(sample.connectedOn).getTime() : sampleConnectionDate),
      connectionStatus: channel.connectionStatus ?? (channel.id === disconnectedSampleId ? 'disconnected' : 'connected'),
    };
  });

  const usedPageIds = new Set(normalized.filter(({ type }) => type === 'facebook').map(({ pageId }) => pageId));
  let nextSamplePageId = 910000000000005;
  return normalized.map((channel) => {
    if (channel.type !== 'facebook' || channel.pageId) return channel;
    while (usedPageIds.has(String(nextSamplePageId))) nextSamplePageId += 1;
    const pageId = String(nextSamplePageId);
    nextSamplePageId += 1;
    return { ...channel, pageId };
  });
}

function readChannels(): Channel[] {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return fillFacebookIds(stored ? JSON.parse(stored) : demoChannels);
  } catch {
    return fillFacebookIds(demoChannels);
  }
}

export function ChannelSettings({ onNotify }: { onNotify: (message: string) => void }) {
  const [channels, setChannels] = useState(readChannels);
  const [channelType, setChannelType] = useState<ChannelType>('facebook');
  const [search, setSearch] = useState('');
  const [classificationFilter, setClassificationFilter] = useState('');
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [emailEditor, setEmailEditor] = useState<{ channel: Channel | null; settings: EmailSettings } | null>(null);
  const [channelToDelete, setChannelToDelete] = useState<Channel | null>(null);
  const [draft, setDraft] = useState<ChannelDetails>({ name: '', account: '', classification: 'Inbound' });
  const [formError, setFormError] = useState('');
  const [appSecret, setAppSecret] = useState('');
  const [fanpageToken, setFanpageToken] = useState('');
  const [secretVisible, setSecretVisible] = useState(false);
  const secretInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const isEmail = channelType === 'email';
  const ChannelIcon = isEmail ? Mail : Facebook;
  const query = stripVietnameseAccents(search.trim());
  const visibleChannels = channels.filter((channel) =>
    channel.type === channelType &&
    (!isEmail || !classificationFilter || channel.classification === classificationFilter) &&
    stripVietnameseAccents([channel.name, channel.account, channel.appId, channel.pageId, channel.emailSettings?.name].join(' ')).includes(query)
  );

  function saveChannels(next: Channel[]) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      onNotify('Không thể lưu cấu hình cho lần mở sau.');
      return false;
    }
    setChannels(next);
    return true;
  }

  function deleteChannel() {
    if (!channelToDelete) return;
    const next = channels.filter((channel) => channel.id !== channelToDelete.id);
    if (saveChannels(next)) {
      deleteDialogRef.current?.close();
      onNotify(`Đã xóa cấu hình ${channelToDelete.name}.`);
    }
  }

  function openEditor(channel: Channel | null) {
    if (isEmail) {
      const classification = channel?.classification ?? 'Inbound & Outbound';
      setEmailEditor({
        channel,
        settings: channel?.emailSettings
          ? { ...channel.emailSettings, classification }
          : initialEmailSettings(channel?.name ?? '', channel?.account ?? '', classification),
      });
      return;
    }
    setEditingChannel(channel);
    setDraft(channel ?? { name: '', account: '', classification: 'Inbound' });
    setFormError('');
    setAppSecret('');
    setFanpageToken('');
    setSecretVisible(false);
    dialogRef.current?.showModal();
  }

  function saveEmailSettings(settings: EmailSettings, connectionChecked: boolean) {
    if (!emailEditor) return 'Không tìm thấy cấu hình Email.';
    const existing = emailEditor.channel;
    const direction = settings.classification === 'Outbound' ? 'outbound' : 'inbound';
    const mailbox = settings[direction];
    const name = mailbox.address.trim();
    if (channels.some((channel) => channel.type === 'email' && channel.id !== existing?.id &&
      channel.name.toLowerCase() === name.toLowerCase())) {
      return 'Địa chỉ Email này đã có trong danh sách.';
    }
    const server = mailbox.server.trim();
    const nextChannel: Channel = {
      id: existing?.id ?? crypto.randomUUID(),
      type: 'email',
      name,
      account: existing && server === emailEditor.settings[direction].server.trim() ? existing.account : server,
      classification: settings.classification,
      connectedAt: connectionChecked ? Date.now() : (existing?.connectedAt ?? null),
      connectionStatus: connectionChecked ? 'connected' : (existing?.connectionStatus ?? (existing ? 'connected' : 'disconnected')),
      emailSettings: { ...settings, name: settings.name.trim() },
    };
    const next = existing ? channels.map((channel) => channel.id === existing.id ? nextChannel : channel) : [...channels, nextChannel];
    if (!saveChannels(next)) return 'Không lưu được cấu hình Email.';
    onNotify('Đã lưu cấu hình Email.');
  }

  function submitChannel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const connectFanpage = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'connect';
    const name = draft.name.trim();
    const account = draft.account.trim();
    const appId = draft.appId?.trim();
    const pageId = draft.pageId?.trim();
    if (!name || !appId || !pageId) {
      setFormError('Vui lòng nhập đầy đủ thông tin kênh.');
      return;
    }
    if (connectFanpage && !appSecret.trim()) {
      setFormError('Nhập Khóa bí mật để chạy mô phỏng kết nối Fanpage.');
      secretInputRef.current?.focus();
      return;
    }
    if (channels.some((channel) => channel.type === 'facebook' && channel.id !== editingChannel?.id && channel.pageId === pageId)) {
      setFormError('Facebook Page này đã có trong danh sách.');
      return;
    }

    const details: ChannelDetails = { name, account, classification: draft.classification, appId, pageId };
    const connectedAt = Date.now();
    const next: Channel[] = editingChannel
      ? channels.map((channel) => channel.id === editingChannel.id
        ? { ...channel, ...details, ...(connectFanpage ? { connectedAt, connectionStatus: 'connected' } : {}) }
        : channel)
      : [...channels, {
        ...details,
        id: crypto.randomUUID(),
        type: 'facebook',
        connectedAt: connectFanpage ? connectedAt : null,
        connectionStatus: connectFanpage ? 'connected' : 'disconnected',
      }];
    if (saveChannels(next)) {
      dialogRef.current?.close();
      onNotify(connectFanpage ? 'Đã lưu kết nối Fanpage mô phỏng.' : editingChannel ? 'Đã lưu cấu hình kênh.' : 'Đã thêm kênh vào bản mô phỏng.');
    }
  }

  return (
    <main id="channel-settings" className="min-h-0 flex-1 overflow-auto bg-[#F3F6F8] px-4 py-4 sm:px-5">
      <div className="max-w-[1260px]">
        <p className="text-[11px] text-[#536B7C]">Cấu hình / Kênh</p>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-[#152836]">Kết nối kênh</h2>
          <button type="button" className={primaryButtonClass} onClick={() => openEditor(null)}>
            <Plus size={15} aria-hidden="true" /> Kết nối kênh
          </button>
        </div>

        <div role="group" aria-label="Loại kênh" className="mb-3 flex gap-1.5">
          {channelTypes.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={channelType === id} onClick={() => {
              setChannelType(id);
              setSearch('');
              setClassificationFilter('');
            }} className="group inline-flex h-7 items-center gap-1.5 rounded-full border border-[#D6E0E8] bg-white px-3 text-xs font-semibold text-[#294459] hover:bg-[#E7EFF4] aria-pressed:border-[#182C3A] aria-pressed:bg-[#182C3A] aria-pressed:text-white">
              {label}
              <span className="rounded-full bg-[#E9EFF3] px-1.5 text-[10px] text-[#345366] group-aria-pressed:bg-[#344E61] group-aria-pressed:text-white">
                {channels.filter((channel) => channel.type === id).length}
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-lg border border-[#D6E0E8] bg-white">
          <div className="flex flex-wrap gap-2 border-b border-[#E6EDF2] bg-[#FAFCFD] px-3 py-2.5">
            <div className="relative w-full sm:w-80">
              <Search size={13} className="pointer-events-none absolute left-2.5 top-2.5 text-[#557284]" aria-hidden="true" />
              <input type="search" aria-label={isEmail ? 'Tìm hộp thư Email' : 'Tìm Facebook Page'} value={search} onChange={(event) => setSearch(event.target.value)}
                placeholder={isEmail ? 'Tìm theo Email, tài khoản…' : 'Tìm theo tên, Page ID, App ID…'} className={`${fieldClass} pl-8`} />
            </div>
            {isEmail && <select aria-label="Lọc phân loại" value={classificationFilter} onChange={(event) => setClassificationFilter(event.target.value)} className={`${fieldClass} w-auto`}>
              <option value="">Tất cả phân loại</option>
              {classifications.map((value) => <option key={value}>{value}</option>)}
            </select>}
          </div>

          <div className="overflow-x-auto">
            <table aria-label={isEmail ? 'Danh sách hộp thư Email' : 'Danh sách Facebook Page'} className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-[#D6E0E8] bg-[#F3F6F8] text-[10px] uppercase tracking-wide text-[#405D70]">
                <tr>
                  <th scope="col" className="px-3 py-2.5">{isEmail ? 'Email' : 'Tên Fanpage'}</th>
                  {!isEmail && <>
                    <th scope="col" className="px-3 py-2.5">Mã ứng dụng (App ID)</th>
                    <th scope="col" className="px-3 py-2.5">Page ID</th>
                  </>}
                  {isEmail && <th scope="col" className="px-3 py-2.5">Phân loại</th>}
                  <th scope="col" className="px-3 py-2.5">Ngày kết nối</th>
                  <th scope="col" className="px-3 py-2.5">Trạng thái kết nối</th>
                  <th scope="col" className="px-3 py-2.5"><span className="sr-only">Thao tác</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEF3]">
                {visibleChannels.map((channel) => (
                  <tr key={channel.id} className="hover:bg-[#FAFCFD]">
                    <th scope="row" className="px-3 py-2.5 font-semibold">
                      <span className="flex items-center gap-2">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#E9F1F6] text-[#315A76]"><ChannelIcon size={15} aria-hidden="true" /></span>
                        <span className="break-all">{channel.name}</span>
                      </span>
                    </th>
                    {!isEmail && <>
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">{channel.appId || '—'}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">{channel.pageId || '—'}</td>
                    </>}
                    {isEmail && <td className="px-3 py-2.5">
                      <select aria-label={`Phân loại cho ${channel.name}`} value={channel.classification} className={`${fieldClass} min-w-32`} onChange={(event) => {
                        const classification = event.target.value as Classification;
                        saveChannels(channels.map((item) => item.id === channel.id ? { ...item, classification } : item));
                      }}>
                        {classifications.map((value) => <option key={value}>{value}</option>)}
                      </select>
                    </td>}
                    <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-[#405D70]">
                      {channel.connectionStatus === 'disconnected' || channel.connectedAt === null ? '—' : (isEmail ? dateFormat : facebookDateFormat).format(channel.connectedAt).replace(',', '')}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${channel.emailSettings?.active === false ? 'bg-slate-100 text-slate-700' : channel.connectionStatus === 'disconnected' ? 'bg-red-50 text-red-700' : 'bg-[#E6F3EB] text-[#12653B]'}`}>
                        <span className="size-1.5 rounded-full bg-current" />
                        {channel.emailSettings?.active === false ? 'Ngừng hoạt động' : channel.connectionStatus === 'disconnected' ? 'Chưa kết nối' : 'Đã kết nối'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex justify-end gap-2 whitespace-nowrap">
                        <button type="button" aria-label={`Cấu hình ${channel.name}`} onClick={() => openEditor(channel)} className={secondaryButtonClass}>Cấu hình</button>
                        <button
                          type="button"
                          aria-label={`Xóa cấu hình ${channel.name}`}
                          title="Xóa cấu hình"
                          onClick={() => {
                            setChannelToDelete(channel);
                            deleteDialogRef.current?.showModal();
                          }}
                          className="grid size-7 shrink-0 place-items-center rounded-md border border-red-200 bg-white text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
                        >
                          <Minus size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!visibleChannels.length && <tr><td colSpan={isEmail ? 5 : 6} className="px-3 py-8 text-center text-[#536B7C]">Không tìm thấy kênh phù hợp.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {emailEditor && (
        <EmailChannelEditor initialSettings={emailEditor.settings} onSave={saveEmailSettings} onClose={() => setEmailEditor(null)} />
      )}
      <dialog ref={dialogRef} onClose={() => {
        setAppSecret('');
        setFanpageToken('');
        setSecretVisible(false);
      }} aria-labelledby="channel-editor-title"
        className={`m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-lg bg-white text-[#152836] shadow-xl backdrop:bg-slate-900/35 max-w-[500px]`}>
        <form onSubmit={submitChannel}>
          <div className={`flex items-center justify-between gap-3 px-4 py-2 text-white bg-[#F76522]`}>
            <h3 id="channel-editor-title" className="text-sm font-bold">
              {editingChannel ? 'Cấu hình' : 'Kết nối'} Facebook Fanpage
            </h3>
            <button type="button" aria-label="Đóng" onClick={() => dialogRef.current?.close()} className="rounded p-1 hover:bg-white/20"><X size={16} /></button>
          </div>
          <div className="space-y-3 p-4">
            {!isEmail && (
              <label className="block space-y-1 text-xs font-semibold text-[#315B76]">Page ID
                <input type="text" inputMode="numeric" pattern="[0-9]+" required className={`${fieldClass} font-normal`} value={draft.pageId ?? ''} onChange={(event) => setDraft({ ...draft, pageId: event.target.value })} />
              </label>
            )}
            <label className="block space-y-1 text-xs font-semibold text-[#315B76]">Tên Fanpage
              <input type="text" required className={`${fieldClass} font-normal`} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            </label>
            {!isEmail && (
              <>
                <div>
                  <label htmlFor="facebook-app-secret" className="mb-1 block text-xs font-semibold text-[#315B76]">Khóa bí mật</label>
                  <div className="relative">
                    <input id="facebook-app-secret" ref={secretInputRef} type={secretVisible ? 'text' : 'password'} autoComplete="off"
                      className={`${fieldClass} pr-9 font-normal`} value={appSecret} onChange={(event) => setAppSecret(event.target.value)} />
                    <button type="button" aria-label={secretVisible ? 'Ẩn khóa bí mật' : 'Hiện khóa bí mật'} aria-controls="facebook-app-secret"
                      onClick={() => setSecretVisible(!secretVisible)} className="absolute inset-y-0 right-1 grid w-7 place-items-center rounded text-[#536B7C] hover:text-[#152836]">
                      {secretVisible ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
                <label className="block space-y-1 text-xs font-semibold text-[#315B76]">Khóa ứng dụng
                  <input type="text" inputMode="numeric" pattern="[0-9]+" required className={`${fieldClass} font-normal`} value={draft.appId ?? ''} onChange={(event) => setDraft({ ...draft, appId: event.target.value })} />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-[#315B76]">Token
                  <input type="password" autoComplete="off" className={`${fieldClass} font-normal`} value={fanpageToken}
                    onChange={(event) => setFanpageToken(event.target.value)} />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-[#315B76]">Kênh
                  <input type="text" defaultValue="Facebook" readOnly className={`${fieldClass} bg-[#F3F6F8] font-normal`} />
                </label>
              </>
            )}
            {formError && <p role="alert" className="text-xs text-red-700">{formError}</p>}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 px-4 pb-4">
            {!isEmail && (
              <button type="submit" value="connect" className={primaryButtonClass}>
                <Check size={14} aria-hidden="true" /> Kết nối Fanpage
              </button>
            )}
            <button type="button" className={secondaryButtonClass} onClick={() => dialogRef.current?.close()}>
              Hủy bỏ
            </button>
            <button type="submit" value="save" className={primaryButtonClass}>
              <Save size={14} aria-hidden="true" /> Lưu
            </button>
          </div>
        </form>
      </dialog>
      <dialog ref={deleteDialogRef} onClose={() => setChannelToDelete(null)} aria-labelledby="delete-channel-title"
        aria-describedby="delete-channel-description"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg bg-white p-4 text-[#152836] shadow-xl backdrop:bg-slate-900/35">
        <h3 id="delete-channel-title" className="text-sm font-bold">Xóa cấu hình {channelToDelete?.type === 'email' ? 'Email' : 'Fanpage'}?</h3>
        <p id="delete-channel-description" className="mt-2 text-xs text-[#536B7C]">
          Cấu hình của <strong className="text-[#152836]">{channelToDelete?.name}</strong> sẽ bị xóa khỏi danh sách.
        </p>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button type="button" className={secondaryButtonClass} onClick={() => deleteDialogRef.current?.close()}>Hủy bỏ</button>
          <button type="button" onClick={deleteChannel} className={primaryButtonClass}>
            Xóa cấu hình
          </button>
        </div>
      </dialog>
    </main>
  );
}
