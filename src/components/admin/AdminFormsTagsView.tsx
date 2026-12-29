import { useState } from 'react';
import {
  Copy,
  Pencil,
  Plus,
  PlusCircle,
  Save,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  DB_TABLE_COLUMNS,
  INITIAL_DYNAMIC_FORMS,
  INITIAL_KEYWORDS,
  INITIAL_TAGS,
  type AdminDynamicForm,
  type AdminKeyword,
  type AdminTag,
  type DynamicFieldType,
  type DynamicFormQuestion,
  type DynamicFormStatus,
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
} from './AdminShared';

const STATUS_BADGE: Record<DynamicFormStatus, string> = {
  Nháp: 'bg-blue-50 text-blue-700',
  'Hoạt động': 'bg-emerald-50 text-emerald-700',
  Dừng: 'bg-slate-100 text-slate-600',
};

const FIELD_TYPES: DynamicFieldType[] = [
  'Văn bản ngắn',
  'Văn bản dài',
  'Số',
  'Ngày',
  'Danh sách chọn',
  'Checkbox',
];

export function AdminDynamicFormView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [forms, setForms] = useState<AdminDynamicForm[]>(INITIAL_DYNAMIC_FORMS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_DYNAMIC_FORMS[0].id);

  const selected = forms.find((f) => f.id === selectedId) ?? forms[0] ?? null;

  const updateSelected = (updater: (form: AdminDynamicForm) => AdminDynamicForm) => {
    if (!selected) return;
    setForms((prev) => prev.map((f) => (f.id === selected.id ? updater(f) : f)));
  };

  const addQuestion = () => {
    const q: DynamicFormQuestion = {
      id: `q-${Date.now()}`,
      label: 'Câu hỏi mới',
      type: 'Văn bản ngắn',
      required: false,
      source: 'UserFill',
    };
    updateSelected((f) => ({ ...f, questions: [...f.questions, q] }));
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 items-center justify-between">
        <h1 className="text-[18px] font-bold text-[#152836]">Cấu hình Form</h1>
        <button
          type="button"
          onClick={() => {
            const next: AdminDynamicForm = {
              id: `df-${Date.now()}`,
              name: `Form mới ${forms.length + 1}`,
              status: 'Nháp',
              questions: [
                {
                  id: `q-${Date.now()}`,
                  label: 'Nội dung ghi nhận',
                  type: 'Văn bản dài',
                  required: false,
                  source: 'UserFill',
                },
              ],
            };
            setForms((prev) => [next, ...prev]);
            setSelectedId(next.id);
            onNotify(`Đã tạo "${next.name}".`);
          }}
          className={ADMIN_BTN_PRIMARY}
        >
          <Plus size={14} /> Tạo form
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className={`${ADMIN_CARD} flex min-h-0 flex-col gap-2 overflow-y-auto p-3`}>
          {forms.map((form) => {
            const active = selected?.id === form.id;
            return (
              <button
                key={form.id}
                type="button"
                onClick={() => setSelectedId(form.id)}
                className={`flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[#F76522] bg-[#FFF4EC]'
                    : 'border-[#E6EDF2] bg-white hover:bg-[#F7FAFC]'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[#1E3B50]">{form.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-slate-500">
                    {form.questions.length} câu
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${STATUS_BADGE[form.status]}`}
                >
                  {form.status}
                </span>
              </button>
            );
          })}
        </aside>

        <section className={`${ADMIN_CARD} flex min-h-0 flex-col overflow-hidden`}>
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5ECF1] px-5 pt-4">
                <div>
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) => updateSelected((f) => ({ ...f, name: e.target.value }))}
                    className="rounded border border-transparent px-1 text-[16px] font-bold text-[#152836] hover:border-[#DCE4EB] focus:border-[#F76522] focus:outline-none"
                  />
                  <div className="mt-2">
                    <span className="inline-block border-b-2 border-[#F76522] pb-2 text-[12.5px] font-semibold text-[#F76522]">
                      Thiết kế
                    </span>
                  </div>
                </div>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    updateSelected((f) => ({
                      ...f,
                      status: e.target.value as DynamicFormStatus,
                    }))
                  }
                  className="h-8 rounded-[5px] border border-[#CFD9E0] bg-white px-2.5 text-[12.5px] font-medium text-[#28485F]"
                >
                  <option value="Nháp">Nháp</option>
                  <option value="Hoạt động">Hoạt động</option>
                  <option value="Dừng">Dừng</option>
                </select>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
                {selected.questions.map((q, index) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-[#DCE4EB] bg-white p-4 shadow-2xs"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#52718A]">
                        CÂU {index + 1}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <select
                          value={q.type}
                          onChange={(e) =>
                            updateSelected((f) => ({
                              ...f,
                              questions: f.questions.map((item) =>
                                item.id === q.id
                                  ? { ...item, type: e.target.value as DynamicFieldType }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 rounded-[5px] border border-[#CFD9E0] bg-white px-2 text-[12px]"
                        >
                          {FIELD_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#315C7C]">
                          <input
                            type="checkbox"
                            checked={q.required}
                            onChange={(e) =>
                              updateSelected((f) => ({
                                ...f,
                                questions: f.questions.map((item) =>
                                  item.id === q.id
                                    ? { ...item, required: e.target.checked }
                                    : item
                                ),
                              }))
                            }
                            className="accent-[#F76522]"
                          />
                          Bắt buộc
                        </label>
                        <button
                          type="button"
                          title="Nhân bản"
                          onClick={() =>
                            updateSelected((f) => ({
                              ...f,
                              questions: [
                                ...f.questions.slice(0, index + 1),
                                { ...q, id: `q-${Date.now()}` },
                                ...f.questions.slice(index + 1),
                              ],
                            }))
                          }
                          className="text-[#52718A] hover:text-[#F76522]"
                        >
                          <Copy size={15} />
                        </button>
                        <button
                          type="button"
                          title="Xóa câu hỏi"
                          onClick={() =>
                            updateSelected((f) => ({
                              ...f,
                              questions: f.questions.filter((item) => item.id !== q.id),
                            }))
                          }
                          className="text-[#52718A] hover:text-rose-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={q.label}
                      onChange={(e) =>
                        updateSelected((f) => ({
                          ...f,
                          questions: f.questions.map((item) =>
                            item.id === q.id ? { ...item, label: e.target.value } : item
                          ),
                        }))
                      }
                      className={`${ADMIN_INPUT} mb-3 font-medium`}
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={ADMIN_LABEL}>Nguồn dữ liệu</label>
                        <select
                          value={q.source}
                          onChange={(e) => {
                            const src = e.target.value as 'UserFill' | 'Database';
                            updateSelected((f) => ({
                              ...f,
                              questions: f.questions.map((item) =>
                                item.id === q.id
                                  ? {
                                      ...item,
                                      source: src,
                                      dbTable: src === 'Database' ? 'MbAccount' : undefined,
                                      dbColumn: src === 'Database' ? 'AccountNumber' : undefined,
                                    }
                                  : item
                              ),
                            }));
                          }}
                          className={ADMIN_INPUT}
                        >
                          <option value="UserFill">UserFill</option>
                          <option value="Database">Database</option>
                        </select>
                      </div>
                      {q.source === 'Database' && (
                        <>
                          <div>
                            <label className={ADMIN_LABEL}>Bảng dữ liệu</label>
                            <select
                              value={q.dbTable ?? 'MbAccount'}
                              onChange={(e) => {
                                const tbl = e.target.value;
                                updateSelected((f) => ({
                                  ...f,
                                  questions: f.questions.map((item) =>
                                    item.id === q.id
                                      ? {
                                          ...item,
                                          dbTable: tbl,
                                          dbColumn: DB_TABLE_COLUMNS[tbl]?.[0] ?? '',
                                        }
                                      : item
                                  ),
                                }));
                              }}
                              className={ADMIN_INPUT}
                            >
                              {Object.keys(DB_TABLE_COLUMNS).map((tbl) => (
                                <option key={tbl} value={tbl}>
                                  {tbl}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className={ADMIN_LABEL}>Cột</label>
                            <select
                              value={q.dbColumn ?? ''}
                              onChange={(e) =>
                                updateSelected((f) => ({
                                  ...f,
                                  questions: f.questions.map((item) =>
                                    item.id === q.id ? { ...item, dbColumn: e.target.value } : item
                                  ),
                                }))
                              }
                              className={ADMIN_INPUT}
                            >
                              {(DB_TABLE_COLUMNS[q.dbTable ?? 'MbAccount'] ?? []).map((col) => (
                                <option key={col} value={col}>
                                  {col}
                                </option>
                              ))}
                            </select>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addQuestion}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#C7D3DC] text-[13px] font-semibold text-[#315C7C] transition-colors hover:border-[#F76522] hover:bg-[#FFF8F3] hover:text-[#F76522]"
                >
                  <Plus size={15} /> Thêm câu hỏi
                </button>
              </div>
            </>
          ) : (
            <p className="py-12 text-center text-slate-400">Chọn một form để thiết kế.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export function AdminKeywordsView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [keywords, setKeywords] = useState<AdminKeyword[]>(INITIAL_KEYWORDS);
  const [tags] = useState<AdminTag[]>(INITIAL_TAGS);
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftKeyword, setDraftKeyword] = useState('');
  const [draftEmailClass, setDraftEmailClass] =
    useState<AdminKeyword['emailClassification']>('Không');
  const [draftTagIds, setDraftTagIds] = useState<string[]>([]);
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminKeyword | null>(null);

  const filtered = keywords.filter((kw) =>
    kw.keyword.toLowerCase().includes(query.trim().toLowerCase())
  );

  const resetForm = () => {
    setEditingId(null);
    setDraftKeyword('');
    setDraftEmailClass('Không');
    setDraftTagIds([]);
  };

  return (
    <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-2">
      <section className={`${ADMIN_CARD} flex min-h-0 flex-col`}>
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
          <h2 className={ADMIN_SECTION_TITLE}>Danh sách Keyword</h2>
          <button type="button" onClick={resetForm} className={ADMIN_BTN_PRIMARY}>
            <Plus size={14} /> Tạo mới
          </button>
        </div>
        <div className="px-4 pb-3">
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
            <thead className="sticky top-0 bg-[#F4F7FA] text-left text-[#315C7C]">
              <tr>
                <th className="w-[82px] border-b border-[#E1E8EE] px-3 py-2 font-semibold">
                  Hoạt động
                </th>
                <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">Từ khoá</th>
                <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">Thẻ</th>
                <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">
                  Phân loại email ▼
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {filtered.map((kw) => (
                <tr key={kw.id} className="hover:bg-[#F7FAFC]">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2 text-[#52718A]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(kw.id);
                          setDraftKeyword(kw.keyword);
                          setDraftEmailClass(kw.emailClassification);
                          setDraftTagIds(kw.tagIds);
                        }}
                        className="hover:text-[#F76522]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(kw)}
                        className="hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#28485F]">{kw.keyword}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {kw.tagIds.map((tid) => {
                        const tag = tags.find((t) => t.id === tid);
                        return tag ? (
                          <span
                            key={tid}
                            className="rounded bg-[#FFF1E6] px-1.5 py-0.5 text-[11px] font-medium text-[#C84312]"
                          >
                            {tag.name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[#52718A]">
                    {kw.emailClassification === 'Không' ? 'None' : kw.emailClassification}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AdminPagination total={filtered.length} page={1} pageSize={10} onPageChange={() => {}} />
      </section>

      <section className={`${ADMIN_CARD} flex flex-col gap-3 p-4`}>
        <h2 className={ADMIN_SECTION_TITLE}>{editingId ? 'Chỉnh sửa từ khóa' : 'Thêm mới'}</h2>
        <div>
          <label className={ADMIN_LABEL}>Từ khoá</label>
          <input
            type="text"
            value={draftKeyword}
            onChange={(e) => setDraftKeyword(e.target.value)}
            placeholder="Nhập từ khóa..."
            className={ADMIN_INPUT}
          />
        </div>
        <div className="max-w-[260px]">
          <label className={ADMIN_LABEL}>Phân loại email</label>
          <select
            value={draftEmailClass}
            onChange={(e) =>
              setDraftEmailClass(e.target.value as AdminKeyword['emailClassification'])
            }
            className={ADMIN_INPUT}
          >
            {['Không', 'Khiếu nại', 'Hỗ trợ', 'Khẩn cấp', 'Spam'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <button
            type="button"
            onClick={() => setTagModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#EFF3F6] px-3 text-[12px] font-medium text-[#315C7C] hover:bg-[#E1E9F0]"
          >
            <Tag size={13} /> Gắn tag ({draftTagIds.length})
          </button>
          {draftTagIds.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {draftTagIds.map((tid) => {
                const tag = tags.find((t) => t.id === tid);
                return tag ? (
                  <span
                    key={tid}
                    className="rounded-full bg-[#FFF1E6] px-2.5 py-0.5 text-[11.5px] font-medium text-[#C84312]"
                  >
                    {tag.name}
                  </span>
                ) : null;
              })}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          {editingId && (
            <button type="button" onClick={resetForm} className={ADMIN_BTN_SECONDARY}>
              Hủy
            </button>
          )}
          <button
            type="button"
            disabled={!draftKeyword.trim()}
            onClick={() => {
              if (editingId) {
                setKeywords((prev) =>
                  prev.map((k) =>
                    k.id === editingId
                      ? {
                          ...k,
                          keyword: draftKeyword.trim(),
                          emailClassification: draftEmailClass,
                          tagIds: draftTagIds,
                        }
                      : k
                  )
                );
                onNotify(`Đã cập nhật từ khóa "${draftKeyword.trim()}".`);
              } else {
                setKeywords((prev) => [
                  ...prev,
                  {
                    id: `kw-${Date.now()}`,
                    keyword: draftKeyword.trim(),
                    emailClassification: draftEmailClass,
                    tagIds: draftTagIds,
                  },
                ]);
                onNotify(`Đã thêm từ khóa "${draftKeyword.trim()}".`);
              }
              resetForm();
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            <Save size={14} /> Lưu
          </button>
        </div>
      </section>

      {tagModalOpen && (
        <AdminModal
          title="Gắn tag"
          onClose={() => setTagModalOpen(false)}
          maxWidthClass="max-w-[680px]"
          footer={
            <>
              <button
                type="button"
                onClick={() => setTagModalOpen(false)}
                className={ADMIN_BTN_PRIMARY}
              >
                <Save size={13} /> Lưu
              </button>
              <button
                type="button"
                onClick={() => setTagModalOpen(false)}
                className={ADMIN_BTN_SECONDARY}
              >
                Hủy
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {tags.map((tag) => {
              const checked = draftTagIds.includes(tag.id);
              return (
                <label
                  key={tag.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-[6px] border px-3 py-2.5 text-[12.5px] ${
                    checked
                      ? 'border-[#F76522] bg-[#FFF5EE] text-[#C84312]'
                      : 'border-[#DCE4EB] text-[#28485F] hover:bg-[#F7FAFC]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setDraftTagIds((prev) =>
                        prev.includes(tag.id)
                          ? prev.filter((id) => id !== tag.id)
                          : [...prev, tag.id]
                      )
                    }
                    className="accent-[#F76522]"
                  />
                  <span>{tag.name}</span>
                </label>
              );
            })}
          </div>
        </AdminModal>
      )}

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa từ khóa "${deleting.keyword}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setKeywords((prev) => prev.filter((k) => k.id !== deleting.id));
            onNotify(`Đã xóa từ khóa "${deleting.keyword}".`);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

export function AdminTagsView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [tags, setTags] = useState<AdminTag[]>(INITIAL_TAGS);
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<AdminTag | null>(null);

  const filtered = tags.filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section className={`${ADMIN_CARD} flex h-full min-h-0 flex-col p-4`}>
      <div className="mb-3 max-w-[520px]">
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

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="bg-[#FAFBFD] text-left text-[#315C7C]">
            <tr>
              <th className="w-[82px] border-b border-[#E5ECF1] px-3 py-2 font-semibold">
                Hoạt động
              </th>
              <th className="border-b border-[#E5ECF1] px-3 py-2 font-semibold">Tag</th>
              <th className="w-[320px] border-b border-[#E5ECF1] px-3 py-2 font-semibold">Loại</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F6]">
            {filtered.map((tag) => (
              <tr key={tag.id}>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setDeleting(tag)}
                    className="text-rose-500 hover:text-rose-700"
                    title="Xóa thẻ"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={tag.name}
                    placeholder="Nhập tên thẻ..."
                    onChange={(e) =>
                      setTags((prev) =>
                        prev.map((item) =>
                          item.id === tag.id ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    className={ADMIN_INPUT}
                  />
                </td>
                <td className="px-3 py-2">
                  <select
                    value={tag.type}
                    onChange={(e) =>
                      setTags((prev) =>
                        prev.map((item) =>
                          item.id === tag.id
                            ? { ...item, type: e.target.value as AdminTag['type'] }
                            : item
                        )
                      )
                    }
                    className={ADMIN_INPUT}
                  >
                    <option value="Tag chung">Tag chung</option>
                    <option value="Tag cho khách hàng">Tag cho khách hàng</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button
          type="button"
          onClick={() =>
            setTags((prev) => [
              ...prev,
              { id: `tag-${Date.now()}`, name: '', type: 'Tag chung' },
            ])
          }
          className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#315C7C] hover:text-[#F76522]"
          title="Thêm dòng thẻ"
        >
          <PlusCircle size={18} /> Thêm thẻ mới
        </button>
      </div>

      <div className="flex justify-center border-t border-[#E5ECF1] pt-3">
        <button
          type="button"
          onClick={() => onNotify(`Đã lưu ${tags.filter((t) => t.name.trim()).length} thẻ (Tag).`)}
          className={ADMIN_BTN_PRIMARY}
        >
          <Save size={14} /> Lưu
        </button>
      </div>

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa thẻ "${deleting.name || '(chưa đặt tên)'}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setTags((prev) => prev.filter((t) => t.id !== deleting.id));
            onNotify('Đã xóa thẻ (Tag).');
            setDeleting(null);
          }}
        />
      )}
    </section>
  );
}
