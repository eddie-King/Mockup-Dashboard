export interface AdminEmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  attachments: string[];
}

export interface AdminReplyTemplate {
  id: string;
  name: string;
  channel: 'Chat' | 'Fanpage comment';
  content: string;
}

export interface AdminSupportTemplate {
  id: string;
  name: string;
  customerRequest: string;
  handlingContent: string;
  workcodes: string[];
}

export interface AdminPersonalLibraryItem {
  id: string;
  category: 'Message';
  channel: 'Chat';
  content: string;
}

export type DynamicFormStatus = 'Nháp' | 'Hoạt động' | 'Dừng';
export type DynamicFieldType =
  | 'Văn bản ngắn'
  | 'Văn bản dài'
  | 'Số'
  | 'Ngày'
  | 'Danh sách chọn'
  | 'Checkbox';

export interface DynamicFormQuestion {
  id: string;
  label: string;
  type: DynamicFieldType;
  required: boolean;
  source: 'UserFill' | 'Database';
  dbTable?: string;
  dbColumn?: string;
}

export interface AdminDynamicForm {
  id: string;
  name: string;
  status: DynamicFormStatus;
  questions: DynamicFormQuestion[];
}

export interface AdminTag {
  id: string;
  name: string;
  type: 'Tag chung' | 'Tag cho khách hàng';
}

export interface AdminKeyword {
  id: string;
  keyword: string;
  tagIds: string[];
  emailClassification: 'Không' | 'Khiếu nại' | 'Hỗ trợ' | 'Khẩn cấp' | 'Spam';
}

export interface WorkShift {
  id: string;
  start: string;
  end: string;
}

export interface DaySchedule {
  day: string;
  enabled: boolean;
  shifts: WorkShift[];
}

export interface HolidayItem {
  id: string;
  date: string;
  endDate?: string;
  name: string;
  isRange: boolean;
}

export interface MakeupDayItem {
  id: string;
  date: string;
  forDate: string;
  shifts: WorkShift[];
}

export interface WorkingSchedule {
  id: string;
  name: string;
  usedByLabel: string;
  days: DaySchedule[];
  holidays: HolidayItem[];
  makeupDays: MakeupDayItem[];
}

export interface SlaPolicy {
  id: string;
  name: string;
  days: number;
  hours: number;
  minutes: number;
  scheduleId: string;
  warnPercent: number;
  workcodes: string[];
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
  phone: string;
  firstName: string;
  middleName: string;
  active: boolean;
  branchId: string;
  branchLabel: string;
  updatedAt: string;
}

export interface AdminBranchNode {
  id: string;
  name: string;
  group: 'Inbound' | 'Outbound';
  children?: AdminBranchNode[];
}

export interface AdminRole {
  id: string;
  name: string;
  isDefault: boolean;
  userCount: number;
  allPermissions: boolean;
  permissions: Record<string, { create: boolean; edit: boolean; delete: boolean }>;
}

export const ADMIN_WORKCODE_OPTIONS: readonly string[] = [
  '1 WC 06082026',
  'BANKING SERVICE > Bảo hiểm > Hỗ trợ dịch vụ',
  'BANKING SERVICE > Bảo hiểm > Tư vấn dịch vụ > KH có nhu cầu đăng ký sử dụng dịch vụ',
  'BANKING SERVICE > Bảo hiểm > Tư vấn dịch vụ > KH tham khảo thông tin',
  'BANKING SERVICE > Cardless',
  'BANKING SERVICE > Cuộc gọi từ chi nhánh',
  'BANKING SERVICE > Dịch vụ chuyển tiền/ thanh toán',
  'BANKING SERVICE > Dịch vụ ngân hàng ưu tiên',
  'BANKING SERVICE > Điểm giao dịch',
  'BANKING SERVICE > Fast | bank',
  'Giao dịch',
  'Giao dịch > Tra soát',
  'Khiếu nại',
  'Thẻ',
  'Thẻ > Xử lý nghiệp vụ',
  'Trả góp',
  'Trả góp > Đăng ký trả góp',
  'BGT_Giao dịch lỗi đã trừ tiền',
];

export const ADMIN_EMAIL_TEMPLATE_VARIABLES: readonly string[] = [
  '$Name',
  '$Address',
];

export const ADMIN_TEMPLATE_VARIABLES: readonly string[] = [
  '$Name',
  '$CIF',
  '$Phone',
  '$TicketCode',
  '$Amount',
  '$TransactionDate',
];

export const DB_TABLE_COLUMNS: Record<string, readonly string[]> = {
  MbAccount: ['AccountNumber', 'AccountName', 'Currency', 'Status', 'BranchCode'],
  Customer: ['CIF', 'FullName', 'PhoneNumber', 'IdentityNumber', 'Email', 'Segment'],
  CardInfo: ['CardMasked', 'CardType', 'Token', 'CreditLimit', 'ExpiryDate'],
  Ticket: ['TicketCode', 'Status', 'Priority', 'Workcode', 'CreatedAt'],
};

export const INITIAL_EMAIL_TEMPLATES: AdminEmailTemplate[] = [
  {
    id: 'em-1',
    name: 'Đề nghị bổ sung thông tin giao dịch',
    subject: 'Vietcombank - Đề nghị bổ sung thông tin giao dịch',
    content: `Kính gửi Quý khách $Name,

Liên quan đến yêu cầu tra soát giao dịch của Quý khách, Vietcombank cần bổ sung một số thông tin để tiếp tục quá trình kiểm tra:
• Thời gian thực hiện giao dịch.
• Số tiền giao dịch.
• Kênh thực hiện giao dịch.
• Nội dung hoặc thông báo lỗi phát sinh (nếu có).

Quý khách vui lòng cung cấp thông tin qua kênh hỗ trợ chính thức của Vietcombank. Không cung cấp mật khẩu, mã OTP hoặc mã PIN.

Sau khi nhận được thông tin bổ sung, chúng tôi sẽ tiếp tục kiểm tra và phản hồi.

Trân trọng,
Bộ phận Chăm sóc khách hàng Vietcombank`,
    attachments: [],
  },
  {
    id: 'em-2',
    name: 'Xác nhận tiếp nhận yêu cầu tra soát',
    subject: 'Vietcombank - Xác nhận tiếp nhận phiếu yêu cầu $TicketCode',
    content: `Kính gửi Quý khách $Name,

Vietcombank đã tiếp nhận yêu cầu tra soát của Quý khách với mã phiếu $TicketCode. Thời gian xử lý dự kiến theo quy định hiện hành là 3-5 ngày làm việc.

Trân trọng,
Bộ phận Chăm sóc khách hàng Vietcombank`,
    attachments: ['Huong_dan_tra_soat.pdf'],
  },
];

export const INITIAL_REPLY_TEMPLATES: AdminReplyTemplate[] = [
  {
    id: 'rp-1',
    name: 'Chào hỏi khách hàng',
    channel: 'Chat',
    content:
      'Vietcombank xin chào Quý khách! Em rất vui được hỗ trợ Quý khách hôm nay. Quý khách vui lòng cho em biết mình đang cần hỗ trợ vấn đề gì ạ?',
  },
  {
    id: 'rp-2',
    name: 'Hỗ trợ lỗi Digibank',
    channel: 'Chat',
    content:
      'Dạ em đã ghi nhận tình trạng lỗi trên ứng dụng VCB Digibank. Anh/chị vui lòng chụp màn hình thông báo lỗi và gửi giúp em để kiểm tra ạ.',
  },
  {
    id: 'rp-3',
    name: 'Kết thúc phiên hỗ trợ',
    channel: 'Fanpage comment',
    content:
      'Cảm ơn Quý khách đã liên hệ Vietcombank. Nếu cần hỗ trợ thêm, Quý khách vui lòng liên hệ lại qua kênh này hoặc hotline 1900 5454 13.',
  },
];

export const INITIAL_SUPPORT_TEMPLATES: AdminSupportTemplate[] = [
  {
    id: 'sp-1',
    name: 'Đăng ký trả góp',
    customerRequest:
      'Khách hàng liên hệ yêu cầu tư vấn và hỗ trợ đăng ký dịch vụ trả góp đối với [Giao dịch/Sản phẩm].\n- Giá trị đề nghị trả góp: [Số tiền]\n- Kỳ hạn mong muốn: [Số tháng]',
    handlingContent:
      'Agent tiếp nhận nhu cầu đăng ký trả góp, xác thực khách hàng và kiểm tra thông tin theo quy trình.\n- Điều kiện đăng ký: [Đủ điều kiện/Chưa đủ điều kiện/Cần kiểm tra thêm]',
    workcodes: ['Trả góp > Đăng ký trả góp'],
  },
  {
    id: 'sp-2',
    name: 'Khiếu nại dịch vụ',
    customerRequest: 'Khách hàng phản ánh khiếu nại liên quan đến chất lượng dịch vụ / giao dịch lỗi.',
    handlingContent: 'Ghi nhận nội dung, phân loại mức độ ưu tiên và chuyển đơn vị xử lý theo SLA.',
    workcodes: ['Khiếu nại'],
  },
  {
    id: 'sp-3',
    name: 'Khóa thẻ',
    customerRequest: 'Khách hàng yêu cầu khóa thẻ khẩn cấp do thất lạc / nghi ngờ lộ thông tin.',
    handlingContent: 'Xác thực thông tin chủ thẻ (CIF, CMND/CCCD) và thực hiện khóa thẻ tạm thời/vĩnh viễn.',
    workcodes: ['Thẻ > Xử lý nghiệp vụ'],
  },
  {
    id: 'sp-4',
    name: 'Mở khóa thẻ',
    customerRequest: 'Khách hàng yêu cầu mở khóa thẻ đang tạm khóa.',
    handlingContent: 'Kiểm tra trạng thái thẻ và điều kiện mở khóa theo quy định.',
    workcodes: ['Thẻ'],
  },
  {
    id: 'sp-5',
    name: 'Mở tài khoản tiết kiệm',
    customerRequest: 'Khách hàng cần hướng dẫn mở tài khoản tiết kiệm online trên VCB Digibank.',
    handlingContent: 'Hướng dẫn thao tác mở sổ tiết kiệm và cung cấp thông tin lãi suất hiện hành.',
    workcodes: ['BANKING SERVICE > Dịch vụ ngân hàng ưu tiên'],
  },
  {
    id: 'sp-6',
    name: 'Tra soát giao dịch',
    customerRequest: 'Khách hàng yêu cầu tra soát giao dịch chuyển tiền/thanh toán đã trừ tiền chưa ghi có.',
    handlingContent: 'Thu thập mã giao dịch, số tiền, thời gian, tài khoản thụ hưởng và tạo phiếu tra soát.',
    workcodes: ['Giao dịch > Tra soát'],
  },
];

export const INITIAL_PERSONAL_LIBRARY: AdminPersonalLibraryItem[] = [
  {
    id: 'pl-1',
    category: 'Message',
    channel: 'Chat',
    content: 'Dạ anh/chị chờ em trong giây lát để em kiểm tra thông tin trên hệ thống ạ.',
  },
  {
    id: 'pl-2',
    category: 'Message',
    channel: 'Chat',
    content: 'Anh/chị vui lòng cung cấp 4 số cuối thẻ hoặc mã giao dịch giúp em nhé.',
  },
];

export const INITIAL_DYNAMIC_FORMS: AdminDynamicForm[] = [
  {
    id: 'df-1',
    name: 'Form xác thực KH',
    status: 'Nháp',
    questions: [
      {
        id: 'q-1',
        label: 'Nội dung ghi nhận',
        type: 'Văn bản dài',
        required: false,
        source: 'UserFill',
      },
    ],
  },
  {
    id: 'df-2',
    name: 'Form Thẻ',
    status: 'Hoạt động',
    questions: [
      {
        id: 'q-2',
        label: 'Số tài khoản liên kết',
        type: 'Văn bản ngắn',
        required: true,
        source: 'Database',
        dbTable: 'MbAccount',
        dbColumn: 'AccountNumber',
      },
    ],
  },
  {
    id: 'df-3',
    name: 'Tư vấn khách hàng',
    status: 'Hoạt động',
    questions: [
      {
        id: 'q-3',
        label: 'Sản phẩm quan tâm',
        type: 'Danh sách chọn',
        required: true,
        source: 'UserFill',
      },
    ],
  },
  {
    id: 'df-4',
    name: 'Form Khiếu nại',
    status: 'Dừng',
    questions: [
      {
        id: 'q-4',
        label: 'Ngày phát sinh giao dịch',
        type: 'Ngày',
        required: true,
        source: 'UserFill',
      },
    ],
  },
];

export const INITIAL_TAGS: AdminTag[] = [
  { id: 'tag-1', name: 'Khách hàng cần hỗ trợ', type: 'Tag chung' },
  { id: 'tag-2', name: 'Khách hàng khiếu nại', type: 'Tag chung' },
  { id: 'tag-3', name: 'Khách hàng tiềm năng', type: 'Tag cho khách hàng' },
];

export const INITIAL_KEYWORDS: AdminKeyword[] = [
  { id: 'kw-1', keyword: 'Thẻ', tagIds: ['tag-1'], emailClassification: 'Không' },
  { id: 'kw-2', keyword: 'Khiếu nại', tagIds: ['tag-2'], emailClassification: 'Khiếu nại' },
  { id: 'kw-3', keyword: 'Khóa khẩn cấp', tagIds: ['tag-1'], emailClassification: 'Khẩn cấp' },
];

const DEFAULT_DAYS: DaySchedule[] = [
  {
    day: 'Thứ Hai',
    enabled: true,
    shifts: [
      { id: 'sh-m1', start: '08:00', end: '12:00' },
      { id: 'sh-m2', start: '13:30', end: '17:30' },
    ],
  },
  {
    day: 'Thứ Ba',
    enabled: true,
    shifts: [
      { id: 'sh-t1', start: '08:00', end: '12:00' },
      { id: 'sh-t2', start: '13:30', end: '17:30' },
    ],
  },
  {
    day: 'Thứ Tư',
    enabled: true,
    shifts: [
      { id: 'sh-w1', start: '08:00', end: '12:00' },
      { id: 'sh-w2', start: '13:30', end: '17:30' },
    ],
  },
  {
    day: 'Thứ Năm',
    enabled: true,
    shifts: [{ id: 'sh-th1', start: '08:00', end: '12:00' }],
  },
  {
    day: 'Thứ Sáu',
    enabled: true,
    shifts: [{ id: 'sh-f1', start: '08:00', end: '12:00' }],
  },
  {
    day: 'Thứ Bảy',
    enabled: false,
    shifts: [],
  },
  {
    day: 'Chủ nhật',
    enabled: false,
    shifts: [],
  },
];

export const INITIAL_SCHEDULES: WorkingSchedule[] = [
  {
    id: 'sch-hn',
    name: 'Hành chính – Hà Nội',
    usedByLabel: 'Dùng bởi 6 SLA · Tin nhắn ngoài giờ',
    days: DEFAULT_DAYS,
    holidays: [
      { id: 'hol-1', date: '2026-12-24', name: 'Giáng sinh', isRange: false },
      { id: 'hol-2', date: '2026-04-30', endDate: '2026-05-01', name: 'Lễ 30/4 & 1/5', isRange: true },
      { id: 'hol-3', date: '2026-04-26', name: 'Giỗ Tổ Hùng Vương', isRange: false },
    ],
    makeupDays: [
      {
        id: 'mk-1',
        date: '2026-09-28',
        forDate: '2026-09-02',
        shifts: [{ id: 'mk-s1', start: '08:00', end: '12:00' }],
      },
    ],
  },
  {
    id: 'sch-hcm',
    name: 'Hành chính – HCM',
    usedByLabel: 'Dùng bởi 1 SLA',
    days: DEFAULT_DAYS.map((d) => ({ ...d, shifts: d.shifts.map((s) => ({ ...s })) })),
    holidays: [],
    makeupDays: [],
  },
  {
    id: 'sch-247',
    name: '24/7',
    usedByLabel: 'Dùng bởi 5 SLA',
    days: DEFAULT_DAYS.map((d) => ({
      ...d,
      enabled: true,
      shifts: [{ id: `${d.day}-247`, start: '00:00', end: '23:59' }],
    })),
    holidays: [],
    makeupDays: [],
  },
];

export const INITIAL_SLA_POLICIES: SlaPolicy[] = [
  {
    id: 'sla-1',
    name: 'BGT_Giao dịch lỗi đã trừ tiền',
    days: 1,
    hours: 0,
    minutes: 0,
    scheduleId: 'sch-247',
    warnPercent: 65,
    workcodes: ['BGT_Giao dịch lỗi đã trừ tiền'],
  },
  {
    id: 'sla-2',
    name: 'BGT_Terminal không in được vé',
    days: 0,
    hours: 4,
    minutes: 0,
    scheduleId: 'sch-hn',
    warnPercent: 70,
    workcodes: ['Giao dịch'],
  },
  {
    id: 'sla-3',
    name: 'BGT_Thay đổi thông tin đại lý',
    days: 2,
    hours: 0,
    minutes: 0,
    scheduleId: 'sch-hn',
    warnPercent: 80,
    workcodes: [],
  },
  {
    id: 'sla-4',
    name: 'Hỗ trợ khách hàng',
    days: 1,
    hours: 0,
    minutes: 0,
    scheduleId: 'sch-hcm',
    warnPercent: 75,
    workcodes: ['BANKING SERVICE > Bảo hiểm > Hỗ trợ dịch vụ'],
  },
  {
    id: 'sla-5',
    name: 'Khách hàng',
    days: 3,
    hours: 0,
    minutes: 0,
    scheduleId: 'sch-hn',
    warnPercent: 75,
    workcodes: ['Khiếu nại'],
  },
  {
    id: 'sla-6',
    name: 'BGT_Tra soát hoá đơn điện tử',
    days: 1,
    hours: 0,
    minutes: 0,
    scheduleId: 'sch-247',
    warnPercent: 70,
    workcodes: ['Giao dịch > Tra soát'],
  },
  {
    id: 'sla-7',
    name: 'BGT_Cập nhật số điện thoại OTP',
    days: 0,
    hours: 2,
    minutes: 0,
    scheduleId: 'sch-247',
    warnPercent: 60,
    workcodes: [],
  },
  {
    id: 'sla-8',
    name: 'Kỹ thuật POS / SmartPOS',
    days: 0,
    hours: 4,
    minutes: 0,
    scheduleId: 'sch-hn',
    warnPercent: 75,
    workcodes: [],
  },
];

export const INITIAL_BRANCH_TREE: AdminBranchNode[] = [
  { id: 'br-ob-mn', name: 'Outbound - VCC Miền Nam', group: 'Outbound', children: [] },
  { id: 'br-ob-mb', name: 'Outbound - VCC Miền Bắc', group: 'Outbound', children: [] },
  {
    id: 'br-ib-mn',
    name: 'Inbound - VCB Miền Nam',
    group: 'Inbound',
    children: [{ id: 'br-ib-hcm', name: 'Inbound - VCB_TP Hồ Chí Minh', group: 'Inbound', children: [] }],
  },
  {
    id: 'br-ib-mt',
    name: 'Inbound - VCB Miền Trung',
    group: 'Inbound',
    children: [
      { id: 'br-ib-th', name: 'Inbound - VCB_Thanh Hóa', group: 'Inbound', children: [] },
      { id: 'br-ib-nb', name: 'Inbound - VCB_Ninh Bình', group: 'Inbound', children: [] },
    ],
  },
  {
    id: 'br-ib-mb',
    name: 'Inbound - VCB_Miền Bắc',
    group: 'Inbound',
    children: [
      { id: 'br-ib-qn', name: 'Inbound - VCB_Quảng Ninh', group: 'Inbound', children: [] },
      {
        id: 'br-ib-hn',
        name: 'Inbound - VCB_Hà Nội',
        group: 'Inbound',
        children: [{ id: 'br-ib-cg', name: 'Inbound - VCB_Cầu Giấy', group: 'Inbound', children: [] }],
      },
    ],
  },
];

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'u-1',
    username: 'admin',
    email: 'admin@vcc.com',
    role: 'Admin',
    phone: '0901 234 567',
    firstName: 'Nguyễn',
    middleName: 'Văn',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'Hội sở / Vận hành',
    updatedAt: '16/01/2025 10:24:31',
  },
  {
    id: 'u-2',
    username: 'tl_hn01',
    email: 'tl_hn01@vcc.com',
    role: 'Team Leader',
    phone: '0906 345 678',
    firstName: 'Trần',
    middleName: 'Minh',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'VCC Hà Nội / CSKH',
    updatedAt: '15/01/2025 17:42:09',
  },
  {
    id: 'u-3',
    username: 'agent_hn05',
    email: 'agent_hn05@vcc.com',
    role: 'Agent',
    phone: '0932 111 889',
    firstName: 'Lê',
    middleName: 'Thị',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'VCC Hà Nội / Contact Center',
    updatedAt: '15/01/2025 09:03:27',
  },
  {
    id: 'u-4',
    username: 'agent_hcm12',
    email: 'agent_hcm12@vcc.com',
    role: 'Agent',
    phone: '0987 654 321',
    firstName: 'Phạm',
    middleName: 'Anh',
    active: true,
    branchId: 'br-ib-hcm',
    branchLabel: 'VCC HCM / Contact Center',
    updatedAt: '14/01/2025 16:20:11',
  },
  {
    id: 'u-5',
    username: 'sup_hcm03',
    email: 'sup_hcm03@vcc.com',
    role: 'Supervisor',
    phone: '0909 888 777',
    firstName: 'Hoàng',
    middleName: 'Long',
    active: true,
    branchId: 'br-ib-hcm',
    branchLabel: 'VCC HCM / CSKH',
    updatedAt: '14/01/2025 11:05:56',
  },
  {
    id: 'u-6',
    username: 'qa01',
    email: 'qa01@vcc.com',
    role: 'QM',
    phone: '0912 567 890',
    firstName: 'Đỗ',
    middleName: 'Hải',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'Hội sở / Chất lượng dịch vụ',
    updatedAt: '13/01/2025 15:37:48',
  },
  {
    id: 'u-7',
    username: 'ba.dung',
    email: 'dungtt@viendat.com',
    role: 'Agent',
    phone: '0935 222 333',
    firstName: 'Võ',
    middleName: 'Thanh',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'Inbound - VCB_Hà Nội',
    updatedAt: '13/01/2025 10:11:02',
  },
  {
    id: 'u-8',
    username: 'ba.huyen',
    email: 'huyennt@viendat.com',
    role: 'Supervisor',
    phone: '0903 444 555',
    firstName: 'Bùi',
    middleName: 'Quang',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'Inbound - VCB_Hà Nội',
    updatedAt: '12/01/2025 14:26:39',
  },
  {
    id: 'u-9',
    username: 'linhln',
    email: 'linhln@viendat.com',
    role: 'Agent',
    phone: '0988 765 432',
    firstName: 'Ngô',
    middleName: 'Phương',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'Inbound - VCB_Hà Nội',
    updatedAt: '12/01/2025 09:18:20',
  },
  {
    id: 'u-10',
    username: 'admin_ops',
    email: 'admin_ops@vcc.com',
    role: 'Admin',
    phone: '0911 999 000',
    firstName: 'Đặng',
    middleName: 'Mai',
    active: true,
    branchId: 'br-ib-hn',
    branchLabel: 'Hội sở / Vận hành',
    updatedAt: '10/01/2025 16:47:05',
  },
];

export const PERMISSION_MODULES = [
  { group: 'Account', items: ['Thông tin tài khoản'] },
  {
    group: 'Admin',
    items: [
      'Tiếp nhận Email',
      'Quản lý Template',
      'Cấu hình Dynamic Form',
      'Từ khóa & Thẻ (Tag)',
      'Cấu hình Giờ làm việc & SLA',
      'Quản lý Người dùng / Vai trò',
    ],
  },
] as const;

export const INITIAL_ADMIN_ROLES: AdminRole[] = [
  {
    id: 'role-1',
    name: 'Lãnh đạo Phòng',
    isDefault: false,
    userCount: 1,
    allPermissions: false,
    permissions: {
      'Thông tin tài khoản': { create: true, edit: true, delete: false },
      'Cấu hình Giờ làm việc & SLA': { create: false, edit: true, delete: false },
    },
  },
  {
    id: 'role-2',
    name: 'admin',
    isDefault: false,
    userCount: 44,
    allPermissions: true,
    permissions: {
      'Thông tin tài khoản': { create: true, edit: true, delete: true },
      'Tiếp nhận Email': { create: true, edit: true, delete: true },
      'Quản lý Template': { create: true, edit: true, delete: true },
      'Cấu hình Dynamic Form': { create: true, edit: true, delete: true },
      'Từ khóa & Thẻ (Tag)': { create: true, edit: true, delete: true },
      'Cấu hình Giờ làm việc & SLA': { create: true, edit: true, delete: true },
      'Quản lý Người dùng / Vai trò': { create: true, edit: true, delete: true },
    },
  },
  {
    id: 'role-3',
    name: 'Agent',
    isDefault: true,
    userCount: 6,
    allPermissions: false,
    permissions: {
      'Thông tin tài khoản': { create: false, edit: true, delete: false },
    },
  },
  {
    id: 'role-4',
    name: 'Supervisor',
    isDefault: false,
    userCount: 8,
    allPermissions: false,
    permissions: {
      'Thông tin tài khoản': { create: false, edit: true, delete: false },
      'Quản lý Template': { create: true, edit: true, delete: false },
      'Tiếp nhận Email': { create: true, edit: true, delete: false },
    },
  },
  {
    id: 'role-5',
    name: 'Quản lý chất lượng',
    isDefault: false,
    userCount: 8,
    allPermissions: false,
    permissions: {
      'Thông tin tài khoản': { create: false, edit: true, delete: false },
    },
  },
];
