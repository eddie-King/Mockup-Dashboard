import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bold,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  GitCompare,
  Italic,
  Link2,
  List,
  ListOrdered,
  Lock,
  MessageSquare,
  Paperclip,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Underline,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import {
  INITIAL_ARTICLE_TYPES,
  INITIAL_IMPORTANCE_LEVELS,
  INITIAL_KB_ARTICLES,
  INITIAL_KB_COMMENTS,
  INITIAL_KB_FOLDERS,
  INITIAL_KB_NOTIFICATIONS,
  INITIAL_TAGS,
  type KbArticle,
  type KbArticleStatus,
  type KbComment,
  type KbConfigItem,
  type KbFolder,
  type KbImportance,
  type KbNotification,
} from '../data/knowledgeBaseData';
import {
  AdvancedSearchModal,
  ConfigItemModal,
  FolderModal,
  RejectArticleModal,
  type KbAdvancedFilter,
} from './KnowledgeBaseModals';

type KbMainTab = 'library' | 'approval' | 'comments' | 'personal' | 'config';
type LibraryViewMode = 'list' | 'detail' | 'editor' | 'compare';
type ConfigCategory = 'types' | 'tags' | 'importance';

interface KnowledgeBaseWorkspaceProps {
  onNotify?: (message: string) => void;
}

const DEFAULT_ADV_FILTER: KbAdvancedFilter = {
  keyword: '',
  searchBy: 'all',
  tag: '',
  importance: '',
  includeExpired: false,
};

function getNowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/2026 ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

function StatusBadge({ status }: { status: KbArticleStatus }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700">
        <CheckCircle2 size={12} />
        Đã duyệt
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-700">
        <Clock size={12} />
        Chờ duyệt
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-red-700">
        <X size={12} />
        Từ chối
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11.5px] font-semibold text-slate-600">
      Bản nháp
    </span>
  );
}

export const KnowledgeBaseWorkspace: React.FC<KnowledgeBaseWorkspaceProps> = ({ onNotify }) => {
  const [activeTab, setActiveTab] = useState<KbMainTab>('library');
  const [libraryMode, setLibraryMode] = useState<LibraryViewMode>('list');

  // Core data state
  const [folders, setFolders] = useState<KbFolder[]>(INITIAL_KB_FOLDERS);
  const [articles, setArticles] = useState<KbArticle[]>(INITIAL_KB_ARTICLES);
  const [comments, setComments] = useState<KbComment[]>(INITIAL_KB_COMMENTS);
  const [notifications, setNotifications] = useState<KbNotification[]>(INITIAL_KB_NOTIFICATIONS);
  const [articleTypes, setArticleTypes] = useState<KbConfigItem[]>(INITIAL_ARTICLE_TYPES);
  const [tags, setTags] = useState<KbConfigItem[]>(INITIAL_TAGS);
  const [importanceLevels, setImportanceLevels] =
    useState<KbConfigItem[]>(INITIAL_IMPORTANCE_LEVELS);

  // Library state
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    'f-khieu-nai': true,
    'f-the': true,
  });
  const [showExpired, setShowExpired] = useState(false);
  const [onlyRecent, setOnlyRecent] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updatedAt' | 'createdAt' | 'title'>('updatedAt');
  const [advFilter, setAdvFilter] = useState<KbAdvancedFilter>(DEFAULT_ADV_FILTER);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedArticleId, setSelectedArticleId] = useState<string>('kb-1');
  const [newCommentText, setNewCommentText] = useState('');

  // Compare state
  const [compareLeftId, setCompareLeftId] = useState<string>('v-4');
  const [compareRightId, setCompareRightId] = useState<string>('v-5');

  // Editor state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [editorTitle, setEditorTitle] = useState('');
  const [editorType, setEditorType] = useState(INITIAL_ARTICLE_TYPES[0].name);
  const [editorFolderId, setEditorFolderId] = useState(INITIAL_KB_FOLDERS[0].id);
  const [editorTag, setEditorTag] = useState('');
  const [editorImportance, setEditorImportance] = useState<KbImportance>('Trung bình');
  const [editorShortDesc, setEditorShortDesc] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [editorAttachments, setEditorAttachments] = useState<string[]>([]);

  // Approval tab state
  const [approvalSearch, setApprovalSearch] = useState('');
  const [approvalSearchBy, setApprovalSearchBy] = useState<'all' | 'title' | 'author'>('all');
  const [approvalStatusFilter, setApprovalStatusFilter] = useState<'all' | KbArticleStatus>('all');
  const [rejectTarget, setRejectTarget] = useState<KbArticle | null>(null);

  // Comments tab state
  const [commentFolderFilter, setCommentFolderFilter] = useState('all');
  const [commentAuthorFilter, setCommentAuthorFilter] = useState('all');
  const [commenterFilter, setCommenterFilter] = useState('all');
  const [commentStatusFilter, setCommentStatusFilter] = useState<'all' | 'resolved' | 'pending'>(
    'all'
  );
  const [commentSearch, setCommentSearch] = useState('');

  // Personal library tab state
  const [personalSubTab, setPersonalSubTab] = useState<'bookmarked' | 'created'>('bookmarked');
  const [personalSearch, setPersonalSearch] = useState('');

  // Config tab state
  const [configCategory, setConfigCategory] = useState<ConfigCategory>('types');
  const [configSearch, setConfigSearch] = useState('');
  const [configModalState, setConfigModalState] = useState<{
    mode: 'create' | 'edit';
    item?: KbConfigItem;
  } | null>(null);

  // Modals & popovers
  const [advSearchOpen, setAdvSearchOpen] = useState(false);
  const [folderModal, setFolderModal] = useState<{
    mode: 'create' | 'rename';
    folder?: KbFolder;
  } | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;
  const pendingApprovalCount = articles.filter((a) => a.status === 'pending').length;

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) ?? articles[0],
    [articles, selectedArticleId]
  );

  // Collect selected folder + descendants
  const activeFolderIds = useMemo(() => {
    if (!selectedFolderId) return null;
    const set = new Set<string>([selectedFolderId]);
    let added = true;
    while (added) {
      added = false;
      for (const f of folders) {
        if (f.parentId && set.has(f.parentId) && !set.has(f.id)) {
          set.add(f.id);
          added = true;
        }
      }
    }
    return set;
  }, [selectedFolderId, folders]);

  const filteredArticles = useMemo(() => {
    const q = (advFilter.keyword || searchQuery).trim().toLowerCase();
    const allowExpired = showExpired || advFilter.includeExpired;

    return articles
      .filter((a) => {
        if (a.status === 'draft' && a.author !== 'Nguyễn Văn') return false;
        if (!allowExpired && a.isExpired) return false;
        if (onlyRecent && !a.isRecent) return false;
        if (activeFolderIds && !activeFolderIds.has(a.folderId)) return false;
        if (advFilter.tag && !a.tags.includes(advFilter.tag)) return false;
        if (advFilter.importance && a.importance !== advFilter.importance) return false;
        if (q) {
          if (advFilter.searchBy === 'title') {
            return a.title.toLowerCase().includes(q);
          }
          if (advFilter.searchBy === 'shortDescription') {
            return a.shortDescription.toLowerCase().includes(q);
          }
          if (advFilter.searchBy === 'content') {
            return a.content.toLowerCase().includes(q);
          }
          return (
            a.title.toLowerCase().includes(q) ||
            a.shortDescription.toLowerCase().includes(q) ||
            a.content.toLowerCase().includes(q) ||
            a.code.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title, 'vi');
        if (sortBy === 'createdAt') return b.createdAt.localeCompare(a.createdAt);
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [
    articles,
    advFilter,
    searchQuery,
    showExpired,
    onlyRecent,
    activeFolderIds,
    sortBy,
  ]);

  const openArticleDetail = (articleId: string) => {
    setSelectedArticleId(articleId);
    setActiveTab('library');
    setLibraryMode('detail');
  };

  const openEditorForCreate = () => {
    setEditingArticleId(null);
    setEditorTitle('');
    setEditorType(articleTypes[0]?.name ?? 'Quy trình nghiệp vụ');
    setEditorFolderId(selectedFolderId ?? folders[0]?.id ?? 'f-quy-dinh');
    setEditorTag(tags[0]?.name ?? '');
    setEditorImportance('Trung bình');
    setEditorShortDesc('');
    setEditorContent('');
    setEditorAttachments([]);
    setActiveTab('library');
    setLibraryMode('editor');
  };

  const openEditorForEdit = (article: KbArticle) => {
    setEditingArticleId(article.id);
    setEditorTitle(article.title);
    setEditorType(article.articleType);
    setEditorFolderId(article.folderId);
    setEditorTag(article.tags[0] ?? '');
    setEditorImportance(article.importance);
    setEditorShortDesc(article.shortDescription);
    setEditorContent(article.content);
    setEditorAttachments(article.attachments);
    setActiveTab('library');
    setLibraryMode('editor');
  };

  const handleSaveArticle = (targetStatus: KbArticleStatus) => {
    if (!editorTitle.trim() || !editorContent.trim()) {
      onNotify?.('Vui lòng nhập đầy đủ Tiêu đề bài viết và Nội dung.');
      return;
    }
    const folder = folders.find((f) => f.id === editorFolderId);
    const parentFolder = folder?.parentId
      ? folders.find((f) => f.id === folder.parentId)
      : null;
    const folderPath = parentFolder
      ? `${parentFolder.name} / ${folder?.name}`
      : folder?.name ?? 'Chưa phân loại';
    const now = getNowTimestamp();

    if (editingArticleId) {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === editingArticleId
            ? {
                ...a,
                title: editorTitle.trim(),
                articleType: editorType,
                folderId: editorFolderId,
                folderPath,
                tags: editorTag ? [editorTag] : [],
                importance: editorImportance,
                shortDescription: editorShortDesc.trim(),
                content: editorContent.trim(),
                attachments: editorAttachments,
                status: targetStatus,
                updatedAt: now,
                updatedBy: 'ba.tuann',
                submittedAt: targetStatus === 'pending' ? now : a.submittedAt,
              }
            : a
        )
      );
      onNotify?.('Đã cập nhật bài viết thành công.');
      setSelectedArticleId(editingArticleId);
      setLibraryMode('detail');
    } else {
      const newId = `kb-${Date.now()}`;
      const newArticle: KbArticle = {
        id: newId,
        code: `KB-${String(articles.length + 1).padStart(3, '0')}`,
        title: editorTitle.trim(),
        shortDescription:
          editorShortDesc.trim() || editorContent.trim().slice(0, 120),
        content: editorContent.trim(),
        folderId: editorFolderId,
        folderPath,
        articleType: editorType,
        tags: editorTag ? [editorTag] : [],
        importance: editorImportance,
        status: targetStatus,
        isExpired: false,
        author: 'ba.tuann',
        authorInitials: 'BT',
        createdAt: now,
        updatedBy: 'ba.tuann',
        updatedAt: now,
        submittedAt: targetStatus === 'pending' ? now : undefined,
        approvedAt: targetStatus === 'approved' ? now : undefined,
        approver: targetStatus === 'approved' ? 'ba.tuann' : undefined,
        bookmarked: false,
        isRecent: true,
        attachments: editorAttachments,
        versions: [
          {
            id: `v-${Date.now()}`,
            label: 'Phiên bản hiện tại',
            author: 'ba.tuann',
            timestamp: now,
            isCurrent: true,
            title: editorTitle.trim(),
            shortDescription: editorShortDesc.trim(),
            content: editorContent.trim(),
          },
        ],
      };
      setArticles((prev) => [newArticle, ...prev]);
      const msg =
        targetStatus === 'draft'
          ? 'Đã lưu bản nháp bài viết.'
          : targetStatus === 'pending'
          ? 'Đã gửi bài viết chờ phê duyệt.'
          : 'Đã đăng tải bài viết mới.';
      onNotify?.(msg);
      setSelectedArticleId(newId);
      setLibraryMode('detail');
    }
  };

  const handleToggleBookmark = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, bookmarked: !a.bookmarked } : a))
    );
  };

  const handleBatchMarkExpired = () => {
    if (selectedIds.length === 0) {
      onNotify?.('Vui lòng chọn ít nhất 1 bài viết để đánh dấu hết hạn.');
      return;
    }
    setArticles((prev) =>
      prev.map((a) =>
        selectedIds.includes(a.id)
          ? { ...a, isExpired: true, expiredDateText: 'Đã hết hạn vào 29/12/2026' }
          : a
      )
    );
    onNotify?.(`Đã đánh dấu hết hạn ${selectedIds.length} bài viết.`);
    setSelectedIds([]);
  };

  const handleExportWord = (article: KbArticle) => {
    const html = `<html><head><meta charset="utf-8"><title>${article.title}</title></head><body><h1>${article.title}</h1><p><em>${article.shortDescription}</em></p><pre style="font-family:sans-serif;white-space:pre-wrap">${article.content}</pre></body></html>`;
    const blob = new Blob(['\uFEFF', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${article.code}_${article.title.slice(0, 30)}.doc`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify?.(`Đã xuất file Word cho "${article.code}".`);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedArticle) return;
    const item: KbComment = {
      id: `kbc-${Date.now()}`,
      articleId: selectedArticle.id,
      articleTitle: selectedArticle.title,
      folderName: selectedArticle.folderPath.split(' / ').pop() ?? selectedArticle.folderPath,
      articleAuthor: selectedArticle.author,
      content: newCommentText.trim(),
      commenter: 'ba.tuann',
      commenterInitials: 'BT',
      status: 'pending',
      createdAt: getNowTimestamp(),
      totalArticleComments:
        comments.filter((c) => c.articleId === selectedArticle.id).length + 1,
    };
    setComments((prev) => [item, ...prev]);
    setNewCommentText('');
    onNotify?.('Đã gửi bình luận.');
  };

  const handleApproveArticle = (article: KbArticle) => {
    const now = getNowTimestamp();
    setArticles((prev) =>
      prev.map((a) =>
        a.id === article.id
          ? { ...a, status: 'approved', approver: 'ba.tuann', approvedAt: now, rejectReason: '' }
          : a
      )
    );
    onNotify?.(`Đã phê duyệt bài viết "${article.title}".`);
  };

  const handleRejectConfirm = (reason: string) => {
    if (!rejectTarget) return;
    const now = getNowTimestamp();
    setArticles((prev) =>
      prev.map((a) =>
        a.id === rejectTarget.id
          ? {
              ...a,
              status: 'rejected',
              approver: 'ba.tuann',
              approvedAt: now,
              rejectReason: reason,
            }
          : a
      )
    );
    onNotify?.(`Đã từ chối bài viết "${rejectTarget.title}".`);
    setRejectTarget(null);
  };

  const renderFolderTree = (parentId: string | null = null, depth = 0) => {
    const children = folders.filter((f) => f.parentId === parentId);
    return children.map((folder) => {
      const hasKids = folders.some((f) => f.parentId === folder.id);
      const isExpanded = expandedFolders[folder.id];
      const isSelected = selectedFolderId === folder.id;
      return (
        <div key={folder.id}>
          <div
            className={`group flex items-center justify-between rounded-md px-2 py-1.5 text-[12.5px] transition-colors ${
              isSelected
                ? 'bg-[#FFF4EE] font-semibold text-[#D45B27]'
                : 'text-[#173240] hover:bg-[#F1F5F8]'
            }`}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedFolderId(folder.id);
                if (hasKids) {
                  setExpandedFolders((prev) => ({ ...prev, [folder.id]: !prev[folder.id] }));
                }
                if (libraryMode !== 'list') setLibraryMode('list');
              }}
              className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
            >
              {hasKids ? (
                isExpanded ? (
                  <ChevronDown size={14} className="shrink-0 text-slate-400" />
                ) : (
                  <ChevronRight size={14} className="shrink-0 text-slate-400" />
                )
              ) : (
                <span className="w-3.5 shrink-0" />
              )}
              {isSelected ? (
                <FolderOpen size={15} className="shrink-0 text-[#F05A28]" />
              ) : (
                <Folder size={15} className="shrink-0 text-[#4B7489]" />
              )}
              <span className="truncate">{folder.name}</span>
            </button>
            <div className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
              <button
                type="button"
                title="Đổi tên thư mục"
                onClick={() => setFolderModal({ mode: 'rename', folder })}
                className="rounded p-1 text-slate-400 hover:bg-white hover:text-[#173240]"
              >
                <Edit3 size={12} />
              </button>
              <button
                type="button"
                title="Xóa thư mục"
                onClick={() => {
                  setFolders((prev) => prev.filter((f) => f.id !== folder.id));
                  if (selectedFolderId === folder.id) setSelectedFolderId(null);
                  onNotify?.(`Đã xóa thư mục "${folder.name}".`);
                }}
                className="rounded p-1 text-slate-400 hover:bg-white hover:text-red-600"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
          {hasKids && isExpanded && renderFolderTree(folder.id, depth + 1)}
        </div>
      );
    });
  };

  // Approval filtered rows
  const approvalRows = useMemo(() => {
    const q = approvalSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (approvalStatusFilter !== 'all' && a.status !== approvalStatusFilter) return false;
      if (!q) return true;
      if (approvalSearchBy === 'title') return a.title.toLowerCase().includes(q);
      if (approvalSearchBy === 'author') return a.author.toLowerCase().includes(q);
      return (
        a.title.toLowerCase().includes(q) ||
        a.shortDescription.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
      );
    });
  }, [articles, approvalSearch, approvalSearchBy, approvalStatusFilter]);

  // Comments filtered rows
  const commentRows = useMemo(() => {
    const q = commentSearch.trim().toLowerCase();
    return comments.filter((c) => {
      if (commentFolderFilter !== 'all' && c.folderName !== commentFolderFilter) return false;
      if (commentAuthorFilter !== 'all' && c.articleAuthor !== commentAuthorFilter) return false;
      if (commenterFilter !== 'all' && c.commenter !== commenterFilter) return false;
      if (commentStatusFilter !== 'all' && c.status !== commentStatusFilter) return false;
      if (!q) return true;
      return (
        c.content.toLowerCase().includes(q) ||
        c.commenter.toLowerCase().includes(q) ||
        c.articleTitle.toLowerCase().includes(q)
      );
    });
  }, [
    comments,
    commentFolderFilter,
    commentAuthorFilter,
    commenterFilter,
    commentStatusFilter,
    commentSearch,
  ]);

  // Personal library rows
  const personalArticles = useMemo(() => {
    const q = personalSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (personalSubTab === 'bookmarked' && !a.bookmarked) return false;
      if (personalSubTab === 'created' && a.author !== 'Nguyễn Văn' && a.author !== 'ba.tuann') {
        return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) || a.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [articles, personalSubTab, personalSearch]);

  // Config items
  const activeConfigList =
    configCategory === 'types'
      ? articleTypes
      : configCategory === 'tags'
      ? tags
      : importanceLevels;

  const filteredConfigItems = activeConfigList.filter(
    (item) =>
      !configSearch.trim() ||
      item.name.toLowerCase().includes(configSearch.trim().toLowerCase()) ||
      item.description.toLowerCase().includes(configSearch.trim().toLowerCase())
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-xs">
      {/* Sub-navigation bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E2E8EE] bg-[#FAFBFD] px-4 py-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {(
            [
              { id: 'library', label: 'Thư viện bài viết', icon: FileText },
              {
                id: 'approval',
                label: 'Phê duyệt bài viết',
                icon: ShieldCheck,
                badge: pendingApprovalCount,
              },
              { id: 'comments', label: 'Quản lý bình luận', icon: MessageSquare },
              { id: 'personal', label: 'Thư viện cá nhân', icon: Bookmark },
              { id: 'config', label: 'Cấu hình', icon: Settings },
            ] as { id: KbMainTab; label: string; icon: React.ComponentType<{ size?: number }>; badge?: number }[]
          ).map(({ id, label, icon: Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(id);
                  if (id === 'library' && libraryMode !== 'detail') setLibraryMode('list');
                }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#F05A28] text-white shadow-xs'
                    : 'text-[#173240] hover:bg-[#EDF3F6]'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10.5px] font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-[#FFF4EE] text-[#D45B27]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Notification Bell (BUC-05) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Thông báo bài viết"
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE4EB] bg-white text-[#173240] hover:bg-[#F4F7F9]"
          >
            <Bell size={16} />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-40 mt-2 w-[340px] overflow-hidden rounded-xl border border-[#DCE4EB] bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-[#EEF2F6] px-3.5 py-2.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => setNotifications([])}
                  className="font-medium text-red-600 hover:underline"
                >
                  Xóa tất cả
                </button>
                <span className="font-bold text-[#152836]">Thông báo bài viết</span>
                <button
                  type="button"
                  onClick={() =>
                    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                  }
                  className="font-medium text-red-600 hover:underline"
                >
                  Đánh dấu đã đọc
                </button>
              </div>
              <div className="max-h-72 divide-y divide-[#F1F5F9] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-[12.5px] text-slate-400">
                    Không có thông báo mới
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifications((prev) =>
                          prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x))
                        );
                        setNotifOpen(false);
                        if (n.targetTab === 'approval') {
                          setActiveTab('approval');
                        } else if (n.articleId) {
                          openArticleDetail(n.articleId);
                        }
                      }}
                      className={`w-full px-3.5 py-2.5 text-left transition-colors hover:bg-[#F8FAFC] ${
                        !n.isRead ? 'bg-[#FFF9F6]' : 'bg-white'
                      }`}
                    >
                      <p
                        className={`text-[12.5px] leading-snug ${
                          !n.isRead ? 'font-semibold text-[#152836]' : 'text-slate-600'
                        }`}
                      >
                        {n.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">{n.timestamp}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: THƯ VIỆN BÀI VIẾT */}
      {activeTab === 'library' && libraryMode === 'list' && (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left Folder Sidebar */}
          <aside className="flex w-[270px] shrink-0 flex-col border-r border-[#E2E8EE] bg-white p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openEditorForCreate}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md bg-[#F05A28] px-2.5 text-[12px] font-semibold text-white hover:bg-[#D94A1A]"
              >
                <Plus size={14} />
                Tạo bài viết
              </button>
              <button
                type="button"
                onClick={() => setFolderModal({ mode: 'create' })}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md border border-[#F05A28] bg-white px-2.5 text-[12px] font-semibold text-[#F05A28] hover:bg-[#FFF5F0]"
              >
                <FolderPlus size={14} />
                Tạo Thư mục
              </button>
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-md border border-[#EEF2F6] bg-[#FAFBFD] px-2.5 py-2 text-[12px] font-medium text-[#173240]">
              <input
                type="checkbox"
                checked={showExpired}
                onChange={(e) => setShowExpired(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#F05A28]"
              />
              <span>Hiển thị các bài viết hết hiệu lực</span>
            </label>

            <div className="mt-3 flex items-center justify-between px-1 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
              <span>THƯ MỤC</span>
              {selectedFolderId && (
                <button
                  type="button"
                  onClick={() => setSelectedFolderId(null)}
                  className="text-[11px] font-semibold normal-case text-[#F05A28] hover:underline"
                >
                  Tất cả
                </button>
              )}
            </div>
            <div className="mt-1.5 flex-1 space-y-0.5 overflow-y-auto pr-1">
              {renderFolderTree(null, 0)}
            </div>
          </aside>

          {/* Right Article List */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#FAFBFD] p-4">
            {/* Search & Sort row */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nhập để tìm kiếm"
                  className="h-9 w-full rounded-lg border border-[#DCE4EB] bg-white pr-9 pl-3.5 text-[13px] focus:border-[#F05A28] focus:outline-none"
                />
                <Search
                  size={15}
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
                />
              </div>
              <select
                aria-label="Sắp xếp theo"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'updatedAt' | 'createdAt' | 'title')
                }
                className="h-9 rounded-lg border border-[#DCE4EB] bg-white px-3 text-[12.5px] font-medium text-[#173240]"
              >
                <option value="updatedAt">Ngày cập nhật</option>
                <option value="createdAt">Ngày tạo</option>
                <option value="title">Tiêu đề A-Z</option>
              </select>
              <button
                type="button"
                onClick={() => setAdvSearchOpen(true)}
                className="h-9 px-2 text-[12.5px] font-semibold text-[#F05A28] hover:underline"
              >
                Tìm kiếm nâng cao
              </button>
            </div>

            {/* Batch & Filter Toolbar */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-[12.5px]">
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#173240]">
                  <input
                    type="checkbox"
                    checked={
                      filteredArticles.length > 0 &&
                      selectedIds.length === filteredArticles.length
                    }
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked ? filteredArticles.map((a) => a.id) : []
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#F05A28]"
                  />
                  Chọn tất cả
                </label>
                <span className="text-slate-300">|</span>
                <span className="font-semibold text-[#173240]">
                  Tổng {filteredArticles.length} bài viết
                </span>
                {(advFilter.keyword || advFilter.tag || advFilter.importance) && (
                  <button
                    type="button"
                    onClick={() => setAdvFilter(DEFAULT_ADV_FILTER)}
                    className="rounded-full bg-[#FFF4EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#D45B27] hover:bg-[#FCECE4]"
                  >
                    Đang lọc nâng cao ×
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBatchMarkExpired}
                  className="h-8 rounded-md border border-[#DCE4EB] bg-white px-3 text-[12px] font-semibold text-[#173240] hover:bg-slate-50"
                >
                  Đánh dấu hết hạn
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyRecent((prev) => !prev)}
                  className={`h-8 rounded-md px-3 text-[12px] font-semibold transition-colors ${
                    onlyRecent
                      ? 'bg-[#D94A1A] text-white ring-2 ring-[#F05A28]/30'
                      : 'bg-[#F05A28] text-white hover:bg-[#D94A1A]'
                  }`}
                >
                  Gần đây
                </button>
              </div>
            </div>

            {/* Article Cards */}
            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {filteredArticles.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8EE] bg-white py-12 text-center text-[13px] text-slate-500">
                  Không tìm thấy bài viết phù hợp.
                </div>
              ) : (
                filteredArticles.map((article) => (
                  <div
                    key={article.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8EE] bg-white px-4 py-3.5 transition-shadow hover:shadow-sm"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(article.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, article.id]
                              : prev.filter((id) => id !== article.id)
                          )
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-[#F05A28]"
                        aria-label={`Chọn ${article.title}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openArticleDetail(article.id)}
                            className="text-left text-[14px] font-bold text-[#F05A28] hover:underline"
                          >
                            {article.title}
                          </button>
                          {article.expiresSoonText && !article.isExpired && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              <Zap size={11} />
                              {article.expiresSoonText}
                            </span>
                          )}
                          {article.isExpired && (
                            <span className="inline-flex items-center rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                              {article.expiredDateText ?? 'Đã hết hạn'}
                            </span>
                          )}
                          {article.status !== 'approved' && (
                            <StatusBadge status={article.status} />
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12.5px] text-slate-700">
                          {article.shortDescription}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Folder size={12} />
                            {article.folderPath}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={12} />
                            Đã tạo lúc {article.createdAt}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            Chỉnh sửa gần nhất lúc {article.updatedAt}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 text-slate-400">
                      <span title="Quyền truy cập nội bộ" className="p-1">
                        <Lock size={15} />
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(article.id)}
                        title={article.bookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu bài viết'}
                        className={`rounded p-1 hover:bg-slate-100 ${
                          article.bookmarked ? 'text-[#F05A28]' : 'text-slate-400'
                        }`}
                      >
                        <Bookmark
                          size={15}
                          className={article.bookmarked ? 'fill-current' : ''}
                        />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-[#E2E8EE] pt-2.5 text-[12px] text-slate-600">
              <div className="flex items-center gap-2">
                <span>Hiển thị</span>
                <select
                  aria-label="Số mục mỗi trang"
                  defaultValue="25"
                  className="h-7 rounded border border-[#DCE4EB] bg-white px-2 text-[12px]"
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
                <span>mục</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE4EB] bg-white text-slate-400"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#F05A28] font-bold text-white">
                  1
                </span>
                <button
                  type="button"
                  disabled
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE4EB] bg-white text-slate-400"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1 - DETAIL VIEW (SUC-2.2) */}
      {activeTab === 'library' && libraryMode === 'detail' && selectedArticle && (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left mini folder tree */}
          <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#E2E8EE] bg-white p-3 lg:flex">
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="text-[11.5px] font-bold tracking-wide text-slate-500 uppercase">
                THƯ MỤC
              </span>
              <button
                type="button"
                onClick={() => setLibraryMode('list')}
                className="text-[12px] font-semibold text-[#F05A28] hover:underline"
              >
                Danh sách bài viết
              </button>
            </div>
            <div className="flex-1 space-y-0.5 overflow-y-auto">{renderFolderTree(null, 0)}</div>
          </aside>

          {/* Center Article Content + Comments */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
            <div className="border-b border-[#EEF2F6] px-6 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setLibraryMode('list')}
                    className="mb-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500 hover:text-[#F05A28] lg:hidden"
                  >
                    <ArrowLeft size={13} />
                    Danh sách bài viết
                  </button>
                  <h2 className="text-[18px] font-bold text-[#F05A28]">
                    {selectedArticle.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare size={13} />
                      {comments.filter((c) => c.articleId === selectedArticle.id).length}
                    </span>
                    <span>
                      Tạo bởi <strong className="text-slate-700">{selectedArticle.author}</strong>{' '}
                      lúc {selectedArticle.createdAt}
                    </span>
                    <span>
                      Sửa bởi{' '}
                      <strong className="text-slate-700">{selectedArticle.updatedBy}</strong> lúc{' '}
                      {selectedArticle.updatedAt}
                    </span>
                    <span className="font-mono font-semibold text-slate-600">
                      #{selectedArticle.code}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 text-slate-500">
                  <button
                    type="button"
                    title="Xóa bài viết"
                    onClick={() => {
                      setArticles((prev) => prev.filter((a) => a.id !== selectedArticle.id));
                      setLibraryMode('list');
                      onNotify?.(`Đã xóa bài viết "${selectedArticle.title}".`);
                    }}
                    className="rounded-md p-2 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button
                    type="button"
                    title="Chỉnh sửa bài viết"
                    onClick={() => openEditorForEdit(selectedArticle)}
                    className="rounded-md p-2 hover:bg-slate-100 hover:text-[#173240]"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    type="button"
                    title="Xuất Word"
                    onClick={() => handleExportWord(selectedArticle)}
                    className="rounded-md p-2 hover:bg-slate-100 hover:text-[#173240]"
                  >
                    <Download size={16} />
                  </button>
                  <button
                    type="button"
                    title={selectedArticle.bookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu'}
                    onClick={() => handleToggleBookmark(selectedArticle.id)}
                    className={`rounded-md p-2 hover:bg-slate-100 ${
                      selectedArticle.bookmarked ? 'text-[#F05A28]' : ''
                    }`}
                  >
                    <Bookmark
                      size={16}
                      className={selectedArticle.bookmarked ? 'fill-current' : ''}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="mb-4 rounded-lg border border-[#EEF2F6] bg-[#FAFBFD] px-4 py-2.5 text-[13px] text-slate-700">
                {selectedArticle.shortDescription}
              </div>
              <div className="whitespace-pre-line text-[13.5px] leading-relaxed text-[#152836]">
                {selectedArticle.content}
              </div>
              {selectedArticle.attachments.length > 0 && (
                <div className="mt-5 border-t border-[#EEF2F6] pt-3">
                  <p className="mb-2 text-[12px] font-bold text-slate-500 uppercase">
                    File đính kèm
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedArticle.attachments.map((file) => (
                      <span
                        key={file}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE4EB] bg-[#FAFBFD] px-3 py-1.5 text-[12px] font-medium text-[#173240]"
                      >
                        <Paperclip size={13} className="text-[#F05A28]" />
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div className="mt-6 border-t border-[#E2E8EE] pt-4">
                <div className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-slate-600">
                  <MessageSquare size={15} />
                  <span>
                    {comments.filter((c) => c.articleId === selectedArticle.id).length} bình luận
                  </span>
                </div>
                <div className="space-y-2.5">
                  {comments.filter((c) => c.articleId === selectedArticle.id).length === 0 ? (
                    <div className="py-6 text-center text-[12.5px] text-slate-400">
                      Chưa có bình luận — Hãy là người đầu tiên bình luận về bài viết này
                    </div>
                  ) : (
                    comments
                      .filter((c) => c.articleId === selectedArticle.id)
                      .map((c) => (
                        <div
                          key={c.id}
                          className="rounded-lg border border-[#EEF2F6] bg-[#FAFBFD] px-3.5 py-2.5"
                        >
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-bold text-[#173240]">{c.commenter}</span>
                            <span className="text-slate-400">{c.createdAt}</span>
                          </div>
                          <p className="mt-1 text-[13px] text-slate-700">{c.content}</p>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddComment}
              className="flex shrink-0 items-center gap-2 border-t border-[#E2E8EE] bg-[#FAFBFD] px-6 py-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#325A6E] text-[11px] font-bold text-white">
                BT
              </div>
              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Nhập nội dung trả lời..."
                className="h-9 flex-1 rounded-lg border border-[#DCE4EB] bg-white px-3 text-[13px] focus:border-[#F05A28] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Gửi bình luận"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F05A28] text-white hover:bg-[#D94A1A]"
              >
                <Send size={15} />
              </button>
            </form>
          </div>

          {/* Right Panel: Related Articles + Versions */}
          <aside className="hidden w-[280px] shrink-0 flex-col gap-4 border-l border-[#E2E8EE] bg-[#FAFBFD] p-3.5 xl:flex">
            <div className="rounded-xl border border-[#E2E8EE] bg-white p-3.5">
              <div className="flex items-center gap-1.5 border-b border-[#EEF2F6] pb-2 text-[12px] font-bold text-[#173240] uppercase">
                <Link2 size={14} className="text-[#F05A28]" />
                BÀI VIẾT LIÊN QUAN
              </div>
              <div className="mt-2.5 space-y-2">
                {articles
                  .filter(
                    (a) =>
                      a.id !== selectedArticle.id &&
                      a.tags.some((t) => selectedArticle.tags.includes(t))
                  )
                  .slice(0, 3)
                  .map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openArticleDetail(rel.id)}
                      className="block w-full rounded-lg border border-[#EEF2F6] p-2.5 text-left hover:border-[#F05A28]/50 hover:bg-[#FFF9F6]"
                    >
                      <p className="line-clamp-2 text-[12.5px] font-semibold text-[#173240]">
                        {rel.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">{rel.updatedAt}</p>
                    </button>
                  ))}
                {articles.filter(
                  (a) =>
                    a.id !== selectedArticle.id &&
                    a.tags.some((t) => selectedArticle.tags.includes(t))
                ).length === 0 && (
                  <p className="py-4 text-center text-[12px] text-slate-400">
                    Chưa có bài viết liên quan cùng tag.
                  </p>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto rounded-xl border border-[#E2E8EE] bg-white p-3.5">
              <div className="flex items-center gap-1.5 border-b border-[#EEF2F6] pb-2 text-[12px] font-bold text-[#173240] uppercase">
                <Clock size={14} className="text-[#F05A28]" />
                PHIÊN BẢN
              </div>
              <div className="mt-2.5 space-y-2">
                {selectedArticle.versions.length === 0 ? (
                  <p className="py-4 text-center text-[12px] text-slate-400">
                    Phiên bản hiện tại: {selectedArticle.updatedAt}
                  </p>
                ) : (
                  selectedArticle.versions.map((ver) => (
                    <button
                      key={ver.id}
                      type="button"
                      onClick={() => {
                        if (selectedArticle.versions.length >= 2) {
                          setCompareLeftId(selectedArticle.versions[1].id);
                          setCompareRightId(selectedArticle.versions[0].id);
                          setLibraryMode('compare');
                        } else {
                          onNotify?.('Bài viết hiện chỉ có 1 phiên bản.');
                        }
                      }}
                      className="block w-full rounded-lg border border-[#EEF2F6] p-2.5 text-left hover:border-[#F05A28] hover:bg-[#FFF9F6]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-[#173240]">
                          {ver.label}
                        </span>
                        {ver.isCurrent && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            Hiện tại
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {ver.author} · {ver.timestamp}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 1 - VERSION COMPARE VIEW */}
      {activeTab === 'library' && libraryMode === 'compare' && selectedArticle && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#FAFBFD]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8EE] bg-white px-5 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLibraryMode('detail')}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE4EB] px-3 text-[12.5px] font-semibold text-[#173240] hover:bg-slate-50"
              >
                <ArrowLeft size={14} />
                Quay lại bài viết
              </button>
              <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#173240]">
                <GitCompare size={16} className="text-[#F05A28]" />
                So sánh 2 phiên bản bài viết
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <select
                value={compareLeftId}
                onChange={(e) => setCompareLeftId(e.target.value)}
                className="h-8 rounded-md border border-[#F5B08B] bg-[#FFF4EE] px-2.5 font-semibold text-[#D45B27]"
              >
                {selectedArticle.versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    A: {v.timestamp} ({v.author})
                  </option>
                ))}
              </select>
              <span className="text-slate-400">→</span>
              <select
                value={compareRightId}
                onChange={(e) => setCompareRightId(e.target.value)}
                className="h-8 rounded-md border border-blue-200 bg-blue-50 px-2.5 font-semibold text-blue-700"
              >
                {selectedArticle.versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    B: {v.timestamp} ({v.author})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-2">
            {[compareLeftId, compareRightId].map((verId, idx) => {
              const ver =
                selectedArticle.versions.find((v) => v.id === verId) ??
                selectedArticle.versions[0];
              if (!ver) return null;
              return (
                <div
                  key={`${verId}-${idx}`}
                  className="rounded-xl border border-[#DCE4EB] bg-white p-5 shadow-2xs"
                >
                  <div className="mb-3 flex items-center gap-2 border-b border-[#EEF2F6] pb-2.5 text-[12px]">
                    <span
                      className={`rounded px-2 py-0.5 font-bold text-white ${
                        idx === 0 ? 'bg-[#D45B27]' : 'bg-blue-600'
                      }`}
                    >
                      {idx === 0 ? 'A · Bản cũ' : 'B · Bản mới'}
                    </span>
                    <span className="font-semibold text-[#173240]">{ver.author}</span>
                    <span className="text-slate-400">{ver.timestamp}</span>
                    {ver.isCurrent && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                        Hiện tại
                      </span>
                    )}
                  </div>
                  <h3 className="text-[16px] font-bold text-[#152836]">{ver.title}</h3>
                  <p className="mt-2 rounded-md bg-[#FAFBFD] px-3 py-2 text-[12.5px] text-slate-600">
                    {ver.shortDescription}
                  </p>
                  <div className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-[#152836]">
                    {ver.content}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 1 - CREATE / EDIT ARTICLE VIEW (SUC-2.3) */}
      {activeTab === 'library' && libraryMode === 'editor' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8EE] px-6 py-3.5">
            <h2 className="text-[16px] font-bold text-[#152836]">
              {editingArticleId ? 'Chỉnh sửa bài viết' : 'Tạo bài viết'}
            </h2>
            <button
              type="button"
              onClick={() => setLibraryMode('list')}
              className="text-[12.5px] font-semibold text-slate-500 hover:text-[#152836]"
            >
              Quay lại danh sách
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-[13px]">
            <div>
              <h3 className="mb-3 text-[11.5px] font-bold tracking-wide text-slate-500 uppercase">
                THÔNG TIN CHUNG
              </h3>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-4">
                <div>
                  <label className="mb-1 block font-semibold text-[#173240]">
                    Tiêu đề bài viết <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={editorTitle}
                    onChange={(e) => setEditorTitle(e.target.value)}
                    placeholder="Nhập tiêu đề"
                    className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 focus:border-[#F05A28] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#173240]">
                    Loại bài viết <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={editorType}
                    onChange={(e) => setEditorType(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
                  >
                    {articleTypes.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#173240]">
                    Thư mục <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={editorFolderId}
                    onChange={(e) => setEditorFolderId(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
                  >
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#173240]">Tag</label>
                  <select
                    value={editorTag}
                    onChange={(e) => setEditorTag(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
                  >
                    <option value="">Chọn tag</option>
                    {tags.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-3 max-w-xs">
                <label className="mb-1 block font-semibold text-[#173240]">
                  Mức độ quan trọng
                </label>
                <select
                  value={editorImportance}
                  onChange={(e) => setEditorImportance(e.target.value as KbImportance)}
                  className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3"
                >
                  <option value="Cao">Cao</option>
                  <option value="Trung bình">Trung bình</option>
                  <option value="Thấp">Thấp</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[11.5px] font-bold tracking-wide text-slate-500 uppercase">
                  MÔ TẢ NGẮN
                </span>
                <span className="text-[11.5px] text-slate-400">
                  Còn lại: {Math.max(0, 5000 - editorShortDesc.length)} ký tự
                </span>
              </div>
              <div className="overflow-hidden rounded-lg border border-[#CBD5E1]">
                <div className="flex items-center gap-2 border-b border-[#E2E8EE] bg-[#FAFBFD] px-3 py-1.5 text-slate-500">
                  <Bold size={14} />
                  <Italic size={14} />
                  <Underline size={14} />
                  <Link2 size={14} />
                </div>
                <textarea
                  rows={3}
                  value={editorShortDesc}
                  onChange={(e) => setEditorShortDesc(e.target.value)}
                  placeholder="Nhập mô tả ngắn cho bài viết..."
                  className="w-full resize-none p-3 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="mb-1 block text-[11.5px] font-bold tracking-wide text-slate-500 uppercase">
                NỘI DUNG <span className="text-red-600">*</span>
              </span>
              <div className="overflow-hidden rounded-lg border border-[#CBD5E1]">
                <div className="flex items-center gap-3 border-b border-[#E2E8EE] bg-[#FAFBFD] px-3 py-1.5 text-slate-500">
                  <Bold size={14} />
                  <Italic size={14} />
                  <Underline size={14} />
                  <List size={14} />
                  <ListOrdered size={14} />
                  <Link2 size={14} />
                </div>
                <textarea
                  rows={9}
                  value={editorContent}
                  onChange={(e) => setEditorContent(e.target.value)}
                  placeholder="Nhập nội dung chi tiết hướng dẫn nghiệp vụ..."
                  className="w-full p-3 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-4 py-3">
              <div>
                <p className="text-[12px] font-bold text-slate-600 uppercase">FILE ĐÍNH KÊM</p>
                <p className="text-[11.5px] text-slate-400">
                  Tổng dung lượng tối đa 50MB.{' '}
                  {editorAttachments.length > 0 && `(${editorAttachments.join(', ')})`}
                </p>
              </div>
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 text-[12px] font-semibold text-[#173240] hover:bg-slate-50">
                <Upload size={14} />
                Tải lên file
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setEditorAttachments((prev) => [...prev, file.name]);
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#E2E8EE] bg-[#FAFBFD] px-6 py-3">
            <button
              type="button"
              onClick={() => setLibraryMode('list')}
              className="h-9 rounded-md border border-[#CBD5E1] bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => handleSaveArticle('draft')}
              className="h-9 rounded-md border border-[#F05A28] bg-white px-4 text-[13px] font-semibold text-[#F05A28] hover:bg-[#FFF5F0]"
            >
              Lưu nháp
            </button>
            <button
              type="button"
              onClick={() => handleSaveArticle('pending')}
              className="h-9 rounded-md border border-[#F05A28] bg-[#FFF4EE] px-4 text-[13px] font-semibold text-[#D45B27] hover:bg-[#FCECE4]"
            >
              Gửi duyệt
            </button>
            <button
              type="button"
              onClick={() => handleSaveArticle('approved')}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#F05A28] px-4 text-[13px] font-semibold text-white hover:bg-[#D94A1A]"
            >
              <Send size={14} />
              Đăng tải
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: PHÊ DUYỆT BÀI VIẾT (SUC-2.4) */}
      {activeTab === 'approval' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Tìm kiếm
              </label>
              <div className="flex">
                <input
                  type="search"
                  value={approvalSearch}
                  onChange={(e) => setApprovalSearch(e.target.value)}
                  placeholder="Nhập để tìm kiếm"
                  className="h-9 flex-1 rounded-l-md border border-[#CBD5E1] px-3 text-[13px] focus:border-[#F05A28] focus:outline-none"
                />
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-r-md bg-[#F05A28] text-white">
                  <Search size={15} />
                </span>
              </div>
            </div>
            <div className="md:col-span-3">
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Tìm theo
              </label>
              <select
                value={approvalSearchBy}
                onChange={(e) =>
                  setApprovalSearchBy(e.target.value as 'all' | 'title' | 'author')
                }
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px]"
              >
                <option value="all">- Tất cả -</option>
                <option value="title">Tiêu đề</option>
                <option value="author">Tác giả</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Trạng thái
              </label>
              <select
                value={approvalStatusFilter}
                onChange={(e) =>
                  setApprovalStatusFilter(e.target.value as 'all' | KbArticleStatus)
                }
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px]"
              >
                <option value="all">- Tất cả -</option>
                <option value="pending">Chờ duyệt</option>
                <option value="approved">Đã duyệt</option>
                <option value="rejected">Từ chối</option>
                <option value="draft">Bản nháp</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[12.5px]">
            <span className="text-slate-600">
              Tổng số: <strong className="text-[#152836]">{approvalRows.length}</strong> bản ghi
            </span>
            <button
              type="button"
              onClick={() => {
                setApprovalSearch('');
                setApprovalStatusFilter('all');
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE4EB] bg-white text-slate-600 hover:bg-slate-50"
              title="Làm mới bộ lọc"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <div className="mt-2.5 flex-1 overflow-auto rounded-lg border border-[#E2E8EE]">
            <table className="w-full min-w-[1000px] border-collapse text-left text-[12.5px]">
              <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                <tr className="border-b border-[#E2E8EE]">
                  <th className="px-3 py-2.5 font-semibold">Hành động</th>
                  <th className="px-3 py-2.5 font-semibold">Tiêu đề</th>
                  <th className="px-3 py-2.5 font-semibold">Mô tả ngắn</th>
                  <th className="px-3 py-2.5 font-semibold">Tác giả</th>
                  <th className="px-3 py-2.5 font-semibold">Ngày gửi duyệt</th>
                  <th className="px-3 py-2.5 font-semibold">Ngày tạo</th>
                  <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                  <th className="px-3 py-2.5 font-semibold">Lý do từ chối</th>
                  <th className="px-3 py-2.5 font-semibold">Người phê duyệt</th>
                  <th className="px-3 py-2.5 font-semibold">Thời gian phê duyệt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {approvalRows.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2.5">
                      {a.status === 'pending' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Phê duyệt"
                            onClick={() => handleApproveArticle(a)}
                            className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                          >
                            <Check size={15} />
                          </button>
                          <button
                            type="button"
                            title="Từ chối"
                            onClick={() => setRejectTarget(a)}
                            className="rounded p-1 text-red-600 hover:bg-red-50"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="max-w-[230px] px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => openArticleDetail(a.id)}
                        className="line-clamp-1 text-left font-semibold text-[#F05A28] hover:underline"
                      >
                        {a.title}
                      </button>
                    </td>
                    <td className="max-w-[180px] truncate px-3 py-2.5 text-slate-600">
                      {a.shortDescription}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                          {a.authorInitials}
                        </span>
                        {a.author}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                      {a.submittedAt ?? '-'}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                      {a.createdAt.split(' ')[0]}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="max-w-[180px] truncate px-3 py-2.5 text-slate-600">
                      {a.rejectReason ?? ''}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-700">
                      {a.approver ?? ''}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                      {a.approvedAt ?? ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: QUẢN LÝ BÌNH LUẬN (BUC-03) */}
      {activeTab === 'comments' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Thư mục
              </label>
              <select
                value={commentFolderFilter}
                onChange={(e) => setCommentFolderFilter(e.target.value)}
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[12.5px]"
              >
                <option value="all">- Tất cả -</option>
                {[...new Set(comments.map((c) => c.folderName))].map((fn) => (
                  <option key={fn} value={fn}>
                    {fn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Người tạo bài viết
              </label>
              <select
                value={commentAuthorFilter}
                onChange={(e) => setCommentAuthorFilter(e.target.value)}
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[12.5px]"
              >
                <option value="all">- Tất cả -</option>
                {[...new Set(comments.map((c) => c.articleAuthor))].map((au) => (
                  <option key={au} value={au}>
                    {au}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Người bình luận
              </label>
              <select
                value={commenterFilter}
                onChange={(e) => setCommenterFilter(e.target.value)}
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[12.5px]"
              >
                <option value="all">- Tất cả -</option>
                {[...new Set(comments.map((c) => c.commenter))].map((cm) => (
                  <option key={cm} value={cm}>
                    {cm}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#173240]">
                Trạng thái trả lời
              </label>
              <select
                value={commentStatusFilter}
                onChange={(e) =>
                  setCommentStatusFilter(e.target.value as 'all' | 'resolved' | 'pending')
                }
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[12.5px]"
              >
                <option value="all">- Tất cả -</option>
                <option value="resolved">Đã xử lý</option>
                <option value="pending">Chờ xử lý</option>
              </select>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <input
              type="search"
              value={commentSearch}
              onChange={(e) => setCommentSearch(e.target.value)}
              placeholder="Tìm theo nội dung bình luận hoặc người bình luận"
              className="h-9 flex-1 rounded-md border border-[#CBD5E1] px-3 text-[13px] focus:border-[#F05A28] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setCommentFolderFilter('all');
                setCommentAuthorFilter('all');
                setCommenterFilter('all');
                setCommentStatusFilter('all');
                setCommentSearch('');
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DCE4EB] bg-white px-3 text-[12.5px] font-semibold text-[#173240] hover:bg-slate-50"
            >
              <RotateCcw size={14} />
              Đặt lại
            </button>
          </div>

          <div className="mt-2.5 text-[12.5px] text-slate-600">
            Tổng số: <strong className="text-[#152836]">{commentRows.length}</strong> bản ghi
          </div>

          <div className="mt-2 flex-1 overflow-auto rounded-lg border border-[#E2E8EE]">
            <table className="w-full min-w-[980px] border-collapse text-left text-[12.5px]">
              <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                <tr className="border-b border-[#E2E8EE]">
                  <th className="px-3 py-2.5 font-semibold">Hành động</th>
                  <th className="px-3 py-2.5 font-semibold">Bài viết</th>
                  <th className="px-3 py-2.5 font-semibold">Nội dung bình luận</th>
                  <th className="px-3 py-2.5 font-semibold">Bình luận cấp trước</th>
                  <th className="px-3 py-2.5 font-semibold">Người bình luận</th>
                  <th className="px-3 py-2.5 font-semibold">Trạng thái trả lời</th>
                  <th className="px-3 py-2.5 font-semibold">Người xử lý</th>
                  <th className="px-3 py-2.5 font-semibold">Ngày tạo</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Tổng bình luận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {commentRows.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        title="Mở bài viết"
                        onClick={() => openArticleDetail(c.articleId)}
                        className="rounded p-1 text-[#173240] hover:bg-slate-100"
                      >
                        <ExternalLink size={14} />
                      </button>
                    </td>
                    <td className="max-w-[200px] px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => openArticleDetail(c.articleId)}
                        className="line-clamp-1 text-left font-semibold text-[#F05A28] hover:underline"
                      >
                        {c.articleTitle}
                      </button>
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-2.5 text-slate-700">
                      {c.content}
                    </td>
                    <td className="max-w-[180px] truncate px-3 py-2.5 text-slate-500">
                      {c.parentContent ?? ''}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                          {c.commenterInitials}
                        </span>
                        {c.commenter}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setComments((prev) =>
                            prev.map((item) =>
                              item.id === c.id
                                ? {
                                    ...item,
                                    status: item.status === 'resolved' ? 'pending' : 'resolved',
                                    handler:
                                      item.status === 'resolved' ? undefined : 'ba.tuann',
                                  }
                                : item
                            )
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                          c.status === 'resolved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <Check size={12} />
                        {c.status === 'resolved' ? 'Đã xử lý' : 'Chờ xử lý'}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                      {c.handler ?? ''}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                      {c.createdAt}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-700">
                      {c.totalArticleComments}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: THƯ VIỆN CÁ NHÂN (BUC-04) */}
      {activeTab === 'personal' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
          <div className="flex items-center gap-6 border-b border-[#E2E8EE]">
            <button
              type="button"
              onClick={() => setPersonalSubTab('bookmarked')}
              className={`border-b-2 pb-2.5 text-[13px] font-semibold transition-colors ${
                personalSubTab === 'bookmarked'
                  ? 'border-[#F05A28] text-[#F05A28]'
                  : 'border-transparent text-slate-600 hover:text-[#173240]'
              }`}
            >
              Danh sách đánh dấu
            </button>
            <button
              type="button"
              onClick={() => setPersonalSubTab('created')}
              className={`border-b-2 pb-2.5 text-[13px] font-semibold transition-colors ${
                personalSubTab === 'created'
                  ? 'border-[#F05A28] text-[#F05A28]'
                  : 'border-transparent text-slate-600 hover:text-[#173240]'
              }`}
            >
              Danh sách đã tạo
            </button>
          </div>

          <div className="relative mt-3">
            <input
              type="search"
              value={personalSearch}
              onChange={(e) => setPersonalSearch(e.target.value)}
              placeholder="Nhập để tìm kiếm"
              className="h-9 w-full rounded-lg border border-[#DCE4EB] bg-white pr-9 pl-3.5 text-[13px] focus:border-[#F05A28] focus:outline-none"
            />
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
            />
          </div>

          <p className="mt-3 text-[12.5px] font-semibold text-[#173240]">
            Tổng: {personalArticles.length} bài viết
          </p>

          <div className="mt-2.5 flex-1 space-y-2.5 overflow-y-auto">
            {personalArticles.map((article) => (
              <div
                key={article.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8EE] bg-white px-4 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openArticleDetail(article.id)}
                      className="text-left text-[14px] font-bold text-[#F05A28] hover:underline"
                    >
                      {article.title}
                    </button>
                    {personalSubTab === 'created' && <StatusBadge status={article.status} />}
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-600">{article.shortDescription}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Folder size={12} />
                      {article.folderPath}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} />
                      Đã tạo lúc {article.createdAt}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      Chỉnh sửa gần nhất lúc {article.updatedAt}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    title="Xóa bài viết"
                    onClick={() => {
                      setArticles((prev) => prev.filter((a) => a.id !== article.id));
                      onNotify?.(`Đã xóa "${article.title}".`);
                    }}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    type="button"
                    title={article.bookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu'}
                    onClick={() => handleToggleBookmark(article.id)}
                    className={`rounded p-1.5 hover:bg-slate-100 ${
                      article.bookmarked ? 'text-[#F05A28]' : 'text-slate-400'
                    }`}
                  >
                    <Bookmark
                      size={15}
                      className={article.bookmarked ? 'fill-current' : ''}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CẤU HÌNH (BUC-06) */}
      {activeTab === 'config' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'types', label: 'Loại bài viết' },
                  { id: 'tags', label: 'Tag' },
                  { id: 'importance', label: 'Mức độ quan trọng' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setConfigCategory(cat.id)}
                  className={`h-8 rounded-md px-3 text-[12.5px] font-semibold ${
                    configCategory === cat.id
                      ? 'bg-[#16313E] text-white'
                      : 'border border-[#DCE4EB] bg-white text-[#173240] hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setConfigModalState({ mode: 'create' })}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#F05A28] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#D94A1A]"
            >
              <Plus size={14} />
              Thêm mới
            </button>
          </div>

          <div className="mt-3 flex">
            <input
              type="search"
              value={configSearch}
              onChange={(e) => setConfigSearch(e.target.value)}
              placeholder="Tìm kiếm"
              className="h-9 flex-1 rounded-l-md border border-[#CBD5E1] px-3 text-[13px] focus:border-[#F05A28] focus:outline-none"
            />
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-r-md bg-[#F05A28] text-white">
              <Search size={15} />
            </span>
          </div>

          <p className="mt-2.5 text-[12.5px] text-slate-600">
            Tổng số: <strong className="text-[#152836]">{filteredConfigItems.length}</strong> bản
            ghi
          </p>

          <div className="mt-2 flex-1 overflow-auto rounded-lg border border-[#E2E8EE]">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="sticky top-0 bg-[#F1F5F8] text-[#173240]">
                <tr className="border-b border-[#E2E8EE]">
                  <th className="w-24 px-3 py-2.5 font-semibold">Hành động</th>
                  <th className="w-64 px-3 py-2.5 font-semibold">
                    {configCategory === 'types'
                      ? 'Loại bài viết'
                      : configCategory === 'tags'
                      ? 'Tag'
                      : 'Mức độ quan trọng'}
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Mô tả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {filteredConfigItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <button
                          type="button"
                          title="Chỉnh sửa"
                          onClick={() => setConfigModalState({ mode: 'edit', item })}
                          className="rounded p-1 hover:bg-slate-100 hover:text-[#173240]"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          title="Xóa"
                          onClick={() => {
                            const setter =
                              configCategory === 'types'
                                ? setArticleTypes
                                : configCategory === 'tags'
                                ? setTags
                                : setImportanceLevels;
                            setter((prev) => prev.filter((x) => x.id !== item.id));
                            onNotify?.(`Đã xóa "${item.name}".`);
                          }}
                          className="rounded p-1 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-[#152836]">{item.name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODALS */}
      {advSearchOpen && (
        <AdvancedSearchModal
          initialFilter={advFilter}
          tags={tags}
          onApply={(filter) => {
            setAdvFilter(filter);
            setAdvSearchOpen(false);
          }}
          onClose={() => setAdvSearchOpen(false)}
        />
      )}

      {folderModal && (
        <FolderModal
          mode={folderModal.mode}
          initialName={folderModal.folder?.name}
          initialParentId={folderModal.folder?.parentId}
          folders={folders}
          onSave={(name, parentId) => {
            if (folderModal.mode === 'create') {
              const newFolder: KbFolder = {
                id: `f-${Date.now()}`,
                name,
                parentId,
              };
              setFolders((prev) => [...prev, newFolder]);
              if (parentId) {
                setExpandedFolders((prev) => ({ ...prev, [parentId]: true }));
              }
              onNotify?.(`Đã tạo thư mục "${name}".`);
            } else if (folderModal.folder) {
              setFolders((prev) =>
                prev.map((f) => (f.id === folderModal.folder?.id ? { ...f, name } : f))
              );
              onNotify?.(`Đã đổi tên thư mục thành "${name}".`);
            }
            setFolderModal(null);
          }}
          onClose={() => setFolderModal(null)}
        />
      )}

      {rejectTarget && (
        <RejectArticleModal
          articleTitle={rejectTarget.title}
          onConfirm={handleRejectConfirm}
          onClose={() => setRejectTarget(null)}
        />
      )}

      {configModalState && (
        <ConfigItemModal
          title={
            configModalState.mode === 'create'
              ? 'Thêm mới danh mục'
              : 'Chỉnh sửa danh mục'
          }
          initialItem={configModalState.item}
          onSave={(name, description) => {
            const setter =
              configCategory === 'types'
                ? setArticleTypes
                : configCategory === 'tags'
                ? setTags
                : setImportanceLevels;
            if (configModalState.mode === 'create') {
              setter((prev) => [...prev, { id: `cfg-${Date.now()}`, name, description }]);
              onNotify?.(`Đã thêm mới "${name}".`);
            } else if (configModalState.item) {
              setter((prev) =>
                prev.map((x) =>
                  x.id === configModalState.item?.id ? { ...x, name, description } : x
                )
              );
              onNotify?.(`Đã cập nhật "${name}".`);
            }
            setConfigModalState(null);
          }}
          onClose={() => setConfigModalState(null)}
        />
      )}
    </div>
  );
};
