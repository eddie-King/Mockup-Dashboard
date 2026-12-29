import { useState } from 'react';
import {
  Bold,
  Columns3,
  Info,
  Italic,
  Link2,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import {
  ADMIN_EMAIL_TEMPLATE_VARIABLES,
  ADMIN_TEMPLATE_VARIABLES,
  INITIAL_EMAIL_TEMPLATES,
  INITIAL_PERSONAL_LIBRARY,
  INITIAL_REPLY_TEMPLATES,
  INITIAL_SUPPORT_TEMPLATES,
  type AdminEmailTemplate,
  type AdminPersonalLibraryItem,
  type AdminReplyTemplate,
  type AdminSupportTemplate,
} from '../../data/adminConfigData';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_SECTION_TITLE,
  AdminModal,
  AdminPagination,
  ConfirmDeleteModal,
  WorkcodePickerModal,
} from './AdminShared';

interface TemplatesProps {
  onNotify: (msg: string) => void;
}

export function AdminTemplatesView({ onNotify }: TemplatesProps) {
  const [tab, setTab] = useState<'email' | 'reply' | 'support'>('email');

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
      <div className="flex shrink-0 items-center gap-6 rounded-lg border border-[#E1E8EE] bg-white px-4">
        {[
          { id: 'email', label: 'Email' },
          { id: 'reply', label: 'Trả lời' },
          { id: 'support', label: 'Hỗ trợ KH' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'email' | 'reply' | 'support')}
            className={`border-b-2 py-2.5 text-[13px] font-semibold transition-colors ${
              tab === item.id
                ? 'border-[#F76522] text-[#F76522]'
                : 'border-transparent text-[#52718A] hover:text-[#28485F]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'email' && <EmailTemplateTab onNotify={onNotify} />}
      {tab === 'reply' && <ReplyTemplateTab onNotify={onNotify} />}
      {tab === 'support' && <SupportTemplateTab onNotify={onNotify} />}
    </div>
  );
}

function RichEditorToolbar({ onInsert }: { onInsert?: (snippet: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-[#E1E8EE] bg-[#FAFBFD] px-2.5 py-1.5 text-[#52718A]">
      <button
        type="button"
        title="In đậm"
        onClick={() => onInsert?.('**text**')}
        className="grid size-7 place-items-center rounded hover:bg-[#EFF5F9]"
      >
        <Bold size={14} />
      </button>
      <button
        type="button"
        title="In nghiêng"
        onClick={() => onInsert?.('*text*')}
        className="grid size-7 place-items-center rounded hover:bg-[#EFF5F9]"
      >
        <Italic size={14} />
      </button>
      <button
        type="button"
        title="Gạch chân"
        className="grid size-7 place-items-center rounded hover:bg-[#EFF5F9]"
      >
        <Underline size={14} />
      </button>
      <span className="mx-1 h-4 w-px bg-[#DCE4EB]" />
      <span className="px-1.5 text-[11.5px]">Font ▾</span>
      <span className="px-1.5 text-[11.5px]">Size ▾</span>
      <span className="mx-1 h-4 w-px bg-[#DCE4EB]" />
      <button type="button" className="grid size-7 place-items-center rounded hover:bg-[#EFF5F9]">
        <Link2 size={14} />
      </button>
    </div>
  );
}

function EmailTemplateTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<AdminEmailTemplate[]>(INITIAL_EMAIL_TEMPLATES);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_EMAIL_TEMPLATES[0].id);
  const [editing, setEditing] = useState<AdminEmailTemplate | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<AdminEmailTemplate | null>(null);
  const [page, setPage] = useState(1);

  const filtered = items.filter(
    (it) =>
      it.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      it.content.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selected = items.find((it) => it.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,48%)_minmax(0,52%)]">
      <section className={`${ADMIN_CARD} flex min-h-0 flex-col`}>
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
          <h2 className={ADMIN_SECTION_TITLE}>Danh sách Email Template</h2>
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing({
                id: `em-${Date.now()}`,
                name: '',
                subject: '',
                content: '',
                attachments: [],
              });
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus size={14} /> Thêm email mẫu
          </button>
        </div>
        <div className="px-4 pb-3">
          <label className={ADMIN_LABEL}>Tên Email mẫu</label>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm kiếm..."
              className={`${ADMIN_INPUT} pr-8`}
            />
            <Search size={14} className="pointer-events-none absolute top-2.5 right-2.5 text-[#F76522]" />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto border-t border-[#E5ECF1]">
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#E6EEF3] text-left text-[#315C7C]">
              <tr>
                <th className="w-[92px] whitespace-nowrap border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Hành động
                </th>
                <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">Tên Email mẫu</th>
                <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">Nội dung ↑</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`cursor-pointer ${
                    selected?.id === item.id ? 'bg-[#FFEFE5]' : 'hover:bg-[#F7FAFC]'
                  }`}
                >
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 text-[#52718A]">
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        title="Xem chi tiết"
                        className="hover:text-[#F76522]"
                      >
                        <Info size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(item)}
                        title="Xóa"
                        className="hover:text-rose-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-2.5 font-medium text-[#28485F]">
                    {item.name}
                  </td>
                  <td className="max-w-[220px] truncate px-3 py-2.5 text-[#52718A]">
                    {item.content.replace(/\s+/g, ' ')}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-3 py-8 text-center text-slate-400">
                    Không có email mẫu phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination total={filtered.length} page={page} pageSize={10} onPageChange={setPage} />
      </section>

      <section className={`${ADMIN_CARD} flex min-h-0 flex-col p-4`}>
        <h2 className={`${ADMIN_SECTION_TITLE} mb-3`}>Chi tiết Email Template</h2>
        {selected ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            <div className="grid grid-cols-[120px_1fr] gap-2 text-[12.5px]">
              <span className="font-semibold text-[#315C7C]">Tên Email mẫu</span>
              <span className="text-[#28485F]">{selected.name}</span>
              <span className="font-semibold text-[#315C7C]">Tiêu đề</span>
              <span className="text-[#28485F]">{selected.subject}</span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <span className={ADMIN_LABEL}>Nội dung</span>
              <div className="flex min-h-[220px] flex-1 flex-col overflow-hidden rounded-[6px] border border-[#DCE4EB]">
                <RichEditorToolbar />
                <div className="flex-1 overflow-y-auto whitespace-pre-wrap p-3 text-[12.5px] leading-relaxed text-[#28485F]">
                  {selected.content}
                </div>
                <div className="flex items-center justify-between border-t border-[#E5ECF1] bg-[#FAFBFD] px-3 py-1 text-[11px] text-slate-500">
                  <span>+</span>
                  <span>
                    words: {selected.content.trim().split(/\s+/).filter(Boolean).length} | characters:{' '}
                    {selected.content.length}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[12px]">
              <span className="font-semibold text-[#315C7C]">Tệp đính kèm</span>
              {selected.attachments.length > 0 ? (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {selected.attachments.map((file) => (
                    <span
                      key={file}
                      className="inline-flex items-center gap-1 rounded bg-[#EFF5F9] px-2 py-1 text-[11.5px] text-[#315C7C]"
                    >
                      <Paperclip size={12} /> {file}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-0.5 text-slate-400">Chưa có tệp đính kèm</p>
              )}
            </div>
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing({ ...selected, attachments: [...selected.attachments] });
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Pencil size={13} /> Chỉnh sửa
              </button>
            </div>
          </div>
        ) : (
          <p className="py-12 text-center text-[13px] text-slate-400">Chọn một email mẫu để xem chi tiết.</p>
        )}
      </section>

      {editing && (
        <EmailTemplateModal
          initial={editing}
          isNew={creating}
          onClose={() => setEditing(null)}
          onSave={(saved) => {
            if (creating) {
              setItems((prev) => [saved, ...prev]);
              setSelectedId(saved.id);
              onNotify(`Đã thêm email mẫu "${saved.name}".`);
            } else {
              setItems((prev) => prev.map((it) => (it.id === saved.id ? saved : it)));
              onNotify(`Đã cập nhật email mẫu "${saved.name}".`);
            }
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa email mẫu "${deleting.name}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setItems((prev) => prev.filter((it) => it.id !== deleting.id));
            if (selectedId === deleting.id) setSelectedId('');
            onNotify(`Đã xóa email mẫu "${deleting.name}".`);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function EmailTemplateModal({
  initial,
  isNew,
  onClose,
  onSave,
}: {
  initial: AdminEmailTemplate;
  isNew: boolean;
  onClose: () => void;
  onSave: (value: AdminEmailTemplate) => void;
}) {
  const [form, setForm] = useState(initial);
  const [variable, setVariable] = useState<string>(ADMIN_EMAIL_TEMPLATE_VARIABLES[0]);

  return (
    <AdminModal
      title={isNew ? 'Thêm email mẫu' : 'Chỉnh sửa email mẫu'}
      onClose={onClose}
      maxWidthClass="max-w-[740px]"
      footer={
        <>
          <button type="button" onClick={onClose} className={ADMIN_BTN_SECONDARY}>
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={!form.name.trim() || !form.subject.trim() || !form.content.trim()}
            onClick={() => onSave(form)}
            className={ADMIN_BTN_PRIMARY}
          >
            <Save size={14} /> Lưu
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label className={ADMIN_LABEL}>
            Tên Email mẫu <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={ADMIN_INPUT}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <label className={ADMIN_LABEL}>
              Tiêu đề <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className={ADMIN_INPUT}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL}>Biến</label>
            <div className="flex items-center gap-1.5">
              <select
                value={variable}
                onChange={(e) => setVariable(e.target.value)}
                className="h-[32px] rounded-[5px] border border-[#CFD9E0] bg-white px-2 text-[12px]"
              >
                {ADMIN_EMAIL_TEMPLATE_VARIABLES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    content: prev.content ? `${prev.content} ${variable}` : variable,
                  }))
                }
                className="h-[32px] rounded-[5px] bg-[#2D556E] px-3 text-[12px] font-semibold text-white hover:bg-[#1E3D50]"
              >
                Thêm
              </button>
            </div>
          </div>
        </div>
        <div>
          <label className={ADMIN_LABEL}>
            Nội dung <span className="text-rose-500">*</span>
          </label>
          <div className="overflow-hidden rounded-[6px] border border-[#CFD9E0]">
            <RichEditorToolbar
              onInsert={(snippet) =>
                setForm((prev) => ({ ...prev, content: `${prev.content}${snippet}` }))
              }
            />
            <textarea
              rows={10}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full resize-y p-3 text-[12.5px] text-[#28485F] focus:outline-none"
            />
            <div className="flex items-center justify-between border-t border-[#E5ECF1] bg-[#FAFBFD] px-3 py-1 text-[11px] text-slate-500">
              <span className="rounded bg-[#E5F1FA] px-1.5 py-0.5 text-[#2D556E]">&lt;p&gt;</span>
              <span>
                words: {form.content.trim().split(/\s+/).filter(Boolean).length} | characters:{' '}
                {form.content.length}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              attachments: [...prev.attachments, `Tai_lieu_${prev.attachments.length + 1}.pdf`],
            }))
          }
          className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#EFF3F6] px-3 text-[12px] font-medium text-[#315C7C] hover:bg-[#E1E9F0]"
        >
          <Paperclip size={13} /> Tệp đính kèm
        </button>
        {form.attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {form.attachments.map((file, idx) => (
              <span
                key={`${file}-${idx}`}
                className="inline-flex items-center gap-1 rounded bg-[#EFF5F9] px-2 py-1 text-[11.5px] text-[#315C7C]"
              >
                {file}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      attachments: prev.attachments.filter((_, i) => i !== idx),
                    }))
                  }
                  className="hover:text-rose-600"
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </AdminModal>
  );
}

function ReplyTemplateTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<AdminReplyTemplate[]>(INITIAL_REPLY_TEMPLATES);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_REPLY_TEMPLATES[0].id);
  const [editing, setEditing] = useState<AdminReplyTemplate | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<AdminReplyTemplate | null>(null);

  const filtered = items.filter((it) =>
    it.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selected = items.find((it) => it.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
      <section className={`${ADMIN_CARD} flex min-h-0 flex-col`}>
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
          <h2 className={ADMIN_SECTION_TITLE}>Danh sách Reply Template</h2>
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing({
                id: `rp-${Date.now()}`,
                name: '',
                channel: 'Chat',
                content: '',
              });
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus size={14} /> Tạo mới
          </button>
        </div>
        <div className="px-4 pb-3">
          <label className={ADMIN_LABEL}>Tên reply template</label>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm..."
              className={`${ADMIN_INPUT} pr-8`}
            />
            <Search size={14} className="pointer-events-none absolute top-2.5 right-2.5 text-[#F76522]" />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto border-t border-[#E5ECF1]">
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#E6EEF3] text-left text-[#315C7C]">
              <tr>
                <th className="w-[92px] whitespace-nowrap border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Hành động
                </th>
                <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Tên reply template
                </th>
                <th className="w-[100px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Kênh
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`cursor-pointer ${
                    selected?.id === item.id ? 'bg-[#FFEFE5]' : 'hover:bg-[#F7FAFC]'
                  }`}
                >
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 text-[#52718A]">
                      <button type="button" onClick={() => setSelectedId(item.id)}>
                        <Info size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(item)}
                        className="hover:text-rose-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#28485F]">{item.name}</td>
                  <td className="px-3 py-2.5 text-[#52718A]">{item.channel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AdminPagination total={filtered.length} page={1} pageSize={10} onPageChange={() => {}} />
      </section>

      <section className={`${ADMIN_CARD} flex min-h-0 flex-col p-4`}>
        <h2 className={`${ADMIN_SECTION_TITLE} mb-3`}>Chi tiết Reply Template</h2>
        {selected ? (
          <div className="flex flex-1 flex-col gap-3">
            <div className="grid grid-cols-[110px_1fr] gap-2 text-[12.5px]">
              <span className="font-semibold text-[#315C7C]">Tên *</span>
              <span className="text-[#28485F]">{selected.name}</span>
              <span className="font-semibold text-[#315C7C]">Kênh</span>
              <span className="text-[#28485F]">{selected.channel}</span>
            </div>
            <div className="flex-1">
              <label className={ADMIN_LABEL}>Nội dung</label>
              <textarea
                readOnly
                rows={9}
                value={selected.content}
                className="w-full rounded-[5px] border border-[#CFD9E0] bg-[#FAFBFD] p-3 text-[12.5px] leading-relaxed text-[#28485F]"
              />
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing({ ...selected });
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Pencil size={13} /> Chỉnh sửa
              </button>
            </div>
          </div>
        ) : (
          <p className="py-12 text-center text-slate-400">Chọn một reply template.</p>
        )}
      </section>

      {editing && (
        <AdminModal
          title={creating ? 'Tạo mới' : 'Chỉnh sửa Reply Template'}
          onClose={() => setEditing(null)}
          footer={
            <button
              type="button"
              disabled={!editing.name.trim() || !editing.content.trim()}
              onClick={() => {
                if (creating) {
                  setItems((prev) => [editing, ...prev]);
                  setSelectedId(editing.id);
                  onNotify(`Đã tạo reply template "${editing.name}".`);
                } else {
                  setItems((prev) => prev.map((x) => (x.id === editing.id ? editing : x)));
                  onNotify(`Đã cập nhật reply template "${editing.name}".`);
                }
                setEditing(null);
              }}
              className={ADMIN_BTN_PRIMARY}
            >
              <Save size={14} /> Lưu
            </button>
          }
        >
          <div className="space-y-3">
            <div>
              <label className={ADMIN_LABEL}>
                Tên reply template <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL}>Kênh</label>
              <select
                value={editing.channel}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    channel: e.target.value as AdminReplyTemplate['channel'],
                  })
                }
                className={ADMIN_INPUT}
              >
                {['Chat', 'Fanpage comment'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={ADMIN_LABEL}>
                Nội dung <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={7}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="w-full rounded-[5px] border border-[#CFD9E0] p-2.5 text-[12.5px] text-[#28485F] focus:border-[#F76522] focus:outline-none"
              />
            </div>
          </div>
        </AdminModal>
      )}

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa reply template "${deleting.name}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setItems((prev) => prev.filter((x) => x.id !== deleting.id));
            onNotify(`Đã xóa reply template "${deleting.name}".`);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function SupportTemplateTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<AdminSupportTemplate[]>(INITIAL_SUPPORT_TEMPLATES);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SUPPORT_TEMPLATES[0].id);
  const [editing, setEditing] = useState<AdminSupportTemplate | null>(null);
  const [creating, setCreating] = useState(false);
  const [wcPickerOpen, setWcPickerOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminSupportTemplate | null>(null);
  const [reqVar, setReqVar] = useState<string>(ADMIN_TEMPLATE_VARIABLES[0]);
  const [handVar, setHandVar] = useState<string>(ADMIN_TEMPLATE_VARIABLES[0]);

  const filtered = items.filter((it) =>
    it.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selected = items.find((it) => it.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
      <section className={`${ADMIN_CARD} flex min-h-0 flex-col`}>
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
          <h2 className={ADMIN_SECTION_TITLE}>Danh sách Hỗ trợ khách hàng</h2>
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing({
                id: `sp-${Date.now()}`,
                name: '',
                customerRequest: '',
                handlingContent: '',
                workcodes: [],
              });
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus size={14} /> Tạo mới Hỗ trợ khách hàng
          </button>
        </div>
        <div className="px-4 pb-3">
          <label className={ADMIN_LABEL}>Tên Template</label>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm"
              className={`${ADMIN_INPUT} pr-8`}
            />
            <Search size={14} className="pointer-events-none absolute top-2.5 right-2.5 text-[#F76522]" />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto border-t border-[#E5ECF1]">
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#E6EEF3] text-left text-[#315C7C]">
              <tr>
                <th className="w-[92px] whitespace-nowrap border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Hành động
                </th>
                <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Tên Template ↑
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`cursor-pointer ${
                    selected?.id === item.id ? 'bg-[#FFEFE5]' : 'hover:bg-[#F7FAFC]'
                  }`}
                >
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 text-[#52718A]">
                      <button type="button" onClick={() => setSelectedId(item.id)}>
                        <Info size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(item)}
                        className="hover:text-rose-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#28485F]">{item.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AdminPagination total={filtered.length} page={1} pageSize={10} onPageChange={() => {}} />
      </section>

      <section className={`${ADMIN_CARD} flex min-h-0 flex-col gap-3 overflow-y-auto p-4`}>
        <h2 className={ADMIN_SECTION_TITLE}>Thông tin Template HTKH</h2>
        {selected ? (
          <>
            <div>
              <label className={ADMIN_LABEL}>Tên Template</label>
              <input readOnly value={selected.name} className={`${ADMIN_INPUT} bg-[#FAFBFD]`} />
            </div>
            <div>
              <label className={ADMIN_LABEL}>Yêu cầu của Khách hàng</label>
              <textarea
                readOnly
                rows={3}
                value={selected.customerRequest}
                className="w-full rounded-[5px] border border-[#CFD9E0] bg-[#FAFBFD] p-2.5 text-[12.5px] text-[#28485F]"
              />
            </div>
            <div>
              <label className={ADMIN_LABEL}>Nội dung xử lý</label>
              <textarea
                readOnly
                rows={3}
                value={selected.handlingContent}
                className="w-full rounded-[5px] border border-[#CFD9E0] bg-[#FAFBFD] p-2.5 text-[12.5px] text-[#28485F]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing({ ...selected, workcodes: [...selected.workcodes] });
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Pencil size={13} /> Chỉnh sửa
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <h3 className={ADMIN_SECTION_TITLE}>Danh sách Workcode</h3>
              <button
                type="button"
                onClick={() => setWcPickerOpen(true)}
                className={ADMIN_BTN_PRIMARY}
              >
                <Plus size={14} /> Chọn
              </button>
            </div>
            <div className="overflow-hidden rounded border border-[#E1E8EE]">
              <table className="w-full border-collapse text-[12.5px]">
                <thead className="bg-[#E6EEF3] text-left text-[#315C7C]">
                  <tr>
                    <th className="w-[74px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                      Hành động
                    </th>
                    <th className="w-[52px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                      STT
                    </th>
                    <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                      Tên Workcode ↑
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F6]">
                  {selected.workcodes.map((wc, idx) => (
                    <tr key={wc}>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => {
                            setItems((prev) =>
                              prev.map((it) =>
                                it.id === selected.id
                                  ? { ...it, workcodes: it.workcodes.filter((w) => w !== wc) }
                                  : it
                              )
                            );
                            onNotify(`Đã gỡ Workcode "${wc}".`);
                          }}
                          className="text-[#52718A] hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                      <td className="px-3 py-2 text-[#52718A]">{idx + 1}</td>
                      <td className="px-3 py-2 text-[#28485F]">{wc}</td>
                    </tr>
                  ))}
                  {selected.workcodes.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-5 text-center text-slate-400">
                        Chưa gắn Workcode nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <AdminPagination
                total={selected.workcodes.length}
                page={1}
                pageSize={10}
                onPageChange={() => {}}
                compact
              />
            </div>
          </>
        ) : (
          <p className="py-12 text-center text-slate-400">Chọn một template HTKH.</p>
        )}
      </section>

      {editing && (
        <AdminModal
          title={creating ? 'Tạo mới Hỗ trợ khách hàng' : 'Chỉnh sửa Hỗ trợ khách hàng'}
          onClose={() => setEditing(null)}
          maxWidthClass="max-w-[760px]"
          footer={
            <>
              <button type="button" onClick={() => setEditing(null)} className={ADMIN_BTN_SECONDARY}>
                <X size={13} /> Hủy bỏ
              </button>
              <button
                type="button"
                disabled={!editing.name.trim()}
                onClick={() => {
                  if (creating) {
                    setItems((prev) => [editing, ...prev]);
                    setSelectedId(editing.id);
                    onNotify(`Đã tạo mẫu HTKH "${editing.name}".`);
                  } else {
                    setItems((prev) => prev.map((x) => (x.id === editing.id ? editing : x)));
                    onNotify(`Đã cập nhật mẫu HTKH "${editing.name}".`);
                  }
                  setEditing(null);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Save size={14} /> Lưu
              </button>
            </>
          }
        >
          <div className="space-y-3">
            <div>
              <label className={ADMIN_LABEL}>Tên Template</label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL}>Yêu cầu của Khách hàng</label>
              <div className="mb-1.5 flex items-center gap-2">
                <select
                  value={reqVar}
                  onChange={(e) => setReqVar(e.target.value)}
                  className="h-[30px] rounded-[5px] border border-[#CFD9E0] bg-white px-2 text-[12px]"
                >
                  {ADMIN_TEMPLATE_VARIABLES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setEditing((prev) =>
                      prev ? { ...prev, customerRequest: `${prev.customerRequest} ${reqVar}`.trim() } : prev
                    )
                  }
                  className="h-[30px] rounded-[5px] bg-[#2D556E] px-3 text-[12px] font-semibold text-white hover:bg-[#1E3D50]"
                >
                  Thêm biến
                </button>
              </div>
              <textarea
                rows={3}
                value={editing.customerRequest}
                onChange={(e) => setEditing({ ...editing, customerRequest: e.target.value })}
                className="w-full rounded-[5px] border border-[#CFD9E0] p-2.5 text-[12.5px] focus:border-[#F76522] focus:outline-none"
              />
            </div>
            <div>
              <label className={ADMIN_LABEL}>Nội dung xử lý</label>
              <div className="mb-1.5 flex items-center gap-2">
                <select
                  value={handVar}
                  onChange={(e) => setHandVar(e.target.value)}
                  className="h-[30px] rounded-[5px] border border-[#CFD9E0] bg-white px-2 text-[12px]"
                >
                  {ADMIN_TEMPLATE_VARIABLES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setEditing((prev) =>
                      prev ? { ...prev, handlingContent: `${prev.handlingContent} ${handVar}`.trim() } : prev
                    )
                  }
                  className="h-[30px] rounded-[5px] bg-[#2D556E] px-3 text-[12px] font-semibold text-white hover:bg-[#1E3D50]"
                >
                  Thêm biến
                </button>
              </div>
              <textarea
                rows={3}
                value={editing.handlingContent}
                onChange={(e) => setEditing({ ...editing, handlingContent: e.target.value })}
                className="w-full rounded-[5px] border border-[#CFD9E0] p-2.5 text-[12.5px] focus:border-[#F76522] focus:outline-none"
              />
            </div>
          </div>
        </AdminModal>
      )}

      {wcPickerOpen && selected && (
        <WorkcodePickerModal
          selected={selected.workcodes}
          onClose={() => setWcPickerOpen(false)}
          onConfirm={(workcodes) => {
            setItems((prev) =>
              prev.map((it) => (it.id === selected.id ? { ...it, workcodes } : it))
            );
            onNotify(`Đã cập nhật ${workcodes.length} Workcode cho "${selected.name}".`);
            setWcPickerOpen(false);
          }}
        />
      )}

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa mẫu HTKH "${deleting.name}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setItems((prev) => prev.filter((x) => x.id !== deleting.id));
            onNotify(`Đã xóa mẫu HTKH "${deleting.name}".`);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

export function AdminPersonalLibraryView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<AdminPersonalLibraryItem[]>(INITIAL_PERSONAL_LIBRARY);
  const [query, setQuery] = useState('');
  const [modalItem, setModalItem] = useState<AdminPersonalLibraryItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleting, setDeleting] = useState<AdminPersonalLibraryItem | null>(null);

  const filtered = items.filter((it) =>
    it.content.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 items-center gap-6 rounded-lg border border-[#E1E8EE] bg-white px-4">
        <span className="border-b-2 border-[#F76522] py-2.5 text-[13px] font-semibold text-[#F76522]">
          Message
        </span>
      </div>

      <section className={`${ADMIN_CARD} flex min-h-0 flex-1 flex-col`}>
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
          <h2 className={ADMIN_SECTION_TITLE}>Message</h2>
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setModalItem({
                id: `pl-${Date.now()}`,
                category: 'Message',
                channel: 'Chat',
                content: '',
              });
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus size={14} /> Tạo
          </button>
        </div>
        <div className="px-4 pb-2.5">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm"
              className={`${ADMIN_INPUT} pr-8`}
            />
            <Search size={14} className="pointer-events-none absolute top-2.5 right-2.5 text-[#F76522]" />
          </div>
        </div>
        <div className="flex items-center justify-between px-4 pb-2 text-[12px] text-[#52718A]">
          <span>
            Tổng số: <strong className="text-[#28485F]">{filtered.length}</strong> bản ghi
          </span>
          <div className="flex items-center gap-2">
            <button type="button" className={ADMIN_BTN_SECONDARY}>
              <Columns3 size={13} /> Cột hiển thị
            </button>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="grid size-8 place-items-center rounded-[5px] border border-[#D4DFE6] hover:bg-[#EFF5F9]"
              title="Làm mới"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto border-t border-[#E5ECF1]">
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#E6EEF3] text-left text-[#315C7C]">
              <tr>
                <th className="w-[88px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Hành động
                </th>
                <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">Nội dung ↓</th>
                <th className="w-[160px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                  Kênh sử dụng
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F7FAFC]">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2 text-[#52718A]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNew(false);
                          setModalItem({ ...item });
                        }}
                        className="hover:text-[#F76522]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(item)}
                        className="hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[#28485F]">{item.content}</td>
                  <td className="px-3 py-2.5 text-[#52718A]">{item.channel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AdminPagination total={filtered.length} page={1} pageSize={10} onPageChange={() => {}} />
      </section>

      {modalItem && (
        <AdminModal
          title="Thêm vào thư viện cá nhân"
          onClose={() => setModalItem(null)}
          maxWidthClass="max-w-[520px]"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="inline-flex h-8 items-center rounded-[5px] border border-[#F76522] bg-white px-3 text-[12px] font-semibold text-[#F76522] hover:bg-[#FFF5EE]"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={!modalItem.content.trim()}
                onClick={() => {
                  if (isNew) {
                    setItems((prev) => [modalItem, ...prev]);
                    onNotify('Đã thêm mẫu câu vào thư viện cá nhân.');
                  } else {
                    setItems((prev) => prev.map((x) => (x.id === modalItem.id ? modalItem : x)));
                    onNotify('Đã cập nhật mẫu câu cá nhân.');
                  }
                  setModalItem(null);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                ✓ Lưu
              </button>
            </>
          }
        >
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={ADMIN_LABEL}>Phân loại</label>
                <select
                  value={modalItem.category}
                  onChange={(e) =>
                    setModalItem({
                      ...modalItem,
                      category: e.target.value as AdminPersonalLibraryItem['category'],
                    })
                  }
                  className={ADMIN_INPUT}
                >
                  <option value="Message">Message</option>
                </select>
              </div>
              <div>
                <label className={ADMIN_LABEL}>Kênh sử dụng</label>
                <select
                  value={modalItem.channel}
                  onChange={(e) =>
                    setModalItem({
                      ...modalItem,
                      channel: e.target.value as AdminPersonalLibraryItem['channel'],
                    })
                  }
                  className={ADMIN_INPUT}
                >
                  <option value="Chat">Chat</option>
                </select>
              </div>
            </div>
            <div>
              <label className={ADMIN_LABEL}>Nội dung</label>
              <textarea
                rows={4}
                value={modalItem.content}
                onChange={(e) => setModalItem({ ...modalItem, content: e.target.value })}
                className="w-full rounded-[5px] border border-[#CFD9E0] p-2.5 text-[12.5px] focus:border-[#F76522] focus:outline-none"
              />
            </div>
          </div>
        </AdminModal>
      )}

      {deleting && (
        <ConfirmDeleteModal
          message="Bạn có chắc muốn xóa mẫu câu cá nhân này?"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setItems((prev) => prev.filter((x) => x.id !== deleting.id));
            onNotify('Đã xóa mẫu câu cá nhân.');
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}
