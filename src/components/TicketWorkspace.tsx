import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Copy,
  Download,
  Mail,
  Paperclip,
  PhoneOutgoing,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Tag,
  Ticket,
  X,
} from 'lucide-react';
import {
  ChatSessionRecord,
  EXTRA_LOAD_TEST_SESSIONS,
  INITIAL_CHAT_SESSIONS,
  INITIAL_MANUAL_INTERACTIONS,
  INITIAL_TICKETS_BY_CUSTOMER,
  LinkedCustomerProfile,
  OutboundCallRecord,
  TicketContactItem,
  WORKCODE_OPTIONS,
} from '../data/chatSessionsData';
import { ContactHistoryTimeline } from './ContactHistoryTimeline';

interface TicketWorkspaceProps {
  onNotify?: (msg: string) => void;
}

type TicketStatusValue =
  | 'New'
  | 'Đang xử lý'
  | 'Chờ phản hồi'
  | 'Chuyển CN xử lý'
  | 'Hoàn thành';

type TicketPriorityValue = 'Khẩn cấp' | 'Cao' | 'Bình thường' | 'Thấp';

interface CustomerRecord extends LinkedCustomerProfile {
  idCard: string;
  gender: 'Nữ' | 'Nam';
  dob: string;
  tags: string[];
}

interface TicketAuditLog {
  time: string;
  actor: string;
  detail: string;
}

interface TicketExchangeNote {
  id: string;
  author: string;
  time: string;
  text: string;
}

interface GlobalTicketRecord {
  code: string;
  customerId: string;
  interactionCode: string;
  channel: string;
  status: TicketStatusValue;
  priority: TicketPriorityValue;
  workcode: string;
  unit: string;
  currentOwnerUnit: string;
  creator: string;
  assignee: string;
  createdAt: string;
  dueDate: string;
  slaState: 'Trong hạn' | 'Sắp quá hạn' | 'Quá hạn' | 'Đã đóng';
  group: 'Hiện tại' | 'Quá khứ';
  requestText: string;
  resolutionText: string;
  attachments: string[];
  outboundCalls: OutboundCallRecord[];
  auditLogs: TicketAuditLog[];
  exchangeNotes: TicketExchangeNote[];
}

const TICKET_WORKCODES = [
  'Thẻ > Xử lý nghiệp vụ > Khóa Thẻ',
  'Giao dịch > Tra soát > Tra soát giao dịch',
  'Ngân hàng điện tử > Xử lý nghiệp vụ > Khóa dịch vụ Digibank',
  'Thẻ > Xử lý nghiệp vụ > Mở khóa Thẻ',
  'Khiếu nại > Khiếu nại dịch vụ',
  'Giao dịch > Trả góp > Đăng ký trả góp',
  ...WORKCODE_OPTIONS,
];

const UNIT_OPTIONS = [
  'Inbound - VCB_Hà Nội',
  'Inbound - CN TP.HCM',
  'Inbound - CN Đà Nẵng',
  'Phòng Thẻ & Tín dụng',
  'Trung tâm Tra soát 24/7',
];

const ASSIGNEE_OPTIONS = ['ba.tuann', 'linhln', 'minhduc', 'thuphuong'];

const CHANNEL_FILTER_OPTIONS = [
  'Zalo OA',
  'Tổng đài',
  'Digibank',
  'Digiweb',
  'Facebook',
  'Email',
];

function getNowHm(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
}

function getNowFullDateTime(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy} ${getNowHm()}`;
}

function buildInitialCustomers(): Record<string, CustomerRecord> {
  const map: Record<string, CustomerRecord> = {};
  const allSessions = [...INITIAL_CHAT_SESSIONS, ...EXTRA_LOAD_TEST_SESSIONS];
  for (const session of allSessions) {
    for (const c of session.linkedCustomers) {
      if (!map[c.id]) {
        const isCorp = c.segment.toLowerCase().includes('sme');
        map[c.id] = {
          ...c,
          idCard: isCorp ? '0108472910' : '038099000001',
          gender: c.name.includes('Nam') || c.name.includes('Hùng') || c.name.includes('Long') || c.name.includes('Thắng') || c.name.includes('Huy') || c.name.includes('Khánh') ? 'Nam' : 'Nữ',
          dob: isCorp ? '12/05/2018' : '19/03/1995',
          tags:
            c.segment.includes('VIP') || c.segment.includes('Priority')
              ? ['Khách hàng Cao cấp', 'Khách hàng tiềm năng']
              : ['Khách hàng cá nhân'],
        };
      }
    }
  }
  return map;
}

function mapLegacyPriority(p: 'Cao' | 'Trung bình' | 'Thấp'): TicketPriorityValue {
  if (p === 'Cao') return 'Cao';
  if (p === 'Thấp') return 'Thấp';
  return 'Bình thường';
}

function mapLegacyStatus(s: TicketContactItem['status']): TicketStatusValue {
  if (s === 'Hoàn thành') return 'Hoàn thành';
  if (s === 'Pending') return 'Chờ phản hồi';
  return 'Đang xử lý';
}

function buildInitialTickets(
  customers: Record<string, CustomerRecord>
): GlobalTicketRecord[] {
  const list: GlobalTicketRecord[] = [];
  const seen = new Set<string>();

  for (const [custId, items] of Object.entries(INITIAL_TICKETS_BY_CUSTOMER)) {
    const cust = customers[custId];
    for (const tk of items) {
      if (seen.has(tk.code)) continue;
      seen.add(tk.code);
      const status = mapLegacyStatus(tk.status);
      list.push({
        code: tk.code,
        customerId: custId,
        interactionCode: tk.interactionCode || 'IN-2611080',
        channel: tk.channel,
        status,
        priority: mapLegacyPriority(tk.priority),
        workcode:
          tk.code === 'TK-2611081' || tk.code === 'TK-2611085'
            ? 'Tra soát chuyển khoản nhanh 24/7'
            : tk.code === 'TK-2610944'
            ? 'Thẻ > Xử lý nghiệp vụ > Mở khóa Thẻ'
            : tk.code === 'TK-2611104' || tk.code === 'TK-2611106'
            ? 'Thẻ > Xử lý nghiệp vụ > Khóa Thẻ'
            : 'Lỗi đăng nhập / Smart OTP Digibank',
        unit: `Inbound - ${cust?.branch || 'VCB_Hà Nội'}`,
        currentOwnerUnit: 'VCC',
        creator: 'ba.tuann',
        assignee: tk.code === 'TK-2611104' ? 'ba.tuann' : tk.code === 'TK-2611085' ? 'minhduc' : 'ba.tuann',
        createdAt: tk.createdAt,
        dueDate: '27/11/2026 17:00',
        slaState:
          status === 'Hoàn thành'
            ? 'Đã đóng'
            : tk.priority === 'Cao'
            ? 'Sắp quá hạn'
            : 'Trong hạn',
        group: tk.code === 'TK-2611081' || tk.code === 'TK-2611104' ? 'Hiện tại' : 'Quá khứ',
        requestText: tk.subject,
        resolutionText:
          status === 'Hoàn thành'
            ? 'Đã xử lý hoàn tất và thông báo kết quả đến khách hàng.'
            : '',
        attachments: [],
        outboundCalls: tk.outboundCalls,
        auditLogs: [
          {
            time: tk.createdAt,
            actor: 'ba.tuann',
            detail: `Khởi tạo ticket ${tk.code} từ kênh ${tk.channel} (${tk.interactionCode || '—'})`,
          },
        ],
        exchangeNotes:
          tk.code === 'TK-2611081'
            ? [
                {
                  id: 'ex-1',
                  author: 'ba.tuann',
                  time: '10/11/2026 11:12',
                  text: 'Đã liên hệ khách xác nhận mã FT250909-8827, đang chờ đối soát Napas phản hồi.',
                },
              ]
            : [],
      });
    }
  }

  // Additional realistic historical tickets matching the screenshot reference
  const extraTickets: GlobalTicketRecord[] = [
    {
      code: '26111200001',
      customerId: 'cust-kl-1',
      interactionCode: 'IN-2611120',
      channel: 'Tổng đài',
      status: 'Đang xử lý',
      priority: 'Cao',
      workcode: 'Thẻ > Xử lý nghiệp vụ > Khóa Thẻ',
      unit: 'Phòng Thẻ & Tín dụng',
      currentOwnerUnit: 'VCC',
      creator: 'ba.tuann',
      assignee: 'ba.tuann',
      createdAt: '12/11/2026 09:15',
      dueDate: '27/11/2026 17:00',
      slaState: 'Sắp quá hạn',
      group: 'Quá khứ',
      requestText: 'Khách yêu cầu khóa tạm thời thẻ phụ Visa Signature do thất lạc ví.',
      resolutionText: 'Đã khóa tạm thời thẻ trên hệ thống SmartCard, chờ xác nhận cấp lại.',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '12/11/2026 09:15',
          actor: 'ba.tuann',
          detail: 'Tiếp nhận cuộc gọi tổng đài và khóa thẻ tạm thời.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26111000022',
      customerId: 'cust-kl-1',
      interactionCode: 'IN-2611100',
      channel: 'Zalo OA',
      status: 'New',
      priority: 'Bình thường',
      workcode: 'Giao dịch > Tra soát > Tra soát giao dịch',
      unit: 'Trung tâm Tra soát 24/7',
      currentOwnerUnit: 'VCC',
      creator: 'linhln',
      assignee: 'ba.tuann',
      createdAt: '10/11/2026 15:40',
      dueDate: '28/11/2026 17:00',
      slaState: 'Trong hạn',
      group: 'Quá khứ',
      requestText: 'Tra soát giao dịch thanh toán QR Pay tại siêu thị bị trừ tiền 2 lần.',
      resolutionText: '',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '10/11/2026 15:40',
          actor: 'linhln',
          detail: 'Tạo mới ticket tra soát giao dịch QR Pay.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26110900088',
      customerId: 'cust-hy-1',
      interactionCode: 'IN-2611179',
      channel: 'Zalo OA',
      status: 'Đang xử lý',
      priority: 'Khẩn cấp',
      workcode: 'Ngân hàng điện tử > Xử lý nghiệp vụ > Khóa dịch vụ Digibank',
      unit: 'Inbound - VCB_Hà Nội',
      currentOwnerUnit: 'VCC',
      creator: 'thuphuong',
      assignee: 'minhduc',
      createdAt: '09/11/2026 14:46',
      dueDate: '26/11/2026 15:00',
      slaState: 'Quá hạn',
      group: 'Quá khứ',
      requestText: 'Hủy lệnh chuyển tiền định kỳ ngày 10 hàng tháng trước giờ cắt sổ 15:00.',
      resolutionText: 'Đã xác thực SĐT, chuyển chuyên viên Tài chính xử lý hủy lệnh.',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '09/11/2026 14:46',
          actor: 'thuphuong',
          detail: 'Chuyển ticket xử lý khẩn cấp trước 15:00.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26110800015',
      customerId: 'cust-qh-new',
      interactionCode: 'IN-2611195',
      channel: 'Digiweb',
      status: 'Đang xử lý',
      priority: 'Khẩn cấp',
      workcode: 'Thẻ > Xử lý nghiệp vụ > Khóa Thẻ',
      unit: 'Inbound - CN TP.HCM',
      currentOwnerUnit: 'VCC',
      creator: 'ba.tuann',
      assignee: 'ba.tuann',
      createdAt: '08/11/2026 14:48',
      dueDate: '27/11/2026 16:00',
      slaState: 'Sắp quá hạn',
      group: 'Hiện tại',
      requestText: 'Mất điện thoại, yêu cầu khóa khẩn cấp Digibank và thẻ ghi nợ nội địa.',
      resolutionText: '',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '08/11/2026 14:48',
          actor: 'ba.tuann',
          detail: 'Tiếp nhận yêu cầu khẩn cấp từ Digiweb.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26110500010',
      customerId: 'cust-load-4',
      interactionCode: 'IN-2611201',
      channel: 'Digiweb',
      status: 'Chuyển CN xử lý',
      priority: 'Cao',
      workcode: 'Giao dịch > Tra soát > Tra soát giao dịch',
      unit: 'Trung tâm Tra soát 24/7',
      currentOwnerUnit: 'CN Hà Nội',
      creator: 'minhduc',
      assignee: 'linhln',
      createdAt: '05/11/2026 14:47',
      dueDate: '27/11/2026 17:00',
      slaState: 'Trong hạn',
      group: 'Quá khứ',
      requestText: 'Chuyển nhầm số tài khoản 15.000.000đ, đề nghị hỗ trợ giữ lệnh và liên hệ thụ hưởng.',
      resolutionText: 'Đã lập hồ sơ chuyển CN Hà Nội phối hợp ngân hàng nhận tra soát.',
      attachments: ['Yeu_cau_tra_soat_15tr.pdf'],
      outboundCalls: [],
      auditLogs: [
        {
          time: '05/11/2026 14:52',
          actor: 'minhduc',
          detail: 'Lưu & chuyển CN Hà Nội xử lý tra soát thu hồi.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26110500009',
      customerId: 'cust-load-9',
      interactionCode: 'IN-2611206',
      channel: 'Digibank',
      status: 'Chờ phản hồi',
      priority: 'Cao',
      workcode: 'Giao dịch > Tra soát > Tra soát giao dịch',
      unit: 'Inbound - CN TP.HCM',
      currentOwnerUnit: 'VCC',
      creator: 'ba.tuann',
      assignee: 'thuphuong',
      createdAt: '05/11/2026 11:20',
      dueDate: '28/11/2026 12:00',
      slaState: 'Trong hạn',
      group: 'Quá khứ',
      requestText: 'Thanh toán hóa đơn điện 2.400.000đ đã trừ tiền nhưng EVN chưa gạch nợ.',
      resolutionText: 'Đã gửi đối soát cổng thanh toán EVN, chờ kết quả phản hồi.',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '05/11/2026 11:25',
          actor: 'thuphuong',
          detail: 'Chuyển trạng thái Chờ phản hồi từ đối tác EVN.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26110500008',
      customerId: 'cust-tt-1',
      interactionCode: 'IN-2611188',
      channel: 'Facebook',
      status: 'Đang xử lý',
      priority: 'Bình thường',
      workcode: 'Khiếu nại > Khiếu nại dịch vụ',
      unit: 'Inbound - CN TP.HCM',
      currentOwnerUnit: 'VCC',
      creator: 'thuphuong',
      assignee: 'ba.tuann',
      createdAt: '05/11/2026 10:05',
      dueDate: '29/11/2026 17:00',
      slaState: 'Trong hạn',
      group: 'Quá khứ',
      requestText: 'Tư vấn điều kiện nâng hạng thẻ tín dụng Classic lên Platinum và biểu phí thường niên.',
      resolutionText: '',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '05/11/2026 10:05',
          actor: 'thuphuong',
          detail: 'Ghi nhận yêu cầu tư vấn nâng hạng thẻ từ Facebook.',
        },
      ],
      exchangeNotes: [],
    },
    {
      code: '26110100037',
      customerId: 'cust-qh-his',
      interactionCode: 'IN-2611141',
      channel: 'Email',
      status: 'Hoàn thành',
      priority: 'Thấp',
      workcode: 'Tư vấn mở tài khoản & gói dịch vụ Digiweb',
      unit: 'Inbound - VCB_Hà Nội',
      currentOwnerUnit: 'VCC',
      creator: 'ba.tuann',
      assignee: 'ba.tuann',
      createdAt: '01/11/2026 13:50',
      dueDate: '03/11/2026 17:00',
      slaState: 'Đã đóng',
      group: 'Quá khứ',
      requestText: 'Tra cứu lãi suất tiết kiệm online kỳ hạn 6 tháng dành cho khách hàng VIP Silver.',
      resolutionText: 'Đã tư vấn lãi suất 5.6%/năm (bao gồm ưu đãi VIP Silver) qua Zalo OA và Email.',
      attachments: [],
      outboundCalls: [],
      auditLogs: [
        {
          time: '01/11/2026 13:58',
          actor: 'ba.tuann',
          detail: 'Lưu & Đóng ticket hoàn tất tư vấn.',
        },
      ],
      exchangeNotes: [],
    },
  ];

  for (const t of extraTickets) {
    if (!seen.has(t.code)) {
      seen.add(t.code);
      list.push(t);
    }
  }

  return list;
}

function getStatusVisual(status: TicketStatusValue): {
  dot: string;
  text: string;
  bg: string;
} {
  switch (status) {
    case 'New':
      return {
        dot: 'bg-slate-400',
        text: 'text-slate-700',
        bg: 'bg-slate-100',
      };
    case 'Đang xử lý':
      return {
        dot: 'bg-[#D97706]',
        text: 'text-[#B45309]',
        bg: 'bg-[#FEF3C7]',
      };
    case 'Chờ phản hồi':
      return {
        dot: 'bg-[#6366F1]',
        text: 'text-[#4338CA]',
        bg: 'bg-[#EEF2FF]',
      };
    case 'Chuyển CN xử lý':
      return {
        dot: 'bg-[#D45B27]',
        text: 'text-[#C2410C]',
        bg: 'bg-[#FFF5F0]',
      };
    case 'Hoàn thành':
      return {
        dot: 'bg-[#16A34A]',
        text: 'text-[#15803D]',
        bg: 'bg-[#DCFCE7]',
      };
  }
}

export const TicketWorkspace: React.FC<TicketWorkspaceProps> = ({ onNotify }) => {
  const [customersById, setCustomersById] = useState<Record<string, CustomerRecord>>(() =>
    buildInitialCustomers()
  );
  const [tickets, setTickets] = useState<GlobalTicketRecord[]>(() =>
    buildInitialTickets(buildInitialCustomers())
  );

  // Filters for "Thông tin chung về Ticket"
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatusValue>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TicketPriorityValue>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [listScope, setListScope] = useState<'all' | 'customer'>('all');
  const [wcPrioritySort, setWcPrioritySort] = useState(false);

  // Active ticket & draft mode
  const [selectedTicketCode, setSelectedTicketCode] = useState<string>('TK-2611081');
  const [isDraftMode, setIsDraftMode] = useState(false);
  const [draftCustomerId, setDraftCustomerId] = useState<string>('cust-kl-1');

  // Sub-pane tabs (matching image_fbadc33b.png)
  const [custTab, setCustTab] = useState<'info' | 'history' | 'products'>('info');
  const [ticketTab, setTicketTab] = useState<'form' | 'audit' | 'activity' | 'exchange'>('form');

  // Resizable split
  const [leftSplitPct, setLeftSplitPct] = useState(50);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingSplitRef = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingSplitRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftSplitPct(Math.max(28, Math.min(72, pct)));
    };
    const handleMouseUp = () => {
      if (isDraggingSplitRef.current) {
        isDraggingSplitRef.current = false;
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

  const startSplitResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingSplitRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const selectedTicket = useMemo(() => {
    if (isDraftMode) return null;
    return tickets.find((t) => t.code === selectedTicketCode) ?? tickets[0] ?? null;
  }, [isDraftMode, tickets, selectedTicketCode]);

  const activeCustomerId = isDraftMode
    ? draftCustomerId
    : selectedTicket?.customerId ?? 'cust-kl-1';
  const activeCustomer = customersById[activeCustomerId] ?? Object.values(customersById)[0];

  // Editable customer form state
  const [phone, setPhone] = useState(activeCustomer.phone);
  const [email, setEmail] = useState(activeCustomer.email);
  const [idCard, setIdCard] = useState(activeCustomer.idCard);
  const [custName, setCustName] = useState(activeCustomer.name);
  const [gender, setGender] = useState<'Nữ' | 'Nam'>(activeCustomer.gender);
  const [dob, setDob] = useState(activeCustomer.dob);
  const [segmentType, setSegmentType] = useState(activeCustomer.segment);
  const [address, setAddress] = useState(activeCustomer.branch);
  const [custNote, setCustNote] = useState(activeCustomer.relationNote || 'Chủ tài khoản cá nhân chính');
  const [tags, setTags] = useState<string[]>(activeCustomer.tags);

  useEffect(() => {
    if (!activeCustomer) return;
    setPhone(activeCustomer.phone);
    setEmail(activeCustomer.email);
    setIdCard(activeCustomer.idCard);
    setCustName(activeCustomer.name);
    setGender(activeCustomer.gender);
    setDob(activeCustomer.dob);
    setSegmentType(activeCustomer.segment);
    setAddress(activeCustomer.branch);
    setCustNote(activeCustomer.relationNote || 'Chủ tài khoản cá nhân chính');
    setTags(activeCustomer.tags);
  }, [activeCustomer]);

  // Editable ticket form state
  const [ticketStatus, setTicketStatus] = useState<TicketStatusValue>('Đang xử lý');
  const [priority, setPriority] = useState<TicketPriorityValue>('Cao');
  const [workcode, setWorkcode] = useState<string>(TICKET_WORKCODES[1]);
  const [unit, setUnit] = useState<string>(UNIT_OPTIONS[0]);
  const [currentOwnerUnit, setCurrentOwnerUnit] = useState<string>('VCC');
  const [assignee, setAssignee] = useState<string>('ba.tuann');
  const [dueDate, setDueDate] = useState<string>('27/11/2026 17:00');
  const [ticketChannel, setTicketChannel] = useState<string>('Zalo OA');
  const [requestText, setRequestText] = useState<string>('');
  const [resolutionText, setResolutionText] = useState<string>('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [exchangeDraft, setExchangeDraft] = useState('');
  const [callResultInput, setCallResultInput] = useState<OutboundCallRecord['result']>('Kết nối thành công');
  const [callNoteInput, setCallNoteInput] = useState('');

  useEffect(() => {
    if (isDraftMode) {
      setTicketStatus('New');
      setPriority('Cao');
      setWorkcode(TICKET_WORKCODES[1]);
      setUnit(`Inbound - ${activeCustomer?.branch || 'VCB_Hà Nội'}`);
      setCurrentOwnerUnit('VCC');
      setAssignee('ba.tuann');
      setDueDate('27/11/2026 17:00');
      setTicketChannel('Zalo OA');
      setRequestText('');
      setResolutionText('');
      setAttachments([]);
      return;
    }
    if (!selectedTicket) return;
    setTicketStatus(selectedTicket.status);
    setPriority(selectedTicket.priority);
    setWorkcode(selectedTicket.workcode);
    setUnit(selectedTicket.unit);
    setCurrentOwnerUnit(selectedTicket.currentOwnerUnit);
    setAssignee(selectedTicket.assignee);
    setDueDate(selectedTicket.dueDate);
    setTicketChannel(selectedTicket.channel);
    setRequestText(selectedTicket.requestText);
    setResolutionText(selectedTicket.resolutionText);
    setAttachments(selectedTicket.attachments);
  }, [isDraftMode, selectedTicket, activeCustomer?.branch]);

  // Summary metrics across ALL tickets
  const summaryStats = useMemo(() => {
    let newCount = 0;
    let processingCount = 0;
    let pendingOrTransferCount = 0;
    let completedCount = 0;
    let slaAlertCount = 0;

    for (const t of tickets) {
      if (t.status === 'New') newCount++;
      else if (t.status === 'Đang xử lý') processingCount++;
      else if (t.status === 'Chờ phản hồi' || t.status === 'Chuyển CN xử lý') pendingOrTransferCount++;
      else if (t.status === 'Hoàn thành') completedCount++;
      if (t.slaState === 'Sắp quá hạn' || t.slaState === 'Quá hạn') slaAlertCount++;
    }

    return {
      total: tickets.length,
      newCount,
      processingCount,
      pendingOrTransferCount,
      completedCount,
      slaAlertCount,
    };
  }, [tickets]);

  // Filtered tickets for table
  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tickets.filter((t) => {
      if (listScope === 'customer' && t.customerId !== activeCustomerId) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (channelFilter !== 'all' && t.channel !== channelFilter) return false;
      if (assigneeFilter !== 'all' && t.assignee !== assigneeFilter) return false;
      if (q) {
        const cust = customersById[t.customerId];
        const haystack = [
          t.code,
          t.interactionCode,
          t.workcode,
          t.requestText,
          t.channel,
          t.assignee,
          cust?.name || '',
          cust?.cif || '',
          cust?.phone || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (wcPrioritySort) {
      const rank: Record<TicketPriorityValue, number> = {
        'Khẩn cấp': 0,
        Cao: 1,
        'Bình thường': 2,
        Thấp: 3,
      };
      return [...list].sort((a, b) => rank[a.priority] - rank[b.priority]);
    }
    return list;
  }, [
    tickets,
    listScope,
    activeCustomerId,
    statusFilter,
    priorityFilter,
    channelFilter,
    assigneeFilter,
    searchQuery,
    customersById,
    wcPrioritySort,
  ]);

  const customerScopedCount = useMemo(
    () => tickets.filter((t) => t.customerId === activeCustomerId).length,
    [tickets, activeCustomerId]
  );

  // Synthesize session + tickets map so ContactHistoryTimeline works seamlessly
  const syntheticSessionForTimeline = useMemo<ChatSessionRecord>(() => {
    const baseCustomer = activeCustomer;
    return {
      id: `ticket-view-${baseCustomer.id}`,
      interactionCode: selectedTicket?.interactionCode || 'IN-2611080',
      senderId: `cif_${baseCustomer.cif}`,
      channel: 'zalo',
      channelLabel: selectedTicket?.channel || 'Zalo OA',
      botSource: 'Bot FPT → CSM',
      priority: 'normal',
      lifecycleStatus: 'accepted',
      startedAt: '14:39',
      lastMessageTime: '14:45',
      lastMessagePreview: selectedTicket?.requestText || 'Tra cứu lịch sử liên hệ khách hàng',
      unreadCount: 0,
      queueName: 'CSKH',
      initials: baseCustomer.name.slice(0, 2).toUpperCase(),
      avatarTone: 'navy',
      linkedCustomers: [baseCustomer],
      activeCustomerId: baseCustomer.id,
      slaLimitSec: 300,
      customerWaitSec: 0,
      durationSec: 320,
      workcode: selectedTicket?.workcode,
      messages: [],
    };
  }, [activeCustomer, selectedTicket]);

  const ticketsByCustomerMap = useMemo(() => {
    const map: Record<string, TicketContactItem[]> = {};
    for (const t of tickets) {
      if (!map[t.customerId]) map[t.customerId] = [];
      map[t.customerId].push({
        code: t.code,
        interactionCode: t.interactionCode,
        subject: t.requestText,
        workcode: t.workcode,
        resolutionText: t.resolutionText,
        channel: t.channel,
        createdAt: t.createdAt,
        status:
          t.status === 'Hoàn thành'
            ? 'Hoàn thành'
            : t.status === 'Chờ phản hồi'
            ? 'Pending'
            : 'Đang xử lý',
        priority:
          t.priority === 'Khẩn cấp' || t.priority === 'Cao'
            ? 'Cao'
            : t.priority === 'Thấp'
            ? 'Thấp'
            : 'Trung bình',
        outboundCalls: t.outboundCalls,
      });
    }
    return map;
  }, [tickets]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (priorityFilter !== 'all' ? 1 : 0) +
    (channelFilter !== 'all' ? 1 : 0) +
    (assigneeFilter !== 'all' ? 1 : 0);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setChannelFilter('all');
    setAssigneeFilter('all');
    setListScope('all');
  };

  const handleCreateDraft = () => {
    setDraftCustomerId(activeCustomer.id);
    setIsDraftMode(true);
    setTicketTab('form');
    onNotify?.('Đã khởi tạo ticket nháp Draft-1 mới.');
  };

  const handleSelectTicket = (code: string) => {
    setIsDraftMode(false);
    setSelectedTicketCode(code);
    setTicketTab('form');
  };

  const handleSaveCustomerInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomersById((prev) => ({
      ...prev,
      [activeCustomer.id]: {
        ...prev[activeCustomer.id],
        name: custName.trim() || activeCustomer.name,
        phone: phone.trim() || activeCustomer.phone,
        email: email.trim() || activeCustomer.email,
        idCard: idCard.trim() || activeCustomer.idCard,
        gender,
        dob: dob.trim() || activeCustomer.dob,
        segment: segmentType,
        branch: address.trim() || activeCustomer.branch,
        relationNote: custNote.trim(),
        tags,
      },
    }));
    onNotify?.(`Đã lưu thông tin khách hàng ${custName.trim() || activeCustomer.name} (CIF ${activeCustomer.cif}).`);
  };

  const handleSaveTicket = (action: 'save' | 'save-close' | 'save-transfer') => {
    const nowFull = getNowFullDateTime();
    const nextStatus: TicketStatusValue =
      action === 'save-close'
        ? 'Hoàn thành'
        : action === 'save-transfer'
        ? 'Chuyển CN xử lý'
        : ticketStatus === 'New'
        ? 'Đang xử lý'
        : ticketStatus;
    const nextOwnerUnit = action === 'save-transfer' ? unit.replace('Inbound - ', '') : currentOwnerUnit;
    const actionLabel =
      action === 'save-close'
        ? 'Lưu & Đóng ticket'
        : action === 'save-transfer'
        ? `Lưu & chuyển CN (${nextOwnerUnit})`
        : 'Lưu cập nhật ticket';

    if (isDraftMode) {
      const newCode = `TK-${Math.floor(2611400 + Math.random() * 500)}`;
      const newTicket: GlobalTicketRecord = {
        code: newCode,
        customerId: activeCustomer.id,
        interactionCode: `IN-${Math.floor(2611210 + Math.random() * 200)}`,
        channel: ticketChannel,
        status: nextStatus,
        priority,
        workcode,
        unit,
        currentOwnerUnit: nextOwnerUnit,
        creator: 'ba.tuann',
        assignee,
        createdAt: nowFull,
        dueDate,
        slaState: nextStatus === 'Hoàn thành' ? 'Đã đóng' : 'Trong hạn',
        group: 'Hiện tại',
        requestText: requestText.trim() || `Yêu cầu hỗ trợ ${activeCustomer.name}`,
        resolutionText: resolutionText.trim(),
        attachments,
        outboundCalls: [],
        auditLogs: [
          {
            time: nowFull,
            actor: assignee,
            detail: `${actionLabel} ${newCode} (${workcode})`,
          },
        ],
        exchangeNotes: [],
      };
      setTickets((prev) => [newTicket, ...prev]);
      setIsDraftMode(false);
      setSelectedTicketCode(newCode);
      onNotify?.(`Đã tạo và ${actionLabel.toLowerCase()} ${newCode}.`);
      return;
    }

    if (!selectedTicket) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.code === selectedTicket.code
          ? {
              ...t,
              status: nextStatus,
              priority,
              workcode,
              unit,
              currentOwnerUnit: nextOwnerUnit,
              assignee,
              dueDate,
              channel: ticketChannel,
              slaState: nextStatus === 'Hoàn thành' ? 'Đã đóng' : t.slaState === 'Đã đóng' ? 'Trong hạn' : t.slaState,
              requestText: requestText.trim() || t.requestText,
              resolutionText: resolutionText.trim(),
              attachments,
              auditLogs: [
                {
                  time: nowFull,
                  actor: assignee,
                  detail: `${actionLabel} · Trạng thái: ${nextStatus} · Workcode: ${workcode}`,
                },
                ...t.auditLogs,
              ],
            }
          : t
      )
    );
    setTicketStatus(nextStatus);
    setCurrentOwnerUnit(nextOwnerUnit);
    onNotify?.(`Đã ${actionLabel.toLowerCase()} ${selectedTicket.code}.`);
  };

  const handleAddExchangeNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exchangeDraft.trim() || !selectedTicket) return;
    const nowFull = getNowFullDateTime();
    const note: TicketExchangeNote = {
      id: `ex-${Date.now()}`,
      author: 'ba.tuann',
      time: nowFull,
      text: exchangeDraft.trim(),
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.code === selectedTicket.code
          ? { ...t, exchangeNotes: [note, ...t.exchangeNotes] }
          : t
      )
    );
    setExchangeDraft('');
    onNotify?.(`Đã thêm trao đổi nội bộ vào ticket ${selectedTicket.code}.`);
  };

  const handleLogOutboundCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    const nowFull = getNowFullDateTime();
    const call: OutboundCallRecord = {
      id: `ob-${Date.now()}`,
      callCode: `OB-${Math.floor(99700 + Math.random() * 250)}`,
      agentName: 'ba.tuann',
      calledAt: nowFull,
      durationText: callResultInput === 'Kết nối thành công' ? '02:34' : '00:00',
      result: callResultInput,
      note:
        callNoteInput.trim() ||
        `Gọi xác minh tiến độ xử lý ticket ${selectedTicket.code} cho ${activeCustomer.name}.`,
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.code === selectedTicket.code
          ? {
              ...t,
              outboundCalls: [call, ...t.outboundCalls],
              auditLogs: [
                {
                  time: nowFull,
                  actor: 'ba.tuann',
                  detail: `Ghi nhận cuộc gọi ra ${call.callCode} (${call.result})`,
                },
                ...t.auditLogs,
              ],
            }
          : t
      )
    );
    setCallNoteInput('');
    onNotify?.(`Đã ghi nhận cuộc gọi ra ${call.callCode} vào ticket ${selectedTicket.code}.`);
  };

  const handleExportTicketsCsv = () => {
    const rows = [
      ['Ma ticket', 'Ten khach hang', 'CIF', 'Kenh', 'Workcode', 'Trang thai', 'Muc do uu tien', 'Nguoi xu ly', 'Han xu ly'],
      ...filteredTickets.map((t) => {
        const cust = customersById[t.customerId];
        return [
          t.code,
          cust?.name || '',
          cust?.cif || '',
          t.channel,
          t.workcode,
          t.status,
          t.priority,
          t.assignee,
          t.dueDate,
        ];
      }),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CSM_V12_Tickets_${filteredTickets.length}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Đã xuất danh sách ${filteredTickets.length} ${filteredTickets.length === 1 ? 'ticket' : 'tickets'} ra CSV.`);
  };

  const activeTicketDisplayCode = isDraftMode ? 'Draft-1' : selectedTicket?.code || '—';

  return (
    <div className="flex-1 min-h-0 flex flex-col rounded-xl bg-white border border-[#DCE4EB] shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* TOP BAR: THÔNG TIN CHUNG VỀ TICKET */}
      <div className="px-4 py-2.5 border-b border-[#E2E8EE] bg-[#F7F9FB] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <Ticket size={16} className="text-[#D45B27]" />
            <h1 className="text-[14px] font-bold text-[#152836] whitespace-nowrap">
              Quản lý Ticket · Thông tin chung
            </h1>
          </div>

          <span className="hidden sm:inline text-slate-300">|</span>

          {/* Clean unboxed summary metrics with tabular-nums */}
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[12px] text-slate-600 tabular-nums">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`hover:text-[#152836] transition-colors whitespace-nowrap ${
                statusFilter === 'all' ? 'font-bold text-[#152836]' : ''
              }`}
            >
              Tổng: <span className="font-mono font-bold text-[#152836]">{summaryStats.total}</span>
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setStatusFilter('New')}
              className={`hover:text-[#152836] transition-colors whitespace-nowrap ${
                statusFilter === 'New' ? 'font-bold text-[#152836]' : ''
              }`}
            >
              Mới: <span className="font-mono font-semibold text-slate-800">{summaryStats.newCount}</span>
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setStatusFilter('Đang xử lý')}
              className={`hover:text-[#B45309] transition-colors whitespace-nowrap ${
                statusFilter === 'Đang xử lý' ? 'font-bold text-[#B45309]' : ''
              }`}
            >
              Đang xử lý: <span className="font-mono font-semibold text-[#D97706]">{summaryStats.processingCount}</span>
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setStatusFilter('Chờ phản hồi')}
              className={`hover:text-[#D45B27] transition-colors whitespace-nowrap ${
                statusFilter === 'Chờ phản hồi' ? 'font-bold text-[#D45B27]' : ''
              }`}
            >
              Chờ / Chuyển CN: <span className="font-mono font-semibold text-[#D45B27]">{summaryStats.pendingOrTransferCount}</span>
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setStatusFilter('Hoàn thành')}
              className={`hover:text-[#15803D] transition-colors whitespace-nowrap ${
                statusFilter === 'Hoàn thành' ? 'font-bold text-[#15803D]' : ''
              }`}
            >
              Hoàn thành: <span className="font-mono font-semibold text-[#16A34A]">{summaryStats.completedCount}</span>
            </button>
            <span className="text-slate-300">·</span>
            <span className="whitespace-nowrap">
              Cảnh báo SLA: <span className="font-mono font-bold text-[#DC2626]">{summaryStats.slaAlertCount}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportTicketsCsv}
            className="h-8 px-3 rounded-md border border-[#DCE4EB] bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Download size={13.5} />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={handleCreateDraft}
            className="h-8 px-3 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Plus size={14} />
            <span>Tạo Ticket</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="px-4 py-2 border-b border-[#E2E8EE] bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="relative flex-1 min-w-[220px] max-w-[360px]">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm mã ticket, tên KH, CIF, SĐT, workcode..."
            className="w-full h-8 pl-8 pr-7 rounded-md border border-[#DCE3EE] bg-[#F8FAFC] text-[12px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#D45B27] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc theo trạng thái ticket"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TicketStatusValue)}
            className="h-8 px-2.5 rounded-md border border-[#DCE3EE] bg-white text-[12px] text-slate-700 focus:outline-none focus:border-[#D45B27]"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="New">New</option>
            <option value="Đang xử lý">Đang xử lý</option>
            <option value="Chờ phản hồi">Chờ phản hồi</option>
            <option value="Chuyển CN xử lý">Chuyển CN xử lý</option>
            <option value="Hoàn thành">Hoàn thành</option>
          </select>

          <select
            aria-label="Lọc theo mức độ ưu tiên"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TicketPriorityValue)}
            className="h-8 px-2.5 rounded-md border border-[#DCE3EE] bg-white text-[12px] text-slate-700 focus:outline-none focus:border-[#D45B27]"
          >
            <option value="all">Tất cả mức độ</option>
            <option value="Khẩn cấp">Khẩn cấp</option>
            <option value="Cao">Cao</option>
            <option value="Bình thường">Bình thường</option>
            <option value="Thấp">Thấp</option>
          </select>

          <select
            aria-label="Lọc theo kênh tiếp nhận"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="h-8 px-2.5 rounded-md border border-[#DCE3EE] bg-white text-[12px] text-slate-700 focus:outline-none focus:border-[#D45B27]"
          >
            <option value="all">Tất cả kênh</option>
            {CHANNEL_FILTER_OPTIONS.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo người xử lý"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="h-8 px-2.5 rounded-md border border-[#DCE3EE] bg-white text-[12px] text-slate-700 focus:outline-none focus:border-[#D45B27]"
          >
            <option value="all">Tất cả người xử lý</option>
            {ASSIGNEE_OPTIONS.map((ag) => (
              <option key={ag} value={ag}>
                {ag}
              </option>
            ))}
          </select>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-8 px-2.5 rounded-md border border-[#F3C4AE] bg-[#FFF5F0] text-[11.5px] font-semibold text-[#D45B27] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw size={12} />
              <span>Đặt lại ({activeFilterCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* 2-COLUMN RESIZABLE TICKET & CUSTOMER SPLIT (matching reference screenshot) */}
      <div ref={splitContainerRef} className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT SUB-PANE: CUSTOMER INFO + DANH SÁCH TICKET */}
        <div
          style={{ width: `${leftSplitPct}%` }}
          className="shrink-0 min-w-0 flex flex-col h-full min-h-0 overflow-hidden bg-white"
        >
          {/* Sub-pane 1 Tab Header */}
          <div className="px-3.5 pt-2 border-b border-[#E2E8EE] flex items-center justify-between gap-2 shrink-0 bg-white">
            <div className="flex items-center gap-4 overflow-x-auto">
              {(
                [
                  { key: 'info', label: 'Thông tin khách hàng' },
                  { key: 'history', label: 'Lịch sử liên hệ' },
                  { key: 'products', label: 'Sản phẩm dịch vụ' },
                ] as const
              ).map((tab) => {
                const active = custTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setCustTab(tab.key)}
                    className={`pb-2 text-[12px] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#D45B27] text-[#D45B27]'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 pb-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCreateDraft}
                className="h-7 px-2.5 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus size={12.5} />
                <span>Tạo Ticket</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(activeCustomer.cif).catch(() => {});
                  onNotify?.(`Đã sao chép Mã KH ${activeCustomer.cif}.`);
                }}
                className="h-7 w-7 rounded-md border border-[#DCE4EB] bg-[#173240] text-white hover:bg-[#214557] inline-flex items-center justify-center shrink-0"
                title="Sao chép Mã KH"
              >
                <Copy size={12.5} />
              </button>
            </div>
          </div>

          {/* Sub-pane 1 Scrollable Body */}
          <div className="flex-1 overflow-y-auto sidebar-scroll p-3.5 space-y-4">
            {custTab === 'info' && (
              <form onSubmit={handleSaveCustomerInfo} className="space-y-2.5 text-[12px]">
                {isDraftMode && (
                  <div className="pb-1">
                    <label className="block text-[11px] font-semibold text-[#173240] mb-1">
                      Chọn khách hàng gắn với ticket mới
                    </label>
                    <select
                      value={draftCustomerId}
                      onChange={(e) => setDraftCustomerId(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#CBD8E3] bg-[#F7F9FB] text-[11.5px] font-medium text-[#152836] focus:outline-none focus:border-[#D45B27]"
                    >
                      {Object.values(customersById).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} · CIF {c.cif} · {c.phone}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Số điện thoại <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-white font-mono text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Email
                    </label>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      CMND/CCCD/PP
                    </label>
                    <input
                      type="text"
                      value={idCard}
                      onChange={(e) => setIdCard(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-[#F8FAFC] font-mono text-[11.5px] text-slate-700 focus:outline-none focus:border-[#D45B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Mã KH
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={activeCustomer.cif}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-[#F1F5F9] font-mono text-[11.5px] text-slate-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Tên khách hàng
                    </label>
                    <input
                      type="text"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-white text-[11.5px] font-medium text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Giới tính
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as 'Nữ' | 'Nam')}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      <option value="Nữ">Nữ</option>
                      <option value="Nam">Nam</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Ngày sinh
                    </label>
                    <input
                      type="text"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-white font-mono text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Phân loại
                    </label>
                    <select
                      value={segmentType}
                      onChange={(e) => setSegmentType(e.target.value)}
                      className="w-full h-7 px-2 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      <option value="NOR">NOR</option>
                      <option value="VIP · GOLD">VIP · GOLD</option>
                      <option value="VIP · SILVER">VIP · SILVER</option>
                      <option value="Priority">Priority</option>
                      <option value="Chuẩn">Chuẩn</option>
                      <option value="SME Doanh nghiệp">SME Doanh nghiệp</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Địa chỉ
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-7 px-2.5 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Ghi chú
                  </label>
                  <input
                    type="text"
                    value={custNote}
                    onChange={(e) => setCustNote(e.target.value)}
                    className="w-full h-7 px-2.5 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Thẻ
                  </label>
                  <div className="min-h-[30px] px-2 py-1 rounded border border-[#DCE3EE] bg-white flex flex-wrap items-center gap-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] text-slate-700"
                      >
                        <button
                          type="button"
                          onClick={() => setTags((prev) => prev.filter((x) => x !== tag))}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          ×
                        </button>
                        <span>{tag}</span>
                      </span>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const nextTag = tags.includes('VIP') ? 'Ưu tiên xử lý' : 'VIP';
                        if (!tags.includes(nextTag)) {
                          setTags((prev) => [...prev, nextTag]);
                        }
                      }}
                      className="text-[11px] text-[#173240] hover:underline inline-flex items-center gap-0.5 px-1"
                    >
                      <Tag size={10.5} />
                      <span>+ Thẻ</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onNotify?.(
                        `Hồ sơ đầy đủ của ${custName} · CIF ${activeCustomer.cif} · Chi nhánh ${address}`
                      )
                    }
                    className="text-[11.5px] font-medium text-[#173240] hover:underline"
                  >
                    Xem chi tiết
                  </button>
                  <button
                    type="submit"
                    className="h-7 px-3 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] text-white text-[11.5px] font-semibold inline-flex items-center gap-1"
                  >
                    <Save size={12} />
                    <span>Lưu</span>
                  </button>
                </div>
              </form>
            )}

            {custTab === 'history' && (
              <ContactHistoryTimeline
                compact
                session={syntheticSessionForTimeline}
                customer={activeCustomer}
                tickets={ticketsByCustomerMap[activeCustomer.id] ?? []}
                ticketsByCustomer={ticketsByCustomerMap}
                manualInteractions={INITIAL_MANUAL_INTERACTIONS.filter(
                  (m) => m.customerId === activeCustomer.id
                )}
                allManualInteractions={INITIAL_MANUAL_INTERACTIONS}
                onOpenCreateTicket={handleCreateDraft}
                onOpenTicketCode={(code) => handleSelectTicket(code)}
              />
            )}

            {custTab === 'products' && (
              <div className="space-y-2 text-[12px]">
                {[
                  {
                    name: `Tài khoản thanh toán VCB (${activeCustomer.segment})`,
                    number: '1019 4820 •••• 91',
                    status: 'Đang hoạt động',
                  },
                  {
                    name: 'Thẻ tín dụng Visa Signature',
                    number: '4283 •••• •••• 7741',
                    status: 'Đang hoạt động',
                  },
                  {
                    name: 'Ứng dụng VCB Digibank / Smart OTP',
                    number: `CIF ${activeCustomer.cif}`,
                    status: 'Đã kích hoạt',
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="p-2.5 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">{item.name}</div>
                      <div className="text-[11px] font-mono text-slate-500">{item.number}</div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#16A34A] whitespace-nowrap">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* DANH SÁCH TICKET */}
            <div className="pt-2 border-t border-[#E2E8EE] space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-[11.5px] font-bold text-[#D45B27] uppercase tracking-wide">
                  DANH SÁCH TICKET{' '}
                  <span className="text-slate-500 font-normal normal-case">
                    ({filteredTickets.length} {filteredTickets.length === 1 ? 'ticket' : 'tickets'})
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="inline-flex rounded border border-[#DCE3EE] bg-[#F7F9FB] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setListScope('all')}
                      className={`px-2 py-0.5 rounded font-medium transition-colors whitespace-nowrap ${
                        listScope === 'all'
                          ? 'bg-white text-[#152836] shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Tất cả ({tickets.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setListScope('customer')}
                      className={`px-2 py-0.5 rounded font-medium transition-colors whitespace-nowrap ${
                        listScope === 'customer'
                          ? 'bg-white text-[#152836] shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Của KH này ({customerScopedCount})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWcPrioritySort((p) => !p)}
                    className={`h-6 px-2 rounded border text-[11px] font-medium transition-colors whitespace-nowrap ${
                      wcPrioritySort
                        ? 'border-[#D45B27] bg-[#FFF5F0] text-[#D45B27]'
                        : 'border-[#F3C4AE] bg-white text-[#C8501F] hover:bg-[#FFF5F0]'
                    }`}
                  >
                    WC by Priority
                  </button>
                </div>
              </div>

              <div className="border border-[#E2E8EE] rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-[#F7F9FB] border-b border-[#E2E8EE] text-slate-600">
                      <th className="py-1.5 px-2 font-semibold whitespace-nowrap">Mã ticket</th>
                      <th className="py-1.5 px-2 font-semibold whitespace-nowrap">Khách hàng · CIF</th>
                      <th className="py-1.5 px-2 font-semibold">Workcode</th>
                      <th className="py-1.5 px-2 font-semibold whitespace-nowrap">Kênh</th>
                      <th className="py-1.5 px-2 font-semibold whitespace-nowrap">Trạng thái</th>
                      <th className="py-1.5 px-2 font-semibold whitespace-nowrap">Người xử lý</th>
                      <th className="py-1.5 px-2 font-semibold whitespace-nowrap">Nhóm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F7]">
                    {isDraftMode && (
                      <tr className="bg-[#FFF5F0]">
                        <td className="py-1.5 px-2 font-mono font-semibold text-[#D45B27] whitespace-nowrap">
                          Draft-1
                        </td>
                        <td className="py-1.5 px-2 text-slate-800 whitespace-nowrap">
                          {activeCustomer.name} ·{' '}
                          <span className="font-mono text-slate-500">{activeCustomer.cif}</span>
                        </td>
                        <td className="py-1.5 px-2 text-slate-500 max-w-[130px] truncate">
                          {workcode}
                        </td>
                        <td className="py-1.5 px-2 text-slate-600 whitespace-nowrap">{ticketChannel}</td>
                        <td className="py-1.5 px-2 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            <span className="w-2 h-2 rounded-full bg-slate-400" />
                            <span>New</span>
                          </span>
                        </td>
                        <td className="py-1.5 px-2 text-slate-600 whitespace-nowrap">{assignee}</td>
                        <td className="py-1.5 px-2 whitespace-nowrap">
                          <span className="px-1.5 py-0.5 rounded bg-white border border-[#DCE4EB] text-[10px] font-semibold text-slate-700">
                            Hiện tại
                          </span>
                        </td>
                      </tr>
                    )}

                    {filteredTickets.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-[12px] text-slate-500">
                          <div>Không có ticket nào phù hợp với bộ lọc hiện tại.</div>
                          {activeFilterCount > 0 && (
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="mt-2 text-[#D45B27] font-semibold hover:underline"
                            >
                              Đặt lại toàn bộ bộ lọc
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      filteredTickets.map((row) => {
                        const active = !isDraftMode && selectedTicket?.code === row.code;
                        const rowCust = customersById[row.customerId];
                        const statusStyle = getStatusVisual(row.status);
                        return (
                          <tr
                            key={row.code}
                            onClick={() => handleSelectTicket(row.code)}
                            className={`cursor-pointer transition-colors ${
                              active ? 'bg-[#EDF3F7]' : 'bg-white hover:bg-[#F7F9FB]'
                            }`}
                          >
                            <td className="py-1.5 px-2 font-mono font-semibold text-[#173240] hover:underline whitespace-nowrap">
                              {row.code}
                            </td>
                            <td className="py-1.5 px-2 text-slate-700 whitespace-nowrap max-w-[140px] truncate">
                              {rowCust?.name || 'Khách hàng'} ·{' '}
                              <span className="font-mono text-slate-500">{rowCust?.cif || '—'}</span>
                            </td>
                            <td className="py-1.5 px-2 text-slate-700 max-w-[140px] truncate" title={row.workcode}>
                              {row.workcode}
                            </td>
                            <td className="py-1.5 px-2 text-slate-600 whitespace-nowrap">
                              {row.channel}
                            </td>
                            <td className="py-1.5 px-2 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 font-medium ${statusStyle.text}`}>
                                <span className={`w-2 h-2 rounded-full shrink-0 ${statusStyle.dot}`} />
                                <span>{row.status}</span>
                              </span>
                            </td>
                            <td className="py-1.5 px-2 text-slate-600 whitespace-nowrap">
                              {row.assignee}
                            </td>
                            <td className="py-1.5 px-2 whitespace-nowrap">
                              {row.group === 'Hiện tại' ? (
                                <span className="px-1.5 py-0.5 rounded bg-white border border-[#DCE4EB] text-[10px] font-semibold text-slate-700">
                                  Hiện tại
                                </span>
                              ) : (
                                <span className="text-[10.5px] text-slate-400">Quá khứ</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* DRAG HANDLE */}
        <div
          onMouseDown={startSplitResize}
          onDoubleClick={() => setLeftSplitPct(50)}
          role="separator"
          aria-orientation="vertical"
          aria-label="Kéo để thay đổi độ rộng giữa Hồ sơ/Danh sách và Ticket"
          title="Kéo để thay đổi độ rộng (nhấp đúp để đặt lại 50/50)"
          className="w-1.5 shrink-0 bg-[#E6ECF1] hover:bg-[#D45B27]/35 active:bg-[#D45B27] cursor-col-resize transition-colors flex items-center justify-center group"
        >
          <span className="w-0.5 h-8 rounded-full bg-slate-300 group-hover:bg-[#D45B27]" />
        </div>

        {/* RIGHT SUB-PANE: TICKET FORM */}
        <div className="flex-1 min-w-0 flex flex-col h-full min-h-0 overflow-hidden bg-white">
          {/* Sub-pane 2 Tab Header */}
          <div className="px-3.5 pt-2 border-b border-[#E2E8EE] flex items-center justify-between gap-2 shrink-0 bg-white">
            <div className="flex items-center gap-4 overflow-x-auto">
              {(
                [
                  { key: 'form', label: 'Ticket' },
                  { key: 'audit', label: 'LS chỉnh sửa' },
                  { key: 'activity', label: 'Hoạt động' },
                  { key: 'exchange', label: 'Trao đổi' },
                ] as const
              ).map((tab) => {
                const active = ticketTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTicketTab(tab.key)}
                    className={`pb-2 text-[12px] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#D45B27] text-[#D45B27]'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="pb-1.5 flex items-center gap-2 text-[11.5px] text-slate-600 shrink-0">
              <span className="font-mono font-bold text-[#173240]">{activeTicketDisplayCode}</span>
              <span className="text-slate-300">·</span>
              <span className="whitespace-nowrap">{ticketChannel}</span>
            </div>
          </div>

          {/* Sub-pane 2 Body */}
          {ticketTab === 'form' ? (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto sidebar-scroll p-3.5 space-y-2.5 text-[12px]">
                {/* General Ticket Context Strip */}
                <div className="px-3 py-2 rounded-lg bg-[#F7F9FB] border border-[#E2E8EE] flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-600">
                  <span>
                    Mã ticket: <strong className="font-mono text-[#152836]">{activeTicketDisplayCode}</strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    Phiên liên hệ:{' '}
                    <strong className="font-mono text-slate-800">
                      {isDraftMode ? 'Tạo độc lập' : selectedTicket?.interactionCode || '—'}
                    </strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    Ngày tạo:{' '}
                    <strong className="font-mono text-slate-800">
                      {isDraftMode ? 'Hôm nay' : selectedTicket?.createdAt || '—'}
                    </strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    Người tạo:{' '}
                    <strong className="text-slate-800">
                      {isDraftMode ? 'ba.tuann' : selectedTicket?.creator || 'ba.tuann'}
                    </strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    SLA:{' '}
                    <strong
                      className={
                        selectedTicket?.slaState === 'Quá hạn'
                          ? 'text-[#DC2626]'
                          : selectedTicket?.slaState === 'Sắp quá hạn'
                          ? 'text-[#D97706]'
                          : selectedTicket?.slaState === 'Đã đóng'
                          ? 'text-[#16A34A]'
                          : 'text-[#173240]'
                      }
                    >
                      {isDraftMode ? 'Trong hạn' : selectedTicket?.slaState || 'Trong hạn'}
                    </strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Trạng thái
                    </label>
                    <select
                      value={ticketStatus}
                      onChange={(e) => setTicketStatus(e.target.value as TicketStatusValue)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      <option value="New">New</option>
                      <option value="Đang xử lý">Đang xử lý</option>
                      <option value="Chờ phản hồi">Chờ phản hồi</option>
                      <option value="Chuyển CN xử lý">Chuyển CN xử lý</option>
                      <option value="Hoàn thành">Hoàn thành</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Mức độ ưu tiên
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as TicketPriorityValue)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      <option value="Bình thường">Bình thường</option>
                      <option value="Cao">Cao</option>
                      <option value="Khẩn cấp">Khẩn cấp</option>
                      <option value="Thấp">Thấp</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Workcode <span className="text-[#DC2626]">*</span>
                    </label>
                    <select
                      value={workcode}
                      onChange={(e) => setWorkcode(e.target.value)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      {TICKET_WORKCODES.map((wc) => (
                        <option key={wc} value={wc}>
                          {wc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Kênh tiếp nhận
                    </label>
                    <select
                      value={ticketChannel}
                      onChange={(e) => setTicketChannel(e.target.value)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      {CHANNEL_FILTER_OPTIONS.map((ch) => (
                        <option key={ch} value={ch}>
                          {ch}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Đơn vị xử lý
                    </label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Người xử lý
                    </label>
                    <select
                      value={assignee}
                      onChange={(e) => setAssignee(e.target.value)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      {ASSIGNEE_OPTIONS.map((ag) => (
                        <option key={ag} value={ag}>
                          {ag}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Ngày hết hạn
                    </label>
                    <input
                      type="text"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-white font-mono text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Đơn vị phụ trách hiện tại
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={currentOwnerUnit}
                      className="w-full h-8 px-2.5 rounded border border-[#DCE3EE] bg-[#F1F5F9] text-[12px] font-medium text-slate-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Yêu cầu
                  </label>
                  <textarea
                    rows={3}
                    value={requestText}
                    onChange={(e) => setRequestText(e.target.value)}
                    placeholder="Nhập tóm tắt yêu cầu của khách hàng..."
                    className="w-full p-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Nội dung xử lý
                  </label>
                  <textarea
                    rows={3}
                    value={resolutionText}
                    onChange={(e) => setResolutionText(e.target.value)}
                    placeholder="Nhập hướng dẫn hoặc kết quả xử lý..."
                    className="w-full p-2.5 rounded border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                  />
                </div>

                <div className="pt-0.5 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const file = `Ho_so_ticket_${activeTicketDisplayCode}.pdf`;
                      if (!attachments.includes(file)) {
                        setAttachments((prev) => [...prev, file]);
                      }
                      onNotify?.(`Đã đính kèm tệp ${file} vào ticket.`);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#152836] hover:text-[#D45B27]"
                  >
                    <span>Chọn tệp đính kèm</span>
                    <Paperclip size={13} />
                  </button>

                  {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {attachments.map((file) => (
                        <span
                          key={file}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EDF3F6] border border-[#CBD8E3] text-[11px] text-[#173240]"
                        >
                          <span>{file}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachments((prev) => prev.filter((f) => f !== file))
                            }
                            className="text-slate-400 hover:text-slate-700"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Ticket Form Bottom Action Bar */}
              <div className="px-3.5 py-2.5 border-t border-[#E2E8EE] bg-[#F7F9FB] flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onNotify?.(
                        `Đã đặt lịch gọi lại cho ${activeCustomer.name} (${phone}) từ ticket ${activeTicketDisplayCode}.`
                      )
                    }
                    className="h-7 px-2.5 rounded-md border border-[#DCE4EB] bg-white hover:bg-slate-50 text-[11.5px] font-medium text-slate-700 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <CalendarClock size={12.5} className="text-slate-500" />
                    <span>Đặt lịch gọi lại</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNotify?.(
                        `Đã mở soạn Email gửi ${email} đính kèm ticket ${activeTicketDisplayCode}.`
                      )
                    }
                    className="h-7 px-2.5 rounded-md border border-[#DCE4EB] bg-white hover:bg-slate-50 text-[11.5px] font-medium text-slate-700 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Mail size={12.5} className="text-slate-500" />
                    <span>Gửi Email</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSaveTicket('save')}
                    className="h-7 px-2.5 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Save size={12} />
                    <span>Lưu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveTicket('save-close')}
                    className="h-7 px-2.5 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] text-white text-[11.5px] font-semibold whitespace-nowrap"
                  >
                    Lưu & Đóng
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveTicket('save-transfer')}
                    className="h-7 px-2.5 rounded-md bg-[#173240] hover:bg-[#234556] text-white text-[11.5px] font-semibold whitespace-nowrap"
                  >
                    Lưu & chuyển CN
                  </button>
                </div>
              </div>
            </div>
          ) : ticketTab === 'audit' ? (
            <div className="flex-1 overflow-y-auto sidebar-scroll p-3.5 space-y-2 text-[12px]">
              {(selectedTicket?.auditLogs || []).length === 0 ? (
                <div className="text-slate-500">Chưa có lịch sử chỉnh sửa trên ticket {activeTicketDisplayCode}.</div>
              ) : (
                (selectedTicket?.auditLogs || []).map((log, i) => (
                  <div
                    key={`${log.time}-${i}`}
                    className="p-2.5 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] space-y-0.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">{log.actor}</span>
                      <span className="font-mono tabular-nums">{log.time}</span>
                    </div>
                    <div className="text-slate-700">{log.detail}</div>
                  </div>
                ))
              )}
            </div>
          ) : ticketTab === 'activity' ? (
            <div className="flex-1 overflow-y-auto sidebar-scroll p-3.5 space-y-3 text-[12px]">
              <div className="p-3 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] space-y-1">
                <div className="font-semibold text-slate-800">
                  Thông tin phiên tiếp nhận gốc: {selectedTicket?.interactionCode || 'Tạo độc lập'}
                </div>
                <div className="text-[11.5px] text-slate-600">
                  Khách hàng: <strong>{activeCustomer.name}</strong> · CIF{' '}
                  <span className="font-mono">{activeCustomer.cif}</span> · Kênh {ticketChannel}
                </div>
              </div>

              {!isDraftMode && selectedTicket && (
                <form
                  onSubmit={handleLogOutboundCall}
                  className="p-3 rounded-lg border border-[#DCE4EB] bg-white space-y-2"
                >
                  <div className="text-[11.5px] font-bold text-[#173240] flex items-center gap-1.5">
                    <PhoneOutgoing size={13.5} className="text-[#D45B27]" />
                    <span>Ghi nhận cuộc gọi Outbound theo ticket {selectedTicket.code}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={callResultInput}
                      onChange={(e) =>
                        setCallResultInput(e.target.value as OutboundCallRecord['result'])
                      }
                      className="h-7 px-2 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    >
                      <option value="Kết nối thành công">Kết nối thành công</option>
                      <option value="Khách không nghe máy">Khách không nghe máy</option>
                      <option value="Máy bận">Máy bận</option>
                    </select>
                    <input
                      type="text"
                      value={callNoteInput}
                      onChange={(e) => setCallNoteInput(e.target.value)}
                      placeholder="Ghi chú nội dung cuộc gọi ra..."
                      className="flex-1 min-w-[180px] h-7 px-2.5 rounded border border-[#DCE3EE] bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                    />
                    <button
                      type="submit"
                      className="h-7 px-2.5 rounded bg-[#173240] hover:bg-[#234556] text-white text-[11.5px] font-semibold whitespace-nowrap"
                    >
                      Lưu cuộc gọi
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                <div className="text-[11.5px] font-semibold text-slate-600">
                  Lịch sử cuộc gọi liên quan ({selectedTicket?.outboundCalls.length || 0})
                </div>
                {(selectedTicket?.outboundCalls || []).length === 0 ? (
                  <div className="text-[12px] text-slate-500">
                    Chưa phát sinh cuộc gọi Outbound gắn với ticket này.
                  </div>
                ) : (
                  (selectedTicket?.outboundCalls || []).map((ob) => (
                    <div
                      key={ob.id}
                      className="p-2.5 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="font-mono font-bold text-[#173240]">{ob.callCode}</span>
                        <span className="text-slate-500 font-mono">{ob.calledAt} · {ob.durationText}</span>
                      </div>
                      <div className="text-[11.5px] font-medium text-slate-700">
                        {ob.agentName} · <span className="text-[#D45B27]">{ob.result}</span>
                      </div>
                      <div className="text-[11.5px] text-slate-600">{ob.note}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden p-3.5 gap-3 text-[12px]">
              {!isDraftMode && selectedTicket && (
                <form onSubmit={handleAddExchangeNote} className="flex items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={exchangeDraft}
                    onChange={(e) => setExchangeDraft(e.target.value)}
                    placeholder={`Nhập ghi chú trao đổi nội bộ cho ticket ${selectedTicket.code}...`}
                    className="flex-1 h-8 px-3 rounded-md border border-[#DCE3EE] bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#D45B27]"
                  />
                  <button
                    type="submit"
                    disabled={!exchangeDraft.trim()}
                    className="h-8 px-3 rounded-md bg-[#D45B27] hover:bg-[#B84A1E] disabled:opacity-50 text-white text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Send size={12.5} />
                    <span>Gửi</span>
                  </button>
                </form>
              )}

              <div className="flex-1 overflow-y-auto sidebar-scroll space-y-2">
                {(selectedTicket?.exchangeNotes || []).length === 0 ? (
                  <div className="text-slate-500">
                    Chưa có trao đổi nội bộ nào trên ticket {activeTicketDisplayCode}.
                  </div>
                ) : (
                  (selectedTicket?.exchangeNotes || []).map((note) => (
                    <div
                      key={note.id}
                      className="p-2.5 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-[#173240]">{note.author}</span>
                        <span className="font-mono tabular-nums">{note.time}</span>
                      </div>
                      <div className="text-slate-700">{note.text}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
