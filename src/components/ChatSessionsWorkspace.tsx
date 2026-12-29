import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Layers,
  MessageSquare,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Search,
  Send,
  Smile,
  X,
} from 'lucide-react';
import {
  CHANNEL_META,
  ChatChannelType,
  ChatSessionRecord,
  EXTRA_LOAD_TEST_SESSIONS,
  INITIAL_CHAT_SESSIONS,
  INITIAL_MANUAL_INTERACTIONS,
  INITIAL_TICKETS_BY_CUSTOMER,
  LinkedCustomerProfile,
  MAX_CONCURRENT_SESSIONS,
  QUICK_REPLY_TEMPLATES,
  TicketContactItem,
  TRANSFER_TARGETS,
  WORKCODE_OPTIONS,
} from '../data/chatSessionsData';
import { stripVietnameseAccents } from '../data/menuConfig';
import { ChatCustomerIdentification } from './ChatCustomerIdentification';
import { ChatTicketPanel } from './ChatTicketPanel';
import { HorizontalPaneResizeHandle } from './HorizontalPaneResizeHandle';

import type { ChatRole } from '../data/chatSessionsData';
import type { AgentPresence } from '../data/mockDashboardData';

interface ChatSessionsWorkspaceProps {
  role: ChatRole;
  agentStatus: AgentPresence;
  onNotify?: (msg: string) => void;
}

type ModalMode = 'update' | 'ticket' | 'transfer' | 'assist' | null;

const QUICK_EMOJIS = ['😊', '👍', '🙏', '✅', '📄', '💳', '⏳', '🎉'];
const TRANSFER_REASON_LIMIT = 500;
const CHAT_MESSAGE_LIMIT = 2000;
const CURRENT_AGENT = 'ba.tuann';
const INVITE_TIMEOUT_SECONDS = 5 * 60;
const CHAT_DEMO_DATE = '2026-11-10';

const SESSION_TABS = [
  { id: 'new', label: 'Mới' },
  { id: 'accepted', label: 'Đang xử lý' },
  { id: 'completed', label: 'Hoàn thành' },
] as const;

type SessionTab = typeof SESSION_TABS[number]['id'];

function isMySession(session: ChatSessionRecord) {
  return session.lifecycleStatus === 'completed'
    ? (session.completedByAgent ?? session.assignedAgent) === CURRENT_AGENT
    : session.assignedAgent === CURRENT_AGENT;
}

const WELCOME_MESSAGE = 'Xin chào anh/chị! Em đã tiếp nhận cuộc trò chuyện và sẽ hỗ trợ anh/chị ngay ạ.';

function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.abs(Math.floor(totalSec)));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getNowHm(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function getNowFullDateTime(): string {
  const d = new Date();
  return `10/11/2026 ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

function getAvatarBg(tone: ChatSessionRecord['avatarTone']): string {
  switch (tone) {
    case 'navy':
      return 'bg-[#1F2F3D] text-white';
    case 'indigo':
      return 'bg-[#2B4C65] text-white';
    case 'teal':
      return 'bg-[#165D61] text-white';
    case 'violet':
      return 'bg-[#384E63] text-white';
    case 'slate':
    default:
      return 'bg-[#DCE4EB] text-[#1F2F3D]';
  }
}

interface SlaInfo {
  level: 'idle' | 'normal' | 'warning' | 'overdue';
  label: string;
  timerText: string;
  badgeClass: string;
  headerTextClass: string;
}

function computeSlaInfo(session: ChatSessionRecord): SlaInfo {
  if (session.lifecycleStatus === 'completed') {
    return {
      level: 'idle',
      label: 'Hoàn thành',
      timerText: '--:--',
      badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
      headerTextClass: 'text-slate-500',
    };
  }
  if (session.customerWaitSec <= 0) {
    return {
      level: 'idle',
      label: 'Đã phản hồi',
      timerText: '00:00',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
      headerTextClass: 'text-slate-600',
    };
  }
  const remaining = session.slaLimitSec - session.customerWaitSec;
  if (remaining <= 0) {
    return {
      level: 'overdue',
      label: 'Quá hạn SLA',
      timerText: `-${formatMmSs(Math.abs(remaining))}`,
      badgeClass: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
      headerTextClass: 'text-[#DC2626]',
    };
  }
  if (remaining <= 60) {
    return {
      level: 'warning',
      label: 'Sắp đến hạn',
      timerText: formatMmSs(remaining),
      badgeClass: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
      headerTextClass: 'text-[#D97706]',
    };
  }
  return {
    level: 'normal',
    label: 'Trong hạn',
    timerText: formatMmSs(remaining),
    badgeClass: 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]',
    headerTextClass: 'text-[#15803D]',
  };
}

const ChannelIcon: React.FC<{
  channel: ChatChannelType;
  size?: 'xs' | 'sm';
}> = ({ channel, size = 'xs' }) => {
  const meta = CHANNEL_META[channel];
  const box = size === 'xs' ? 'w-4 h-4 text-[8.5px]' : 'w-5 h-5 text-[9.5px]';
  return (
    <span
      className={`${box} rounded-full ${meta.bg} text-white font-bold inline-flex items-center justify-center shrink-0`}
      title={meta.label}
    >
      {meta.badgeText}
    </span>
  );
};

function QuickReplyPicker({ focusSearch, onSelect, onDismiss }: {
  focusSearch: boolean;
  onSelect: (content: string) => void;
  onDismiss: () => void;
}) {
  const [query, setQuery] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);
  const normalizedQuery = stripVietnameseAccents(query.trim());
  const templates = QUICK_REPLY_TEMPLATES.filter(({ title, shortcut }) =>
    stripVietnameseAccents(`${title} ${shortcut}`).includes(normalizedQuery)
  );

  useEffect(() => {
    const dismissOutside = (event: PointerEvent) => {
      if (pickerRef.current?.parentElement?.contains(event.target as Node)) return;
      onDismiss();
    };
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [onDismiss]);

  return (
    <div
      ref={pickerRef}
      role="dialog"
      aria-label="Mẫu trả lời nhanh"
      className="absolute bottom-full left-0 z-30 mb-2 w-[200px] max-w-[calc(100cqw-2rem)] rounded border border-[#D4D4D4] bg-[#FDFDFD] p-2 text-[#294D69] shadow-sm"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-[5px] left-3 size-2 rotate-45 border-b border-r border-[#D4D4D4] bg-[#FDFDFD]" />
      <input
        type="search"
        placeholder="Tìm kiếm nhanh"
        aria-label="Tìm kiếm nhanh"
        autoFocus={focusSearch}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-[30px] w-full rounded-[5px] border border-[#C3C3C3] bg-white px-2 text-[12px] text-slate-700 placeholder:text-slate-500 focus:border-[#56768C] focus:outline-none"
      />
      <ul className="sidebar-scroll mt-2 max-h-[152px] divide-y divide-[#C9C9C9] overflow-y-auto border-t border-[#C9C9C9] pr-1">
        {templates.map((template) => (
          <li key={template.id}>
            <button
              type="button"
              onClick={() => onSelect(template.content)}
              className="w-full px-2.5 py-2.5 text-left text-[12px] leading-tight hover:bg-[#EDF3F6] focus-visible:bg-[#EDF3F6] focus-visible:outline-none"
            >
              {template.title}
            </button>
          </li>
        ))}
        {templates.length === 0 && <li className="px-2.5 py-2.5 text-[11px] text-slate-500">Không tìm thấy mẫu phù hợp.</li>}
      </ul>
    </div>
  );
}

export const ChatSessionsWorkspace: React.FC<ChatSessionsWorkspaceProps> = ({
  role,
  agentStatus,
  onNotify,
}) => {
  const [sessions, setSessions] = useState<ChatSessionRecord[]>(() => [
    ...INITIAL_CHAT_SESSIONS,
    ...EXTRA_LOAD_TEST_SESSIONS,
  ].map((session) => session.lifecycleStatus === 'assigned'
    ? { ...session, inviteExpiresAt: Date.now() + INVITE_TIMEOUT_SECONDS * 1000 }
    : session));
  const [assignmentSessionId, setAssignmentSessionId] = useState<string | null>(null);
  const [assignmentAgent, setAssignmentAgent] = useState('');
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [confirmOverload, setConfirmOverload] = useState(false);
  const assignmentDialogRef = useRef<HTMLDialogElement>(null);
  const cancelAssignmentRef = useRef<HTMLButtonElement>(null);
  const completeSessionDialogRef = useRef<HTMLDialogElement>(null);
  const [onlyMine, setOnlyMine] = useState(true);
  const [sessionTab, setSessionTab] = useState<SessionTab>('accepted');
  const [now, setNow] = useState(Date.now);
  const [selectedId, setSelectedId] = useState<string>('chat-act-2');
  const [channelFilter, setChannelFilter] = useState<'all' | ChatChannelType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ query: '', start: '', end: '' });

  // Per-session in-memory draft map (STT 35 — lost on exit/reload per VDC)
  const [draftsBySession, setDraftsBySession] = useState<Record<string, string>>({
    'chat-act-1': 'Dạ em đang kiểm tra 2 giao dịch 120 USD và hỗ trợ khóa thẻ ngay cho chị...',
  });

  // Tickets shown in the ticket workspace
  const [ticketsByCustomer, setTicketsByCustomer] = useState<
    Record<string, TicketContactItem[]>
  >(INITIAL_TICKETS_BY_CUSTOMER);

  // Fixed vertical resizable layout (STT 34) — free-sizing across all panes
  const [listWidth, setListWidth] = useState(320);
  const [conversationListCollapsed, setConversationListCollapsed] = useState(false);
  const [chatPaneWidth, setChatPaneWidth] = useState<number | null>(null);
  const [identificationWidth, setIdentificationWidth] = useState<number | null>(null);
  const [identificationProfileShare, setIdentificationProfileShare] = useState(0.5);
  const [historyOpen, setHistoryOpen] = useState(false);
  const draggingHandleRef = useRef<'list' | 'chat' | null>(null);
  const dragStartXRef = useRef(0);
  const dragStartWidthRef = useRef(0);

  // Composer helpers
  const [pendingAttachment, setPendingAttachment] = useState<string | null>(null);
  const [templatePickerSource, setTemplatePickerSource] = useState<'button' | 'shortcut' | null>(null);
  const closeTemplatePicker = useCallback(() => setTemplatePickerSource(null), []);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [copiedHeaderSender, setCopiedHeaderSender] = useState(false);

  // Docked Ticket Workspace state (keeps Chat pane completely intact while handling Ticket)
  const [ticketWorkspaceOpen, setTicketWorkspaceOpen] = useState(false);
  const [initialTicketCode, setInitialTicketCode] = useState<string | null>(null);

  // Modals
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [modalWorkcode, setModalWorkcode] = useState('');
  const [modalNote, setModalNote] = useState('');
  const [modalTicketSubject, setModalTicketSubject] = useState('');
  const [modalTicketPriority, setModalTicketPriority] = useState<
    'Cao' | 'Trung bình' | 'Thấp'
  >('Cao');
  const [transferUsername, setTransferUsername] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const transferRecipient = TRANSFER_TARGETS.find(({ username }) => username === transferUsername);
  const [modalAssistNote, setModalAssistNote] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Drag resize handlers (smooth free-sizing across all vertical panes)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingHandleRef.current) return;
      const dx = e.clientX - dragStartXRef.current;
      if (draggingHandleRef.current === 'list') {
        const next = Math.max(180, Math.min(600, dragStartWidthRef.current + dx));
        setListWidth(next);
      } else {
        const next = Math.max(220, Math.min(760, dragStartWidthRef.current + dx));
        setChatPaneWidth(next);
      }
    };
    const handleMouseUp = () => {
      if (draggingHandleRef.current) {
        draggingHandleRef.current = null;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const startResize = (handle: 'list' | 'chat', e: React.MouseEvent) => {
    e.preventDefault();
    draggingHandleRef.current = handle;
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = handle === 'list'
      ? listWidth
      : e.currentTarget.previousElementSibling?.getBoundingClientRect().width ?? 360;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  // Single centralized 1-second timer for SLA countdown & duration across all open sessions
  useEffect(() => {
    const timer = window.setInterval(() => {
      const tick = Date.now();
      setNow(tick);
      setSessions((prev) =>
        prev.map((s) => {
          if (s.lifecycleStatus === 'accepted') {
            return {
              ...s,
              durationSec: s.durationSec + 1,
              customerWaitSec: s.customerWaitSec > 0 ? s.customerWaitSec + 1 : 0,
            };
          }
          if (s.lifecycleStatus === 'assigned' || s.lifecycleStatus === 'new') {
            return {
              ...s,
              customerWaitSec: s.customerWaitSec + 1,
            };
          }
          return s;
        })
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isTimeRangeInvalid = Boolean(rangeStart && rangeEnd && rangeStart > rangeEnd);
  const { query: appliedQuery, start: appliedStart, end: appliedEnd } = appliedFilters;
  const listedSessions = useMemo(() => {
    const scopedSessions = onlyMine
      ? sessions.filter(session => session.lifecycleStatus === 'accepted' || isMySession(session))
      : sessions;
    if (!appliedStart && !appliedEnd) return scopedSessions;
    return scopedSessions.filter(session => {
      const startedAt = `${CHAT_DEMO_DATE}T${session.startedAt}`;
      return (!appliedStart || startedAt >= appliedStart) && (!appliedEnd || startedAt <= appliedEnd);
    });
  }, [sessions, onlyMine, appliedStart, appliedEnd]);

  const matchesFilters = useCallback(
    (s: ChatSessionRecord) => {
      if (channelFilter !== 'all' && s.channel !== channelFilter) return false;
      if (!appliedQuery) return true;
      const q = stripVietnameseAccents(appliedQuery);
      const customerTexts = s.linkedCustomers
        .map((c) => `${c.name} ${c.phone} ${c.cif}`)
        .join(' ');
      const hay = stripVietnameseAccents(
        `${customerTexts} ${s.senderId} ${s.interactionCode} ${s.lastMessagePreview}`
      );
      return hay.includes(q);
    },
    [channelFilter, appliedQuery]
  );

  // Filtered & priority-sorted list (urgent first, then overdue SLA first)
  const visibleSessions = useMemo(() => {
    return listedSessions.filter(matchesFilters).sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'urgent' ? -1 : 1;
      const aRem = a.slaLimitSec - a.customerWaitSec;
      const bRem = b.slaLimitSec - b.customerWaitSec;
      return aRem - bRem;
    });
  }, [listedSessions, matchesFilters]);

  const visibleQueued = visibleSessions.filter((session) => session.lifecycleStatus === 'new');

  const visibleAssigned = useMemo(
    () => onlyMine ? visibleSessions.filter((s) => s.lifecycleStatus === 'assigned') : [],
    [onlyMine, visibleSessions]
  );
  const visibleAccepted = useMemo(
    () => visibleSessions.filter((s) => s.lifecycleStatus === 'accepted'),
    [visibleSessions]
  );
  const visibleCompleted = useMemo(
    () => visibleSessions.filter((s) => s.lifecycleStatus === 'completed'),
    [visibleSessions]
  );

  const tabSessions = sessionTab === 'new'
    ? (onlyMine ? [] : visibleQueued)
    : sessionTab === 'accepted' ? [...visibleAssigned, ...visibleAccepted] : visibleCompleted;
  const tabCounts = { new: visibleQueued.length, accepted: visibleAssigned.length + visibleAccepted.length };
  const selectedSession = tabSessions.find((session) => session.id === selectedId) ?? tabSessions[0] ?? null;
  const canManageSession = selectedSession != null && selectedSession.lifecycleStatus !== 'completed' &&
    isMySession(selectedSession);
  const canAcceptSession = canManageSession && selectedSession?.lifecycleStatus === 'assigned';
  const canHandleSession = canManageSession && selectedSession?.lifecycleStatus === 'accepted';

  const assignmentSession = role === 'sup' && !onlyMine && sessionTab === 'new'
    ? sessions.find((session) => session.id === assignmentSessionId && session.lifecycleStatus === 'new')
    : undefined;
  const assignmentOpen = Boolean(assignmentSession);

  useEffect(() => {
    const dialog = assignmentDialogRef.current;
    if (assignmentOpen && dialog && !dialog.open) dialog.showModal();
    if (!assignmentOpen && dialog?.open) dialog.close();
  }, [assignmentOpen]);

  const availableAgents = assignmentOpen ? [
    { username: CURRENT_AGENT, name: 'ba.tuann', ready: agentStatus === 'ready', activeOutsideWorkspace: 0 },
    ...TRANSFER_TARGETS.filter(({ role: targetRole }) => targetRole === 'Agent')
      .map(({ username, name }) => ({ username, name, ready: true, activeOutsideWorkspace: 0 })),
    { username: 'an.nguyen', name: 'Nguyễn Minh An', ready: true, activeOutsideWorkspace: MAX_CONCURRENT_SESSIONS },
  ].filter(({ ready }) => ready).map((agent) => {
    const ownedSessions = sessions.filter(({ assignedAgent }) => assignedAgent === agent.username);
    const active = agent.activeOutsideWorkspace +
      ownedSessions.filter(({ lifecycleStatus }) => lifecycleStatus === 'accepted').length;
    const pending = ownedSessions.filter(({ lifecycleStatus }) => lifecycleStatus === 'assigned').length;
    return { ...agent, active, pending, hasCapacity: active + pending < MAX_CONCURRENT_SESSIONS };
  }) : [];
  const selectedAssignmentAgent = availableAgents.find(({ username }) => username === assignmentAgent);
  const matchesAssignmentSearch = (agent: { username: string; name: string }, query: string) => {
    const term = stripVietnameseAccents(query.trim().replace(/\s+/g, ' '));
    return [agent.username, agent.name].some(value => stripVietnameseAccents(value).includes(term));
  };
  const matchingAssignmentAgents = availableAgents.filter(agent => matchesAssignmentSearch(agent, assignmentSearch));

  const confirmAssignment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const agent = selectedAssignmentAgent;
    if (!assignmentSession || !agent) return;
    if (!agent.hasCapacity && !confirmOverload) {
      setConfirmOverload(true);
      cancelAssignmentRef.current?.focus();
      return;
    }

    const inviteExpiresAt = Date.now() + INVITE_TIMEOUT_SECONDS * 1000;
    setSessions((previous) => previous.map((session) =>
      session.id === assignmentSession.id && session.lifecycleStatus === 'new'
        ? {
            ...session,
            lifecycleStatus: 'assigned',
            assignedAgent: agent.username,
            assignment: { source: 'manual', assignedBy: CURRENT_AGENT },
            inviteType: 'new',
            transferFrom: undefined,
            handoverNote: undefined,
            inviteExpiresAt,
          }
        : session
    ));
    setAssignmentSessionId(null);
    onNotify?.(`Đã phân công phiên chat cho ${agent.name}.`);
  };

  const activeCustomer = useMemo(() => {
    if (!selectedSession) return null;
    return (
      selectedSession.linkedCustomers.find(
        (c) => c.id === selectedSession.activeCustomerId
      ) ?? selectedSession.linkedCustomers[0]
    );
  }, [selectedSession]);

  const currentDraftText = selectedSession
    ? draftsBySession[selectedSession.id] ?? ''
    : '';
  const canSendMessage = selectedSession?.lifecycleStatus === 'completed' ||
    canHandleSession;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedSession?.id, selectedSession?.messages.length]);

  // Per-channel session & unread counts (STT 39)
  const channelStats = useMemo(() => {
    const init: Record<
      'all' | ChatChannelType,
      { sessions: number; unread: number }
    > = {
      all: { sessions: 0, unread: 0 },
      digiweb: { sessions: 0, unread: 0 },
      digibank: { sessions: 0, unread: 0 },
      zalo: { sessions: 0, unread: 0 },
      facebook: { sessions: 0, unread: 0 },
    };
    for (const s of listedSessions) {
      init.all.sessions += 1;
      init.all.unread += s.unreadCount;
      init[s.channel].sessions += 1;
      init[s.channel].unread += s.unreadCount;
    }
    return init;
  }, [listedSessions]);

  const visibleSessionId = selectedSession?.id;
  useEffect(() => {
    setHistoryOpen(false);
    setIdentificationWidth(null);
    setIdentificationProfileShare(0.5);
    setTicketWorkspaceOpen(false);
    setPendingAttachment(null);
    setModalMode(null);
    completeSessionDialogRef.current?.close();
    setEmojiPickerOpen(false);
    closeTemplatePicker();
  }, [visibleSessionId, closeTemplatePicker]);

  const changeHistoryVisibility = (open: boolean) => {
    if (open === historyOpen) return;
    setHistoryOpen(open);
    setIdentificationWidth(null);
    setIdentificationProfileShare(0.5);
  };

  const handleSelectSession = (id: string) => {
    setSelectedId(id);
    if (!sessions.some((session) => session.id === id && isMySession(session))) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, unreadCount: 0 } : s))
    );
  };

  // Accept an assigned session.
  const handleAcceptSession = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    if (target?.lifecycleStatus !== 'assigned' ||
        target.assignedAgent !== CURRENT_AGENT) return;
    const acceptedCount = sessions.filter((session) => session.lifecycleStatus === 'accepted' && session.assignedAgent === CURRENT_AGENT).length;
    if (acceptedCount >= MAX_CONCURRENT_SESSIONS) {
      onNotify?.(
        `Đã đạt giới hạn tối đa ${MAX_CONCURRENT_SESSIONS}/${MAX_CONCURRENT_SESSIONS} phiên đang xử lý đồng thời.`
      );
      return;
    }
    const nowHm = getNowHm();
    const messageId = Date.now();
    setSessions((prev) =>
      prev.map((s) =>
        s.id === id && s.lifecycleStatus === 'assigned'
          ? {
              ...s,
              lifecycleStatus: 'accepted',
              durationSec: s.inviteType === 'transfer' ? s.durationSec : 0,
              unreadCount: 0,
              inviteExpiresAt: undefined,
              lastMessageTime: nowHm,
              lastMessagePreview: WELCOME_MESSAGE,
              subStatusText: 'Đã phản hồi · chờ KH xác nhận',
              customerWaitSec: 0,
              messages: [
                ...s.messages,
                {
                  id: `m-acc-${messageId}`,
                  sender: 'routing',
                  time: nowHm,
                  text: `Agent ba.tuann đã tiếp nhận phiên từ ${
                    s.transferFrom ? s.transferFrom : `hàng đợi ${s.queueName}`
                  } · Đã đồng bộ toàn bộ lịch sử Bot`,
                },
                {
                  id: `m-welcome-${messageId}`,
                  sender: 'agent',
                  senderLabel: 'ba.tuann',
                  roleTag: 'AGENT',
                  time: nowHm,
                  text: WELCOME_MESSAGE,
                },
              ],
            }
          : s
      )
    );
    setSessionTab('accepted');
    setSelectedId(id);
    const activeName =
      target.linkedCustomers.find((c) => c.id === target.activeCustomerId)?.name ??
      target.linkedCustomers[0]?.name;
    onNotify?.(`Đã tiếp nhận phiên của ${activeName}.`);
  };

  // Draft change (in-memory per session, STT 35)
  const handleDraftChange = (val: string) => {
    if (!selectedSession || val.length > CHAT_MESSAGE_LIMIT) return;
    setDraftsBySession((prev) => ({
      ...prev,
      [selectedSession.id]: val,
    }));
    if (val === '/' || val.endsWith(' /')) {
      setTemplatePickerSource('shortcut');
      setEmojiPickerOpen(false);
    }
  };

  const handleInsertTemplate = (content: string) => {
    if (!selectedSession) return;
    setDraftsBySession((prev) => {
      const existing = prev[selectedSession.id] ?? '';
      const cleaned = existing.endsWith('/') ? existing.slice(0, -1) : existing;
      return {
        ...prev,
        [selectedSession.id]: (cleaned ? `${cleaned} ${content}` : content).slice(
          0,
          CHAT_MESSAGE_LIMIT
        ),
      };
    });
    closeTemplatePicker();
    textareaRef.current?.focus();
  };

  const handleSendMessage = () => {
    if (!selectedSession || !canSendMessage) return;
    const trimmed = currentDraftText.trim();
    if (!trimmed && !pendingAttachment) return;
    const nowHm = getNowHm();
    const msgText = trimmed || `Đã gửi tệp đính kèm: ${pendingAttachment}`;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === selectedSession.id
          ? {
              ...s,
              lastMessageTime: nowHm,
              lastMessagePreview: msgText,
              ...(s.lifecycleStatus === 'accepted' && {
                subStatusText: 'Đã phản hồi · chờ KH xác nhận',
                customerWaitSec: 0,
              }),
              messages: [
                ...s.messages,
                {
                  id: `m-ag-${Date.now()}`,
                  sender: 'agent',
                  senderLabel: 'ba.tuann',
                  roleTag: 'AGENT',
                  time: nowHm,
                  text: msgText,
                  attachment: pendingAttachment ?? undefined,
                },
              ],
            }
          : s
      )
    );
    setDraftsBySession((prev) => {
      const next = { ...prev };
      delete next[selectedSession.id];
      return next;
    });
    setPendingAttachment(null);
    closeTemplatePicker();
    setEmojiPickerOpen(false);
  };

  const openModal = (mode: ModalMode) => {
    if (!selectedSession) return;
    setModalMode(mode);
    if (mode === 'update' && selectedSession) {
      setModalWorkcode(selectedSession.workcode || WORKCODE_OPTIONS[0]);
      setModalNote(selectedSession.interactionNote || '');
    } else if (mode === 'ticket' && selectedSession) {
      setModalTicketSubject(
        `${selectedSession.workcode || 'Hỗ trợ khách hàng'} - ${
          activeCustomer?.name ?? ''
        }`
      );
      setModalTicketPriority(
        selectedSession.priority === 'urgent' ? 'Cao' : 'Trung bình'
      );
    } else if (mode === 'transfer') {
      setTransferUsername('');
      setTransferReason('');
    } else if (mode === 'assist') {
      setModalAssistNote('');
    }
  };

  const handleCompleteSession = () => {
    if (!selectedSession || !canHandleSession) return;
    const nowHm = getNowHm();
    setSessions((prev) =>
      prev.map((s) =>
        s.id === selectedSession.id
          ? {
              ...s,
              lifecycleStatus: 'completed',
              completedByAgent: 'ba.tuann',
              customerWaitSec: 0,
              subStatusText: 'Đã kết thúc',
              messages: [
                ...s.messages,
                {
                  id: `m-done-${Date.now()}`,
                  sender: 'done-divider',
                  time: nowHm,
                  text: '',
                },
              ],
            }
          : s
      )
    );
    setDraftsBySession((prev) => {
      const next = { ...prev };
      delete next[selectedSession.id];
      return next;
    });
    setPendingAttachment(null);
    setSessionTab('completed');
    setSelectedId(selectedSession.id);
    onNotify?.(`Đã kết thúc phiên ${selectedSession.interactionCode}.`);
  };

  const handleConfirmModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalMode) return;
    const nowHm = getNowHm();

    if (!selectedSession) return;

    if (modalMode === 'update') {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === selectedSession.id
            ? {
                ...s,
                workcode: modalWorkcode,
                interactionNote: modalNote,
                messages: [
                  ...s.messages,
                  {
                    id: `m-upd-${Date.now()}`,
                    sender: 'system',
                    time: nowHm,
                    text: `Đã cập nhật phân loại tương tác: ${modalWorkcode}`,
                  },
                ],
              }
            : s
        )
      );
      onNotify?.(`Đã cập nhật tương tác ${selectedSession.interactionCode}.`);
    } else if (modalMode === 'ticket' && activeCustomer) {
      const code = `TK-${Math.floor(2611300 + Math.random() * 600)}`;
      const newTk: TicketContactItem = {
        code,
        interactionCode: selectedSession.interactionCode,
        subject: modalTicketSubject.trim() || 'Ticket hỗ trợ khách hàng',
        channel: selectedSession.channelLabel,
        createdAt: getNowFullDateTime(),
        status: 'Đang xử lý',
        priority: modalTicketPriority,
        outboundCalls: [],
      };
      setTicketsByCustomer((prev) => ({
        ...prev,
        [activeCustomer.id]: [newTk, ...(prev[activeCustomer.id] ?? [])],
      }));
      setSessions((prev) =>
        prev.map((s) =>
          s.id === selectedSession.id
            ? {
                ...s,
                messages: [
                  ...s.messages,
                  {
                    id: `m-tk-${Date.now()}`,
                    sender: 'system',
                    time: nowHm,
                    text: `Đã tạo ticket ${code} (Ưu tiên: ${modalTicketPriority}) cho ${activeCustomer.name}`,
                  },
                ],
              }
            : s
        )
      );
      onNotify?.(`Đã tạo ticket ${code} và cập nhật vào Lịch sử liên hệ.`);
    } else if (modalMode === 'transfer') {
      const reason = transferReason.trim();
      if (!canHandleSession || !transferRecipient || !reason) return;
      const inviteExpiresAt = Date.now() + INVITE_TIMEOUT_SECONDS * 1000;

      setSessions((prev) =>
        prev.map((s) =>
          s.id === selectedSession.id && s.lifecycleStatus === 'accepted'
            ? {
                ...s,
                lifecycleStatus: 'assigned',
                transferFrom: CURRENT_AGENT,
                assignment: undefined,
                handoverNote: reason,
                inviteType: 'transfer',
                assignedAgent: transferRecipient.username,
                inviteExpiresAt,
                messages: [
                  ...s.messages,
                  {
                    id: `m-tr-${Date.now()}`,
                    sender: 'routing',
                    time: nowHm,
                    text: `ba.tuann chuyển phiên → ${transferRecipient.name} (${transferRecipient.username}) · Lý do: ${reason}`,
                  },
                ],
              }
            : s
        )
      );
      onNotify?.(`Đã chuyển phiên tới ${transferRecipient.name}.`);
    } else if (modalMode === 'assist') {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === selectedSession.id
            ? {
                ...s,
                messages: [
                  ...s.messages,
                  {
                    id: `m-as-${Date.now()}`,
                    sender: 'routing',
                    time: nowHm,
                    text: `Đã gửi yêu cầu hỗ trợ tới Supervisor Ca 1${
                      modalAssistNote ? `: "${modalAssistNote}"` : ''
                    }`,
                  },
                ],
              }
            : s
        )
      );
      onNotify?.('Đã gửi tín hiệu xin hỗ trợ tới Supervisor ca trực.');
    }

    setModalMode(null);
  };

  const handleSaveTicketFromWorkspace = (payload: {
    code: string;
    isNewDraft: boolean;
    status: string;
    priority: 'Cao' | 'Trung bình' | 'Thấp';
    workcode: string;
    unit: string;
    assignee: string;
    requestText: string;
    resolutionText: string;
    action: 'save' | 'save-close' | 'save-transfer';
  }): string => {
    const nowHm = getNowHm();
    const generatedCode = payload.isNewDraft
      ? `TK-${Math.floor(2611300 + Math.random() * 600)}`
      : payload.code;

    if (activeCustomer) {
      setTicketsByCustomer((prev) => {
        const currentList = prev[activeCustomer.id] ?? [];
        const exists = currentList.some((t) => t.code === generatedCode);
        const mappedStatus = payload.status === 'Hoàn thành' || payload.status === 'Pending'
          ? payload.status
          : 'Đang xử lý';

        if (exists) {
          return {
            ...prev,
            [activeCustomer.id]: currentList.map((t) =>
              t.code === generatedCode
                ? {
                    ...t,
                    subject: payload.requestText,
                    workcode: payload.workcode,
                    resolutionText: payload.resolutionText,
                    status: mappedStatus,
                    priority: payload.priority,
                  }
                : t
            ),
          };
        }

        const newTicket: TicketContactItem = {
          code: generatedCode,
          interactionCode: selectedSession?.interactionCode,
          subject: payload.requestText,
          workcode: payload.workcode,
          resolutionText: payload.resolutionText,
          channel: selectedSession?.channelLabel || 'Chat',
          createdAt: getNowFullDateTime(),
          status: mappedStatus,
          priority: payload.priority,
          outboundCalls: [],
        };
        return {
          ...prev,
          [activeCustomer.id]: [newTicket, ...currentList],
        };
      });
    }

    if (selectedSession) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === selectedSession.id
            ? {
                ...s,
                workcode: payload.workcode,
                messages: [
                  ...s.messages,
                  {
                    id: `m-tk-${Date.now()}`,
                    sender: 'system',
                    time: nowHm,
                    text: `${
                      payload.action === 'save-transfer'
                        ? `Lưu & chuyển CN (${payload.unit})`
                        : payload.action === 'save-close'
                        ? 'Lưu & Đóng ticket'
                        : 'Lưu ticket'
                    } ${generatedCode} · ${payload.workcode}`,
                  },
                ],
              }
            : s
        )
      );
    }

    onNotify?.(
      payload.action === 'save-transfer'
        ? `Đã lưu ticket ${generatedCode} và chuyển xử lý tới ${payload.unit}.`
        : payload.action === 'save-close'
        ? `Đã lưu & đóng ticket ${generatedCode} vào Lịch sử liên hệ.`
        : `Đã lưu ticket ${generatedCode} (khung chat vẫn mở song song với khách hàng).`
    );

    if (payload.action === 'save-close') {
      setTicketWorkspaceOpen(false);
    }
    return generatedCode;
  };

  const handleSaveCustomerFromTicket = (patch: Partial<LinkedCustomerProfile>) => {
    if (!selectedSession || !activeCustomer) return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === selectedSession.id
          ? {
              ...s,
              linkedCustomers: s.linkedCustomers.map((c) =>
                c.id === activeCustomer.id ? { ...c, ...patch } : c
              ),
            }
          : s
      )
    );
    onNotify?.(`Đã cập nhật thông tin khách hàng ${patch.name || activeCustomer.name}.`);
  };

  const activeSla = selectedSession &&
    (selectedSession.lifecycleStatus === 'accepted' || selectedSession.lifecycleStatus === 'completed')
    ? computeSlaInfo(selectedSession)
    : null;
  const minChatWidth = historyOpen ? 200 : 260;
  const conversationListWidth = conversationListCollapsed ? 40 : listWidth;
  const fixedLayoutWidth = conversationListWidth + 12;
  const conversationListToggleLabel = conversationListCollapsed
    ? 'Mở danh sách phiên chat'
    : 'Thu gọn danh sách phiên chat';
  const defaultTicketChatWidth = `max(220px, calc((100% - ${fixedLayoutWidth}px) / 7 * 2))`;
  const defaultIdentificationWidth = historyOpen
    ? `max(${2 * minChatWidth + 6}px, calc((100% - ${fixedLayoutWidth + 6}px) / 3 * 2 + 6px))`
    : `max(${minChatWidth}px, calc((100% - ${fixedLayoutWidth}px) / 2))`;
  const activeCustomerTickets = activeCustomer
    ? ticketsByCustomer[activeCustomer.id] ?? []
    : [];
  const activeCustomerManuals = activeCustomer
    ? INITIAL_MANUAL_INTERACTIONS.filter((m) => m.customerId === activeCustomer.id)
    : [];

  const selectLinkedCustomer = (customerId: string) => {
    if (!selectedSession) return;
    setSessions((previous) => previous.map((session) =>
      session.id === selectedSession.id
        ? { ...session, activeCustomerId: customerId, isUnmapped: customerId === `${session.id}-guest` }
        : session
    ));
  };

  const createGuestCustomer = () => {
    if (!selectedSession) return;
    const guestId = `${selectedSession.id}-guest`;
    const guest: LinkedCustomerProfile = {
      id: guestId,
      name: 'KHVL',
      cif: '',
      phone: activeCustomer?.phone ?? '',
      email: '',
      customerType: 'KHCN',
      segment: '',
      branch: '',
    };
    setSessions((previous) => previous.map((session) => {
      if (session.id !== selectedSession.id) return session;
      return {
        ...session,
        linkedCustomers: session.linkedCustomers.some(({ id }) => id === guestId)
          ? session.linkedCustomers
          : [guest, ...session.linkedCustomers],
        activeCustomerId: guestId,
        isUnmapped: true,
      };
    }));
  };

  const openTicketWorkspace = (code: string | null) => {
    setInitialTicketCode(code);
    setChatPaneWidth(null);
    setTicketWorkspaceOpen(true);
  };

  const openCustomerTicket = (code: string) => {
    const owner = selectedSession?.linkedCustomers.find((customer) =>
      ticketsByCustomer[customer.id]?.some((ticket) => ticket.code === code)
    );
    if (!owner) return;
    selectLinkedCustomer(owner.id);
    openTicketWorkspace(code);
  };

  const renderSessionRow = (chat: ChatSessionRecord) => {
    const isSelected = selectedSession?.id === chat.id;
    const rowCustomer =
      chat.linkedCustomers.find((c) => c.id === chat.activeCustomerId) ??
      chat.linkedCustomers[0];
    const draft = isMySession(chat) ? draftsBySession[chat.id]?.trim() : undefined;
    const sla = computeSlaInfo(chat);

    const hasUnread = chat.unreadCount > 0;

    return (
      <button
        key={chat.id}
        type="button"
        onClick={() => handleSelectSession(chat.id)}
        className={`w-full px-3 py-2.5 text-left flex items-start gap-2.5 transition-colors relative ${
          isSelected
            ? 'bg-[#EDF3F7] ring-1 ring-inset ring-[#173240]/30'
            : hasUnread
            ? 'bg-[#F8FAFC] hover:bg-[#EFF4F8]'
            : 'bg-white hover:bg-[#F7F9FB]'
        }`}
      >
        <div className="relative shrink-0 mt-0.5">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-[11.5px] font-bold ${getAvatarBg(
              chat.avatarTone
            )}`}
          >
            {chat.initials}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-white rounded-full">
            <ChannelIcon channel={chat.channel} size="xs" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`text-[13px] truncate ${
                  isSelected
                    ? 'font-bold text-[#152836]'
                    : hasUnread
                    ? 'font-extrabold text-[#152836]'
                    : 'font-medium text-slate-700'
                }`}
              >
                {rowCustomer?.name}
              </span>
            </div>

            <span
              className={`text-[11px] font-mono tabular-nums shrink-0 ${
                hasUnread ? 'font-bold text-slate-700' : 'font-normal text-slate-400'
              }`}
            >
              {chat.lastMessageTime}
            </span>
          </div>

          {/* Per-session draft or bold unread message preview */}
          {draft ? (
            <p
              className={`mt-0.5 text-[12px] truncate ${
                hasUnread ? 'font-bold text-[#B45309]' : 'font-medium text-[#B45309]'
              }`}
            >
              <span className="font-bold text-[#D97706]">Nháp: </span>
              {draft}
            </p>
          ) : (
            <p
              className={`mt-0.5 text-[12px] truncate ${
                hasUnread ? 'font-bold text-slate-900' : 'font-normal text-slate-500'
              }`}
            >
              {chat.lastMessagePreview}
            </p>
          )}

          {/* Color-coded SLA countdown (STT 38) */}
          {chat.lifecycleStatus === 'new' && (
            <div className="mt-1.5 text-right font-mono text-[10.5px] text-slate-600">
              Chờ {formatMmSs(chat.customerWaitSec)}
            </div>
          )}
          {chat.lifecycleStatus === 'accepted' && (!onlyMine || !isMySession(chat)) && (
            <p className="mt-1 text-[11px] text-slate-500">Agent: {chat.assignedAgent}</p>
          )}
          {chat.lifecycleStatus === 'accepted' && chat.customerWaitSec > 0 && (
            <div className="mt-1.5 flex items-center justify-end">
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-mono tabular-nums font-bold text-[10.5px] shrink-0 ${sla.badgeClass}`}
                title={`${sla.label} (tính từ tin nhắn cuối của khách hàng)`}
              >
                <Clock size={10} />
                <span>{sla.timerText}</span>
              </span>
            </div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="h-full w-full flex flex-col bg-white rounded-xl border border-[#DCE4EB] overflow-hidden shadow-[0_1px_2px_rgba(21,40,54,0.04)]">
      {/* Resizable conversation list, chat, and optional ticket workspace */}
      <div className="flex-1 min-h-0 flex overflow-x-auto overflow-y-hidden">
        {/* Conversation list */}
        <aside
          aria-label="Danh sách phiên chat"
          style={{ width: conversationListWidth }}
          className="shrink-0 flex flex-col bg-white h-full overflow-hidden"
        >
          <form aria-label="Tìm kiếm phiên chat" className="shrink-0" onSubmit={event => {
            event.preventDefault();
            if (!isTimeRangeInvalid) setAppliedFilters({ query: searchQuery.trim(), start: rangeStart, end: rangeEnd });
          }} onReset={event => {
            event.preventDefault();
            setSearchQuery('');
            setRangeStart('');
            setRangeEnd('');
            setAppliedFilters({ query: '', start: '', end: '' });
          }}>
            <div className={`flex shrink-0 items-center gap-1.5 pb-2 pt-3 ${conversationListCollapsed ? 'justify-center px-1.5' : 'px-3'}`}>
              <div className={conversationListCollapsed ? 'hidden' : 'relative min-w-0 flex-1'}>
                <Search
                  size={13.5}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên khách hàng"
                  className="w-full h-8 pl-8 pr-7 text-[12px] bg-[#F5F7F9] border border-[#DCE4EB] rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#173240] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Xóa từ khóa"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-label={conversationListToggleLabel}
                aria-expanded={!conversationListCollapsed}
                title={conversationListToggleLabel}
                onClick={() => setConversationListCollapsed((collapsed) => !collapsed)}
                className="grid size-7 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-[#EDF3F6] hover:text-[#173240] focus-visible:outline-2 focus-visible:outline-[#D45B27]"
              >
                {conversationListCollapsed
                  ? <PanelLeftOpen size={16} aria-hidden="true" />
                  : <PanelLeftClose size={16} aria-hidden="true" />}
              </button>
            </div>

            {!conversationListCollapsed && (
              <details className="mb-2 shrink-0 px-3">
                <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-lg border border-[#DCE4EB] bg-[#F5F7F9] px-2.5 text-[12px] font-medium text-slate-700">
                  <CalendarRange size={14} aria-hidden="true" className="shrink-0" />
                  Lọc theo thời gian
                  {(appliedStart || appliedEnd) && (
                    <span className="ml-auto text-[10.5px] font-semibold text-[#C8501F]">Đang lọc</span>
                  )}
                </summary>
                <div className="mt-2 grid gap-2 rounded-lg border border-[#DCE4EB] p-2.5">
                  <label className="grid gap-1 text-[11.5px] text-slate-600">
                    Từ thời điểm
                    <input
                      type="datetime-local"
                      step={60}
                      value={rangeStart}
                      onChange={e => setRangeStart(e.target.value)}
                      aria-invalid={isTimeRangeInvalid}
                      className="w-full min-w-0 rounded-md border border-[#DCE4EB] px-2 py-1.5 text-[12px] text-slate-700"
                    />
                  </label>
                  <label className="grid gap-1 text-[11.5px] text-slate-600">
                    Đến thời điểm
                    <input
                      type="datetime-local"
                      step={60}
                      value={rangeEnd}
                      onChange={e => setRangeEnd(e.target.value)}
                      aria-invalid={isTimeRangeInvalid}
                      className="w-full min-w-0 rounded-md border border-[#DCE4EB] px-2 py-1.5 text-[12px] text-slate-700"
                    />
                  </label>
                  {isTimeRangeInvalid && (
                    <p role="alert" className="text-[11px] text-red-700">
                      Thời điểm bắt đầu phải trước hoặc trùng thời điểm kết thúc.
                    </p>
                  )}
                </div>
              </details>
            )}
            {!conversationListCollapsed && (
              <div className="flex justify-end gap-2 px-3 pb-1">
                <button type="reset" className="rounded-md border border-[#DCE4EB] px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50">
                  Reset
                </button>
                <button type="submit" disabled={isTimeRangeInvalid}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#D45B27] px-2.5 py-1.5 text-[11.5px] font-semibold text-white enabled:hover:bg-[#BC4C1D] disabled:opacity-50">
                  <Search size={13} aria-hidden="true" /> Tìm kiếm
                </button>
              </div>
            )}
          </form>

          {!conversationListCollapsed && (
            <div className="shrink-0 border-b border-[#E8EEF3] px-3 py-0.5">
              <button
                type="button"
                role="switch"
                aria-checked={onlyMine}
                onClick={() => setOnlyMine(value => !value)}
                className="group ml-auto flex min-h-8 items-center gap-2 rounded-md px-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#D45B27]"
              >
                Xem của tôi
                <span
                  aria-hidden="true"
                  className="relative h-5 w-9 shrink-0 rounded-full bg-slate-400 transition-colors group-aria-checked:bg-[#D45B27]"
                >
                  <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform group-aria-checked:translate-x-4" />
                </span>
              </button>
            </div>
          )}

          {!conversationListCollapsed && (
            <div className="shrink-0 border-b border-[#E8EEF3] px-3 pb-2 pt-1">
              <div role="group" aria-label="Trạng thái phiên chat" className="grid grid-cols-3 gap-1 rounded-lg bg-[#EDF3F6] p-0.5">
                {SESSION_TABS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={sessionTab === id}
                    onClick={() => setSessionTab(id)}
                    className="inline-flex min-h-8 min-w-0 items-center justify-center gap-1 rounded-md px-1 py-1 text-[11.5px] font-semibold text-slate-600 hover:bg-white/70 aria-pressed:bg-white aria-pressed:text-[#C8501F] aria-pressed:shadow-xs"
                  >
                    {label}
                    {(id === 'accepted' || (id === 'new' && !onlyMine)) && (
                      <span className="shrink-0 rounded bg-[#E2E8F0] px-1 text-[10px] tabular-nums">{tabCounts[id]}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Channel Filter Tabs — Icon-only with Unread Message Counts (STT 30, 39) */}
          <div className={conversationListCollapsed ? 'hidden' : 'px-3 py-2 border-b border-[#E8EEF3] flex items-center gap-1.5 shrink-0 bg-[#F9FBFC]'}>
            <button
              type="button"
              onClick={() => setChannelFilter('all')}
              aria-label={`Tất cả kênh (${channelStats.all.sessions} phiên, ${channelStats.all.unread} tin chưa đọc)`}
              title={`Tất cả kênh: ${channelStats.all.sessions} phiên · ${channelStats.all.unread} tin chưa đọc`}
              className={`relative h-8 px-2.5 rounded-lg inline-flex items-center justify-center gap-1 border transition-colors ${
                channelFilter === 'all'
                  ? 'bg-[#EDF3F6] border-[#1A2D3B] text-[#1A2D3B]'
                  : 'bg-white border-[#DCE4EB] text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Layers size={15} />
              {channelStats.all.unread > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded bg-[#DC2626] text-white font-mono text-[10px] font-bold leading-4 text-center tabular-nums">
                  {channelStats.all.unread}
                </span>
              )}
            </button>

            {(['digiweb', 'digibank', 'zalo', 'facebook'] as ChatChannelType[]).map(
              (ch) => {
                const active = channelFilter === ch;
                const stat = channelStats[ch];
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannelFilter(active ? 'all' : ch)}
                    aria-label={`${CHANNEL_META[ch].label} (${stat.sessions} phiên, ${stat.unread} tin chưa đọc)`}
                    title={`${CHANNEL_META[ch].label}: ${stat.sessions} phiên · ${stat.unread} tin chưa đọc`}
                    className={`relative h-8 px-2 rounded-lg inline-flex items-center justify-center gap-1 border transition-colors ${
                      active
                        ? 'bg-[#EDF3F6] border-[#1A2D3B] text-[#1A2D3B]'
                        : 'bg-white border-[#DCE4EB] text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <ChannelIcon channel={ch} size="xs" />
                    {stat.unread > 0 && (
                      <span className="min-w-[16px] h-4 px-1 rounded bg-[#DC2626] text-white font-mono text-[10px] font-bold leading-4 text-center tabular-nums">
                        {stat.unread}
                      </span>
                    )}
                  </button>
                );
              }
            )}
          </div>

          {/* Scrollable Conversation Groups */}
          <div className={conversationListCollapsed ? 'hidden' : 'flex-1 overflow-y-auto sidebar-scroll'}>
            {sessionTab === 'new' && !onlyMine && (
              <div className="border-b border-[#E8EEF3] py-2">
                <div className="px-3 pb-1.5 text-[10.5px] font-bold uppercase text-slate-500">
                  Hàng đợi chung ({visibleQueued.length})
                </div>
                {visibleQueued.length ? visibleQueued.map((session) => (
                  <div key={session.id} className="border-b border-[#F1F5F7] last:border-b-0">
                    {renderSessionRow(session)}
                    {role === 'sup' && (
                      <div className="flex justify-end px-3 pb-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAssignmentAgent('');
                            setAssignmentSearch('');
                            setConfirmOverload(false);
                            setAssignmentSessionId(session.id);
                          }}
                          className="h-6 rounded bg-[#D45B27] px-2.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D]"
                        >
                          Phân công
                        </button>
                      </div>
                    )}
                  </div>
                )) : (
                  <p className="px-3 py-2 text-[12px] text-slate-500">Không có phiên chờ phân phối.</p>
                )}
              </div>
            )}
            {/* ĐÃ PHÂN CÔNG (Mời nhận) */}
            {sessionTab === 'accepted' && visibleAssigned.length > 0 && (
              <div className="px-3 pt-2.5 pb-2 space-y-2 border-b border-[#E8EEF3]">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold tracking-wide text-[#C8501F] uppercase">
                    ĐÃ PHÂN CÔNG · MỜI NHẬN ({visibleAssigned.length})
                  </span>
                </div>

                {visibleAssigned.map((inv) => {
                  const cust = inv.linkedCustomers[0];
                  const isTransfer = inv.inviteType === 'transfer';
                  const assignmentLabel = inv.assignment?.source === 'manual'
                    ? `Assigned by: ${inv.assignment.assignedBy}`
                    : inv.assignment?.source === 'system' ? 'System auto assign' : 'Chưa rõ nguồn phân công';
                  const isSelected = selectedSession?.id === inv.id;
                  const idleBorder = isTransfer ? 'border-violet-300' : 'border-[#F3CDBB]';
                  const selectedBorder = isTransfer ? 'border-violet-600' : 'border-[#D45B27]';
                  const background = isTransfer ? 'bg-violet-50' : isSelected ? 'bg-[#FFF9F6]' : 'bg-white';
                  const hoverBorder = isTransfer ? 'hover:border-violet-600' : 'hover:border-[#D45B27]';
                  const remainingMs = (inv.inviteExpiresAt ?? now) - now;
                  const isOverdue = remainingMs <= 0;
                  const remainingSeconds = Math.ceil(remainingMs / 1000);
                  const rem = Math.min(INVITE_TIMEOUT_SECONDS, Math.max(0, remainingSeconds));
                  const pct = (rem / INVITE_TIMEOUT_SECONDS) * 100;
                  return (
                    <div
                      key={inv.id}
                      onClick={() => handleSelectSession(inv.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          handleSelectSession(inv.id);
                        }
                      }}
                      className={`rounded-xl border p-2.5 transition-colors cursor-pointer ${background} ${hoverBorder} ${
                        isSelected ? selectedBorder : idleBorder
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="relative shrink-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold ${getAvatarBg(
                              inv.avatarTone
                            )}`}
                          >
                            {inv.initials}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-white rounded-full">
                            <ChannelIcon channel={inv.channel} size="xs" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[12.5px] font-bold text-[#152836] truncate">
                              {cust?.name}
                            </span>
                          </div>
                          {isTransfer ? (
                            <div className="flex items-center gap-1 text-[10.5px] font-semibold uppercase text-violet-800">
                              <ArrowLeftRight size={12} className="shrink-0" aria-hidden="true" />
                              <span>
                                {inv.transferFrom ? `Chuyển từ ${inv.transferFrom}` : 'Phiên được chuyển tới'}
                              </span>
                            </div>
                          ) : (
                            <p className="break-words text-[10.5px] font-semibold text-slate-600">
                              {assignmentLabel}
                            </p>
                          )}
                          <p className="mt-0.5 text-[11.5px] text-slate-600 line-clamp-1">
                            {inv.lastMessagePreview}
                          </p>
                        </div>
                      </div>

                      {isTransfer && inv.handoverNote && (
                        <div className="mt-2 px-2 py-1.5 rounded-lg bg-[#F7F9FB] border border-dashed border-[#CBD5E1] text-[11px] text-slate-600">
                          <strong className="text-slate-800">
                            Lý do:{' '}
                          </strong>
                          {inv.handoverNote}
                        </div>
                      )}

                      <div className="mt-2 pt-2 border-t border-[#E8EEF3] flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className={`mb-1 h-1 w-full overflow-hidden rounded-full ${isOverdue ? 'bg-red-100' : 'bg-slate-200'}`}>
                            <div
                              className="h-full bg-[#D45B27] transition-[width] duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className={`font-mono text-[10.5px] font-semibold tabular-nums ${isOverdue ? 'text-red-600' : 'text-[#C8501F]'}`}>
                            {isOverdue
                              ? `Quá hạn ${remainingSeconds < 0 ? '-' : ''}${formatMmSs(remainingSeconds)}`
                              : `Còn ${formatMmSs(rem)} để nhận`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ĐÃ TIẾP NHẬN (Active handling) */}
            {sessionTab === 'accepted' && <div className="pt-2 pb-2">
              <div className="px-3 pb-1.5 flex items-center justify-between">
                <span className="text-[10.5px] font-bold tracking-wide text-slate-500 uppercase">
                  ĐÃ TIẾP NHẬN · ĐANG XỬ LÝ ({visibleAccepted.length})
                </span>
              </div>
              {visibleAccepted.length === 0 ? (
                <div className="px-4 py-6 text-center text-[12px] text-slate-400">
                  Không có phiên đang xử lý khớp bộ lọc.
                </div>
              ) : (
                <div className="divide-y divide-[#F1F5F7]">
                  {visibleAccepted.map(renderSessionRow)}
                </div>
              )}
            </div>}

            {/* HOÀN THÀNH */}
            {sessionTab === 'completed' && visibleCompleted.length > 0 && (
              <div className="border-t border-[#E8EEF3] pt-2 pb-2">
                <div className="px-3 pb-1.5 text-[10.5px] font-bold tracking-wide text-slate-500 uppercase">
                  Hoàn thành ({visibleCompleted.length})
                </div>
                <div className="divide-y divide-[#F1F5F7]">
                  {visibleCompleted.map((chat) => {
                    const isSelected = selectedSession?.id === chat.id;
                    const cust = chat.linkedCustomers[0];
                    return (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => handleSelectSession(chat.id)}
                        className={`w-full px-3 py-2.5 text-left flex items-start gap-2.5 transition-colors ${
                          isSelected
                            ? 'bg-[#EDF3F7] ring-1 ring-inset ring-[#173240]/30'
                            : 'bg-white hover:bg-[#F7F9FB]'
                        }`}
                      >
                        <div className="relative shrink-0 mt-0.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold ${getAvatarBg(
                              chat.avatarTone
                            )}`}
                          >
                            {chat.initials}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-white rounded-full">
                            <ChannelIcon channel={chat.channel} size="xs" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-semibold text-slate-900 truncate">
                              {cust?.name}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-slate-400">
                              {chat.lastMessageTime}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10.5px] font-mono text-slate-400 truncate">
                            SenderID: {chat.senderId}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {tabSessions.length === 0 && (sessionTab === 'completed' || (sessionTab === 'new' && onlyMine)) && (
              <p className="px-4 py-6 text-center text-[12px] text-slate-500">Không có phiên chat phù hợp.</p>
            )}
          </div>
        </aside>

        {/* Conversation list resize handle */}
        {conversationListCollapsed ? (
          <div aria-hidden="true" className="w-1.5 shrink-0 bg-[#E6ECF1]" />
        ) : (
          <div
            onMouseDown={(e) => startResize('list', e)}
            onDoubleClick={() => setListWidth(320)}
            role="separator"
            aria-orientation="vertical"
            aria-label="Kéo để thay đổi độ rộng danh sách hội thoại"
            title="Kéo để thay đổi độ rộng (nhấp đúp để đặt lại)"
            className="w-1.5 shrink-0 bg-[#E6ECF1] hover:bg-[#D45B27]/35 active:bg-[#D45B27] cursor-col-resize transition-colors flex items-center justify-center group"
          >
            <span className="w-0.5 h-8 rounded-full bg-slate-300 group-hover:bg-[#D45B27]" />
          </div>
        )}

        {/* CENTER PANE: FIXED VERTICAL CHAT WORKSPACE (Always intact, even when Ticket Workspace is open) */}
        <section
          style={ticketWorkspaceOpen
            ? { width: chatPaneWidth ?? defaultTicketChatWidth }
            : { minWidth: minChatWidth }}
          className={`${ticketWorkspaceOpen ? 'shrink-0' : 'flex-1 basis-0'} flex flex-col h-full bg-white overflow-hidden`}
        >
          {selectedSession && activeCustomer ? (
            <>
              {/* Top Session Header */}
              <div className="px-4 py-2.5 border-b border-[#E2E8EE] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative shrink-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold ${getAvatarBg(
                        selectedSession.avatarTone
                      )}`}
                    >
                      {selectedSession.initials}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-white rounded-full">
                      <ChannelIcon channel={selectedSession.channel} size="xs" />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-[14.5px] font-bold text-slate-900 truncate leading-snug">
                      {activeCustomer.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(selectedSession.senderId).catch(() => {});
                          setCopiedHeaderSender(true);
                          window.setTimeout(() => setCopiedHeaderSender(false), 1500);
                          onNotify?.(`Đã sao chép SenderID: ${selectedSession.senderId}`);
                        }}
                        title={`Nhấp để sao chép SenderID: ${selectedSession.senderId}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#CBD5E1] bg-white hover:bg-slate-50 text-[11.5px] font-mono text-slate-700 max-w-[210px] transition-colors"
                      >
                        <span className="truncate">{selectedSession.senderId}</span>
                        {copiedHeaderSender ? (
                          <Check size={11.5} className="text-emerald-600 shrink-0" />
                        ) : (
                          <Copy size={11.5} className="text-slate-400 shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {activeSla && (
                  <div className="ml-auto flex flex-wrap items-start justify-end gap-x-4 gap-y-2">
                    <div className="shrink-0 text-right">
                      <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase whitespace-nowrap">
                        THỜI GIAN PHẢN HỒI · {activeSla.label.replace(/ SLA$/, '')}
                      </div>
                      <div
                        className={`text-[16px] font-bold font-mono tabular-nums leading-tight ${activeSla.headerTextClass}`}
                      >
                        {activeSla.timerText}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Thời gian xử lý
                      </div>
                      <div className="font-mono text-[16px] font-bold leading-tight tabular-nums text-slate-700">
                        {formatMmSs(selectedSession.durationSec)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Session actions */}
              {canHandleSession && <div className="px-4 py-2 border-b border-[#E2E8EE] bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openModal('transfer')}
                    disabled={selectedSession.lifecycleStatus !== 'accepted'}
                    className="h-7 px-2.5 rounded-md border border-[#DCE4EB] bg-white hover:bg-[#F6F8FA] disabled:opacity-45 disabled:cursor-not-allowed text-[12px] font-medium text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <ArrowLeftRight size={13} className="text-slate-500" />
                    <span>Chuyển</span>
                  </button>
                </div>

                {selectedSession.lifecycleStatus === 'accepted' ? (
                  <button
                    type="button"
                    onClick={() => completeSessionDialogRef.current?.showModal()}
                    className="h-7 px-3 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 size={13.5} />
                    <span>Kết thúc phiên</span>
                  </button>
                ) : null}
              </div>}

              {/* Message Timeline (Full Bot History with Roles) */}
              <div className="flex-1 overflow-y-auto sidebar-scroll px-5 py-4 bg-white space-y-4">
                <div className="text-center">
                  <span className="text-[10.5px] font-bold tracking-wider text-slate-400 uppercase">
                    HÔM NAY · 10/11/2026
                  </span>
                </div>

                {selectedSession.messages.map((msg) => {
                  if (msg.sender === 'routing' || msg.sender === 'system') {
                    return null;
                  }
                  if (msg.sender === 'done-divider') {
                    return (
                      <div
                        key={msg.id}
                        role="separator"
                        aria-label="Phiên chat đã kết thúc"
                        className="py-2 flex items-center gap-2.5"
                      >
                        <span className="flex-1 h-[1.5px] rounded-full bg-[#CBD5E1]" />
                        <span className="w-5 h-5 rounded-full bg-[#E6F4EE] border border-[#B7E1CD] text-[#1B8A5A] inline-flex items-center justify-center shrink-0">
                          <Check size={11.5} strokeWidth={2.6} />
                        </span>
                        <span className="flex-1 h-[1.5px] rounded-full bg-[#CBD5E1]" />
                      </div>
                    );
                  }

                  if (msg.sender === 'agent') {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="mb-1 flex items-center gap-1.5 text-[10.5px]">
                          <span className="font-bold tracking-wide text-[#173240] uppercase">
                            AGENT · {msg.senderLabel || 'ba.tuann'}
                          </span>
                          <span className="font-mono tabular-nums text-slate-400">
                            {msg.time}
                          </span>
                        </div>
                        <div className="max-w-[76%] rounded-2xl rounded-tr-xs bg-[#E5EFF7] border border-[#D4E3F0] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#152836]">
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                          {msg.attachment && (
                            <div className="mt-1.5 pt-1.5 border-t border-[#CBDCEB] inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#173240]">
                              <Paperclip size={12} />
                              <span>{msg.attachment}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  const isBot = msg.sender === 'bot';
                  return (
                    <div key={msg.id} className={`flex flex-col ${isBot ? 'items-end' : 'items-start'}`}>
                      <div className="mb-1 flex items-center gap-1.5 text-[10.5px]">
                        <span
                          className={`font-bold tracking-wide uppercase ${
                            isBot ? 'text-[#1D6B68]' : 'text-[#152836]'
                          }`}
                        >
                          {isBot ? 'BOT' : 'KHÁCH HÀNG'}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-semibold text-slate-600">
                          {msg.senderLabel ||
                            (isBot ? selectedSession.botSource : activeCustomer.name)}
                        </span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {msg.time}
                        </span>
                      </div>
                      <div className={`max-w-[76%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed text-[#152836] bg-[#EFF3F6] border border-[#E4EBF1] ${isBot ? 'rounded-tr-xs' : 'rounded-tl-xs'}`}>
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Composer with Automatic Per-Session Draft Memory (STT 35) */}
              {(canSendMessage || canAcceptSession) && (
                <div className="@container relative shrink-0 border-t border-[#E5E9F2] bg-white px-4 py-3">
                  {emojiPickerOpen && (
                    <div className="absolute bottom-full left-4 z-30 mb-2 flex max-w-[calc(100%-32px)] flex-wrap items-center gap-1 rounded-lg border border-[#DCE4EB] bg-white p-1.5 shadow-lg">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => {
                            handleDraftChange(currentDraftText + em);
                            setEmojiPickerOpen(false);
                            textareaRef.current?.focus();
                          }}
                          className="w-7 h-7 rounded hover:bg-slate-100 text-[15px] flex items-center justify-center"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  {canSendMessage ? (
                    <div className="rounded-xl border border-[#DCE4EB] bg-white focus-within:border-[#1A2D3B] transition-colors">
                      {pendingAttachment && (
                        <div className="px-3 pt-2 flex items-center gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 rounded border border-[#CBD8E3] bg-[#EDF3F6] px-2 py-0.5 text-[11.5px] font-medium text-[#173240]">
                            <Paperclip size={11.5} className="shrink-0" />
                            <span className="truncate" title={pendingAttachment}>{pendingAttachment}</span>
                            <button
                              type="button"
                              onClick={() => setPendingAttachment(null)}
                              className="shrink-0 text-slate-400 hover:text-slate-700"
                            >
                              <X size={11.5} />
                            </button>
                          </span>
                        </div>
                      )}

                      <textarea
                        ref={textareaRef}
                        rows={2}
                        value={currentDraftText}
                        maxLength={CHAT_MESSAGE_LIMIT}
                        onChange={(e) => handleDraftChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape' && templatePickerSource) {
                            e.preventDefault();
                            closeTemplatePicker();
                          } else if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Nhập nội dung trả lời..."
                        className="w-full resize-none px-3.5 pt-2.5 pb-1 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2 pt-1">
                        <div className="flex flex-wrap items-center gap-1">
                          <div
                            className="relative shrink-0"
                            onKeyDown={(event) => {
                              if (event.key === 'Escape' && templatePickerSource) {
                                event.preventDefault();
                                closeTemplatePicker();
                                event.currentTarget.querySelector('button')?.focus();
                              }
                            }}
                          >
                            <button
                              type="button"
                              aria-label="Mẫu trả lời"
                              aria-expanded={templatePickerSource !== null}
                              aria-haspopup="dialog"
                              title="Mẫu trả lời"
                              onClick={() => {
                                setTemplatePickerSource((source) => source ? null : 'button');
                                setEmojiPickerOpen(false);
                              }}
                              className={`inline-flex size-7 items-center justify-center rounded-md transition-colors ${
                                templatePickerSource ? 'bg-[#EDF3F6] text-[#173240]' : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <MessageSquareText size={14} aria-hidden="true" />
                            </button>
                            {templatePickerSource && (
                              <QuickReplyPicker
                                focusSearch={templatePickerSource === 'button'}
                                onSelect={handleInsertTemplate}
                                onDismiss={closeTemplatePicker}
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPendingAttachment('Bien_lai_tra_soat_VCB.pdf');
                              onNotify?.('Đã đính kèm tệp Bien_lai_tra_soat_VCB.pdf.');
                            }}
                            className="h-7 w-7 rounded-md text-slate-500 hover:bg-slate-100 inline-flex items-center justify-center"
                            title="Đính kèm tệp"
                          >
                            <Paperclip size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEmojiPickerOpen((p) => !p);
                              closeTemplatePicker();
                            }}
                            className="h-7 w-7 rounded-md text-slate-500 hover:bg-slate-100 inline-flex items-center justify-center"
                            title="Biểu tượng cảm xúc"
                          >
                            <Smile size={14} />
                          </button>
                        </div>

                        <div className="ml-auto flex items-center gap-2.5">
                          {currentDraftText.trim().length > 0 && (
                            <span className="text-[11px] font-medium text-[#D45B27] hidden sm:inline">
                              Đã lưu nháp tạm
                            </span>
                          )}
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {currentDraftText.length}/{CHAT_MESSAGE_LIMIT}
                          </span>
                          <button
                            type="button"
                            onClick={handleSendMessage}
                            disabled={!currentDraftText.trim() && !pendingAttachment}
                            className={`h-7 w-8 shrink-0 rounded-md inline-flex items-center justify-center transition-colors ${
                              currentDraftText.trim() || pendingAttachment
                                ? 'bg-[#D45B27] hover:bg-[#BC4C1D] text-white'
                                : 'bg-[#F2C3AE] text-white cursor-not-allowed'
                            }`}
                            title="Gửi tin nhắn (Enter)"
                          >
                            <Send size={13.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-4 py-2.5 flex items-center justify-between gap-3">
                      <span className="text-[12px] text-slate-600">
                        Nhấn “Gửi lời chào” để tiếp nhận phiên và mở khung soạn thảo.
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAcceptSession(selectedSession.id)}
                        className="h-7 px-3 rounded-md bg-[#D45B27] hover:bg-[#BC4C1D] text-white text-[12px] font-semibold whitespace-nowrap"
                      >
                        Gửi lời chào
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
              <MessageSquare size={26} />
              <p className="text-[13px]">Chọn một phiên trong danh sách để xem hội thoại.</p>
            </div>
          )}
        </section>

        {!ticketWorkspaceOpen && selectedSession && activeCustomer && (
          <>
            <HorizontalPaneResizeHandle
              label="Đổi độ rộng giữa khung chat và định danh khách hàng"
              side="right"
              onResize={(width, availableWidth) => {
                const maxWidth = Math.max(620, availableWidth - conversationListWidth - minChatWidth - 6);
                setIdentificationWidth(Math.min(maxWidth, Math.max(historyOpen ? 340 : minChatWidth, width)));
              }}
              onReset={() => setIdentificationWidth(null)}
            />
            <ChatCustomerIdentification
              key={selectedSession.id}
              session={selectedSession}
              customer={activeCustomer}
              ticketsByCustomer={ticketsByCustomer}
              manualInteractions={INITIAL_MANUAL_INTERACTIONS}
              width={identificationWidth === null
                ? defaultIdentificationWidth
                : `min(${identificationWidth}px, max(620px, calc(100% - ${fixedLayoutWidth + minChatWidth}px)))`}
              historyOpen={historyOpen}
              onHistoryVisibilityChange={changeHistoryVisibility}
              profileShare={identificationProfileShare}
              onResizeProfile={setIdentificationProfileShare}
              onSelectCustomer={canManageSession ? selectLinkedCustomer : undefined}
              onCreateGuest={canManageSession ? createGuestCustomer : undefined}
              onOpenTicket={canManageSession ? openCustomerTicket : undefined}
            />
          </>
        )}

        {/* DOCKED FULL TICKET & CUSTOMER WORKSPACE ALONGSIDE INTACT CHAT PANEL */}
        {ticketWorkspaceOpen && selectedSession && activeCustomer && (
          <>
            {/* DRAG HANDLE: CHAT <-> TICKET WORKSPACE */}
            <div
              onMouseDown={(e) => startResize('chat', e)}
              onDoubleClick={() => setChatPaneWidth(null)}
              role="separator"
              aria-orientation="vertical"
              aria-label="Kéo để thay đổi độ rộng khung chat và ticket"
              title="Kéo để thay đổi độ rộng (nhấp đúp để đặt lại)"
              className="w-1.5 shrink-0 bg-[#E6ECF1] hover:bg-[#D45B27]/35 active:bg-[#D45B27] cursor-col-resize transition-colors flex items-center justify-center group"
            >
              <span className="w-0.5 h-8 rounded-full bg-slate-300 group-hover:bg-[#D45B27]" />
            </div>

            <div className="flex-1 basis-0 min-w-[360px] h-full overflow-hidden">
              <ChatTicketPanel
                session={selectedSession}
                customer={activeCustomer}
                tickets={activeCustomerTickets}
                ticketsByCustomer={ticketsByCustomer}
                manualInteractions={activeCustomerManuals}
                allManualInteractions={INITIAL_MANUAL_INTERACTIONS}
                initialTicketCode={initialTicketCode}
                onSaveTicket={handleSaveTicketFromWorkspace}
                onSaveCustomer={handleSaveCustomerFromTicket}
                onClose={() => setTicketWorkspaceOpen(false)}
                onNotify={onNotify}
              />
            </div>
          </>
        )}
      </div>

      <dialog
        ref={assignmentDialogRef}
        aria-labelledby="assign-chat-title"
        aria-describedby={confirmOverload ? 'assignment-overload-message' : undefined}
        onClose={() => {
          setAssignmentSessionId(null);
          setConfirmOverload(false);
        }}
        onCancel={(event) => {
          if (confirmOverload) {
            event.preventDefault();
            setConfirmOverload(false);
          }
        }}
        className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[480px] overflow-y-auto rounded bg-[#FDFDFD] p-0 shadow-xl backdrop:bg-slate-900/35"
      >
        {assignmentSession && (
          <form onSubmit={confirmAssignment}>
            <div className="flex h-8 items-center justify-between bg-[#F76522] pl-4 pr-3">
              <h2 id="assign-chat-title" className="text-[14px] font-bold text-white">
                {confirmOverload ? 'Xác nhận phân công' : 'Phân công phiên chat'}
              </h2>
              <button
                type="button"
                aria-label="Đóng Phân công phiên chat"
                onClick={() => assignmentDialogRef.current?.close()}
                className="grid h-6 w-6 place-items-center rounded text-[#632A1A] hover:bg-white/25"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {confirmOverload ? (
              <p id="assignment-overload-message" role="alert" className="px-5 pt-5 text-[13px] text-slate-700">
                Agent <strong>{assignmentAgent}</strong> đã đạt giới hạn Capacity. Bạn có chắc chắn muốn phân công phiên chat này cho Agent không?
              </p>
            ) : (
              <div className="px-5 pt-8">
                <p className="mb-3 text-[12px] text-slate-600">{assignmentSession.linkedCustomers[0]?.name}</p>
                <div className="relative mb-3">
                  <Search size={13.5} aria-hidden="true" className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="search"
                    aria-label="Tìm Agent theo họ và tên hoặc username"
                    placeholder="Tìm theo họ và tên hoặc username"
                    value={assignmentSearch}
                    onChange={(event) => {
                      const query = event.target.value;
                      setAssignmentSearch(query);
                      if (selectedAssignmentAgent && !matchesAssignmentSearch(selectedAssignmentAgent, query)) {
                        setAssignmentAgent('');
                      }
                    }}
                    className="h-[30px] w-full rounded-[5px] border border-[#C3C3C3] bg-[#FDFDFD] pl-7 pr-2 text-[12px] text-slate-700"
                  />
                </div>
                <fieldset className="min-w-0">
                  <legend className="mb-1 text-[12px] font-semibold text-[#315B76]">
                    Người nhận <span aria-hidden="true" className="text-[#C90746]">*</span>
                  </legend>
                  <div className="overflow-hidden rounded-[3px] border border-[#DEDEDE]">
                    <table className="w-full table-fixed text-left">
                      <thead className="text-[9px] tracking-widest text-slate-500">
                        <tr className="h-8">
                          <th scope="col" className="w-[36%] px-3 font-medium">USERNAME</th>
                          <th scope="col" className="w-[38%] px-3 font-medium">HỌ VÀ TÊN</th>
                          <th scope="col" className="px-3 font-medium">CAPACITY</th>
                        </tr>
                      </thead>
                      <tbody className="text-[12px] text-slate-700">
                        {matchingAssignmentAgents.length ? matchingAssignmentAgents.map(({ username, name, active, pending }) => (
                          <tr key={username} className={username === assignmentAgent ? 'border-t border-[#E7E7E7] bg-orange-50' : 'border-t border-[#E7E7E7]'}>
                            <td className="font-medium">
                              <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5">
                                <input
                                  type="radio"
                                  name="assignment-agent"
                                  value={username}
                                  checked={assignmentAgent === username}
                                  onChange={() => setAssignmentAgent(username)}
                                  required
                                  className="size-3.5 shrink-0 accent-[#D45B27]"
                                />
                                <span className="min-w-0 break-all">{username}</span>
                              </label>
                            </td>
                            <td className="break-words px-3 py-1.5">{name === username ? '—' : name}</td>
                            <td className="px-3 py-1.5 tabular-nums">
                              <span>{active} / {MAX_CONCURRENT_SESSIONS}</span>
                              {pending > 0 && <span className="ml-2 text-slate-600">+ {pending} mời nhận</span>}
                            </td>
                          </tr>
                        )) : (
                          <tr className="border-t border-[#E7E7E7]">
                            <td colSpan={3} className="px-3 py-1.5">
                              {availableAgents.length ? 'Không tìm thấy Agent phù hợp.' : 'Hiện không có Agent khả dụng.'}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </fieldset>
              </div>
            )}

            <div className="flex justify-end gap-2 px-5 pb-1 pt-2.5">
              <button
                ref={cancelAssignmentRef}
                type="button"
                onClick={() => confirmOverload ? setConfirmOverload(false) : assignmentDialogRef.current?.close()}
                className="h-[25px] rounded-[5px] border border-[#F76522] px-1.5 text-[12px] text-[#B43A0B] hover:bg-orange-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={!selectedAssignmentAgent}
                className="h-[25px] rounded-[5px] bg-[#C90746] px-2 text-[12px] font-semibold text-white hover:bg-[#A9053A] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {confirmOverload ? 'Vẫn phân công' : 'Phân công'}
              </button>
            </div>
          </form>
        )}
      </dialog>

      <dialog
        ref={completeSessionDialogRef}
        aria-labelledby="complete-chat-title"
        aria-describedby="complete-chat-description"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg bg-white p-5 text-[#152836] shadow-xl backdrop:bg-slate-900/35"
      >
        <h2 id="complete-chat-title" className="text-sm font-bold">Kết thúc phiên chat?</h2>
        <p id="complete-chat-description" className="mt-2 text-[13px] text-slate-600">
          Bạn có chắc chắn muốn kết thúc phiên chat này? Phiên sẽ chuyển sang tab <strong>Hoàn thành</strong>.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => completeSessionDialogRef.current?.close()}
            className="h-8 rounded-md border border-[#DCE4EB] px-3 text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => {
              completeSessionDialogRef.current?.close();
              handleCompleteSession();
            }}
            className="h-8 rounded-md bg-[#D45B27] px-3 text-[12px] font-semibold text-white hover:bg-[#B84A1E]"
          >
            Kết thúc phiên
          </button>
        </div>
      </dialog>

      {modalMode === 'transfer' ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4"
          onClick={() => setModalMode(null)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="transfer-chat-title"
            onSubmit={handleConfirmModal}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setModalMode(null);
            }}
            className="max-h-full w-full max-w-[480px] overflow-y-auto rounded bg-[#FDFDFD] shadow-xl"
          >
            <div className="flex h-8 items-center justify-between bg-[#F76522] pl-4 pr-3">
              <h3 id="transfer-chat-title" className="text-[14px] font-bold text-white">
                Transfer Chat
              </h3>
              <button
                type="button"
                aria-label="Đóng Transfer Chat"
                onClick={() => setModalMode(null)}
                className="grid h-6 w-6 place-items-center rounded text-[#632A1A] hover:bg-white/25"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 pt-8">
              <label htmlFor="transfer-chat-recipient" className="mb-1 block text-[12px] font-semibold text-[#315B76]">
                Người nhận <span aria-hidden="true" className="text-[#C90746]">*</span>
              </label>
              <select
                id="transfer-chat-recipient"
                value={transferUsername}
                onChange={(e) => setTransferUsername(e.target.value)}
                required
                className="h-[30px] w-full rounded-[5px] border border-[#C3C3C3] bg-[#FDFDFD] px-2 text-[12px] text-slate-700"
              >
                <option value="" disabled>Chọn Agent/Supervisor</option>
                {TRANSFER_TARGETS.map(({ username, name, role }) => (
                  <option key={username} value={username}>{name} ({username}) · {role}</option>
                ))}
              </select>
              <div className="mt-2 overflow-hidden rounded-[3px] border border-[#DEDEDE]">
                <table className="w-full table-fixed text-left">
                  <thead className="text-[9px] tracking-widest text-slate-500">
                    <tr className="h-8">
                      <th scope="col" className="w-[41%] px-3 font-medium">USERNAME</th>
                      <th scope="col" className="px-3 font-medium">CHAT ĐANG NHẬN</th>
                    </tr>
                  </thead>
                  {transferRecipient && (
                    <tbody className="border-t border-[#E7E7E7] text-[12px] text-slate-700">
                      <tr>
                        <td className="px-3 py-1.5 font-medium">{transferRecipient.username}</td>
                        <td className="px-3 py-1.5 tabular-nums">{transferRecipient.activeChats}</td>
                      </tr>
                    </tbody>
                  )}
                </table>
              </div>

              <label htmlFor="transfer-chat-reason" className="mb-1 mt-3 block text-[12px] font-semibold text-[#315B76]">
                Lý do transfer <span aria-hidden="true" className="text-[#C90746]">*</span>
              </label>
              <textarea
                id="transfer-chat-reason"
                aria-describedby="transfer-chat-reason-count"
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value.slice(0, TRANSFER_REASON_LIMIT))}
                rows={2}
                required
                maxLength={TRANSFER_REASON_LIMIT}
                placeholder="Nhập ngắn gọn lý do chuyển..."
                className="block min-h-[42px] w-full resize-y rounded-[5px] border border-[#C3C3C3] px-2 py-1 text-[12px] text-slate-700 placeholder:text-slate-500"
              />
              <div id="transfer-chat-reason-count" className="mt-0.5 text-right text-[12px] tabular-nums text-slate-500">
                {transferReason.length}/{TRANSFER_REASON_LIMIT}
              </div>
            </div>

            <div className="flex justify-end gap-2 px-5 pb-1 pt-2.5">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="h-[25px] rounded-[5px] border border-[#F76522] px-1.5 text-[12px] text-[#B43A0B] hover:bg-orange-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={!transferRecipient || !transferReason.trim()}
                className="h-[25px] rounded-[5px] bg-[#C90746] px-2 text-[12px] font-semibold text-white hover:bg-[#A9053A] disabled:cursor-not-allowed disabled:opacity-65"
              >
                Transfer
              </button>
            </div>
          </form>
        </div>
      ) : modalMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <form
            onSubmit={handleConfirmModal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-xl border border-[#E5E9F2] shadow-xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-[#E5E9F2] flex items-center justify-between">
              <h3 className="text-[14.5px] font-bold text-slate-900">
                {modalMode === 'update' && 'Cập nhật thông tin tương tác'}
                {modalMode === 'ticket' && 'Tạo ticket'}
                {modalMode === 'assist' && 'Gửi yêu cầu xin hỗ trợ'}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-[13px]">
              {activeCustomer && (
                <div className="text-[12px] text-slate-500">
                  Khách hàng:{' '}
                  <strong className="text-slate-800">{activeCustomer.name}</strong>
                  {' · '}
                  <span className="font-mono">CIF {activeCustomer.cif}</span>
                </div>
              )}

              {modalMode === 'update' && (
                <>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                      Phân loại yêu cầu (Workcode)
                    </label>
                    <select
                      value={modalWorkcode}
                      onChange={(e) => setModalWorkcode(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-[#DCE4EB] bg-white text-[12.5px] text-slate-800 focus:outline-none focus:border-[#173240]"
                    >
                      {WORKCODE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                      Ghi chú xử lý
                    </label>
                    <textarea
                      rows={3}
                      value={modalNote}
                      onChange={(e) => setModalNote(e.target.value)}
                      placeholder="Nhập ghi chú kết quả trao đổi..."
                      className="w-full p-2.5 rounded-lg border border-[#DCE4EB] text-[12.5px] text-slate-800 focus:outline-none focus:border-[#173240]"
                    />
                  </div>
                </>
              )}

              {modalMode === 'ticket' && (
                <>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                      Tiêu đề ticket
                    </label>
                    <input
                      type="text"
                      required
                      value={modalTicketSubject}
                      onChange={(e) => setModalTicketSubject(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-[#DCE4EB] text-[12.5px] text-slate-800 focus:outline-none focus:border-[#173240]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                      Mức độ ưu tiên
                    </label>
                    <select
                      value={modalTicketPriority}
                      onChange={(e) =>
                        setModalTicketPriority(
                          e.target.value as 'Cao' | 'Trung bình' | 'Thấp'
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DCE4EB] bg-white text-[12.5px] text-slate-800 focus:outline-none focus:border-[#173240]"
                    >
                      <option value="Cao">Cao</option>
                      <option value="Trung bình">Trung bình</option>
                      <option value="Thấp">Thấp</option>
                    </select>
                  </div>
                </>
              )}

              {modalMode === 'assist' && (
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Nội dung cần Supervisor hỗ trợ
                  </label>
                  <textarea
                    rows={3}
                    value={modalAssistNote}
                    onChange={(e) => setModalAssistNote(e.target.value)}
                    placeholder="Ví dụ: Xin phê duyệt tra soát gấp cho khách hàng VIP Gold..."
                    className="w-full p-2.5 rounded-lg border border-[#DCE4EB] text-[12.5px] text-slate-800 focus:outline-none focus:border-[#173240]"
                  />
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-[#F7F9FB] border-t border-[#E2E8EE] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="h-8 px-3.5 rounded-lg border border-[#DCE4EB] bg-white text-[12.5px] font-medium text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-lg text-white text-[12.5px] font-semibold transition-colors bg-[#D45B27] hover:bg-[#B84A1E]"
              >
                Xác nhận
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
