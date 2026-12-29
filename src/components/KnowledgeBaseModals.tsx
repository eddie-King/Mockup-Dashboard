import React, { useState } from 'react';
import { Eraser, X } from 'lucide-react';
import type { KbConfigItem, KbFolder, KbImportance } from '../data/knowledgeBaseData';

export interface KbAdvancedFilter {
  keyword: string;
  searchBy: 'all' | 'title' | 'shortDescription' | 'content';
  tag: string;
  importance: '' | KbImportance;
  includeExpired: boolean;
}

interface AdvancedSearchModalProps {
  initialFilter: KbAdvancedFilter;
  tags: KbConfigItem[];
  onApply: (filter: KbAdvancedFilter) => void;
  onClose: () => void;
}

export const AdvancedSearchModal: React.FC<AdvancedSearchModalProps> = ({
  initialFilter,
  tags,
  onApply,
  onClose,
}) => {
  const [draft, setDraft] = useState<KbAdvancedFilter>(initialFilter);

  const handleReset = () => {
    setDraft({
      keyword: '',
      searchBy: 'all',
      tag: '',
      importance: '',
      includeExpired: false,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[680px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[15px] font-bold">Tìm kiếm nâng cao</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded p-1 text-white/90 hover:bg-white/15"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-6 text-[13px]">
          <div>
            <h4 className="mb-3 text-[15px] font-bold text-[#173240]">Từ khóa</h4>
            <div className="space-y-3">
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                <label className="font-medium text-[#173240] sm:col-span-4">Bao gồm</label>
                <input
                  type="text"
                  value={draft.keyword}
                  onChange={(e) => setDraft({ ...draft, keyword: e.target.value })}
                  placeholder="Nhập từ khóa cần tìm..."
                  className="h-9 rounded-md border border-[#CBD5E1] px-3 text-[13px] focus:border-[#F05A28] focus:outline-none sm:col-span-8"
                />
              </div>
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                <label className="font-medium text-[#173240] sm:col-span-4">
                  Tìm kiếm từ khoá theo
                </label>
                <select
                  value={draft.searchBy}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      searchBy: e.target.value as KbAdvancedFilter['searchBy'],
                    })
                  }
                  className="h-9 rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] focus:border-[#F05A28] focus:outline-none sm:col-span-8"
                >
                  <option value="all">Tất cả (Tiêu đề, Mô tả, Nội dung)</option>
                  <option value="title">Tiêu đề bài viết</option>
                  <option value="shortDescription">Mô tả ngắn</option>
                  <option value="content">Nội dung bài viết</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-[15px] font-bold text-[#173240]">Thuộc tính</h4>
            <div className="space-y-3">
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                <label className="font-medium text-[#173240] sm:col-span-4">Tag</label>
                <select
                  value={draft.tag}
                  onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
                  className="h-9 rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] focus:border-[#F05A28] focus:outline-none sm:col-span-8"
                >
                  <option value="">Chọn tag</option>
                  {tags.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                <label className="font-medium text-[#173240] sm:col-span-4">
                  Mức độ quan trọng
                </label>
                <select
                  value={draft.importance}
                  onChange={(e) =>
                    setDraft({ ...draft, importance: e.target.value as '' | KbImportance })
                  }
                  className="h-9 rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] focus:border-[#F05A28] focus:outline-none sm:col-span-8"
                >
                  <option value="">Chọn mức độ quan trọng</option>
                  <option value="Cao">Cao</option>
                  <option value="Trung bình">Trung bình</option>
                  <option value="Thấp">Thấp</option>
                </select>
              </div>
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                <span className="font-medium text-[#173240] sm:col-span-4">
                  Hiển thị bài viết đã hết hạn
                </span>
                <div className="sm:col-span-8">
                  <input
                    type="checkbox"
                    checked={draft.includeExpired}
                    onChange={(e) =>
                      setDraft({ ...draft, includeExpired: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 accent-[#F05A28]"
                    aria-label="Hiển thị bài viết đã hết hạn"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#EAECEF] px-3.5 text-[13px] font-semibold text-[#173240] hover:bg-[#DCE2E8]"
            >
              <Eraser size={14} />
              Xóa bộ lọc
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-md bg-[#D11A48] px-4 text-[13px] font-semibold text-white hover:bg-[#B8143D]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => onApply(draft)}
                className="h-9 rounded-md bg-[#F05A28] px-4 text-[13px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface FolderModalProps {
  mode: 'create' | 'rename';
  initialName?: string;
  initialParentId?: string | null;
  folders: KbFolder[];
  onSave: (name: string, parentId: string | null) => void;
  onClose: () => void;
}

export const FolderModal: React.FC<FolderModalProps> = ({
  mode,
  initialName = '',
  initialParentId = null,
  folders,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const [parentId, setParentId] = useState<string>(initialParentId ?? '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[440px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">
            {mode === 'create' ? 'Tạo thư mục mới' : 'Chỉnh sửa tên thư mục'}
          </h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onSave(name.trim(), parentId || null);
          }}
          className="space-y-4 p-5 text-[13px]"
        >
          <div>
            <label className="mb-1.5 block font-semibold text-[#173240]">
              Tên thư mục <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên thư mục..."
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          {mode === 'create' && (
            <div>
              <label className="mb-1.5 block font-semibold text-[#173240]">Thư mục cha</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 focus:border-[#F05A28] focus:outline-none"
              >
                <option value="">-- Thư mục gốc --</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-9 rounded-md bg-[#F05A28] px-4 font-semibold text-white hover:bg-[#D94A1A]"
            >
              {mode === 'create' ? 'Tạo thư mục' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface RejectModalProps {
  articleTitle: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

export const RejectArticleModal: React.FC<RejectModalProps> = ({
  articleTitle,
  onConfirm,
  onClose,
}) => {
  const [reason, setReason] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[460px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#16313E] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">Từ chối phê duyệt bài viết</h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason.trim()) return;
            onConfirm(reason.trim());
          }}
          className="space-y-4 p-5 text-[13px]"
        >
          <p className="text-slate-600">
            Bài viết: <strong className="text-[#152836]">{articleTitle}</strong>
          </p>
          <div>
            <label className="mb-1.5 block font-semibold text-[#173240]">
              Lý do từ chối <span className="text-red-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do để tác giả chỉnh sửa lại..."
              className="w-full rounded-md border border-[#CBD5E1] p-2.5 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-9 rounded-md bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
            >
              Xác nhận từ chối
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfigItemModalProps {
  title: string;
  initialItem?: KbConfigItem;
  onSave: (name: string, description: string) => void;
  onClose: () => void;
}

export const ConfigItemModal: React.FC<ConfigItemModalProps> = ({
  title,
  initialItem,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initialItem?.name ?? '');
  const [description, setDescription] = useState(initialItem?.description ?? '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-[460px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#F05A28] px-5 py-3 text-white">
          <h3 className="text-[14.5px] font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X size={17} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onSave(name.trim(), description.trim());
          }}
          className="space-y-4 p-5 text-[13px]"
        >
          <div>
            <label className="mb-1.5 block font-semibold text-[#173240]">
              Tên mục <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-semibold text-[#173240]">Mô tả</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-[#CBD5E1] p-2.5 focus:border-[#F05A28] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#CBD5E1] px-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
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
