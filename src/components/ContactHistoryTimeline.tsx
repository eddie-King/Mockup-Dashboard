import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Tag,
  Ticket,
  User,
} from 'lucide-react';
import {
  ChatSessionRecord,
  ContactHistoryItem,
  INITIAL_CONTACT_HISTORY_BY_CUSTOMER,
  LinkedCustomerProfile,
  ManualInteractionItem,
  TicketContactItem,
} from '../data/chatSessionsData';

export interface EnrichedContactHistoryItem extends ContactHistoryItem {
  isCurrent?: boolean;
  isManual?: boolean;
  customerId: string;
  customerCif: string;
  customerName: string;
  attachedTickets: TicketContactItem[];
}

interface ContactHistoryTimelineProps {
  session: ChatSessionRecord;
  customer?: LinkedCustomerProfile;
  tickets: TicketContactItem[];
  ticketsByCustomer?: Record<string, TicketContactItem[]>;
  manualInteractions: ManualInteractionItem[];
  allManualInteractions?: ManualInteractionItem[];
  onOpenTicketCode?: (ticketCode: string) => void;
  onOpenCreateTicket?: () => void;
  compact?: boolean;
}

function splitDateAndTime(contactedAt: string): {
  dateLabel: string;
  timeLabel: string;
} {
  const trimmed = contactedAt.trim();
  if (trimmed.toLowerCase().startsWith('hôm nay')) {
    const rest = trimmed.slice('hôm nay'.length).trim();
    return {
      dateLabel: 'HÔM NAY',
      timeLabel: rest || '--:--',
    };
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return {
      dateLabel: parts[0],
      timeLabel: parts.slice(1).join(' '),
    };
  }
  return {
    dateLabel: trimmed || 'GẦN ĐÂY',
    timeLabel: '',
  };
}

function parseContactSortKey(contactedAt: string, isCurrent?: boolean): number {
  if (isCurrent) return Number.MAX_SAFE_INTEGER;
  const trimmed = contactedAt.trim();
  if (trimmed.toLowerCase().startsWith('hôm nay')) {
    const timePart = trimmed.slice('hôm nay'.length).trim();
    const [hh = '00', mm = '00'] = timePart.split(':');
    return 999999990000 + Number(hh) * 100 + Number(mm);
  }
  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (match) {
    const [, dd, mo, yyyy, hh = '00', mm = '00'] = match;
    return Number(`${yyyy}${mo}${dd}${hh}${mm}`);
  }
  return 0;
}

function resolveBrand(
  item: EnrichedContactHistoryItem
): NonNullable<ContactHistoryItem['channelBrand']> {
  if (item.channelBrand) return item.channelBrand;
  const label = item.channelLabel.toLowerCase();
  if (item.channelGroup === 'call') return 'call';
  if (item.channelGroup === 'email') return 'email';
  if (item.channelGroup === 'social' || label.includes('facebook')) return 'facebook';
  if (label.includes('zalo')) return 'zalo';
  if (label.includes('digibank')) return 'digibank';
  return 'webchat';
}

const ChannelBadgeIcon: React.FC<{
  brand: NonNullable<ContactHistoryItem['channelBrand']>;
}> = ({ brand }) => {
  if (brand === 'zalo') {
    return (
      <span className="w-7 h-7 rounded-[7px] bg-[#0068FF] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.03 2 11c0 2.75 1.38 5.21 3.55 6.86L4.5 22l4.52-1.78c.95.25 1.95.38 2.98.38 5.52 0 10-4.03 10-9S17.52 2 12 2zm3.8 12.2H8.4v-1.35l4.9-5.3H8.6V6.2h7.05v1.32l-4.9 5.33h5.05v1.35z" />
        </svg>
      </span>
    );
  }
  if (brand === 'facebook') {
    return (
      <span className="w-7 h-7 rounded-full bg-[#1877F2] text-white inline-flex items-center justify-center shrink-0 shadow-xs font-extrabold text-[14px] leading-none">
        f
      </span>
    );
  }
  if (brand === 'call') {
    return (
      <span className="w-7 h-7 rounded-full bg-[#173240] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
        <Phone size={13.5} strokeWidth={2.1} />
      </span>
    );
  }
  if (brand === 'email') {
    return (
      <span className="w-7 h-7 rounded-[7px] bg-[#8D6229] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
        <Mail size={13.5} strokeWidth={2.1} />
      </span>
    );
  }
  if (brand === 'digibank') {
    return (
      <span className="w-7 h-7 rounded-[7px] bg-[#0F766E] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
        <MessageSquare size={13.5} strokeWidth={2.1} />
      </span>
    );
  }
  return (
    <span className="w-7 h-7 rounded-[7px] bg-[#4B5B6B] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
      <MessageSquare size={13.5} strokeWidth={2.1} />
    </span>
  );
};

export const ContactHistoryTimeline: React.FC<ContactHistoryTimelineProps> = ({
  session,
  customer,
  tickets,
  ticketsByCustomer,
  manualInteractions,
  allManualInteractions,
  onOpenTicketCode,
  onOpenCreateTicket,
  compact = false,
}) => {
  const [channelFilter, setChannelFilter] = useState<
    'all' | 'call' | 'chat' | 'social' | 'email'
  >('all');
  const [directionFilter, setDirectionFilter] = useState<
    'all' | 'inbound' | 'outbound'
  >('all');
  const [cifFilter, setCifFilter] = useState<string>('all');
  const [showLinkedTickets, setShowLinkedTickets] = useState(true);

  useEffect(() => {
    setCifFilter('all');
  }, [session.id]);

  const activeCustomer =
    customer ??
    session.linkedCustomers.find((c) => c.id === session.activeCustomerId) ??
    session.linkedCustomers[0];

  const linkedProfiles = useMemo(() => {
    if (session.linkedCustomers.length > 0) return session.linkedCustomers;
    return activeCustomer ? [activeCustomer] : [];
  }, [session.linkedCustomers, activeCustomer]);

  const contactHistoryItems = useMemo<EnrichedContactHistoryItem[]>(() => {
    const seenCodes = new Set<string>();
    const rawList: (ContactHistoryItem & {
      isCurrent?: boolean;
      isManual?: boolean;
      customerId: string;
      customerCif: string;
      customerName: string;
    })[] = [];

    const currentOwner = activeCustomer ?? linkedProfiles[0];
    const currentCif = session.isUnmapped
      ? 'Chưa gắn CIF'
      : currentOwner?.cif || 'Chưa gắn CIF';
    const currentName = session.isUnmapped
      ? 'Khách hàng chưa định danh'
      : currentOwner?.name || 'Khách hàng';

    // Current active session
    seenCodes.add(session.interactionCode);
    const currentGroup: ContactHistoryItem['channelGroup'] =
      session.channel === 'facebook' ? 'social' : 'chat';
    const currentBrand: ContactHistoryItem['channelBrand'] =
      session.channel === 'zalo'
        ? 'zalo'
        : session.channel === 'facebook'
        ? 'facebook'
        : session.channel === 'digibank'
        ? 'digibank'
        : 'webchat';

    rawList.push({
      id: `current-${session.id}`,
      code: session.interactionCode,
      channelGroup: currentGroup,
      channelBrand: currentBrand,
      channelLabel: session.channelLabel,
      direction: 'inbound',
      workcode: session.workcode || '',
      summary: session.lastMessagePreview,
      contactedAt: `Hôm nay ${session.startedAt}`,
      agentName: session.completedByAgent || 'Trần Minh Đức',
      outcome:
        session.lifecycleStatus === 'completed'
          ? session.completionOutcome || 'Hoàn thành'
          : 'Đang trao đổi',
      isCurrent: true,
      customerId: currentOwner?.id || 'unmapped',
      customerCif: currentCif,
      customerName: currentName,
    });

    const manualPool = allManualInteractions ?? manualInteractions;
    const allSessionTickets: TicketContactItem[] = [];
    const seenTicketCodes = new Set<string>();

    for (const profile of linkedProfiles) {
      const profileTickets =
        ticketsByCustomer?.[profile.id] ??
        (profile.id === activeCustomer?.id ? tickets : []);
      for (const tk of profileTickets) {
        if (!seenTicketCodes.has(tk.code)) {
          seenTicketCodes.add(tk.code);
          allSessionTickets.push(tk);
        }
      }

      // Manual interactions for this CIF
      for (const mi of manualPool) {
        if (mi.customerId !== profile.id) continue;
        if (seenCodes.has(mi.code)) continue;
        seenCodes.add(mi.code);
        const group: ContactHistoryItem['channelGroup'] =
          mi.channel === 'Call' ? 'call' : mi.channel === 'Email' ? 'email' : 'chat';
        rawList.push({
          id: mi.id,
          code: mi.code,
          channelGroup: group,
          channelBrand:
            mi.channel === 'Call' ? 'call' : mi.channel === 'Email' ? 'email' : 'webchat',
          channelLabel:
            mi.channel === 'Call' ? 'Tổng đài' : mi.channel === 'Email' ? 'Email' : 'Web chat',
          direction: mi.channel === 'Call' ? 'outbound' : 'inbound',
          workcode: mi.workcode,
          summary: mi.note,
          contactedAt: mi.createdAt,
          subActionText: 'tạo thủ công',
          agentName: mi.agentName,
          outcome: 'Đã ghi nhận',
          isManual: true,
          customerId: profile.id,
          customerCif: profile.cif,
          customerName: profile.name,
        });
      }

      // Seeded omnichannel history for this CIF
      const seedContacts = INITIAL_CONTACT_HISTORY_BY_CUSTOMER[profile.id] ?? [];
      for (const item of seedContacts) {
        if (seenCodes.has(item.code)) continue;
        seenCodes.add(item.code);
        rawList.push({
          ...item,
          customerId: profile.id,
          customerCif: profile.cif,
          customerName: profile.name,
        });
      }

      // Outbound calls linked to tickets for this CIF
      for (const tk of profileTickets) {
        for (const call of tk.outboundCalls) {
          if (seenCodes.has(call.callCode)) continue;
          seenCodes.add(call.callCode);
          rawList.push({
            id: `call-${call.id}`,
            code: call.callCode,
            channelGroup: 'call',
            channelBrand: 'call',
            channelLabel: 'Tổng đài',
            direction: 'outbound',
            workcode: tk.subject,
            summary: call.note,
            contactedAt: call.calledAt,
            durationText: call.durationText,
            agentName: call.agentName,
            outcome: call.result,
            linkedTicketCodes: [tk.code],
            customerId: profile.id,
            customerCif: profile.cif,
            customerName: profile.name,
          });
        }
      }
    }

    // Also include any active tickets passed directly that aren't in ticketsByCustomer
    for (const tk of tickets) {
      if (!seenTicketCodes.has(tk.code)) {
        seenTicketCodes.add(tk.code);
        allSessionTickets.push(tk);
      }
    }

    // Sort chronologically descending (newest first) across all linked CIFs
    rawList.sort(
      (a, b) =>
        parseContactSortKey(b.contactedAt, b.isCurrent) -
        parseContactSortKey(a.contactedAt, a.isCurrent)
    );

    // Map attached tickets (0..N tickets per session)
    const ticketByCode = new Map<string, TicketContactItem>();
    const ticketsByInteraction = new Map<string, TicketContactItem[]>();
    for (const tk of allSessionTickets) {
      ticketByCode.set(tk.code, tk);
      if (tk.interactionCode) {
        const arr = ticketsByInteraction.get(tk.interactionCode) ?? [];
        arr.push(tk);
        ticketsByInteraction.set(tk.interactionCode, arr);
      }
    }

    return rawList.map((entry) => {
      const mergedMap = new Map<string, TicketContactItem>();
      for (const tk of ticketsByInteraction.get(entry.code) ?? []) {
        mergedMap.set(tk.code, tk);
      }
      for (const tkCode of entry.linkedTicketCodes ?? []) {
        const matched = ticketByCode.get(tkCode);
        if (matched) mergedMap.set(matched.code, matched);
      }
      return {
        ...entry,
        attachedTickets: Array.from(mergedMap.values()),
      };
    });
  }, [
    session,
    activeCustomer,
    linkedProfiles,
    manualInteractions,
    allManualInteractions,
    tickets,
    ticketsByCustomer,
  ]);

  const cifOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of contactHistoryItems) {
      counts.set(item.customerId, (counts.get(item.customerId) ?? 0) + 1);
    }
    return linkedProfiles.map((profile) => ({
      id: profile.id,
      cif: profile.cif,
      name: profile.name,
      count: counts.get(profile.id) ?? 0,
    }));
  }, [linkedProfiles, contactHistoryItems]);

  const cifFilteredItems = useMemo(() => {
    if (cifFilter === 'all') return contactHistoryItems;
    return contactHistoryItems.filter((item) => item.customerId === cifFilter);
  }, [contactHistoryItems, cifFilter]);

  const channelCounts = useMemo(() => {
    const dirFiltered =
      directionFilter === 'all'
        ? cifFilteredItems
        : cifFilteredItems.filter((item) => item.direction === directionFilter);

    return {
      all: dirFiltered.length,
      call: dirFiltered.filter((i) => i.channelGroup === 'call').length,
      chat: dirFiltered.filter((i) => i.channelGroup === 'chat').length,
      social: dirFiltered.filter((i) => i.channelGroup === 'social').length,
      email: dirFiltered.filter((i) => i.channelGroup === 'email').length,
    };
  }, [cifFilteredItems, directionFilter]);

  const filteredItems = useMemo(() => {
    return cifFilteredItems.filter((item) => {
      if (channelFilter !== 'all' && item.channelGroup !== channelFilter) return false;
      if (directionFilter !== 'all' && item.direction !== directionFilter) return false;
      return true;
    });
  }, [cifFilteredItems, channelFilter, directionFilter]);

  const dateGroups = useMemo(() => {
    const groups: {
      dateLabel: string;
      entries: { item: EnrichedContactHistoryItem; timeLabel: string }[];
    }[] = [];

    for (const item of filteredItems) {
      const { dateLabel, timeLabel } = splitDateAndTime(item.contactedAt);
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.dateLabel === dateLabel) {
        lastGroup.entries.push({ item, timeLabel });
      } else {
        groups.push({
          dateLabel,
          entries: [{ item, timeLabel }],
        });
      }
    }

    return groups;
  }, [filteredItems]);

  return (
    <div className={`${compact ? 'space-y-3' : 'p-3.5 space-y-3'} bg-white`}>
      {/* Row 1: Channel Pill Filters */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { key: 'all', label: 'Tất cả', count: channelCounts.all },
            { key: 'call', label: 'Cuộc gọi', count: channelCounts.call },
            { key: 'chat', label: 'Chat', count: channelCounts.chat },
            { key: 'social', label: 'MXH', count: channelCounts.social },
            { key: 'email', label: 'Email', count: channelCounts.email },
          ] as const
        ).map((tab) => {
          const active = channelFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setChannelFilter(tab.key)}
              className={`h-7 px-2.5 rounded-full border text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap tabular-nums ${
                active
                  ? 'bg-[#152836] border-[#152836] text-white'
                  : 'bg-white border-[#DCE4EB] text-[#152836] hover:bg-[#F4F7F9]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] ${
                  active ? 'text-white/90 font-bold' : 'text-slate-500 font-semibold'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Row 2: Direction Segmented Filter + Ticket liên kết Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F1F5F8] border border-[#E2E8EE]">
          {(
            [
              { key: 'all', label: 'Tất cả' },
              { key: 'inbound', label: 'Inbound' },
              { key: 'outbound', label: 'Outbound' },
            ] as const
          ).map((dir) => {
            const active = directionFilter === dir.key;
            return (
              <button
                key={dir.key}
                type="button"
                onClick={() => setDirectionFilter(dir.key)}
                className={`px-2.5 py-1 rounded-[6px] text-[11.5px] transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#152836] font-bold shadow-xs'
                    : 'text-slate-500 hover:text-[#152836] font-medium'
                }`}
              >
                {dir.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={showLinkedTickets}
          onClick={() => setShowLinkedTickets((prev) => !prev)}
          className="inline-flex items-center gap-2 px-2 py-1 rounded-lg border border-[#E2E8EE] bg-white hover:bg-[#F7F9FB] transition-colors whitespace-nowrap shrink-0"
        >
          <span
            className={`w-7 h-4 rounded-full relative transition-colors shrink-0 ${
              showLinkedTickets ? 'bg-[#1B8A5A]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-xs transition-transform ${
                showLinkedTickets ? 'left-3.5' : 'left-0.5'
              }`}
            />
          </span>
          <span className="text-[11.5px] font-semibold text-[#152836]">
            Ticket liên kết
          </span>
        </button>
      </div>

      {/* Row 3: Filter theo CIF */}
      <div className="flex items-center gap-2 pb-1">
        <label
          htmlFor={`cif-filter-${session.id}`}
          className="text-[11px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap shrink-0"
        >
          CIF:
        </label>
        <select
          id={`cif-filter-${session.id}`}
          value={cifFilter}
          onChange={(e) => setCifFilter(e.target.value)}
          className="flex-1 min-w-0 h-7 px-2 rounded-lg border border-[#DCE4EB] bg-white text-[11.5px] font-medium text-[#152836] focus:outline-none focus:border-[#D45B27]"
        >
          <option value="all">
            Tất cả CIF ({contactHistoryItems.length})
          </option>
          {cifOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.name} · {opt.cif} ({opt.count})
            </option>
          ))}
        </select>
      </div>

      {/* Timeline Feed Grouped by Date */}
      {dateGroups.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 text-center text-[12px] text-slate-400">
          Chưa có lượt liên hệ nào phù hợp bộ lọc.
        </div>
      ) : (
        <div className="space-y-4">
          {dateGroups.map((group) => (
            <section key={group.dateLabel} className="space-y-2.5">
              <div className="text-[11.5px] font-extrabold tracking-wide text-[#152836] uppercase">
                {group.dateLabel}
              </div>

              <div className="space-y-3.5">
                {group.entries.map(({ item, timeLabel }) => {
                  const brand = resolveBrand(item);
                  const isOngoing =
                    Boolean(item.isCurrent) && item.outcome === 'Đang trao đổi';
                  const hasPendingResult =
                    isOngoing &&
                    (!item.workcode || item.workcode === 'Đang tiếp nhận hỗ trợ');

                  return (
                    <div key={item.id} className="flex items-start gap-2.5">
                      {/* Channel Icon */}
                      <div className="pt-0.5">
                        <ChannelBadgeIcon brand={brand} />
                      </div>

                      {/* Contact Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        {/* Header Line: Code + Direction + Active Status + Time */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                            <span className="font-mono text-[12.5px] font-extrabold text-[#152836] tracking-tight">
                              {item.code}
                            </span>

                            <span
                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10.5px] font-semibold whitespace-nowrap ${
                                item.direction === 'outbound'
                                  ? 'bg-[#FDF0EA] text-[#B84A1E]'
                                  : 'bg-[#EEF4FA] text-[#285A84]'
                              }`}
                            >
                              {item.direction === 'outbound' ? (
                                <ArrowUpRight size={10.5} strokeWidth={2.2} />
                              ) : (
                                <ArrowDownLeft size={10.5} strokeWidth={2.2} />
                              )}
                              <span>
                                {item.direction === 'outbound' ? 'Outbound' : 'Inbound'}
                              </span>
                            </span>

                            {isOngoing && (
                              <span className="px-2 py-0.5 rounded bg-[#D45B27] text-white text-[10px] font-extrabold tracking-wide uppercase whitespace-nowrap">
                                ĐANG DIỄN RA
                              </span>
                            )}
                          </div>

                          {timeLabel && (
                            <span className="text-[12px] font-mono tabular-nums text-slate-500 shrink-0">
                              {timeLabel}
                            </span>
                          )}
                        </div>

                        {/* Interaction Title: Họ tên khách hàng / CIF */}
                        <div className="flex items-center gap-1.5 text-[11.5px] leading-snug min-w-0">
                          <User size={11.5} className="text-[#173240] shrink-0" />
                          <span className="font-semibold text-[#152836] truncate">
                            {item.customerName}
                          </span>
                          <span className="text-slate-300 shrink-0">/</span>
                          <span className="font-mono font-bold text-[#173240] shrink-0">
                            {item.customerCif}
                          </span>
                        </div>

                        {/* Topic / Workcode Line */}
                        <div className="flex items-start gap-1.5">
                          <Tag
                            size={12}
                            className={`mt-0.5 shrink-0 ${
                              hasPendingResult ? 'text-[#9A5B13]' : 'text-slate-500'
                            }`}
                          />
                          <span
                            className={`text-[12.5px] font-semibold leading-snug ${
                              hasPendingResult ? 'text-[#9A5B13]' : 'text-[#152836]'
                            }`}
                          >
                            {hasPendingResult
                              ? 'Chưa ghi nhận kết quả'
                              : item.workcode || item.summary}
                          </span>
                        </div>

                        {/* Linked Ticket Bars (shown when Ticket liên kết toggle is ON) */}
                        {showLinkedTickets && (
                          <div className="pt-0.5">
                            {item.attachedTickets.length > 0 ? (
                              <div className="space-y-1">
                                {item.attachedTickets.map((tk) => {
                                  const statusBadgeClass =
                                    tk.status === 'Hoàn thành'
                                      ? 'bg-[#ECFDF5] text-[#15803D]'
                                      : tk.status === 'Chờ xác minh'
                                      ? 'bg-[#F3E8FF] text-[#7E22CE]'
                                      : 'bg-[#FCECE4] text-[#C8501F]';
                                  const statusText =
                                    tk.status === 'Chờ xác minh' ? 'Chờ KH' : tk.status;

                                  return (
                                    <button
                                      key={tk.code}
                                      type="button"
                                      onClick={() => onOpenTicketCode?.(tk.code)}
                                      className="w-full px-2.5 py-1.5 rounded-md bg-[#F3F5F7] hover:bg-[#EAEFF3] border border-transparent hover:border-[#D45B27]/45 flex items-center gap-2 text-left transition-colors"
                                    >
                                      <Ticket
                                        size={12.5}
                                        className="text-slate-500 shrink-0"
                                      />
                                      <span className="font-mono text-[11.5px] font-bold text-[#152836] shrink-0">
                                        {tk.code}
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${statusBadgeClass}`}
                                      >
                                        {statusText}
                                      </span>
                                      <span className="text-[12px] text-slate-600 truncate">
                                        {tk.subject}
                                      </span>
                                    </button>
                                  );
                                })}

                                {item.isCurrent && onOpenCreateTicket && (
                                  <button
                                    type="button"
                                    onClick={onOpenCreateTicket}
                                    className="text-[11px] font-semibold text-[#C8501F] hover:underline inline-flex items-center gap-0.5 pt-0.5"
                                  >
                                    <Plus size={11} />
                                    <span>Thêm ticket vào phiên</span>
                                  </button>
                                )}
                              </div>
                            ) : !isOngoing ? (
                              <div className="text-[12px] text-slate-400">
                                Không phát sinh ticket
                              </div>
                            ) : (
                              onOpenCreateTicket && (
                                <button
                                  type="button"
                                  onClick={onOpenCreateTicket}
                                  className="text-[11.5px] font-semibold text-[#C8501F] hover:underline inline-flex items-center gap-1"
                                >
                                  <Plus size={11.5} />
                                  <span>Tạo ticket cho phiên này</span>
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
