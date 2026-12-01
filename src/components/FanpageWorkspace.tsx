import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Filter,
  Flame,
  Layers,
  MessageSquare,
  MessageSquarePlus,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  SkipForward,
  ThumbsUp,
  User,
  X,
} from 'lucide-react';
import {
  AVAILABLE_COMMENT_TAGS,
  DEFAULT_FANPAGE_WORKCODE,
  FANPAGE_PAGES,
  FanpageComment,
  FanpageCustomerProfile,
  FanpageInteractionRecord,
  FanpageNotification,
  FanpagePost,
  FanpageReplyRecord,
  FanpageReplyTemplate,
  INITIAL_FANPAGE_COMMENTS,
  INITIAL_FANPAGE_INTERACTIONS,
  INITIAL_FANPAGE_NOTIFICATIONS,
  INITIAL_FANPAGE_POSTS_DETAIL,
  INITIAL_REPLY_TEMPLATES,
  NEGATIVE_KEYWORDS_DICT,
} from '../data/fanpageData';
import { stripVietnameseAccents } from '../data/menuConfig';
import { FanpageCrmPanel } from './FanpageCrmPanel';
import {
  BlockUserModal,
  ManualInteractionModal,
  OriginalPostModal,
  ReplyRecallModal,
  TemplateLibraryModal,
} from './FanpageModals';

interface FanpageWorkspaceProps {
  onNotify?: (msg: string) => void;
  onOpenReport?: () => void;
}

type StatusFilter = 'unreplied' | 'all' | 'replied' | 'skipped' | 'spam';
type SlaFilter = 'all' | 'overdue' | 'warning' | 'normal';
type SortMode = 'newest' | 'oldest' | 'sla-urgent';

function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.abs(Math.floor(totalSec)));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getNowStamp(): string {
  const d = new Date();
  return `19/11/2026 ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

function getNowHm(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface CommentSlaStatus {
  level: 'done' | 'overdue' | 'warning' | 'normal';
  label: string;
  timerText: string;
  textClass: string;
}

function computeCommentSla(c: FanpageComment): CommentSlaStatus {
  if (c.status === 'replied') {
    const firstReply = c.replies[0];
    return {
      level: 'done',
      label: 'Đã phản hồi',
      timerText: firstReply
        ? formatMmSs(firstReply.repliedSecondsAfterComment)
        : '',
      textClass: 'text-[#15803D]',
    };
  }
  if (c.status === 'skipped' || c.status === 'spam') {
    return {
      level: 'done',
      label: c.status === 'spam' ? 'Spam' : 'Bỏ qua',
      timerText: '',
      textClass: 'text-slate-500',
    };
  }
  const rem = c.slaLimitSec - c.elapsedWaitSec;
  if (rem <= 0) {
    return {
      level: 'overdue',
      label: 'Quá hạn SLA',
      timerText: `-${formatMmSs(Math.abs(rem))}`,
      textClass: 'text-[#DC2626]',
    };
  }
  if (rem <= 300) {
    return {
      level: 'warning',
      label: 'Sắp đến hạn',
      timerText: formatMmSs(rem),
      textClass: 'text-[#D97706]',
    };
  }
  return {
    level: 'normal',
    label: 'Trong hạn',
    timerText: formatMmSs(rem),
    textClass: 'text-[#15803D]',
  };
}

export const FanpageWorkspace: React.FC<FanpageWorkspaceProps> = ({
  onNotify,
  onOpenReport,
}) => {
  const [posts, setPosts] = useState<FanpagePost[]>(INITIAL_FANPAGE_POSTS_DETAIL);
  const [comments, setComments] = useState<FanpageComment[]>(INITIAL_FANPAGE_COMMENTS);
  const [notifications, setNotifications] = useState<FanpageNotification[]>(
    INITIAL_FANPAGE_NOTIFICATIONS
  );
  const [templates, setTemplates] = useState<FanpageReplyTemplate[]>(INITIAL_REPLY_TEMPLATES);
  const [interactions, setInteractions] = useState<FanpageInteractionRecord[]>(
    INITIAL_FANPAGE_INTERACTIONS
  );

  // Default to the top pinned post so top = Post, bottom = Facebook comments immediately
  const [selectedPostId, setSelectedPostId] = useState<string>('fp-3');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [slaFilter, setSlaFilter] = useState<SlaFilter>('all');
  const [onlyNegative, setOnlyNegative] = useState(false);
  const [tagFilter, setTagFilter] = useState<string>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('oldest');
  const [searchQuery, setSearchQuery] = useState('');

  // Selection, CRM drawer & Inline reply state
  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(
    INITIAL_FANPAGE_COMMENTS[0]?.id ?? null
  );
  const [checkedCommentIds, setCheckedCommentIds] = useState<string[]>([]);
  const [showCrmDrawer, setShowCrmDrawer] = useState(false);

  const [replyingCommentId, setReplyingCommentId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [templatePickerForId, setTemplatePickerForId] = useState<string | null>(null);
  const [bulkReplyOpen, setBulkReplyOpen] = useState(false);
  const [bulkReplyDraft, setBulkReplyDraft] = useState('');
  const [bulkTemplatePickerOpen, setBulkTemplatePickerOpen] = useState(false);
  const [tagPopoverForId, setTagPopoverForId] = useState<string | null>(null);

  // Modals
  const [originalPostModal, setOriginalPostModal] = useState<{
    postId: string;
    commentId: string | null;
  } | null>(null);
  const [manualModalState, setManualModalState] = useState<{
    open: boolean;
    prefill: FanpageComment | null;
  }>({ open: false, prefill: null });
  const [recallTarget, setRecallTarget] = useState<{
    comment: FanpageComment;
    reply: FanpageReplyRecord;
  } | null>(null);
  const [blockTarget, setBlockTarget] = useState<FanpageComment | null>(null);
  const [templateModalState, setTemplateModalState] = useState<{
    open: boolean;
    insertTargetCommentId: string | null;
  }>({ open: false, insertTargetCommentId: null });

  const commentRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (selectedCommentId && commentRefs.current[selectedCommentId]) {
      commentRefs.current[selectedCommentId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedCommentId, selectedPostId]);

  const postsMap = useMemo(() => {
    const map = new Map<string, FanpagePost>();
    for (const p of posts) map.set(p.id, p);
    return map;
  }, [posts]);

  const pagesMap = useMemo(() => {
    const map = new Map<string, (typeof FANPAGE_PAGES)[number]>();
    for (const pg of FANPAGE_PAGES) map.set(pg.id, pg);
    return map;
  }, []);

  // Pinned priority posts first, then published date
  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (a.isPinned && b.isPinned) {
        return (a.pinnedOrder ?? 99) - (b.pinnedOrder ?? 99);
      }
      return b.publishedAt.localeCompare(a.publishedAt);
    });
  }, [posts]);

  const activePost = useMemo(
    () => (selectedPostId === 'ALL' ? null : postsMap.get(selectedPostId) ?? null),
    [selectedPostId, postsMap]
  );

  // Global & current-scope counters
  const globalCounts = useMemo(() => {
    let unreplied = 0;
    let overdue = 0;
    let negative = 0;
    let replyNew = 0;
    for (const c of comments) {
      if (c.status === 'unreplied') {
        unreplied += 1;
        if (computeCommentSla(c).level === 'overdue') overdue += 1;
        if (c.parentCommentId) replyNew += 1;
      }
      if (c.isNegative) negative += 1;
    }
    return { unreplied, overdue, negative, replyNew };
  }, [comments]);

  const scopedCounts = useMemo(() => {
    const pool =
      selectedPostId === 'ALL'
        ? comments
        : comments.filter((c) => c.postId === selectedPostId);

    const out = {
      all: pool.length,
      unreplied: 0,
      replied: 0,
      skipped: 0,
      spam: 0,
      overdue: 0,
      warning: 0,
      negative: 0,
    };

    for (const c of pool) {
      if (c.status === 'unreplied') {
        out.unreplied += 1;
        const sla = computeCommentSla(c);
        if (sla.level === 'overdue') out.overdue += 1;
        if (sla.level === 'warning') out.warning += 1;
      } else if (c.status === 'replied') out.replied += 1;
      else if (c.status === 'skipped') out.skipped += 1;
      else if (c.status === 'spam') out.spam += 1;

      if (c.isNegative) out.negative += 1;
    }
    return out;
  }, [comments, selectedPostId]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Filtered comments
  const filteredComments = useMemo(() => {
    const q = stripVietnameseAccents(searchQuery.trim());
    return comments
      .filter((c) => {
        if (selectedPostId !== 'ALL' && c.postId !== selectedPostId) return false;
        if (statusFilter !== 'all' && c.status !== statusFilter) return false;
        if (onlyNegative && !c.isNegative) return false;
        if (tagFilter !== 'ALL' && !c.tags.includes(tagFilter)) return false;
        if (slaFilter !== 'all' && computeCommentSla(c).level !== slaFilter) return false;

        if (!q) return true;
        const post = postsMap.get(c.postId);
        const hay = stripVietnameseAccents(
          `${c.authorName} ${c.authorUsername} ${c.senderId} ${c.content} ${c.tags.join(
            ' '
          )} ${post?.postCode ?? ''} ${post?.title ?? ''} ${post?.content ?? ''} ${
            post?.hashtags.join(' ') ?? ''
          }`
        );
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (sortMode === 'sla-urgent') {
          return a.slaLimitSec - a.elapsedWaitSec - (b.slaLimitSec - b.elapsedWaitSec);
        }
        if (sortMode === 'oldest') {
          return a.createdAt.localeCompare(b.createdAt);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [
    comments,
    selectedPostId,
    statusFilter,
    onlyNegative,
    tagFilter,
    slaFilter,
    searchQuery,
    sortMode,
    postsMap,
  ]);

  // Build Facebook-style thread hierarchy for currently visible comments
  const threadedComments = useMemo(() => {
    const visibleSet = new Set(filteredComments.map((c) => c.id));
    const childrenByParent = new Map<string, FanpageComment[]>();
    const roots: FanpageComment[] = [];

    for (const c of filteredComments) {
      if (c.parentCommentId && visibleSet.has(c.parentCommentId)) {
        const list = childrenByParent.get(c.parentCommentId) ?? [];
        list.push(c);
        childrenByParent.set(c.parentCommentId, list);
      } else {
        roots.push(c);
      }
    }
    return { roots, childrenByParent };
  }, [filteredComments]);

  const selectedComment = useMemo(
    () => comments.find((c) => c.id === selectedCommentId) ?? null,
    [comments, selectedCommentId]
  );

  // Handlers
  const handleTogglePinPost = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              isPinned: !p.isPinned,
              pinnedOrder: !p.isPinned ? 0 : undefined,
            }
          : p
      )
    );
    if (target) {
      onNotify?.(
        target.isPinned
          ? `Đã bỏ ghim bài viết ${target.postCode}.`
          : `Đã ghim ưu tiên bài viết ${target.postCode} lên đầu.`
      );
    }
  };

  const handleClickNotification = (notif: FanpageNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
    );
    setSelectedPostId(notif.postId);
    setStatusFilter('all');
    setSlaFilter('all');
    setOnlyNegative(false);
    setTagFilter('ALL');
    setSearchQuery('');
    setSelectedCommentId(notif.commentId);
  };

  const handleResetFilters = () => {
    setStatusFilter('all');
    setSlaFilter('all');
    setOnlyNegative(false);
    setTagFilter('ALL');
    setSearchQuery('');
  };

  const handleSimulateIncoming = () => {
    const isReplyMode = notifications.length % 2 === 0;
    const targetPost = activePost ?? sortedPosts[0];
    const parentCandidate = comments.find(
      (c) => c.postId === targetPost.id && !c.parentCommentId
    );
    const newId = `cmt-sim-${Date.now()}`;
    const newCode = `CMT-${Math.floor(9100 + Math.random() * 899)}`;
    const sampleContent = isReplyMode
      ? 'Mình cũng bị lỗi tương tự từ sáng, chuyển khoản mà chưa thấy vào tài khoản nhận!'
      : 'Cho mình hỏi thẻ Platinum tháng 11 có miễn phí thường niên khi mở online không ad?';
    const matchedKeywords = NEGATIVE_KEYWORDS_DICT.filter((kw) =>
      sampleContent.toLowerCase().includes(kw)
    );
    const isNegative = matchedKeywords.length > 0;
    const authorName = isReplyMode ? 'Bùi Quang Vinh' : 'Ngô Phương Linh';
    const authorUsername = isReplyMode ? '@quangvinh.bui' : '@phuonglinh.ngo';
    const custId = `cust-sim-${Date.now()}`;

    const newComment: FanpageComment = {
      id: newId,
      commentCode: newCode,
      postId: targetPost.id,
      fanpageId: targetPost.fanpageId,
      fanpageName: targetPost.fanpageName,
      parentCommentId: isReplyMode ? parentCandidate?.id : undefined,
      parentAuthorUsername: isReplyMode ? parentCandidate?.authorUsername : undefined,
      parentSnippet: isReplyMode ? parentCandidate?.content.slice(0, 56) : undefined,
      authorName,
      authorUsername,
      authorInitials: isReplyMode ? 'QV' : 'PL',
      senderId: `fb_sender_${Math.floor(100000 + Math.random() * 899999)}`,
      content: sampleContent,
      createdAt: getNowStamp(),
      elapsedWaitSec: 15,
      slaLimitSec: 900,
      status: 'unreplied',
      isNegative,
      negativeSource: isNegative ? 'keyword-auto' : 'none',
      negativeMatchedKeywords: isNegative ? matchedKeywords : undefined,
      tags: isNegative ? ['Tiêu cực'] : [],
      hiddenOnFacebook: false,
      spamSource: 'none',
      linkedCustomers: [
        {
          id: custId,
          cif: `KH-00${Math.floor(10000 + Math.random() * 89999)}`,
          name: authorName,
          phone: '0912 345 678',
          email: `${authorUsername.replace('@', '')}@email.vn`,
          segment: isReplyMode ? 'Chuẩn' : 'VIP Gold',
          branch: 'CN Sở Giao Dịch, Hà Nội',
        },
      ],
      activeCustomerId: custId,
      linkedSecondaryProfiles: [],
      isUserBlocked: false,
      replies: [],
    };

    const newNotif: FanpageNotification = {
      id: `notif-${Date.now()}`,
      type: isReplyMode ? 'reply' : 'comment',
      commentId: newId,
      postId: targetPost.id,
      fanpageName: targetPost.fanpageName,
      postCode: targetPost.postCode,
      authorUsername,
      authorName,
      snippet: sampleContent.slice(0, 72),
      time: getNowHm(),
      isRead: false,
      isNegative,
    };

    setComments((prev) => [newComment, ...prev]);
    setNotifications((prev) => [newNotif, ...prev]);
    onNotify?.(
      `Thông báo mới: ${authorUsername} vừa ${
        isReplyMode ? 'trả lời bình luận' : 'bình luận'
      } trên ${targetPost.postCode}.`
    );
  };

  const createAutoInteractionForReply = (
    c: FanpageComment,
    replyContent: string
  ): string => {
    const code = `INT-FP-${Math.floor(261200 + Math.random() * 790)}`;
    const post = postsMap.get(c.postId);
    const activeCust =
      c.linkedCustomers.find((x) => x.id === c.activeCustomerId) ?? c.linkedCustomers[0];

    const newInteraction: FanpageInteractionRecord = {
      id: `fpi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code,
      postId: c.postId,
      postCode: post?.postCode ?? c.postId,
      commentId: c.id,
      commentSnippet: c.content,
      customerId: activeCust?.id ?? 'unidentified',
      customerName: activeCust?.name ?? c.authorName,
      customerPhone: activeCust?.phone ?? 'Chưa định danh',
      senderId: c.senderId,
      authorUsername: c.authorUsername,
      workcode: DEFAULT_FANPAGE_WORKCODE,
      channel: 'Fanpage Comment',
      createdAt: getNowStamp(),
      agentUsername: 'ba.tuann',
      isManual: false,
      note: replyContent,
    };
    setInteractions((prev) => [newInteraction, ...prev]);
    return code;
  };

  const handleSendSingleReply = (commentId: string) => {
    const text = (replyDrafts[commentId] ?? '').trim();
    const target = comments.find((c) => c.id === commentId);
    if (!text || !target) return;

    const interactionCode =
      target.interactionCode ?? createAutoInteractionForReply(target, text);
    const newReply: FanpageReplyRecord = {
      id: `rep-${Date.now()}`,
      agentUsername: 'ba.tuann',
      displayedPageName: target.fanpageName,
      content: text,
      repliedAt: getNowStamp(),
      repliedSecondsAfterComment: Math.max(12, target.elapsedWaitSec),
      isHiddenOnFb: false,
      isDeletedOnFb: false,
    };

    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              status: 'replied',
              interactionCode,
              replies: [...c.replies, newReply],
            }
          : c
      )
    );
    setReplyDrafts((prev) => {
      const next = { ...prev };
      delete next[commentId];
      return next;
    });
    setReplyingCommentId(null);
    setTemplatePickerForId(null);
    onNotify?.(`Đã phản hồi dưới tên ${target.fanpageName} (${interactionCode}).`);
  };

  const handleSendBulkReply = () => {
    const text = bulkReplyDraft.trim();
    if (!text || checkedCommentIds.length === 0) return;

    let count = 0;
    const updatedIds = new Set(checkedCommentIds);
    const createdRecords: FanpageInteractionRecord[] = [];

    setComments((prev) =>
      prev.map((c) => {
        if (!updatedIds.has(c.id)) return c;
        count += 1;
        const post = postsMap.get(c.postId);
        const activeCust =
          c.linkedCustomers.find((x) => x.id === c.activeCustomerId) ?? c.linkedCustomers[0];
        const code =
          c.interactionCode ?? `INT-FP-${Math.floor(261300 + Math.random() * 690)}`;
        if (!c.interactionCode) {
          createdRecords.push({
            id: `fpi-bulk-${Date.now()}-${count}`,
            code,
            postId: c.postId,
            postCode: post?.postCode ?? c.postId,
            commentId: c.id,
            commentSnippet: c.content,
            customerId: activeCust?.id ?? 'unidentified',
            customerName: activeCust?.name ?? c.authorName,
            customerPhone: activeCust?.phone ?? 'Chưa định danh',
            senderId: c.senderId,
            authorUsername: c.authorUsername,
            workcode: DEFAULT_FANPAGE_WORKCODE,
            channel: 'Fanpage Comment',
            createdAt: getNowStamp(),
            agentUsername: 'ba.tuann',
            isManual: false,
            note: text,
          });
        }
        return {
          ...c,
          status: 'replied',
          interactionCode: code,
          replies: [
            ...c.replies,
            {
              id: `rep-bulk-${Date.now()}-${count}`,
              agentUsername: 'ba.tuann',
              displayedPageName: c.fanpageName,
              content: text,
              repliedAt: getNowStamp(),
              repliedSecondsAfterComment: Math.max(15, c.elapsedWaitSec),
              isHiddenOnFb: false,
              isDeletedOnFb: false,
            },
          ],
        };
      })
    );

    if (createdRecords.length > 0) {
      setInteractions((prev) => [...createdRecords, ...prev]);
    }
    setCheckedCommentIds([]);
    setBulkReplyDraft('');
    setBulkReplyOpen(false);
    setBulkTemplatePickerOpen(false);
    onNotify?.(`Đã phản hồi hàng loạt ${updatedIds.size} bình luận.`);
  };

  const handleSkipComment = (commentIds: string[]) => {
    const idSet = new Set(commentIds);
    setComments((prev) =>
      prev.map((c) => {
        if (!idSet.has(c.id)) return c;
        const nextTags = c.tags.includes('Ngoài phạm vi VCC')
          ? c.tags
          : [...c.tags, 'Ngoài phạm vi VCC'];
        return {
          ...c,
          status: 'skipped',
          tags: nextTags,
          skippedBy: 'ba.tuann',
        };
      })
    );
    setCheckedCommentIds((prev) => prev.filter((id) => !idSet.has(id)));
    onNotify?.('Đã bỏ qua và gắn tag Ngoài phạm vi VCC.');
  };

  const handleMarkSpam = (commentIds: string[], restore = false) => {
    const idSet = new Set(commentIds);
    setComments((prev) =>
      prev.map((c) => {
        if (!idSet.has(c.id)) return c;
        if (restore) {
          return {
            ...c,
            status: c.replies.length > 0 ? 'replied' : 'unreplied',
            hiddenOnFacebook: false,
            spamSource: 'none',
            spamMarkedBy: undefined,
            tags: c.tags.filter((t) => !t.startsWith('Spam')),
          };
        }
        const cleanedTags = c.tags.filter((t) => !t.startsWith('Spam'));
        return {
          ...c,
          status: 'spam',
          hiddenOnFacebook: true,
          spamSource: 'agent',
          spamMarkedBy: 'ba.tuann',
          tags: [...cleanedTags, 'Spam · Agent'],
        };
      })
    );
    setCheckedCommentIds((prev) => prev.filter((id) => !idSet.has(id)));
    onNotify?.(
      restore ? 'Đã bỏ ẩn bình luận trên Facebook.' : 'Đã ẩn Spam trên Facebook.'
    );
  };

  const handleToggleNegativeTag = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        const nextNeg = !c.isNegative;
        const nextTags = nextNeg
          ? c.tags.includes('Tiêu cực')
            ? c.tags
            : [...c.tags, 'Tiêu cực']
          : c.tags.filter((t) => t !== 'Tiêu cực');
        return {
          ...c,
          isNegative: nextNeg,
          negativeSource: nextNeg ? 'agent-manual' : 'none',
          tags: nextTags,
        };
      })
    );
  };

  const handleToggleTagOnComment = (commentId: string, tag: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        const has = c.tags.includes(tag);
        const nextTags = has ? c.tags.filter((t) => t !== tag) : [...c.tags, tag];
        return {
          ...c,
          tags: nextTags,
          isNegative: tag === 'Tiêu cực' ? !has : c.isNegative,
          negativeSource:
            tag === 'Tiêu cực' ? (!has ? 'agent-manual' : 'none') : c.negativeSource,
        };
      })
    );
  };

  const handleHideReplyOnFb = (commentId: string, replyId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              replies: c.replies.map((r) =>
                r.id === replyId ? { ...r, isHiddenOnFb: !r.isHiddenOnFb } : r
              ),
            }
          : c
      )
    );
    onNotify?.('Đã cập nhật ẩn/hiện phản hồi trên Facebook.');
  };

  const handleDeleteReplyOnFb = (commentId: string, replyId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              replies: c.replies.map((r) =>
                r.id === replyId ? { ...r, isDeletedOnFb: true } : r
              ),
            }
          : c
      )
    );
    onNotify?.('Đã xóa phản hồi trên Facebook.');
  };

  const handleEditReplyContent = (
    commentId: string,
    replyId: string,
    newContent: string
  ) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              replies: c.replies.map((r) =>
                r.id === replyId
                  ? { ...r, content: newContent, editedAt: getNowStamp() }
                  : r
              ),
            }
          : c
      )
    );
    onNotify?.('Đã cập nhật nội dung phản hồi.');
  };

  const handleConfirmBlockUser = (commentId: string, blockSecondaryIds: string[]) => {
    const idSet = new Set(blockSecondaryIds);
    const target = comments.find((c) => c.id === commentId);
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          return {
            ...c,
            isUserBlocked: true,
            hiddenOnFacebook: true,
            status: 'spam',
            spamSource: 'agent',
            spamMarkedBy: 'ba.tuann',
            linkedSecondaryProfiles: c.linkedSecondaryProfiles.map((sec) => ({
              ...sec,
              isBlocked: idSet.has(sec.id) ? true : sec.isBlocked,
            })),
          };
        }
        return c;
      })
    );
    if (target) {
      onNotify?.(
        `Đã chặn ${target.authorUsername}${
          blockSecondaryIds.length > 0
            ? ` và ${blockSecondaryIds.length} hồ sơ phụ`
            : ''
        }.`
      );
    }
  };

  const handleSwitchActiveCustomer = (commentId: string, customerId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId ? { ...c, activeCustomerId: customerId } : c
      )
    );
  };

  const handleAssignNewCustomer = (
    commentId: string,
    profile: FanpageCustomerProfile
  ) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        const exists = c.linkedCustomers.some((x) => x.id === profile.id);
        return {
          ...c,
          linkedCustomers: exists ? c.linkedCustomers : [profile, ...c.linkedCustomers],
          activeCustomerId: profile.id,
        };
      })
    );
    onNotify?.(`Đã gán hồ sơ ${profile.name} (${profile.cif}).`);
  };

  const handleCreateManualInteraction = (payload: {
    customer: FanpageCustomerProfile;
    senderId: string;
    authorUsername: string;
    postId: string;
    commentId: string;
    commentSnippet: string;
    workcode: string;
    note: string;
  }) => {
    const code = `INT-FP-M${Math.floor(10000 + Math.random() * 89999)}`;
    const post = postsMap.get(payload.postId);
    const newRecord: FanpageInteractionRecord = {
      id: `fpi-m-${Date.now()}`,
      code,
      postId: payload.postId,
      postCode: post?.postCode ?? payload.postId,
      commentId: payload.commentId,
      commentSnippet: payload.commentSnippet,
      customerId: payload.customer.id,
      customerName: payload.customer.name,
      customerPhone: payload.customer.phone,
      senderId: payload.senderId,
      authorUsername: payload.authorUsername,
      workcode: payload.workcode,
      channel: 'Fanpage Comment',
      createdAt: getNowStamp(),
      agentUsername: 'ba.tuann',
      isManual: true,
      note: payload.note,
    };
    setInteractions((prev) => [newRecord, ...prev]);
    onNotify?.(`Đã tạo tương tác thủ công ${code}.`);
  };

  const allVisibleChecked =
    filteredComments.length > 0 &&
    filteredComments.every((c) => checkedCommentIds.includes(c.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleChecked) {
      setCheckedCommentIds([]);
    } else {
      setCheckedCommentIds(filteredComments.map((c) => c.id));
    }
  };

  const toggleCheckComment = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCheckedCommentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Facebook-style recursive comment bubble renderer
  const renderFacebookComment = (comment: FanpageComment, isNested = false) => {
    const sla = computeCommentSla(comment);
    const post = postsMap.get(comment.postId);
    const isChecked = checkedCommentIds.includes(comment.id);
    const isReplying = replyingCommentId === comment.id;
    const isSelected = selectedCommentId === comment.id;
    const draftVal = replyDrafts[comment.id] ?? '';
    const childReplies = threadedComments.childrenByParent.get(comment.id) ?? [];

    return (
      <div
        key={comment.id}
        ref={(el) => {
          commentRefs.current[comment.id] = el;
        }}
        className={isNested ? 'mt-2.5' : 'py-3'}
      >
        <div className="flex items-start gap-2.5">
          <input
            type="checkbox"
            checked={isChecked}
            onClick={(e) => toggleCheckComment(comment.id, e)}
            onChange={() => {}}
            aria-label={`Chọn bình luận của ${comment.authorName}`}
            className="mt-2.5 accent-[#F05A28] shrink-0"
          />

          <div
            className={`rounded-full bg-[#1E3A5F] text-white font-bold flex items-center justify-center shrink-0 ${
              isNested ? 'w-7 h-7 text-[10px]' : 'w-8 h-8 text-[11px]'
            }`}
          >
            {comment.authorInitials}
          </div>

          <div className="min-w-0 flex-1">
            {/* Facebook-style Comment Bubble */}
            <div
              onClick={() => setSelectedCommentId(comment.id)}
              className={`inline-block max-w-full rounded-2xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#EAECEF] ring-1 ring-slate-300'
                  : 'bg-[#F0F2F5] hover:bg-[#E8EBEF]'
              }`}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[13px] font-bold text-slate-900">
                  {comment.authorName}
                </span>
                <span className="text-[11.5px] font-mono text-slate-500">
                  {comment.authorUsername}
                </span>
                {selectedPostId === 'ALL' && post && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPostId(post.id);
                    }}
                    className="text-[11px] font-semibold text-[#1877F2] hover:underline"
                  >
                    · {post.postCode}
                  </button>
                )}
              </div>

              <p className="mt-0.5 text-[13.5px] text-slate-800 leading-relaxed whitespace-pre-line">
                {comment.content}
              </p>

              {(comment.isNegative ||
                comment.hiddenOnFacebook ||
                comment.status === 'skipped' ||
                comment.isUserBlocked ||
                comment.tags.filter((t) => t !== 'Tiêu cực' && !t.startsWith('Spam'))
                  .length > 0) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500">
                  {comment.isNegative && (
                    <span className="font-semibold text-[#DC2626]">Tiêu cực</span>
                  )}
                  {comment.hiddenOnFacebook && (
                    <span className="font-semibold text-slate-600">
                      Đã ẩn ·{' '}
                      {comment.spamSource === 'system'
                        ? 'Spam (Hệ thống)'
                        : `Spam (${comment.spamMarkedBy ?? 'Agent'})`}
                    </span>
                  )}
                  {comment.status === 'skipped' && <span>Ngoài phạm vi VCC</span>}
                  {comment.isUserBlocked && (
                    <span className="font-semibold text-[#DC2626]">Đã chặn</span>
                  )}
                  {comment.tags
                    .filter((t) => t !== 'Tiêu cực' && !t.startsWith('Spam'))
                    .map((t) => (
                      <span key={t}>#{t}</span>
                    ))}
                </div>
              )}
            </div>

            {/* Facebook-style Action Links Row underneath the bubble */}
            <div className="mt-1 px-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-500">
              <span className="font-mono tabular-nums text-slate-400">
                {comment.createdAt.split(' ')[1] ?? comment.createdAt}
              </span>

              <span className={`font-mono tabular-nums font-semibold ${sla.textClass}`}>
                {sla.label}
                {sla.timerText ? ` ${sla.timerText}` : ''}
              </span>

              <button
                type="button"
                onClick={() => {
                  setSelectedCommentId(comment.id);
                  setReplyingCommentId(isReplying ? null : comment.id);
                }}
                className="font-bold text-slate-700 hover:text-[#1877F2] hover:underline"
              >
                Phản hồi
              </button>

              {comment.status !== 'skipped' && (
                <button
                  type="button"
                  onClick={() => handleSkipComment([comment.id])}
                  className="font-semibold hover:text-slate-800 hover:underline"
                >
                  Bỏ qua
                </button>
              )}

              <button
                type="button"
                onClick={() => handleMarkSpam([comment.id], comment.status === 'spam')}
                className="font-semibold hover:text-[#DC2626] hover:underline"
              >
                {comment.status === 'spam' ? 'Bỏ ẩn' : 'Spam & Ẩn'}
              </button>

              <button
                type="button"
                onClick={() => handleToggleNegativeTag(comment.id)}
                className={`font-semibold hover:underline ${
                  comment.isNegative ? 'text-[#DC2626]' : 'hover:text-slate-800'
                }`}
              >
                {comment.isNegative ? 'Bỏ Tiêu cực' : 'Tiêu cực'}
              </button>

              <div className="relative inline-block">
                <button
                  type="button"
                  onClick={() =>
                    setTagPopoverForId(tagPopoverForId === comment.id ? null : comment.id)
                  }
                  className="font-semibold hover:text-slate-800 hover:underline"
                >
                  Tag
                </button>
                {tagPopoverForId === comment.id && (
                  <div className="absolute left-0 mt-1 w-48 bg-white border border-[#E5E9F2] rounded-xl shadow-lg p-1.5 z-30 space-y-0.5">
                    {AVAILABLE_COMMENT_TAGS.map((tag) => {
                      const active = comment.tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            handleToggleTagOnComment(comment.id, tag);
                            setTagPopoverForId(null);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] flex items-center justify-between ${
                            active
                              ? 'bg-[#FFF5F0] text-[#D45B27] font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>{tag}</span>
                          {active && <CheckCircle2 size={12} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setBlockTarget(comment)}
                className="font-semibold hover:text-[#DC2626] hover:underline"
              >
                {comment.isUserBlocked ? 'Đã chặn' : 'Chặn'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCommentId(comment.id);
                  setShowCrmDrawer(true);
                }}
                className="font-semibold text-[#D45B27] hover:underline"
              >
                {comment.interactionCode ? comment.interactionCode : 'Hồ sơ KH'}
              </button>
            </div>

            {/* Indented Replies (Fanpage Replies + Customer Nested Replies) */}
            {(comment.replies.length > 0 || childReplies.length > 0 || isReplying) && (
              <div className="mt-2.5 pl-3 border-l border-slate-200 space-y-2.5">
                {/* Fanpage Replies */}
                {comment.replies.map((rep) => {
                  const pageInfo = pagesMap.get(comment.fanpageId);
                  return (
                    <div key={rep.id} className="flex items-start gap-2">
                      <div
                        className={`w-7 h-7 rounded-full text-white text-[9.5px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                          pageInfo?.accentBg ?? 'bg-[#1877F2]'
                        }`}
                      >
                        {pageInfo?.shortCode ?? 'FB'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`inline-block max-w-full rounded-2xl px-3.5 py-2 ${
                            rep.isDeletedOnFb ? 'bg-slate-100' : 'bg-[#F0F2F5]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[12.5px] font-bold text-slate-900">
                              {rep.displayedPageName}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              · {rep.agentUsername}
                            </span>
                          </div>
                          <p
                            className={`mt-0.5 text-[13px] leading-relaxed ${
                              rep.isDeletedOnFb
                                ? 'line-through text-slate-400'
                                : 'text-slate-800'
                            }`}
                          >
                            {rep.content}
                          </p>
                        </div>

                        <div className="mt-1 px-1 flex items-center gap-3 text-[11px] text-slate-500">
                          <span className="font-mono tabular-nums text-slate-400">
                            {rep.repliedAt.split(' ')[1] ?? rep.repliedAt}
                          </span>
                          {rep.isHiddenOnFb && !rep.isDeletedOnFb && (
                            <span className="font-semibold">Đã ẩn</span>
                          )}
                          {rep.isDeletedOnFb && (
                            <span className="font-semibold text-[#DC2626]">Đã xóa</span>
                          )}
                          {!rep.isDeletedOnFb && (
                            <button
                              type="button"
                              onClick={() => setRecallTarget({ comment, reply: rep })}
                              className="font-semibold hover:text-[#DC2626] hover:underline"
                            >
                              Thu hồi / Sửa
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Customer Nested Reply Comments */}
                {childReplies.map((child) => renderFacebookComment(child, true))}

                {/* Inline Facebook-style Reply Box */}
                {isReplying && (
                  <div className="flex items-start gap-2 pt-1">
                    <div className="w-7 h-7 rounded-full bg-[#1877F2] text-white text-[9.5px] font-bold flex items-center justify-center shrink-0 mt-1">
                      FB
                    </div>
                    <div className="flex-1 rounded-2xl border border-[#DCE3EE] bg-[#F8FAFC] p-2.5 space-y-2">
                      <textarea
                        rows={2}
                        value={draftVal}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [comment.id]: e.target.value,
                          }))
                        }
                        placeholder={`Trả lời ${comment.authorName}...`}
                        className="w-full bg-transparent text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none"
                      />
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setTemplatePickerForId(
                                templatePickerForId === comment.id ? null : comment.id
                              )
                            }
                            className="h-7 px-2.5 rounded-md border border-[#DCE3EE] bg-white hover:bg-slate-50 text-[11.5px] font-semibold text-slate-700 inline-flex items-center gap-1"
                          >
                            <BookOpen size={12} />
                            Mẫu
                          </button>

                          {templatePickerForId === comment.id && (
                            <div className="absolute left-0 bottom-8 w-80 bg-white border border-[#E5E9F2] rounded-xl shadow-lg p-2 z-30 max-h-60 overflow-y-auto space-y-1">
                              {templates.map((tpl) => (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  onClick={() => {
                                    setReplyDrafts((prev) => ({
                                      ...prev,
                                      [comment.id]: tpl.content,
                                    }));
                                    setTemplatePickerForId(null);
                                  }}
                                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[12px] font-bold text-slate-900 truncate">
                                      {tpl.title}
                                    </span>
                                    <span className="text-[10.5px] text-slate-500 shrink-0">
                                      {tpl.scope === 'personal' ? 'Cá nhân' : 'Chung'}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                    {tpl.content}
                                  </div>
                                </button>
                              ))}
                              <div className="pt-1 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTemplatePickerForId(null);
                                    setTemplateModalState({
                                      open: true,
                                      insertTargetCommentId: comment.id,
                                    });
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 text-[11.5px] font-semibold text-[#F05A28] hover:underline"
                                >
                                  + Quản lý thư viện mẫu
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReplyingCommentId(null)}
                            className="h-7 px-2.5 rounded-md text-[11.5px] font-semibold text-slate-600 hover:bg-slate-200/60"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            disabled={!draftVal.trim()}
                            onClick={() => handleSendSingleReply(comment.id)}
                            className="h-7 px-3 rounded-md bg-[#1877F2] hover:bg-[#1464D0] disabled:opacity-45 text-white text-[11.5px] font-semibold inline-flex items-center gap-1"
                          >
                            <Send size={12} />
                            Gửi
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 min-h-0 flex rounded-xl border border-[#E5E9F2] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* LEFT COLUMN: Top Block = New Comment Count | Bottom Block = Notification List */}
      <aside className="w-[320px] shrink-0 border-r border-[#E5E9F2] bg-[#FAFBFD] flex flex-col overflow-hidden">
        {/* TOP BLOCK: New Comment Count */}
        <div className="p-4 border-b border-[#E5E9F2] bg-white shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-slate-600">
              Bình luận mới
            </span>
            <button
              type="button"
              onClick={handleSimulateIncoming}
              className="h-7 px-2.5 rounded-md border border-[#DCE3EE] bg-[#F8FAFC] hover:bg-slate-100 text-[11.5px] font-semibold text-slate-700 inline-flex items-center gap-1 whitespace-nowrap"
              title="Giả lập bình luận hoặc trả lời mới"
            >
              <MessageSquarePlus size={12.5} />
              <span>Giả lập mới</span>
            </button>
          </div>

          <div className="mt-2 flex items-baseline gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedPostId('ALL');
                setStatusFilter('unreplied');
                setSlaFilter('all');
                setOnlyNegative(false);
              }}
              className="text-[34px] leading-none font-extrabold text-slate-900 tabular-nums hover:text-[#1877F2] transition-colors"
              title="Xem tất cả bình luận chưa phản hồi"
            >
              {globalCounts.unreplied}
            </button>
            <span className="text-[12.5px] text-slate-500">chưa phản hồi</span>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-3 text-[12px] text-slate-600 tabular-nums">
            <button
              type="button"
              onClick={() => {
                setSelectedPostId('ALL');
                setStatusFilter('unreplied');
                setSlaFilter('overdue');
              }}
              className="hover:underline"
            >
              Quá hạn:{' '}
              <strong className="text-[#DC2626] font-mono">{globalCounts.overdue}</strong>
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => {
                setSelectedPostId('ALL');
                setStatusFilter('all');
                setOnlyNegative(true);
              }}
              className="hover:underline"
            >
              Tiêu cực:{' '}
              <strong className="text-slate-900 font-mono">{globalCounts.negative}</strong>
            </button>
          </div>
        </div>

        {/* BOTTOM BLOCK: Notification List */}
        <div className="flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#E5E9F2] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5">
              <Bell size={14} className="text-slate-600" />
              <span className="text-[13px] font-bold text-slate-900">
                Thông báo
              </span>
              {unreadNotifCount > 0 && (
                <span className="text-[11.5px] font-mono tabular-nums font-bold text-[#DC2626]">
                  ({unreadNotifCount})
                </span>
              )}
            </div>
            {unreadNotifCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                }
                className="text-[11.5px] font-semibold text-[#1877F2] hover:underline whitespace-nowrap"
              >
                Đọc hết
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto sidebar-scroll divide-y divide-slate-100">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => handleClickNotification(notif)}
                className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[12.5px] truncate ${
                      notif.isRead
                        ? 'font-medium text-slate-600'
                        : 'font-bold text-slate-900'
                    }`}
                  >
                    {notif.authorName}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                    {notif.time}
                  </span>
                </div>

                <div className="mt-0.5 text-[11.5px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                  <span
                    className={
                      notif.type === 'reply'
                        ? 'font-medium text-[#1877F2]'
                        : 'font-medium text-slate-700'
                    }
                  >
                    {notif.type === 'reply' ? 'Đã trả lời' : 'Bình luận mới'}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono">{notif.postCode}</span>
                </div>

                <p className="mt-1 text-[12px] text-slate-600 line-clamp-2 leading-snug">
                  {notif.snippet}
                </p>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* RIGHT COLUMN: Post Selector + Top Post Card + Bottom Facebook-style Comments */}
      <div className="flex-1 min-w-0 flex overflow-hidden">
        <section className="flex-1 min-w-0 flex flex-col bg-[#F0F2F5] overflow-hidden">
          {/* Top Bar: Select Post to display + Search + Tools */}
          <header className="px-4 py-2.5 border-b border-[#E5E9F2] bg-white flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <select
                aria-label="Chọn bài viết hiển thị"
                value={selectedPostId}
                onChange={(e) => {
                  setSelectedPostId(e.target.value);
                  setCheckedCommentIds([]);
                }}
                className="h-9 max-w-[380px] w-full px-3 text-[12.5px] font-semibold text-slate-900 bg-[#F8FAFC] border border-[#DCE3EE] rounded-lg focus:outline-none focus:border-[#1877F2]"
              >
                <option value="ALL">
                  Tất cả bài viết ({globalCounts.unreplied} bình luận chờ)
                </option>
                {sortedPosts.map((p) => {
                  const unrepliedCnt = comments.filter(
                    (c) => c.postId === p.id && c.status === 'unreplied'
                  ).length;
                  return (
                    <option key={p.id} value={p.id}>
                      {p.isPinned ? '[Ưu tiên] ' : ''}[{p.postCode}] {p.title} ({unrepliedCnt} chờ)
                    </option>
                  );
                })}
              </select>

              {activePost && (
                <button
                  type="button"
                  onClick={() => handleTogglePinPost(activePost.id)}
                  className={`h-9 px-2.5 rounded-lg border text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                    activePost.isPinned
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-[#DCE3EE] bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                  title={activePost.isPinned ? 'Bỏ ghim ưu tiên' : 'Ghim bài viết lên đầu'}
                >
                  <Pin size={13} />
                  <span>{activePost.isPinned ? 'Đã ghim' : 'Ghim đầu'}</span>
                </button>
              )}

              <div className="relative flex-1 max-w-[240px] hidden md:block">
                <Search
                  size={13.5}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm từ khóa, #hashtag, @user..."
                  className="w-full h-9 pl-8 pr-7 text-[12px] bg-[#F8FAFC] border border-[#DCE3EE] rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1877F2]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Xóa từ khóa"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setManualModalState({ open: true, prefill: selectedComment })
                }
                className="h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus size={13.5} />
                <span>Tạo tương tác</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setTemplateModalState({ open: true, insertTargetCommentId: null })
                }
                className="h-9 px-3 rounded-lg border border-[#DCE3EE] bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <BookOpen size={13.5} />
                <span>Mẫu phản hồi</span>
              </button>

              {onOpenReport && (
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="h-9 px-3 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ExternalLink size={13} />
                  <span>Báo cáo</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowCrmDrawer((p) => !p)}
                className={`h-9 px-2.5 rounded-lg border text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                  showCrmDrawer
                    ? 'border-[#1877F2] bg-[#EFF6FF] text-[#1877F2]'
                    : 'border-[#DCE3EE] bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <User size={13.5} />
                <span>Hồ sơ KH</span>
              </button>
            </div>
          </header>

          {/* Scrollable Facebook-style Feed Container: Top = Post, Bottom = Comments */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-5">
            <div className="max-w-[820px] mx-auto space-y-4">
              {/* TOP PART: FACEBOOK POST CARD */}
              {activePost ? (
                <article className="rounded-xl border border-[#E5E9F2] bg-white overflow-hidden">
                  {/* Post Header */}
                  <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full text-white text-[12px] font-bold flex items-center justify-center shrink-0 ${
                          pagesMap.get(activePost.fanpageId)?.accentBg ?? 'bg-[#1877F2]'
                        }`}
                      >
                        {pagesMap.get(activePost.fanpageId)?.shortCode ?? 'FB'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 truncate">
                          {activePost.fanpageName}
                        </div>
                        <div className="text-[12px] text-slate-500 font-mono tabular-nums flex items-center gap-1.5">
                          <span>{activePost.publishedAt}</span>
                          <span>·</span>
                          <span>{activePost.postCode}</span>
                          {activePost.isPinned && (
                            <>
                              <span>·</span>
                              <span className="font-sans font-semibold text-slate-700">
                                Ghim ưu tiên
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <a
                      href={activePost.fbPostUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        e.preventDefault();
                        setOriginalPostModal({
                          postId: activePost.id,
                          commentId: selectedCommentId,
                        });
                      }}
                      className="text-[12px] font-semibold text-[#1877F2] hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <ExternalLink size={13} />
                      <span>Xem chi tiết</span>
                    </a>
                  </div>

                  {/* Post Content */}
                  <div className="px-5 pb-3.5 space-y-2">
                    <h2 className="text-[15px] font-bold text-slate-900">
                      {activePost.title}
                    </h2>
                    <p className="text-[13.5px] text-slate-700 leading-relaxed">
                      {activePost.content}
                    </p>
                    <div className="flex flex-wrap gap-2 text-[12.5px] font-medium text-[#1877F2]">
                      {activePost.hashtags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSearchQuery(tag)}
                          className="hover:underline"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Post Visual Banner */}
                  {activePost.mediaBannerLabel && (
                    <div className="bg-[#0F172A] text-white px-6 py-7">
                      <div className="text-[11px] font-mono tracking-wider text-slate-300">
                        {activePost.fanpageName}
                      </div>
                      <div className="text-[19px] font-extrabold mt-1">
                        {activePost.mediaBannerLabel}
                      </div>
                      <div className="text-[13px] text-slate-300 mt-1">
                        {activePost.mediaBannerSub}
                      </div>
                    </div>
                  )}

                  {/* Post Engagement Strip */}
                  <div className="px-5 py-2.5 border-t border-slate-100 flex items-center justify-between text-[12.5px] text-slate-500 tabular-nums">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <ThumbsUp size={14} className="text-[#1877F2]" />
                        {activePost.totalLikes.toLocaleString('vi-VN')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Share2 size={14} />
                        {activePost.totalShares.toLocaleString('vi-VN')} chia sẻ
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <MessageSquare size={14} />
                      {scopedCounts.all} bình luận ({scopedCounts.unreplied} chưa phản hồi)
                    </span>
                  </div>
                </article>
              ) : (
                /* ALL POSTS OVERVIEW STRIP */
                <section className="rounded-xl border border-[#E5E9F2] bg-white p-4">
                  <div className="text-[13px] font-bold text-slate-900 mb-2.5">
                    Chọn nhanh bài viết ({sortedPosts.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sortedPosts.map((p) => {
                      const uCount = comments.filter(
                        (c) => c.postId === p.id && c.status === 'unreplied'
                      ).length;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPostId(p.id)}
                          className="text-left p-3 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="font-mono font-semibold text-slate-700">
                              {p.postCode} · {p.fanpageName}
                            </span>
                            <span className="font-mono tabular-nums font-bold text-[#EA580C]">
                              {uCount} chờ
                            </span>
                          </div>
                          <div className="text-[12.5px] font-bold text-slate-900 mt-1 line-clamp-1">
                            {p.title}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* BOTTOM PART: FACEBOOK-STYLE COMMENTS SECTION */}
              <section className="rounded-xl border border-[#E5E9F2] bg-white overflow-hidden">
                {/* Comment Section Header & Filters */}
                <div className="px-5 py-3 border-b border-[#E5E9F2] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#F1F5F9] border border-[#E6EAF2] overflow-x-auto">
                      {(
                        [
                          { key: 'all', label: 'Tất cả', count: scopedCounts.all },
                          {
                            key: 'unreplied',
                            label: 'Chưa phản hồi',
                            count: scopedCounts.unreplied,
                          },
                          { key: 'replied', label: 'Đã phản hồi', count: scopedCounts.replied },
                          { key: 'skipped', label: 'Bỏ qua', count: scopedCounts.skipped },
                          { key: 'spam', label: 'Spam', count: scopedCounts.spam },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => {
                            setStatusFilter(tab.key);
                            setCheckedCommentIds([]);
                          }}
                          className={`px-2.5 py-1 rounded-[6px] text-[12px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                            statusFilter === tab.key
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.label} ({tab.count})
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setOnlyNegative((p) => !p)}
                        className={`h-8 px-2.5 rounded-lg border text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                          onlyNegative
                            ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                            : 'border-[#DCE3EE] bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Flame size={13} />
                        <span>Tiêu cực ({scopedCounts.negative})</span>
                      </button>

                      <select
                        aria-label="Lọc SLA"
                        value={slaFilter}
                        onChange={(e) => setSlaFilter(e.target.value as SlaFilter)}
                        className="h-8 px-2.5 text-[12px] font-medium text-slate-700 bg-white border border-[#DCE3EE] rounded-lg focus:outline-none"
                      >
                        <option value="all">Tất cả SLA</option>
                        <option value="overdue">Quá hạn ({scopedCounts.overdue})</option>
                        <option value="warning">Sắp đến hạn ({scopedCounts.warning})</option>
                        <option value="normal">Trong hạn</option>
                      </select>

                      <select
                        aria-label="Lọc Tag"
                        value={tagFilter}
                        onChange={(e) => setTagFilter(e.target.value)}
                        className="h-8 px-2.5 text-[12px] font-medium text-slate-700 bg-white border border-[#DCE3EE] rounded-lg focus:outline-none"
                      >
                        <option value="ALL">Tất cả Tag</option>
                        {AVAILABLE_COMMENT_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                        <option value="Spam · Hệ thống">Spam · Hệ thống</option>
                        <option value="Spam · Agent">Spam · Agent</option>
                      </select>

                      <select
                        aria-label="Sắp xếp"
                        value={sortMode}
                        onChange={(e) => setSortMode(e.target.value as SortMode)}
                        className="h-8 px-2.5 text-[12px] font-medium text-slate-700 bg-white border border-[#DCE3EE] rounded-lg focus:outline-none"
                      >
                        <option value="oldest">Cũ nhất trước</option>
                        <option value="newest">Mới nhất trước</option>
                        <option value="sla-urgent">Quá hạn SLA trước</option>
                      </select>
                    </div>
                  </div>

                  {/* Select All & Bulk Action Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allVisibleChecked}
                        onChange={toggleSelectAllVisible}
                        className="accent-[#F05A28]"
                      />
                      <span>Chọn tất cả ({filteredComments.length})</span>
                    </label>

                    {checkedCommentIds.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[12px] font-bold text-slate-800 tabular-nums">
                          Đã chọn {checkedCommentIds.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBulkReplyOpen((p) => !p)}
                          className="h-7 px-2.5 rounded-md bg-[#1877F2] hover:bg-[#1464D0] text-white text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <Layers size={12.5} />
                          <span>Phản hồi hàng loạt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSkipComment(checkedCommentIds)}
                          className="h-7 px-2.5 rounded-md border border-[#DCE3EE] bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <SkipForward size={12.5} />
                          <span>Bỏ qua</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkSpam(checkedCommentIds, false)}
                          className="h-7 px-2.5 rounded-md border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <EyeOff size={12.5} />
                          <span>Spam & Ẩn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckedCommentIds([]);
                            setBulkReplyOpen(false);
                          }}
                          className="text-[12px] text-slate-500 hover:text-slate-800 px-1"
                        >
                          Bỏ chọn
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bulk Reply Composer */}
                {bulkReplyOpen && checkedCommentIds.length > 0 && (
                  <div className="px-5 py-3 border-b border-[#E5E9F2] bg-[#FAFBFD] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-bold text-slate-800">
                        Phản hồi hàng loạt ({checkedCommentIds.length} bình luận)
                      </span>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setBulkTemplatePickerOpen((p) => !p)}
                          className="h-7 px-2.5 rounded-md border border-[#DCE3EE] bg-white hover:bg-slate-50 text-[11.5px] font-semibold text-slate-700 inline-flex items-center gap-1"
                        >
                          <BookOpen size={12} />
                          Chèn mẫu
                        </button>
                        {bulkTemplatePickerOpen && (
                          <div className="absolute right-0 mt-1 w-80 bg-white border border-[#E5E9F2] rounded-xl shadow-lg p-2 z-30 max-h-60 overflow-y-auto space-y-1">
                            {templates.map((tpl) => (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => {
                                  setBulkReplyDraft(tpl.content);
                                  setBulkTemplatePickerOpen(false);
                                }}
                                className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50"
                              >
                                <div className="text-[12px] font-bold text-slate-900">
                                  {tpl.title}
                                </div>
                                <div className="text-[11px] text-slate-500 line-clamp-1">
                                  {tpl.content}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={bulkReplyDraft}
                      onChange={(e) => setBulkReplyDraft(e.target.value)}
                      placeholder="Nhập nội dung phản hồi chung..."
                      className="w-full px-3 py-2 rounded-lg border border-[#DCE3EE] bg-white text-[12.5px] focus:outline-none focus:border-[#1877F2]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setBulkReplyOpen(false)}
                        className="h-8 px-3 rounded-lg border border-[#DCE3EE] bg-white text-[12px] font-semibold text-slate-600"
                      >
                        Đóng
                      </button>
                      <button
                        type="button"
                        disabled={!bulkReplyDraft.trim()}
                        onClick={handleSendBulkReply}
                        className="h-8 px-3.5 rounded-lg bg-[#1877F2] hover:bg-[#1464D0] disabled:opacity-50 text-white text-[12px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <Send size={13} />
                        Gửi đồng loạt ({checkedCommentIds.length})
                      </button>
                    </div>
                  </div>
                )}

                {/* Facebook Threaded Comment List */}
                <div className="px-5 py-2 divide-y divide-slate-100">
                  {threadedComments.roots.length === 0 ? (
                    <div className="py-10 text-center">
                      <Filter size={24} className="text-slate-300 mx-auto mb-2" />
                      <div className="text-[13.5px] font-semibold text-slate-700">
                        Không có bình luận phù hợp bộ lọc
                      </div>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 h-8 px-3.5 rounded-lg border border-[#DCE3EE] bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-700 inline-flex items-center gap-1.5"
                      >
                        <RotateCcw size={12.5} />
                        Đặt lại bộ lọc
                      </button>
                    </div>
                  ) : (
                    threadedComments.roots.map((root) => renderFacebookComment(root, false))
                  )}
                </div>
              </section>
            </div>
          </div>
        </section>

        {/* ON-DEMAND RIGHT CRM DRAWER */}
        {showCrmDrawer && (
          <div className="w-[340px] shrink-0 border-l border-[#E5E9F2] overflow-hidden">
            <FanpageCrmPanel
              comment={selectedComment}
              interactions={interactions}
              onSwitchActiveCustomer={handleSwitchActiveCustomer}
              onAssignNewCustomer={handleAssignNewCustomer}
              onViewCommentInOriginalPost={(postId, commentId) =>
                setOriginalPostModal({ postId, commentId })
              }
              onOpenManualInteraction={(prefill) =>
                setManualModalState({ open: true, prefill: prefill ?? null })
              }
              onClose={() => setShowCrmDrawer(false)}
              onNotify={onNotify}
            />
          </div>
        )}
      </div>

      {/* MODALS */}
      <OriginalPostModal
        post={
          originalPostModal ? postsMap.get(originalPostModal.postId) ?? null : null
        }
        comments={comments}
        highlightedCommentId={originalPostModal?.commentId ?? null}
        onClose={() => setOriginalPostModal(null)}
        onSelectCommentInWorkspace={(cmtId) => {
          const target = comments.find((c) => c.id === cmtId);
          if (target) {
            setStatusFilter('all');
            setSelectedPostId(target.postId);
            setSelectedCommentId(target.id);
          }
        }}
      />

      <ManualInteractionModal
        open={manualModalState.open}
        posts={posts}
        prefillComment={manualModalState.prefill}
        onClose={() => setManualModalState({ open: false, prefill: null })}
        onCreate={handleCreateManualInteraction}
      />

      <ReplyRecallModal
        target={recallTarget}
        onClose={() => setRecallTarget(null)}
        onHideReply={handleHideReplyOnFb}
        onDeleteReply={handleDeleteReplyOnFb}
        onEditReply={handleEditReplyContent}
      />

      <BlockUserModal
        comment={blockTarget}
        onClose={() => setBlockTarget(null)}
        onConfirmBlock={handleConfirmBlockUser}
      />

      <TemplateLibraryModal
        open={templateModalState.open}
        templates={templates}
        onClose={() =>
          setTemplateModalState({ open: false, insertTargetCommentId: null })
        }
        onAddPersonalTemplate={(title, category, content) => {
          const newTpl: FanpageReplyTemplate = {
            id: `tpl-p-${Date.now()}`,
            scope: 'personal',
            ownerAgent: 'ba.tuann',
            title,
            category,
            content,
            usageCount: 0,
          };
          setTemplates((prev) => [newTpl, ...prev]);
          onNotify?.(`Đã lưu mẫu cá nhân "${title}".`);
        }}
        onDeletePersonalTemplate={(id) => {
          setTemplates((prev) => prev.filter((t) => t.id !== id));
          onNotify?.('Đã xóa mẫu phản hồi cá nhân.');
        }}
        onInsertTemplate={
          templateModalState.insertTargetCommentId
            ? (content) => {
                const cmtId = templateModalState.insertTargetCommentId!;
                setReplyDrafts((prev) => ({ ...prev, [cmtId]: content }));
                setReplyingCommentId(cmtId);
              }
            : undefined
        }
      />
    </div>
  );
};
