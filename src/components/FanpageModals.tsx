import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  BookOpen,
  CheckCircle2,
  EyeOff,
  ExternalLink,
  Pencil,
  Plus,
  ShieldAlert,
  ThumbsUp,
  Trash2,
  Share2,
  X,
} from 'lucide-react';
import {
  CRM_CUSTOMER_DIRECTORY,
  DEFAULT_FANPAGE_WORKCODE,
  FANPAGE_WORKCODE_OPTIONS,
  FanpageComment,
  FanpageCustomerProfile,
  FanpagePost,
  FanpageReplyRecord,
  FanpageReplyTemplate,
} from '../data/fanpageData';

/* 1. ORIGINAL POST & TARGET COMMENT CONTEXT MODAL (STT 44, 52) */
interface OriginalPostModalProps {
  post: FanpagePost | null;
  comments: FanpageComment[];
  highlightedCommentId: string | null;
  onClose: () => void;
  onSelectCommentInWorkspace: (commentId: string) => void;
}

export const OriginalPostModal: React.FC<OriginalPostModalProps> = ({
  post,
  comments,
  highlightedCommentId,
  onClose,
  onSelectCommentInWorkspace,
}) => {
  const highlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedCommentId, post?.id]);

  if (!post) return null;

  const postComments = comments.filter((c) => c.postId === post.id);
  const topLevel = postComments.filter((c) => !c.parentCommentId);
  const repliesMap = new Map<string, FanpageComment[]>();
  for (const c of postComments) {
    if (c.parentCommentId) {
      const arr = repliesMap.get(c.parentCommentId) ?? [];
      arr.push(c);
      repliesMap.set(c.parentCommentId, arr);
    }
  }

  const renderCommentNode = (c: FanpageComment, isChild = false) => {
    const isHighlighted = c.id === highlightedCommentId;
    const childReplies = repliesMap.get(c.id) ?? [];

    return (
      <div key={c.id} className={isChild ? 'ml-8 mt-2.5' : 'mt-3'}>
        <div
          ref={isHighlighted ? highlightRef : undefined}
          className={`rounded-xl border p-3.5 transition-colors ${
            isHighlighted
              ? 'border-slate-900 bg-slate-50'
              : 'border-[#E5E9F2] bg-white'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-full bg-slate-800 text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                {c.authorInitials}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[13px] font-bold text-slate-900">
                    {c.authorName}
                  </span>
                  <span className="text-[11.5px] font-mono text-slate-500">
                    {c.authorUsername}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                  {c.createdAt} · {c.commentCode}
                  {c.hiddenOnFacebook && (
                    <span className="text-slate-600 font-sans font-semibold ml-1.5">
                      · Đã ẩn
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectCommentInWorkspace(c.id);
                onClose();
              }}
              className="text-[11.5px] font-semibold text-[#3B49DF] hover:underline whitespace-nowrap shrink-0"
            >
              Xử lý bình luận này
            </button>
          </div>

          <p className="mt-2 text-[13px] text-slate-800 leading-relaxed">{c.content}</p>

          {/* Replies posted by Fanpage */}
          {c.replies.length > 0 && (
            <div className="mt-2.5 pl-3 border-l border-slate-200 space-y-2">
              {c.replies.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-lg bg-[#F8FAFC] border border-[#E5E9F2] px-3 py-2 text-[12.5px]"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="font-semibold text-slate-900">
                      {rep.displayedPageName}{' '}
                      <span className="text-[11px] font-mono font-normal text-slate-500">
                        · {rep.agentUsername}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {rep.repliedAt}
                      {rep.isHiddenOnFb ? ' · Đã ẩn' : ''}
                      {rep.isDeletedOnFb ? ' · Đã xóa' : ''}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-700 leading-relaxed">{rep.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {childReplies.map((child) => renderCommentNode(child, true))}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Xem bài viết gốc trên Fanpage"
    >
      <div className="bg-white rounded-xl border border-[#E5E9F2] shadow-xl w-full max-w-[780px] max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E9F2] flex items-center justify-between gap-3 bg-[#FAFBFD] shrink-0">
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-slate-500">
              Bài viết gốc Fanpage · {post.postCode}
            </div>
            <h2 className="text-[15px] font-bold text-slate-900 truncate">
              {post.fanpageName}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11.5px] font-mono text-slate-500 hidden sm:inline">
              {post.fbPostUrl}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Đóng"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#F4F6FA] space-y-4">
          {/* Original Facebook Post Card */}
          <article className="rounded-xl border border-[#E5E9F2] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#1877F2] text-white text-[12px] font-bold flex items-center justify-center">
                  FB
                </div>
                <div>
                  <div className="text-[13.5px] font-bold text-slate-900">
                    {post.fanpageName}
                  </div>
                  <div className="text-[11.5px] font-mono tabular-nums text-slate-500">
                    {post.publishedAt} · {post.postCode}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] text-slate-500">
                <ExternalLink size={13} />
                Facebook Post
              </span>
            </div>

            <h3 className="text-[15px] font-bold text-slate-900">{post.title}</h3>
            <p className="text-[13.5px] text-slate-700 leading-relaxed">{post.content}</p>
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold text-[#1877F2]">
              {post.hashtags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>

            {post.mediaBannerLabel && (
              <div className="rounded-xl bg-slate-900 text-white px-5 py-6 flex flex-col justify-center">
                <div className="text-[11px] font-mono tracking-wider text-orange-300">
                  {post.fanpageName}
                </div>
                <div className="text-[18px] font-extrabold mt-1">
                  {post.mediaBannerLabel}
                </div>
                <div className="text-[13px] text-slate-300 mt-1">
                  {post.mediaBannerSub}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center gap-5 text-[12px] text-slate-500 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <ThumbsUp size={13.5} />
                {post.totalLikes.toLocaleString('vi-VN')} lượt thích
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Share2 size={13.5} />
                {post.totalShares.toLocaleString('vi-VN')} chia sẻ
              </span>
              <span>{postComments.length} bình luận trong hệ thống</span>
            </div>
          </article>

          {/* Comment Thread */}
          <section>
            <div className="text-[13px] font-bold text-slate-800 mb-1">
              Luồng bình luận trên bài viết ({postComments.length})
            </div>
            {topLevel.length === 0 ? (
              <div className="rounded-xl border border-[#E5E9F2] bg-white p-6 text-center text-[13px] text-slate-500">
                Chưa có bình luận nào được đồng bộ cho bài viết này.
              </div>
            ) : (
              <div>{topLevel.map((c) => renderCommentNode(c))}</div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

/* 2. STANDALONE MANUAL INTERACTION MODAL (STT 51) */
interface ManualInteractionModalProps {
  open: boolean;
  posts: FanpagePost[];
  prefillComment: FanpageComment | null;
  onClose: () => void;
  onCreate: (payload: {
    customer: FanpageCustomerProfile;
    senderId: string;
    authorUsername: string;
    postId: string;
    commentId: string;
    commentSnippet: string;
    workcode: string;
    note: string;
  }) => void;
}

export const ManualInteractionModal: React.FC<ManualInteractionModalProps> = ({
  open,
  posts,
  prefillComment,
  onClose,
  onCreate,
}) => {
  const [customerId, setCustomerId] = useState(CRM_CUSTOMER_DIRECTORY[0].id);
  const [senderId, setSenderId] = useState('');
  const [authorUsername, setAuthorUsername] = useState('');
  const [postId, setPostId] = useState(posts[0]?.id ?? 'fp-1');
  const [commentSnippet, setCommentSnippet] = useState('');
  const [workcode, setWorkcode] = useState(DEFAULT_FANPAGE_WORKCODE);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (prefillComment) {
      const cust =
        prefillComment.linkedCustomers.find(
          (c) => c.id === prefillComment.activeCustomerId
        ) ?? prefillComment.linkedCustomers[0];
      if (cust && CRM_CUSTOMER_DIRECTORY.some((d) => d.id === cust.id)) {
        setCustomerId(cust.id);
      }
      setSenderId(prefillComment.senderId);
      setAuthorUsername(prefillComment.authorUsername);
      setPostId(prefillComment.postId);
      setCommentSnippet(prefillComment.content);
    } else {
      setCustomerId(CRM_CUSTOMER_DIRECTORY[0].id);
      setSenderId('');
      setAuthorUsername('');
      setPostId(posts[0]?.id ?? 'fp-1');
      setCommentSnippet('');
    }
    setWorkcode(DEFAULT_FANPAGE_WORKCODE);
    setNote('');
  }, [open, prefillComment, posts]);

  if (!open) return null;

  const selectedCustomer =
    CRM_CUSTOMER_DIRECTORY.find((c) => c.id === customerId) ?? CRM_CUSTOMER_DIRECTORY[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      customer: selectedCustomer,
      senderId: senderId.trim() || `fb_manual_${Math.floor(100000 + Math.random() * 899999)}`,
      authorUsername: authorUsername.trim() || `@kh.${selectedCustomer.cif.toLowerCase()}`,
      postId,
      commentId: prefillComment?.id ?? `cmt-manual-${Date.now()}`,
      commentSnippet:
        commentSnippet.trim() ||
        'Ghi nhận tương tác thủ công từ bình luận Fanpage khi CSM không bật màn hình tiếp nhận.',
      workcode,
      note: note.trim() || 'Tạo tương tác thủ công độc lập (không ghi đè popup cũ)',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tạo tương tác thủ công Fanpage"
    >
      <div className="bg-white rounded-xl border border-[#E5E9F2] shadow-xl w-full max-w-[540px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E9F2] flex items-center justify-between bg-[#FAFBFD]">
          <h2 className="text-[15px] font-bold text-slate-900">
            Tạo tương tác thủ công
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-[13px]">
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1">
              Hồ sơ Khách hàng (CIF / SĐT)
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white text-slate-900 focus:outline-none focus:border-[#F05A28]"
            >
              {CRM_CUSTOMER_DIRECTORY.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.cif} · {c.phone} ({c.segment})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                SenderID mới / riêng biệt
              </label>
              <input
                type="text"
                value={senderId}
                onChange={(e) => setSenderId(e.target.value)}
                placeholder="VD: fb_sender_901234"
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] font-mono text-[12.5px] focus:outline-none focus:bg-white focus:border-[#F05A28]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                Username Facebook
              </label>
              <input
                type="text"
                value={authorUsername}
                onChange={(e) => setAuthorUsername(e.target.value)}
                placeholder="VD: @nguyen.van.a"
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] font-mono text-[12.5px] focus:outline-none focus:bg-white focus:border-[#F05A28]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1">
              Bài viết Fanpage liên quan
            </label>
            <select
              value={postId}
              onChange={(e) => setPostId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white text-slate-900 focus:outline-none focus:border-[#F05A28]"
            >
              {posts.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.postCode}] {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1">
              Workcode tương tác
            </label>
            <select
              value={workcode}
              onChange={(e) => setWorkcode(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white text-slate-900 focus:outline-none focus:border-[#F05A28]"
            >
              {FANPAGE_WORKCODE_OPTIONS.map((wk) => (
                <option key={wk} value={wk}>
                  {wk}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1">
              Nội dung bình luận / Ghi chú tương tác
            </label>
            <textarea
              rows={3}
              value={commentSnippet}
              onChange={(e) => setCommentSnippet(e.target.value)}
              placeholder="Nhập trích dẫn bình luận khách hàng hoặc nội dung tiếp nhận..."
              className="w-full px-3 py-2 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] text-[12.5px] focus:outline-none focus:bg-white focus:border-[#F05A28]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1">
              Ghi chú xử lý nội bộ
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Khách nhắn ngoài khung tiếp nhận, đã gọi hỗ trợ bổ sung..."
              className="w-full h-9 px-3 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] text-[12.5px] focus:outline-none focus:bg-white focus:border-[#F05A28]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[#DCE3EE] bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[12.5px]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#F05A28] hover:bg-[#D94A1A] text-white font-semibold text-[12.5px] inline-flex items-center gap-1.5"
            >
              <CheckCircle2 size={14} />
              Tạo tương tác mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 3. EDIT / RECALL REPLY MODAL (STT 54: Hide / Delete / API edit check) */
interface ReplyRecallModalProps {
  target: { comment: FanpageComment; reply: FanpageReplyRecord } | null;
  onClose: () => void;
  onHideReply: (commentId: string, replyId: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
  onEditReply: (commentId: string, replyId: string, newContent: string) => void;
}

export const ReplyRecallModal: React.FC<ReplyRecallModalProps> = ({
  target,
  onClose,
  onHideReply,
  onDeleteReply,
  onEditReply,
}) => {
  const [editText, setEditText] = useState('');

  useEffect(() => {
    if (target) {
      setEditText(target.reply.content);
    }
  }, [target]);

  if (!target) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Thu hồi hoặc chỉnh sửa phản hồi"
    >
      <div className="bg-white rounded-xl border border-[#E5E9F2] shadow-xl w-full max-w-[520px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E9F2] flex items-center justify-between bg-[#FAFBFD]">
          <div>
            <h2 className="text-[15px] font-bold text-slate-900">
              Thu hồi / Chỉnh sửa phản hồi trên Facebook
            </h2>
            <p className="text-[12px] text-slate-500 mt-0.5">
              Phản hồi bởi Agent <span className="font-mono font-semibold">{target.reply.agentUsername}</span> · hiển thị dưới tên{' '}
              <span className="font-semibold text-slate-700">{target.reply.displayedPageName}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-[13px]">
          {/* Supported FB API operations */}
          <div className="space-y-2">
            <div className="text-[12px] font-bold text-slate-700">
              Thao tác thu hồi đang hỗ trợ qua API Facebook
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onHideReply(target.comment.id, target.reply.id);
                  onClose();
                }}
                className="h-10 px-3 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] hover:bg-slate-100 text-slate-800 font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5"
              >
                <EyeOff size={14} className="text-slate-600" />
                <span>{target.reply.isHiddenOnFb ? 'Bỏ ẩn trên FB' : 'Ẩn bình luận trên FB'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteReply(target.comment.id, target.reply.id);
                  onClose();
                }}
                className="h-10 px-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>Xóa phản hồi trên FB</span>
              </button>
            </div>
          </div>

          {/* Edit reply */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <label className="block text-[12px] font-semibold text-slate-700">
              Chỉnh sửa nội dung phản hồi
            </label>
            <textarea
              rows={3}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCE3EE] bg-white text-[12.5px] focus:outline-none focus:border-[#F05A28]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-lg border border-[#DCE3EE] bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[12.5px]"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={!editText.trim()}
                onClick={() => {
                  onEditReply(target.comment.id, target.reply.id, editText.trim());
                  onClose();
                }}
                className="h-9 px-4 rounded-lg bg-[#3B49DF] hover:bg-[#2E3AC4] disabled:opacity-50 text-white font-semibold text-[12.5px] inline-flex items-center gap-1.5"
              >
                <Pencil size={13.5} />
                Cập nhật nội dung
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 4. BLOCK USER & LINKED SECONDARY PROFILES MODAL (STT 55) */
interface BlockUserModalProps {
  comment: FanpageComment | null;
  onClose: () => void;
  onConfirmBlock: (commentId: string, blockSecondaryIds: string[]) => void;
}

export const BlockUserModal: React.FC<BlockUserModalProps> = ({
  comment,
  onClose,
  onConfirmBlock,
}) => {
  const [selectedSecondaryIds, setSelectedSecondaryIds] = useState<string[]>([]);

  useEffect(() => {
    if (comment) {
      setSelectedSecondaryIds(comment.linkedSecondaryProfiles.map((p) => p.id));
    }
  }, [comment]);

  if (!comment) return null;

  const toggleSecondary = (id: string) => {
    setSelectedSecondaryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Chặn người dùng spam và hồ sơ phụ"
    >
      <div className="bg-white rounded-xl border border-[#E5E9F2] shadow-xl w-full max-w-[520px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E9F2] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2">
            <Ban size={17} className="text-[#DC2626]" />
            <h2 className="text-[15px] font-bold text-slate-900">
              Chặn người dùng spam trên Fanpage
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-[13px]">
          <div className="rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] p-3.5">
            <div className="text-[11.5px] font-semibold text-slate-500">
              Tài khoản chính sẽ bị chặn trên {comment.fanpageName}
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900">{comment.authorName}</span>
              <span className="font-mono text-[12px] text-slate-600">
                {comment.authorUsername}
              </span>
            </div>
            <div className="text-[11.5px] font-mono text-slate-500 mt-0.5">
              SenderID: {comment.senderId}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[12.5px] font-bold text-slate-800">
              Hồ sơ phụ liên kết phát hiện ({comment.linkedSecondaryProfiles.length})
            </div>
            {comment.linkedSecondaryProfiles.length === 0 ? (
              <div className="text-[12px] text-slate-500 border border-dashed border-slate-200 rounded-lg p-3">
                Không phát hiện hồ sơ phụ liên kết nào cho tài khoản này.
              </div>
            ) : (
              <div className="space-y-2">
                {comment.linkedSecondaryProfiles.map((sec) => (
                  <label
                    key={sec.id}
                    className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E5E9F2] bg-white hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSecondaryIds.includes(sec.id)}
                      onChange={() => toggleSecondary(sec.id)}
                      className="mt-0.5 accent-[#DC2626]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-900">
                          {sec.username}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {sec.senderId}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-slate-500 mt-0.5">
                        {sec.relationReason}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[#DCE3EE] bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[12.5px]"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmBlock(comment.id, selectedSecondaryIds);
                onClose();
              }}
              className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Ban size={14} />
              Xác nhận chặn ({1 + selectedSecondaryIds.length} tài khoản)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 5. TEMPLATE LIBRARY MODAL (STT 56-57) */
interface TemplateLibraryModalProps {
  open: boolean;
  templates: FanpageReplyTemplate[];
  onClose: () => void;
  onAddPersonalTemplate: (title: string, category: string, content: string) => void;
  onDeletePersonalTemplate: (id: string) => void;
  onInsertTemplate?: (content: string) => void;
}

export const TemplateLibraryModal: React.FC<TemplateLibraryModalProps> = ({
  open,
  templates,
  onClose,
  onAddPersonalTemplate,
  onDeletePersonalTemplate,
  onInsertTemplate,
}) => {
  const [tab, setTab] = useState<'personal' | 'shared'>('personal');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Cá nhân · ba.tuann');
  const [newContent, setNewContent] = useState('');

  if (!open) return null;

  const visibleTemplates = templates.filter((t) => t.scope === tab);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddPersonalTemplate(newTitle.trim(), newCategory.trim() || 'Cá nhân', newContent.trim());
    setNewTitle('');
    setNewContent('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Thư viện mẫu phản hồi Fanpage"
    >
      <div className="bg-white rounded-xl border border-[#E5E9F2] shadow-xl w-full max-w-[720px] max-h-[86vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E9F2] flex items-center justify-between bg-[#FAFBFD] shrink-0">
          <div className="flex items-center gap-2">
            <BookOpen size={17} className="text-[#F05A28]" />
            <h2 className="text-[15px] font-bold text-slate-900">
              Thư viện mẫu phản hồi
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 pt-3 border-b border-[#E5E9F2] flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setTab('personal')}
            className={`pb-2.5 text-[13px] font-semibold border-b-2 transition-colors ${
              tab === 'personal'
                ? 'border-[#F05A28] text-[#F05A28]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Thư viện cá nhân (ba.tuann)
          </button>
          <button
            type="button"
            onClick={() => setTab('shared')}
            className={`pb-2.5 text-[13px] font-semibold border-b-2 transition-colors ${
              tab === 'shared'
                ? 'border-[#F05A28] text-[#F05A28]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Mẫu chung VCC
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'personal' && (
            <form
              onSubmit={handleCreate}
              className="rounded-xl border border-[#E5E9F2] bg-[#FAFBFD] p-4 space-y-3"
            >
              <div className="text-[12.5px] font-bold text-slate-800">
                + Thêm mẫu phản hồi cá nhân mới
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Tên mẫu (VD: Hướng dẫn tra soát thẻ)"
                  className="h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white text-[12.5px] focus:outline-none focus:border-[#F05A28]"
                />
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Nhóm mẫu"
                  className="h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white text-[12.5px] focus:outline-none focus:border-[#F05A28]"
                />
              </div>
              <textarea
                rows={2}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Nội dung câu trả lời mẫu..."
                className="w-full px-3 py-2 rounded-lg border border-[#DCE3EE] bg-white text-[12.5px] focus:outline-none focus:border-[#F05A28]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="h-8 px-3.5 rounded-lg bg-[#F05A28] hover:bg-[#D94A1A] text-white text-[12px] font-semibold inline-flex items-center gap-1"
                >
                  <Plus size={13} />
                  Lưu vào thư viện cá nhân
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {visibleTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-[#E5E9F2] bg-white p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-bold text-slate-900">{tpl.title}</div>
                    <div className="text-[11.5px] text-slate-500">
                      {tpl.category} · Đã dùng {tpl.usageCount} lần
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onInsertTemplate && (
                      <button
                        type="button"
                        onClick={() => {
                          onInsertTemplate(tpl.content);
                          onClose();
                        }}
                        className="h-7 px-2.5 rounded-md bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#3B49DF] text-[11.5px] font-semibold"
                      >
                        Chèn vào phản hồi
                      </button>
                    )}
                    {tpl.scope === 'personal' && (
                      <button
                        type="button"
                        onClick={() => onDeletePersonalTemplate(tpl.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-[#DC2626] hover:bg-red-50"
                        title="Xóa mẫu cá nhân"
                      >
                        <Trash2 size={13.5} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[12.5px] text-slate-700 leading-relaxed bg-[#FAFBFD] rounded-lg px-3 py-2 border border-slate-100">
                  {tpl.content}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};
