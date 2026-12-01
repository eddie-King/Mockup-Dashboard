export type FanpageCommentStatus =
  | 'unreplied'
  | 'replied'
  | 'skipped'
  | 'spam';

export type NegativeDetectionSource = 'none' | 'keyword-auto' | 'agent-manual';

export type SpamMarkSource = 'none' | 'system' | 'agent';

export interface FanpagePageInfo {
  id: string;
  name: string;
  shortCode: string;
  handle: string;
  followers: string;
  accentBg: string;
}

export interface FanpagePost {
  id: string;
  postCode: string;
  fanpageId: string;
  fanpageName: string;
  /** First line / visible post headline */
  title: string;
  /** Full post body text */
  content: string;
  hashtags: string[];
  publishedAt: string;
  isPinned: boolean;
  pinnedOrder?: number;
  mediaBannerLabel?: string;
  mediaBannerSub?: string;
  fbPostUrl: string;
  totalLikes: number;
  totalShares: number;
}

export interface LinkedSecondaryProfile {
  id: string;
  username: string;
  senderId: string;
  relationReason: string;
  isBlocked: boolean;
}

export interface FanpageCustomerProfile {
  id: string;
  cif: string;
  name: string;
  phone: string;
  email: string;
  segment: 'Priority' | 'VIP Gold' | 'Doanh nghiệp SME' | 'Chuẩn';
  branch: string;
  relationNote?: string;
}

export interface FanpageReplyRecord {
  id: string;
  agentUsername: string;
  displayedPageName: string;
  content: string;
  repliedAt: string;
  repliedSecondsAfterComment: number;
  isHiddenOnFb: boolean;
  isDeletedOnFb: boolean;
  editedAt?: string;
}

export interface FanpageComment {
  id: string;
  commentCode: string;
  postId: string;
  fanpageId: string;
  fanpageName: string;
  /** Parent comment ID if this is a Reply to another comment (STT 45) */
  parentCommentId?: string;
  parentAuthorUsername?: string;
  parentSnippet?: string;
  authorName: string;
  authorUsername: string;
  authorInitials: string;
  senderId: string;
  content: string;
  createdAt: string;
  /** Epoch-like minutes offset or seconds elapsed from customer comment for SLA measurement (STT 53) */
  elapsedWaitSec: number;
  slaLimitSec: number;
  status: FanpageCommentStatus;
  /** Negative sentiment classification & tags (STT 46) */
  isNegative: boolean;
  negativeSource: NegativeDetectionSource;
  negativeMatchedKeywords?: string[];
  /** Custom operational tags (e.g. "Ngoài phạm vi VCC", "Sự cố hàng loạt") */
  tags: string[];
  /** Spam & Facebook visibility (STT 49) */
  hiddenOnFacebook: boolean;
  spamSource: SpamMarkSource;
  spamMarkedBy?: string;
  spamReason?: string;
  /** Skipped / Out-of-scope handling (STT 47) */
  skippedBy?: string;
  skippedReason?: string;
  /** Linked customer profiles sharing this SenderID (STT 47) */
  linkedCustomers: FanpageCustomerProfile[];
  activeCustomerId: string;
  /** Linked secondary profiles for spam blocking (STT 55) */
  linkedSecondaryProfiles: LinkedSecondaryProfile[];
  isUserBlocked: boolean;
  /** Reply history */
  replies: FanpageReplyRecord[];
  /** Auto-created interaction code (STT 44, 47) */
  interactionCode?: string;
}

export interface FanpageNotification {
  id: string;
  type: 'comment' | 'reply';
  commentId: string;
  postId: string;
  fanpageName: string;
  postCode: string;
  authorUsername: string;
  authorName: string;
  snippet: string;
  time: string;
  isRead: boolean;
  isNegative: boolean;
}

export interface FanpageReplyTemplate {
  id: string;
  scope: 'shared' | 'personal';
  ownerAgent?: string;
  title: string;
  category: string;
  content: string;
  usageCount: number;
}

export interface FanpageInteractionRecord {
  id: string;
  code: string;
  postId: string;
  postCode: string;
  commentId: string;
  commentSnippet: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  senderId: string;
  authorUsername: string;
  workcode: string;
  channel: 'Fanpage Comment';
  createdAt: string;
  agentUsername: string;
  isManual: boolean;
  note: string;
}

export const DEFAULT_FANPAGE_WORKCODE = 'FP-CMT-INBOUND · Hỗ trợ Bình luận Fanpage';

export const FANPAGE_WORKCODE_OPTIONS: string[] = [
  DEFAULT_FANPAGE_WORKCODE,
  'FP-CMT-CARD · Thẻ tín dụng & Hoàn tiền',
  'FP-CMT-DIGIBANK · Hỗ trợ sự cố Digibank / OTP',
  'FP-CMT-INCIDENT · Xử lý sự cố hàng loạt',
  'FP-CMT-COMPLAINT · Tiếp nhận phản ánh tiêu cực',
  'FP-CMT-OUTSCOPE · Ngoài phạm vi VCC (Chuyển đơn vị)',
];

export const NEGATIVE_KEYWORDS_DICT: string[] = [
  'lỗi',
  'treo',
  'bị trừ tiền',
  'mất tiền',
  'chậm',
  'tệ',
  'bực mình',
  'lừa đảo',
  'không vào được',
  'khiếu nại',
  'quá kém',
];

export const AVAILABLE_COMMENT_TAGS: string[] = [
  'Tiêu cực',
  'Ngoài phạm vi VCC',
  'Sự cố hàng loạt',
  'Bảo mật SĐT',
  'Tra soát thẻ',
  'Ưu tiên VIP',
  'Cần gọi lại',
];

export const FANPAGE_PAGES: FanpagePageInfo[] = [
  {
    id: 'page-official',
    name: 'UniSpace-CX Official',
    shortCode: 'UCX',
    handle: '@unispace.cx.official',
    followers: '428K người theo dõi',
    accentBg: 'bg-[#1877F2]',
  },
  {
    id: 'page-cskh',
    name: 'Chăm sóc Khách hàng 24/7',
    shortCode: 'CS24',
    handle: '@cskh247.unispace',
    followers: '195K người theo dõi',
    accentBg: 'bg-[#0F766E]',
  },
  {
    id: 'page-b2b',
    name: 'Hỗ trợ Doanh nghiệp B2B',
    shortCode: 'B2B',
    handle: '@b2b.support.center',
    followers: '64K người theo dõi',
    accentBg: 'bg-[#2B4C65]',
  },
  {
    id: 'page-vip',
    name: 'Cộng đồng Khách hàng VIP',
    shortCode: 'VIP',
    handle: '@vip.priority.care',
    followers: '38K người theo dõi',
    accentBg: 'bg-[#B45309]',
  },
];

export const INITIAL_FANPAGE_POSTS_DETAIL: FanpagePost[] = [
  {
    id: 'fp-1',
    postCode: 'POST-1119A',
    fanpageId: 'page-official',
    fanpageName: 'UniSpace-CX Official',
    title: 'Ưu đãi mở thẻ Platinum hoàn tiền lên đến 2.000.000đ tháng 11',
    content:
      'Ưu đãi mở thẻ Platinum hoàn tiền lên đến 2.000.000đ tháng 11. Dành riêng cho khách hàng chi tiêu trực tuyến, thanh toán hóa đơn và đặt vé máy bay. Áp dụng từ 01/11 đến 30/11/2026 trên toàn hệ thống.',
    hashtags: ['#ThePlatinum', '#HoanTien2Trieu', '#UuDaiThang11'],
    publishedAt: '19/11/2026 08:00',
    isPinned: true,
    pinnedOrder: 1,
    mediaBannerLabel: 'THẺ TÍN DỤNG PLATINUM CASHBACK',
    mediaBannerSub: 'Hoàn tiền tới 2.000.000đ · Miễn phí thường niên năm đầu',
    fbPostUrl: 'https://facebook.com/unispace.cx.official/posts/1119001',
    totalLikes: 1284,
    totalShares: 214,
  },
  {
    id: 'fp-2',
    postCode: 'POST-1119B',
    fanpageId: 'page-cskh',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    title: 'Hướng dẫn kích hoạt Smart OTP thế hệ mới chỉ trong 30 giây',
    content:
      'Hướng dẫn kích hoạt Smart OTP thế hệ mới chỉ trong 30 giây ngay trên ứng dụng Digibank phiên bản mới. Lưu ý tuyệt đối không cung cấp mã OTP hoặc mật khẩu cho bất kỳ ai dưới phần bình luận.',
    hashtags: ['#SmartOTP', '#Digibank', '#BaoMatTaiKhoan'],
    publishedAt: '19/11/2026 09:15',
    isPinned: false,
    mediaBannerLabel: 'KÍCH HOẠT SMART OTP TRONG 30 GIÂY',
    mediaBannerSub: 'An toàn đa lớp · Xác thực giao dịch tức thì',
    fbPostUrl: 'https://facebook.com/cskh247.unispace/posts/1119002',
    totalLikes: 742,
    totalShares: 165,
  },
  {
    id: 'fp-3',
    postCode: 'POST-1119S',
    fanpageId: 'page-cskh',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    title: 'Thông báo khắc phục gián đoạn kết nối chuyển khoản nhanh 24/7 sáng 19/11',
    content:
      'Thông báo khắc phục gián đoạn kết nối chuyển khoản nhanh 24/7 sáng 19/11. Hiện đội ngũ kỹ thuật đang đồng bộ lại các giao dịch treo từ 09:45–10:15. Quý khách vui lòng không thực hiện chuyển lại nhiều lần trong lúc hệ thống đối soát.',
    hashtags: ['#SuCoMang', '#Digibank', '#ThongBaoKhan'],
    publishedAt: '19/11/2026 10:18',
    isPinned: true,
    pinnedOrder: 2,
    mediaBannerLabel: 'THÔNG BÁO CẬP NHẬT HỆ THỐNG',
    mediaBannerSub: 'Đang đối soát tự động giao dịch 09:45 – 10:15',
    fbPostUrl: 'https://facebook.com/cskh247.unispace/posts/1119099',
    totalLikes: 389,
    totalShares: 92,
  },
  {
    id: 'fp-4',
    postCode: 'POST-1118C',
    fanpageId: 'page-b2b',
    fanpageName: 'Hỗ trợ Doanh nghiệp B2B',
    title: 'Livestream giải đáp chính sách gói Tổng đài & Tài khoản Doanh nghiệp Quý IV',
    content:
      'Livestream giải đáp chính sách gói Tổng đài & Tài khoản Doanh nghiệp Quý IV. Miễn phí chuyển tiền lô chi lương và ưu đãi phí quản lý tài khoản cho SMEs đăng ký mới.',
    hashtags: ['#DoanhNghiepSME', '#ChiLuong', '#QuyIV'],
    publishedAt: '18/11/2026 19:30',
    isPinned: false,
    mediaBannerLabel: 'LIVESTREAM GIẢI ĐÁP SME QUÝ IV',
    mediaBannerSub: 'Miễn phí chuyển tiền lô · Ưu đãi phí tài khoản',
    fbPostUrl: 'https://facebook.com/b2b.support.center/posts/1118003',
    totalLikes: 518,
    totalShares: 76,
  },
  {
    id: 'fp-5',
    postCode: 'POST-1118D',
    fanpageId: 'page-vip',
    fanpageName: 'Cộng đồng Khách hàng VIP',
    title: 'Đặc quyền phòng chờ thương gia & nâng hạn mức chuyển khoản Priority',
    content:
      'Đặc quyền phòng chờ thương gia & nâng hạn mức chuyển khoản Priority lên tới 10 tỷ đồng/ngày cho hội viên hạng Kim Cương và VIP Gold.',
    hashtags: ['#PriorityVIP', '#PhongChoThuongGia', '#HanMuc10Ty'],
    publishedAt: '18/11/2026 14:00',
    isPinned: false,
    mediaBannerLabel: 'ĐẶC QUYỀN HỘI VIÊN PRIORITY',
    mediaBannerSub: 'Phòng chờ sân bay không giới hạn lượt',
    fbPostUrl: 'https://facebook.com/vip.priority.care/posts/1118004',
    totalLikes: 620,
    totalShares: 54,
  },
];

export const INITIAL_FANPAGE_COMMENTS: FanpageComment[] = [
  {
    id: 'cmt-101',
    commentCode: 'CMT-9041',
    postId: 'fp-3',
    fanpageId: 'page-cskh',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    authorName: 'Nguyễn Minh Anh',
    authorUsername: '@minhanh.nguyen92',
    authorInitials: 'MA',
    senderId: 'fb_sender_884210',
    content:
      'App bị lỗi từ sáng giờ, chuyển khoản 15 triệu bị trừ tiền mà người nhận chưa thấy đâu? Quá chậm và bực mình, xử lý giúp mình gấp!',
    createdAt: '19/11/2026 10:21',
    elapsedWaitSec: 1120, // 18m40s (Overdue against 15m SLA = 900s)
    slaLimitSec: 900,
    status: 'unreplied',
    isNegative: true,
    negativeSource: 'keyword-auto',
    negativeMatchedKeywords: ['lỗi', 'bị trừ tiền', 'chậm', 'bực mình'],
    tags: ['Tiêu cực', 'Sự cố hàng loạt'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-ma-1',
        cif: 'KH-0098412',
        name: 'Nguyễn Minh Anh',
        phone: '0904 821 394',
        email: 'minhanh.nguyen@email.vn',
        segment: 'Priority',
        branch: 'CN Sở Giao Dịch, Hà Nội',
        relationNote: 'Chủ thẻ chính · Đã xác thực eKYC',
      },
      {
        id: 'cust-ma-2',
        cif: 'KH-0077105',
        name: 'Nguyễn Minh Đức',
        phone: '0904 821 394',
        email: 'minhduc.corp@email.vn',
        segment: 'Doanh nghiệp SME',
        branch: 'CN Hoàn Kiếm, Hà Nội',
        relationNote: 'Cùng SĐT / SenderID Facebook gia đình',
      },
    ],
    activeCustomerId: 'cust-ma-1',
    linkedSecondaryProfiles: [
      {
        id: 'sec-1',
        username: '@anh.nguyen.backup',
        senderId: 'fb_sender_884219',
        relationReason: 'Cùng thiết bị & số điện thoại dự phòng',
        isBlocked: false,
      },
    ],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-102',
    commentCode: 'CMT-9042',
    postId: 'fp-3',
    fanpageId: 'page-cskh',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    parentCommentId: 'cmt-101',
    parentAuthorUsername: '@minhanh.nguyen92',
    parentSnippet: 'App bị lỗi từ sáng giờ, chuyển khoản 15 triệu bị trừ tiền...',
    authorName: 'Trần Hoàng Nam',
    authorUsername: '@hoangnam_tr90',
    authorInitials: 'HN',
    senderId: 'fb_sender_772904',
    content:
      'Mình cũng bị treo y hệt bạn luôn, chuyển từ 10h05 mà giờ vẫn chưa thấy hoàn tiền hay báo thành công.',
    createdAt: '19/11/2026 10:26',
    elapsedWaitSec: 780, // 13m00s (Warning: 2m left before 15m SLA)
    slaLimitSec: 900,
    status: 'unreplied',
    isNegative: true,
    negativeSource: 'keyword-auto',
    negativeMatchedKeywords: ['treo'],
    tags: ['Tiêu cực', 'Sự cố hàng loạt'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-hn-1',
        cif: 'KH-0083120',
        name: 'Trần Hoàng Nam',
        phone: '0918 552 409',
        email: 'hoangnam.tr@email.vn',
        segment: 'Chuẩn',
        branch: 'CN Ba Đình, Hà Nội',
      },
    ],
    activeCustomerId: 'cust-hn-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-103',
    commentCode: 'CMT-9043',
    postId: 'fp-1',
    fanpageId: 'page-official',
    fanpageName: 'UniSpace-CX Official',
    authorName: 'Lê Thu Thảo',
    authorUsername: '@thuthao.le95',
    authorInitials: 'TT',
    senderId: 'fb_sender_559102',
    content:
      'Ad ơi thẻ Platinum này có tính hoàn tiền khi mua vé máy bay Vietnam Airlines online không ạ? Mình muốn mở thêm thẻ phụ cho mẹ.',
    createdAt: '19/11/2026 10:31',
    elapsedWaitSec: 420, // 7m00s (Normal)
    slaLimitSec: 900,
    status: 'unreplied',
    isNegative: false,
    negativeSource: 'none',
    tags: ['Tra soát thẻ'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-tt-1',
        cif: 'KH-0061209',
        name: 'Lê Thu Thảo',
        phone: '0987 110 245',
        email: 'thuthao.le95@email.vn',
        segment: 'VIP Gold',
        branch: 'CN Cầu Giấy, Hà Nội',
      },
    ],
    activeCustomerId: 'cust-tt-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-104',
    commentCode: 'CMT-9044',
    postId: 'fp-2',
    fanpageId: 'page-cskh',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    authorName: 'Phạm Quốc Bảo',
    authorUsername: '@quocbao.dev',
    authorInitials: 'QB',
    senderId: 'fb_sender_441802',
    content:
      'Mình đổi sang iPhone mới nên không kích hoạt lại được Smart OTP, báo thiết bị chưa đăng ký. Gửi tin nhắn không thấy bot trả lời.',
    createdAt: '19/11/2026 10:23',
    elapsedWaitSec: 840, // 14m00s (Warning: 60s left)
    slaLimitSec: 900,
    status: 'unreplied',
    isNegative: false,
    negativeSource: 'none',
    tags: [],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-qb-1',
        cif: 'KH-0050918',
        name: 'Phạm Quốc Bảo',
        phone: '0932 610 884',
        email: 'quocbao.dev@email.vn',
        segment: 'Chuẩn',
        branch: 'CN Quận 1, TP.HCM',
      },
    ],
    activeCustomerId: 'cust-qb-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-105',
    commentCode: 'CMT-9045',
    postId: 'fp-1',
    fanpageId: 'page-official',
    fanpageName: 'UniSpace-CX Official',
    parentCommentId: 'cmt-103',
    parentAuthorUsername: '@thuthao.le95',
    parentSnippet: 'Ad ơi thẻ Platinum này có tính hoàn tiền khi mua vé máy bay...',
    authorName: 'Đỗ Hải Yến',
    authorUsername: '@haiyen.do88',
    authorInitials: 'HY',
    senderId: 'fb_sender_319401',
    content:
      'Mình vừa mở tháng trước mà đợi mãi chưa thấy cộng tiền hoàn 1 triệu đợt đầu tiên, bên bạn check giúp mình nhé!',
    createdAt: '19/11/2026 10:19',
    elapsedWaitSec: 1020, // 17m00s (Overdue)
    slaLimitSec: 900,
    status: 'unreplied',
    isNegative: true,
    negativeSource: 'agent-manual',
    tags: ['Tiêu cực', 'Tra soát thẻ'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-hy-1',
        cif: 'KH-0091844',
        name: 'Đỗ Hải Yến',
        phone: '0979 340 112',
        email: 'haiyen.do@email.vn',
        segment: 'Priority',
        branch: 'CN Đống Đa, Hà Nội',
      },
    ],
    activeCustomerId: 'cust-hy-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-106',
    commentCode: 'CMT-9046',
    postId: 'fp-4',
    fanpageId: 'page-b2b',
    fanpageName: 'Hỗ trợ Doanh nghiệp B2B',
    authorName: 'Công ty TNHH Minh Phát',
    authorUsername: '@minhphat.logistics',
    authorInitials: 'MP',
    senderId: 'fb_sender_661029',
    content:
      'Bên mình muốn đăng ký tài trợ quảng cáo hợp tác đồng thương hiệu Q4 với bộ phận Truyền thông Marketing, cho xin đầu mối liên hệ ạ.',
    createdAt: '19/11/2026 09:50',
    elapsedWaitSec: 0,
    slaLimitSec: 900,
    status: 'skipped',
    isNegative: false,
    negativeSource: 'none',
    tags: ['Ngoài phạm vi VCC'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    skippedBy: 'ba.tuann',
    skippedReason: 'Liên hệ hợp tác truyền thông / tài trợ — chuyển Ban Truyền thông',
    linkedCustomers: [
      {
        id: 'cust-mp-1',
        cif: 'KH-0029104',
        name: 'Công ty TNHH Minh Phát',
        phone: '024 3992 8810',
        email: 'contact@minhphat.vn',
        segment: 'Doanh nghiệp SME',
        branch: 'CN Hai Bà Trưng, Hà Nội',
      },
    ],
    activeCustomerId: 'cust-mp-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-107',
    commentCode: 'CMT-9047',
    postId: 'fp-1',
    fanpageId: 'page-official',
    fanpageName: 'UniSpace-CX Official',
    authorName: 'Vay Nhanh 24h Online',
    authorUsername: '@vaynhanh.tintuc24h',
    authorInitials: 'VN',
    senderId: 'fb_sender_990011',
    content:
      'Ai cần giải ngân nhanh lãi suất 0% trong ngày chỉ cần CCCD inbox ngay link bit.ly/vay-nong-24h hoặc gọi 0999888777!!!',
    createdAt: '19/11/2026 10:08',
    elapsedWaitSec: 0,
    slaLimitSec: 900,
    status: 'spam',
    isNegative: false,
    negativeSource: 'none',
    tags: ['Spam · Hệ thống'],
    hiddenOnFacebook: true,
    spamSource: 'system',
    spamMarkedBy: 'Hệ thống AI Filter',
    spamReason: 'Chứa đường dẫn lừa đảo / quảng cáo tín dụng đen bị chặn tự động',
    linkedCustomers: [
      {
        id: 'cust-spam-1',
        cif: 'CHƯA ĐỊNH DANH',
        name: 'Vay Nhanh 24h Online',
        phone: '0999 888 777',
        email: 'Chưa có email',
        segment: 'Chuẩn',
        branch: 'Chưa định danh',
      },
    ],
    activeCustomerId: 'cust-spam-1',
    linkedSecondaryProfiles: [
      {
        id: 'sec-spam-1',
        username: '@hotrotaichinh.sieutoc',
        senderId: 'fb_sender_990012',
        relationReason: 'Cùng đường dẫn bit.ly & IP gửi spam',
        isBlocked: false,
      },
      {
        id: 'sec-spam-2',
        username: '@thenganhang.uudai99',
        senderId: 'fb_sender_990018',
        relationReason: 'Cùng số hotline 0999888777 trong nội dung',
        isBlocked: false,
      },
    ],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-108',
    commentCode: 'CMT-9048',
    postId: 'fp-2',
    fanpageId: 'page-cskh',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    authorName: 'Trần Văn Kiên',
    authorUsername: '@kien.tran.sale',
    authorInitials: 'TK',
    senderId: 'fb_sender_883321',
    content:
      'Bán sim số đẹp ngân hàng giá rẻ 0988xxx999 giao tận nơi, inbox ngay kẻo lỡ nhé anh em!',
    createdAt: '19/11/2026 09:42',
    elapsedWaitSec: 0,
    slaLimitSec: 900,
    status: 'spam',
    isNegative: false,
    negativeSource: 'none',
    tags: ['Spam · Agent'],
    hiddenOnFacebook: true,
    spamSource: 'agent',
    spamMarkedBy: 'ba.tuann',
    spamReason: 'Bình luận quảng cáo bán SIM không liên quan dịch vụ',
    linkedCustomers: [
      {
        id: 'cust-tk-1',
        cif: 'CHƯA ĐỊNH DANH',
        name: 'Trần Văn Kiên',
        phone: 'Chưa xác thực',
        email: 'Chưa có email',
        segment: 'Chuẩn',
        branch: 'Chưa định danh',
      },
    ],
    activeCustomerId: 'cust-tk-1',
    linkedSecondaryProfiles: [
      {
        id: 'sec-tk-1',
        username: '@simphongthuy.hanoi',
        senderId: 'fb_sender_883329',
        relationReason: 'Hồ sơ phụ cùng quản trị viên trang bán SIM',
        isBlocked: false,
      },
    ],
    isUserBlocked: false,
    replies: [],
  },
  {
    id: 'cmt-109',
    commentCode: 'CMT-9040',
    postId: 'fp-5',
    fanpageId: 'page-vip',
    fanpageName: 'Cộng đồng Khách hàng VIP',
    authorName: 'Vũ Thị Lan Hương',
    authorUsername: '@lanhuong.vu',
    authorInitials: 'LH',
    senderId: 'fb_sender_210945',
    content:
      'Hội viên VIP Gold bay nội địa từ Nội Bài có cần đặt trước mã QR phòng chờ hay chỉ cần quẹt thẻ cứng ạ?',
    createdAt: '19/11/2026 09:30',
    elapsedWaitSec: 0,
    slaLimitSec: 900,
    status: 'replied',
    isNegative: false,
    negativeSource: 'none',
    tags: ['Ưu tiên VIP'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-lh-1',
        cif: 'KH-0099501',
        name: 'Vũ Thị Lan Hương',
        phone: '0912 884 520',
        email: 'lanhuong.vu@email.vn',
        segment: 'VIP Gold',
        branch: 'CN Sở Giao Dịch, Hà Nội',
      },
    ],
    activeCustomerId: 'cust-lh-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    interactionCode: 'INT-FP-261190',
    replies: [
      {
        id: 'rep-109-1',
        agentUsername: 'ba.tuann',
        displayedPageName: 'Cộng đồng Khách hàng VIP',
        content:
          'Chào chị Lan Hương, hội viên VIP Gold có thể sử dụng trực tiếp thẻ vật lý hoặc xuất trình mã QR Priority trên Digibank tại quầy lễ tân phòng chờ Bông Sen Vàng mà không cần đặt trước ạ. Chúc chị có chuyến bay thuận lợi!',
        repliedAt: '19/11/2026 09:33',
        repliedSecondsAfterComment: 185,
        isHiddenOnFb: false,
        isDeletedOnFb: false,
      },
    ],
  },
  {
    id: 'cmt-110',
    commentCode: 'CMT-9039',
    postId: 'fp-1',
    fanpageId: 'page-official',
    fanpageName: 'UniSpace-CX Official',
    authorName: 'Hoàng Gia Huy',
    authorUsername: '@giahuy.hoang',
    authorInitials: 'GH',
    senderId: 'fb_sender_114720',
    content:
      'Mình đã có thẻ ghi nợ nội địa rồi thì đăng ký mở thẻ Platinum online có cần ra quầy ký hợp đồng lại không?',
    createdAt: '19/11/2026 09:12',
    elapsedWaitSec: 0,
    slaLimitSec: 900,
    status: 'replied',
    isNegative: false,
    negativeSource: 'none',
    tags: ['Tra soát thẻ'],
    hiddenOnFacebook: false,
    spamSource: 'none',
    linkedCustomers: [
      {
        id: 'cust-gh-1',
        cif: 'KH-0067410',
        name: 'Hoàng Gia Huy',
        phone: '0903 771 920',
        email: 'giahuy.h@email.vn',
        segment: 'Chuẩn',
        branch: 'CN Thanh Xuân, Hà Nội',
      },
    ],
    activeCustomerId: 'cust-gh-1',
    linkedSecondaryProfiles: [],
    isUserBlocked: false,
    interactionCode: 'INT-FP-261188',
    replies: [
      {
        id: 'rep-110-1',
        agentUsername: 'tranthuha',
        displayedPageName: 'UniSpace-CX Official',
        content:
          'Chào anh Gia Huy, nếu anh đã xác thực eKYC trên Digibank, anh có thể đăng ký phát hành thẻ Platinum hoàn toàn trực tuyến ở mục Quản lý thẻ và nhận thẻ tận nơi mà không cần ra quầy ạ.',
        repliedAt: '19/11/2026 09:16',
        repliedSecondsAfterComment: 240,
        isHiddenOnFb: false,
        isDeletedOnFb: false,
      },
    ],
  },
];

export const INITIAL_FANPAGE_NOTIFICATIONS: FanpageNotification[] = [
  {
    id: 'notif-1',
    type: 'reply',
    commentId: 'cmt-102',
    postId: 'fp-3',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    postCode: 'POST-1119S',
    authorUsername: '@hoangnam_tr90',
    authorName: 'Trần Hoàng Nam',
    snippet: 'Mình cũng bị treo y hệt bạn luôn, chuyển từ 10h05 mà giờ vẫn chưa thấy...',
    time: '10:26',
    isRead: false,
    isNegative: true,
  },
  {
    id: 'notif-2',
    type: 'comment',
    commentId: 'cmt-101',
    postId: 'fp-3',
    fanpageName: 'Chăm sóc Khách hàng 24/7',
    postCode: 'POST-1119S',
    authorUsername: '@minhanh.nguyen92',
    authorName: 'Nguyễn Minh Anh',
    snippet: 'App bị lỗi từ sáng giờ, chuyển khoản 15 triệu bị trừ tiền mà người nhận...',
    time: '10:21',
    isRead: false,
    isNegative: true,
  },
  {
    id: 'notif-3',
    type: 'comment',
    commentId: 'cmt-103',
    postId: 'fp-1',
    fanpageName: 'UniSpace-CX Official',
    postCode: 'POST-1119A',
    authorUsername: '@thuthao.le95',
    authorName: 'Lê Thu Thảo',
    snippet: 'Ad ơi thẻ Platinum này có tính hoàn tiền khi mua vé máy bay online...',
    time: '10:31',
    isRead: false,
    isNegative: false,
  },
  {
    id: 'notif-4',
    type: 'reply',
    commentId: 'cmt-105',
    postId: 'fp-1',
    fanpageName: 'UniSpace-CX Official',
    postCode: 'POST-1119A',
    authorUsername: '@haiyen.do88',
    authorName: 'Đỗ Hải Yến',
    snippet: 'Mình vừa mở tháng trước mà đợi mãi chưa thấy cộng tiền hoàn 1 triệu...',
    time: '10:19',
    isRead: true,
    isNegative: true,
  },
];

export const INITIAL_REPLY_TEMPLATES: FanpageReplyTemplate[] = [
  {
    id: 'tpl-shared-1',
    scope: 'shared',
    title: 'Thông báo sự cố chuyển khoản 24/7 (Hàng loạt)',
    category: 'Sự cố hệ thống',
    content:
      'Chào Quý khách, hiện hệ thống đang ghi nhận chậm đồng bộ một số giao dịch chuyển khoản nhanh trong khung giờ 09:45–10:15. Đội ngũ kỹ thuật đang xử lý đối soát tự động và tiền sẽ được hoàn/hạch toán đầy đủ. Mong Quý khách thông cảm và vui lòng không thực hiện chuyển lại nhiều lần ạ.',
    usageCount: 48,
  },
  {
    id: 'tpl-shared-2',
    scope: 'shared',
    title: 'Cảnh báo bảo mật — Không công khai SĐT / CCCD',
    category: 'Bảo mật',
    content:
      'Chào Quý khách, để đảm bảo an toàn thông tin cá nhân, Quý khách vui lòng không để lại số điện thoại, số thẻ hoặc CCCD tại phần bình luận công khai. Quý khách vui lòng nhắn tin trực tiếp (Inbox) vào Fanpage hoặc liên hệ tổng đài 1900 6868 để được kiểm tra ngay ạ.',
    usageCount: 92,
  },
  {
    id: 'tpl-shared-3',
    scope: 'shared',
    title: 'Hướng dẫn ưu đãi mở thẻ Platinum Cashback',
    category: 'Thẻ tín dụng',
    content:
      'Chào Quý khách, thẻ Platinum Cashback áp dụng hoàn tiền đến 2.000.000đ cho giao dịch thanh toán trực tuyến, vé máy bay và hóa đơn tiện ích. Quý khách có thể đăng ký mở thẻ ngay trên ứng dụng Digibank mục Phát hành thẻ hoặc Inbox Fanpage để tư vấn viên hỗ trợ chi tiết ạ.',
    usageCount: 34,
  },
  {
    id: 'tpl-shared-4',
    scope: 'shared',
    title: 'Hỗ trợ kích hoạt lại Smart OTP khi đổi thiết bị',
    category: 'Digibank / OTP',
    content:
      'Chào Quý khách, khi đổi sang thiết bị điện thoại mới, Quý khách cần mở ứng dụng Digibank → Cài đặt → Smart OTP → Chọn "Đăng ký lại thiết bị" và xác thực khuôn mặt (eKYC) trong 30 giây. Nếu gặp thông báo lỗi, Quý khách vui lòng Inbox Fanpage để được mở khóa hỗ trợ ạ.',
    usageCount: 27,
  },
  {
    id: 'tpl-personal-1',
    scope: 'personal',
    ownerAgent: 'ba.tuann',
    title: 'Xác nhận kiểm tra giao dịch hoàn tiền thẻ cho khách',
    category: 'Cá nhân · ba.tuann',
    content:
      'Chào anh/chị, em là Tuấn Anh từ bộ phận CSKH. Em đã tiếp nhận thông tin tra soát hoàn tiền thẻ của anh/chị và đang chuyển kiểm tra trên hệ thống. Anh/chị vui lòng nhắn tin (Inbox) giúp em 4 số cuối thẻ để em phản hồi kết quả sớm nhất nhé!',
    usageCount: 19,
  },
  {
    id: 'tpl-personal-2',
    scope: 'personal',
    ownerAgent: 'ba.tuann',
    title: 'Phản hồi nhanh bình luận khen / cảm ơn',
    category: 'Cá nhân · ba.tuann',
    content:
      'Cảm ơn anh/chị đã tin tưởng và đồng hành cùng dịch vụ của chúng tôi! Nếu cần hỗ trợ thêm thông tin nào, anh/chị cứ bình luận hoặc nhắn tin cho Fanpage bất cứ lúc nào ạ.',
    usageCount: 31,
  },
];

export const INITIAL_FANPAGE_INTERACTIONS: FanpageInteractionRecord[] = [
  {
    id: 'fpi-1',
    code: 'INT-FP-261190',
    postId: 'fp-5',
    postCode: 'POST-1118D',
    commentId: 'cmt-109',
    commentSnippet:
      'Hội viên VIP Gold bay nội địa từ Nội Bài có cần đặt trước mã QR phòng chờ hay chỉ cần quẹt thẻ cứng ạ?',
    customerId: 'cust-lh-1',
    customerName: 'Vũ Thị Lan Hương',
    customerPhone: '0912 884 520',
    senderId: 'fb_sender_210945',
    authorUsername: '@lanhuong.vu',
    workcode: DEFAULT_FANPAGE_WORKCODE,
    channel: 'Fanpage Comment',
    createdAt: '19/11/2026 09:33',
    agentUsername: 'ba.tuann',
    isManual: false,
    note: 'Tự động tạo tương tác khi Agent phản hồi bình luận trên bài POST-1118D',
  },
  {
    id: 'fpi-2',
    code: 'INT-FP-261188',
    postId: 'fp-1',
    postCode: 'POST-1119A',
    commentId: 'cmt-110',
    commentSnippet:
      'Mình đã có thẻ ghi nợ nội địa rồi thì đăng ký mở thẻ Platinum online có cần ra quầy ký hợp đồng lại không?',
    customerId: 'cust-gh-1',
    customerName: 'Hoàng Gia Huy',
    customerPhone: '0903 771 920',
    senderId: 'fb_sender_114720',
    authorUsername: '@giahuy.hoang',
    workcode: DEFAULT_FANPAGE_WORKCODE,
    channel: 'Fanpage Comment',
    createdAt: '19/11/2026 09:16',
    agentUsername: 'tranthuha',
    isManual: false,
    note: 'Tự động tạo tương tác khi Agent phản hồi bình luận trên bài POST-1119A',
  },
];

export const CRM_CUSTOMER_DIRECTORY: FanpageCustomerProfile[] = [
  {
    id: 'cust-ma-1',
    cif: 'KH-0098412',
    name: 'Nguyễn Minh Anh',
    phone: '0904 821 394',
    email: 'minhanh.nguyen@email.vn',
    segment: 'Priority',
    branch: 'CN Sở Giao Dịch, Hà Nội',
  },
  {
    id: 'cust-ma-2',
    cif: 'KH-0077105',
    name: 'Nguyễn Minh Đức',
    phone: '0904 821 394',
    email: 'minhduc.corp@email.vn',
    segment: 'Doanh nghiệp SME',
    branch: 'CN Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'cust-hn-1',
    cif: 'KH-0083120',
    name: 'Trần Hoàng Nam',
    phone: '0918 552 409',
    email: 'hoangnam.tr@email.vn',
    segment: 'Chuẩn',
    branch: 'CN Ba Đình, Hà Nội',
  },
  {
    id: 'cust-tt-1',
    cif: 'KH-0061209',
    name: 'Lê Thu Thảo',
    phone: '0987 110 245',
    email: 'thuthao.le95@email.vn',
    segment: 'VIP Gold',
    branch: 'CN Cầu Giấy, Hà Nội',
  },
  {
    id: 'cust-qb-1',
    cif: 'KH-0050918',
    name: 'Phạm Quốc Bảo',
    phone: '0932 610 884',
    email: 'quocbao.dev@email.vn',
    segment: 'Chuẩn',
    branch: 'CN Quận 1, TP.HCM',
  },
  {
    id: 'cust-hy-1',
    cif: 'KH-0091844',
    name: 'Đỗ Hải Yến',
    phone: '0979 340 112',
    email: 'haiyen.do@email.vn',
    segment: 'Priority',
    branch: 'CN Đống Đa, Hà Nội',
  },
  {
    id: 'cust-lh-1',
    cif: 'KH-0099501',
    name: 'Vũ Thị Lan Hương',
    phone: '0912 884 520',
    email: 'lanhuong.vu@email.vn',
    segment: 'VIP Gold',
    branch: 'CN Sở Giao Dịch, Hà Nội',
  },
];
