export type KbArticleStatus = 'approved' | 'pending' | 'rejected' | 'draft';
export type KbImportance = 'Cao' | 'Trung bình' | 'Thấp';

export interface KbFolder {
  id: string;
  name: string;
  parentId: string | null;
}

export interface KbVersion {
  id: string;
  label: string;
  author: string;
  timestamp: string;
  isCurrent?: boolean;
  title: string;
  shortDescription: string;
  content: string;
}

export interface KbComment {
  id: string;
  articleId: string;
  articleTitle: string;
  folderName: string;
  articleAuthor: string;
  content: string;
  parentContent?: string;
  commenter: string;
  commenterInitials: string;
  status: 'resolved' | 'pending';
  handler?: string;
  createdAt: string;
  totalArticleComments: number;
}

export interface KbArticle {
  id: string;
  code: string;
  title: string;
  shortDescription: string;
  content: string;
  folderId: string;
  folderPath: string;
  articleType: string;
  tags: string[];
  importance: KbImportance;
  status: KbArticleStatus;
  isExpired: boolean;
  expiresSoonText?: string;
  expiredDateText?: string;
  author: string;
  authorInitials: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  submittedAt?: string;
  approver?: string;
  approvedAt?: string;
  rejectReason?: string;
  bookmarked: boolean;
  isRecent?: boolean;
  attachments: string[];
  versions: KbVersion[];
}

export interface KbNotification {
  id: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  targetTab: 'library' | 'approval' | 'comments';
  articleId?: string;
}

export interface KbConfigItem {
  id: string;
  name: string;
  description: string;
}

export const INITIAL_KB_FOLDERS: KbFolder[] = [
  { id: 'f-quy-dinh', name: 'Quy định & Chính sách', parentId: null },
  { id: 'f-giao-dich', name: 'Giao dịch & Chuyển khoản', parentId: null },
  { id: 'f-khieu-nai', name: 'Xử lý khiếu nại', parentId: null },
  { id: 'f-cuoc', name: 'Khiếu nại cước dịch vụ', parentId: 'f-khieu-nai' },
  { id: 'f-the', name: 'Sản phẩm Thẻ & Ngân hàng số', parentId: null },
  { id: 'f-the-tin-dung', name: 'Thẻ tín dụng', parentId: 'f-the' },
  { id: 'f-cskh', name: 'Kịch bản CSKH', parentId: null },
];

export const INITIAL_KB_ARTICLES: KbArticle[] = [
  {
    id: 'kb-1',
    code: 'KN-CUOC-002',
    title: 'Quy trình xử lý khiếu nại cước dịch vụ - Phiên bản cập nhật 2026',
    shortDescription: 'Quy trình xử lý khiếu nại cước, áp dụng cho toàn bộ tổng đài viên từ 01/11/2026.',
    content: `Phạm vi áp dụng
Áp dụng cho mọi khiếu nại về cước qua kênh tổng đài, email và chat.

1. Tiếp nhận
Xác minh khách hàng bằng OTP gửi về số điện thoại đăng ký.
Tạo phiếu yêu cầu trên hệ thống UCX, chọn loại "Khiếu nại cước".

2. Phân loại
1. Sai cước thuê bao tháng
2. Sai cước phát sinh
3. Cước roaming quốc tế
4. Cước dịch vụ giá trị gia tăng
5. Khuyến mãi không được áp dụng

3. Xử lý
Phiếu được hệ thống tự chuyển cho bộ phận Cước.
Khiếu nại trên 1.000.000đ phải báo trưởng ca và quản lý vùng.

4. Phản hồi
Gửi email theo mẫu Mau-email-phan-hoi.txt ngay khi tạo phiếu, gọi lại trong vòng 24 giờ.

5. Đóng phiếu
Chỉ đóng phiếu khi khách hàng xác nhận đồng ý với kết quả xử lý.`,
    folderId: 'f-cuoc',
    folderPath: 'Xử lý khiếu nại / Khiếu nại cước dịch vụ',
    articleType: 'Quy trình nghiệp vụ',
    tags: ['Khiếu nại', 'Cước dịch vụ', 'UCX'],
    importance: 'Cao',
    status: 'approved',
    isExpired: false,
    author: 'Trần Minh',
    authorInitials: 'TM',
    createdAt: '22/10/2026 17:09:51',
    updatedBy: 'Nguyễn Văn',
    updatedAt: '30/10/2026 13:50:40',
    approvedAt: '23/10/2026 09:15:00',
    approver: 'Nguyễn Văn',
    bookmarked: true,
    isRecent: true,
    attachments: ['Mau-email-phan-hoi.txt'],
    versions: [
      {
        id: 'v-5',
        label: 'Phiên bản hiện tại',
        author: 'Nguyễn Văn',
        timestamp: '30/10/2026 13:50:40',
        isCurrent: true,
        title: 'Quy trình xử lý khiếu nại cước dịch vụ - Phiên bản cập nhật 2026',
        shortDescription: 'Quy trình xử lý khiếu nại cước, áp dụng cho toàn bộ tổng đài viên từ 01/11/2026.',
        content: `Phạm vi áp dụng
Áp dụng cho mọi khiếu nại về cước qua kênh tổng đài, email và chat.

1. Tiếp nhận
Xác minh khách hàng bằng OTP gửi về số điện thoại đăng ký.
Tạo phiếu yêu cầu trên hệ thống UCX, chọn loại "Khiếu nại cước".

2. Phân loại
1. Sai cước thuê bao tháng
2. Sai cước phát sinh
3. Cước roaming quốc tế
4. Cước dịch vụ giá trị gia tăng
5. Khuyến mãi không được áp dụng

3. Xử lý
Phiếu được hệ thống tự chuyển cho bộ phận Cước.
Khiếu nại trên 1.000.000đ phải báo trưởng ca và quản lý vùng.`,
      },
      {
        id: 'v-4',
        label: 'Phiên bản 2',
        author: 'Trần Minh',
        timestamp: '22/10/2026 17:10:05',
        title: 'Quy trình xử lý khiếu nại cước dịch vụ (bản nháp duyệt)',
        shortDescription: 'Quy trình xử lý khiếu nại cước, áp dụng cho bộ phận tổng đài viên.',
        content: `Phạm vi áp dụng
Áp dụng cho khiếu nại về cước qua kênh tổng đài và email.

1. Tiếp nhận
Xác minh khách hàng bằng CMND/CCCD hoặc OTP.
Tạo phiếu yêu cầu trên hệ thống UCX.

2. Phân loại
1. Sai cước thuê bao tháng
2. Sai cước phát sinh
3. Cước roaming quốc tế

3. Xử lý
Phiếu được hệ thống chuyển cho bộ phận Cước trong 2 giờ làm việc.`,
      },
    ],
  },
  {
    id: 'kb-2',
    code: 'GD-CK-014',
    title: 'Hướng dẫn xử lý giao dịch chuyển tiền bị trừ tiền nhưng người nhận chưa nhận được',
    shortDescription: 'Khách hàng thực hiện giao dịch chuyển tiền qua ứng dụng, tài khoản đã bị trừ tiền nhưng người thụ hưởng chưa nhận được.',
    content: `1. Kiểm tra trạng thái giao dịch
Tra cứu mã giao dịch trên hệ thống Core Banking bằng số tài khoản hoặc mã tham chiếu FT.

2. Phân loại nguyên nhân
- Giao dịch Napas 24/7 đang ở trạng thái Pending: hoàn tiền tự động sau T+1 ngày làm việc.
- Giao dịch chuyển thường liên ngân hàng: kiểm tra khung giờ cắt lệnh (16:00).

3. Cam kết SLA với khách hàng
Thông báo thời gian tra soát tối đa 03 ngày làm việc và tạo ticket theo dõi tự động.`,
    folderId: 'f-giao-dich',
    folderPath: 'Giao dịch & Chuyển khoản',
    articleType: 'Xử lý vấn đề',
    tags: ['Chuyển tiền', 'Napas 24/7', 'Tra soát'],
    importance: 'Cao',
    status: 'approved',
    isExpired: false,
    expiresSoonText: 'Sắp hết hạn sau 12 giờ',
    author: 'Nguyễn Văn',
    authorInitials: 'NV',
    createdAt: '22/10/2026 09:27:51',
    updatedBy: 'Nguyễn Văn',
    updatedAt: '22/10/2026 09:27:51',
    approvedAt: '22/10/2026 10:05:00',
    approver: 'Lê Nhật',
    bookmarked: false,
    isRecent: true,
    attachments: ['Bieu-mau-tra-soat-Napas.docx'],
    versions: [
      {
        id: 'v-gd-1',
        label: 'Phiên bản hiện tại',
        author: 'Nguyễn Văn',
        timestamp: '22/10/2026 09:27:51',
        isCurrent: true,
        title: 'Hướng dẫn xử lý giao dịch chuyển tiền bị trừ tiền nhưng người nhận chưa nhận được',
        shortDescription: 'Khách hàng thực hiện giao dịch chuyển tiền qua ứng dụng, tài khoản đã bị trừ tiền nhưng người thụ hưởng chưa nhận được.',
        content: '1. Kiểm tra trạng thái giao dịch trên hệ thống Core Banking...',
      },
    ],
  },
  {
    id: 'kb-3',
    code: 'CSKH-KB-008',
    title: 'Kịch bản chào hỏi & xác thực khách hàng đa kênh',
    shortDescription: 'Mẫu câu chào chuẩn, quy tắc xưng hô và quy trình xác thực thông tin định danh khách hàng.',
    content: `1. Kịch bản chào hỏi
- Voice: "Dạ tổng đài xin nghe, em là [Tên] rất hân hạnh được hỗ trợ anh/chị ạ."
- Chat / Fanpage: "Xin chào anh/chị [Tên KH], em là [Tên] từ bộ phận CSKH. Em có thể hỗ trợ gì cho anh/chị hôm nay ạ?"

2. Xác thực thông tin
Yêu cầu tối thiểu 2 thông tin định danh (SĐT đăng ký + Số CCCD hoặc ngày sinh) trước khi cung cấp số dư hoặc trạng thái hồ sơ.`,
    folderId: 'f-cskh',
    folderPath: 'Kịch bản CSKH',
    articleType: 'Kịch bản mẫu',
    tags: ['CSKH', 'Kịch bản', 'Đa kênh'],
    importance: 'Trung bình',
    status: 'approved',
    isExpired: false,
    author: 'Lê Nhật',
    authorInitials: 'LN',
    createdAt: '16/10/2026 14:43:32',
    updatedBy: 'Lê Nhật',
    updatedAt: '20/10/2026 09:15:10',
    approvedAt: '17/10/2026 08:30:00',
    approver: 'Nguyễn Văn',
    bookmarked: true,
    isRecent: true,
    attachments: [],
    versions: [],
  },
  {
    id: 'kb-4',
    code: 'THE-TD-019',
    title: 'Khách hàng bức xúc do thẻ bị khóa, không thể giao dịch thanh toán',
    shortDescription: 'Hướng dẫn tiếp nhận, kiểm tra lý do khóa thẻ (nghi ngờ gian lận / quá hạn thanh toán) và mở khóa khẩn cấp.',
    content: `1. Trấn an khách hàng
Lắng nghe và đồng cảm với sự bất tiện của khách hàng trước khi kiểm tra hệ thống.

2. Kiểm tra mã trạng thái thẻ trên CMS
- Mã 05: Khóa tạm thời do nhập sai PIN 3 lần -> Hướng dẫn mở khóa qua App hoặc xác thực OTP.
- Mã 41/43: Khóa nghi ngờ giao dịch bất thường -> Chuyển bộ phận Giám sát rủi ro xác nhận.`,
    folderId: 'f-the-tin-dung',
    folderPath: 'Sản phẩm Thẻ & Ngân hàng số / Thẻ tín dụng',
    articleType: 'Xử lý vấn đề',
    tags: ['Thẻ tín dụng', 'Khóa thẻ', 'Khẩn cấp'],
    importance: 'Cao',
    status: 'pending',
    isExpired: false,
    author: 'Nguyễn Văn',
    authorInitials: 'NV',
    createdAt: '20/11/2026 16:40:27',
    updatedBy: 'Nguyễn Văn',
    updatedAt: '20/11/2026 16:40:27',
    submittedAt: '20/11/2026 16:40:27',
    bookmarked: false,
    attachments: [],
    versions: [],
  },
  {
    id: 'kb-5',
    code: 'QD-BM-003',
    title: 'Quy định bảo mật thông tin khách hàng khi xử lý Email & Fanpage',
    shortDescription: 'Các nguyên tắc che thông tin nhạy cảm (CCCD, số thẻ, OTP) khi phản hồi công khai.',
    content: `Tuyệt đối không hiển thị đầy đủ số thẻ, số tài khoản, số CCCD hoặc mã OTP trên bình luận công khai Fanpage.
Mọi trao đổi liên quan đến dữ liệu định danh phải chuyển sang tin nhắn riêng (Inbox) hoặc kênh Email đã xác thực.`,
    folderId: 'f-quy-dinh',
    folderPath: 'Quy định & Chính sách',
    articleType: 'Quy định nghiệp vụ',
    tags: ['Bảo mật', 'Fanpage', 'Email'],
    importance: 'Cao',
    status: 'rejected',
    isExpired: false,
    author: 'Nguyễn Văn',
    authorInitials: 'NV',
    createdAt: '20/11/2026 14:20:28',
    updatedBy: 'Nguyễn Văn',
    updatedAt: '20/11/2026 16:45:43',
    submittedAt: '20/11/2026 14:20:28',
    approvedAt: '20/11/2026 16:45:43',
    approver: 'Trần Minh',
    rejectReason: 'Cần bổ sung phụ lục ví dụ che số thẻ theo chuẩn PCI-DSS.',
    bookmarked: false,
    attachments: [],
    versions: [],
  },
  {
    id: 'kb-6',
    code: 'QD-CU-001',
    title: 'Chính sách hoàn phí thường niên thẻ tín dụng năm 2025 (Hết hiệu lực)',
    shortDescription: 'Chính sách áp dụng cho năm tài chính 2025, đã được thay thế bởi chính sách 2026.',
    content: 'Tài liệu lưu trữ tham khảo cho các giao dịch phát sinh trước ngày 01/01/2026.',
    folderId: 'f-the-tin-dung',
    folderPath: 'Sản phẩm Thẻ & Ngân hàng số / Thẻ tín dụng',
    articleType: 'Quy định nghiệp vụ',
    tags: ['Thẻ tín dụng', 'Hoàn phí'],
    importance: 'Thấp',
    status: 'approved',
    isExpired: true,
    expiredDateText: 'Đã hết hạn vào 01/01/2026',
    author: 'Lê Nhật',
    authorInitials: 'LN',
    createdAt: '15/01/2025 08:30:00',
    updatedBy: 'Lê Nhật',
    updatedAt: '01/01/2026 00:00:00',
    approvedAt: '16/01/2025 09:00:00',
    approver: 'Trần Minh',
    bookmarked: false,
    attachments: [],
    versions: [],
  },
  {
    id: 'kb-7',
    code: 'DRAFT-001',
    title: 'Dự thảo hướng dẫn tích hợp trợ lý AI gợi ý câu trả lời nhanh',
    shortDescription: 'Bản nháp nội bộ về cách sử dụng gợi ý AI trong khung soạn thảo Chat và Email.',
    content: 'Đang hoàn thiện nội dung hướng dẫn chi tiết cho ca trực.',
    folderId: 'f-cskh',
    folderPath: 'Kịch bản CSKH',
    articleType: 'Kịch bản mẫu',
    tags: ['AI', 'Đa kênh'],
    importance: 'Trung bình',
    status: 'draft',
    isExpired: false,
    author: 'Nguyễn Văn',
    authorInitials: 'NV',
    createdAt: '21/11/2026 09:10:00',
    updatedBy: 'Nguyễn Văn',
    updatedAt: '21/11/2026 09:10:00',
    bookmarked: false,
    attachments: [],
    versions: [],
  },
];

export const INITIAL_KB_COMMENTS: KbComment[] = [
  {
    id: 'kbc-1',
    articleId: 'kb-1',
    articleTitle: 'Quy trình xử lý khiếu nại cước dịch vụ - Phiên bản cập nhật 2026',
    folderName: 'Khiếu nại cước dịch vụ',
    articleAuthor: 'Trần Minh',
    content: 'Mục 3 khiếu nại trên 1.000.000đ có cần đính kèm biên bản ghi âm cuộc gọi không ạ?',
    commenter: 'Lê Nhật',
    commenterInitials: 'LN',
    status: 'pending',
    createdAt: '20/11/2026 10:51:26',
    totalArticleComments: 3,
  },
  {
    id: 'kbc-2',
    articleId: 'kb-1',
    articleTitle: 'Quy trình xử lý khiếu nại cước dịch vụ - Phiên bản cập nhật 2026',
    folderName: 'Khiếu nại cước dịch vụ',
    articleAuthor: 'Trần Minh',
    content: 'Có nhé, đính kèm file ghi âm vào ticket UCX trước khi chuyển cấp trưởng ca.',
    parentContent: 'Mục 3 khiếu nại trên 1.000.000đ có cần đính kèm biên bản ghi âm cuộc gọi không ạ?',
    commenter: 'Nguyễn Văn',
    commenterInitials: 'NV',
    status: 'resolved',
    handler: 'Trần Minh',
    createdAt: '20/11/2026 11:05:12',
    totalArticleComments: 3,
  },
  {
    id: 'kbc-3',
    articleId: 'kb-2',
    articleTitle: 'Hướng dẫn xử lý giao dịch chuyển tiền bị trừ tiền nhưng người nhận chưa nhận được',
    folderName: 'Giao dịch & Chuyển khoản',
    articleAuthor: 'Nguyễn Văn',
    content: 'Đã cập nhật lại biểu mẫu tra soát Napas mới nhất theo thông báo ngày 18/11.',
    commenter: 'Trần Minh',
    commenterInitials: 'TM',
    status: 'resolved',
    handler: 'Nguyễn Văn',
    createdAt: '19/11/2026 15:39:18',
    totalArticleComments: 1,
  },
  {
    id: 'kbc-4',
    articleId: 'kb-3',
    articleTitle: 'Kịch bản chào hỏi & xác thực khách hàng đa kênh',
    folderName: 'Kịch bản CSKH',
    articleAuthor: 'Lê Nhật',
    content: 'Khách hàng gọi từ số lạ không trùng số đăng ký thì xác thực thêm bước nào?',
    commenter: 'Nguyễn Văn',
    commenterInitials: 'NV',
    status: 'resolved',
    handler: 'Lê Nhật',
    createdAt: '13/11/2026 16:38:45',
    totalArticleComments: 2,
  },
];

export const INITIAL_KB_NOTIFICATIONS: KbNotification[] = [
  {
    id: 'kbn-1',
    message: 'Nguyễn Văn đã tạo bài viết mới Khách hàng bức xúc do thẻ bị khóa, không thể giao dịch chờ phê duyệt',
    timestamp: '20/11/2026 16:40',
    isRead: false,
    targetTab: 'approval',
    articleId: 'kb-4',
  },
  {
    id: 'kbn-2',
    message: 'Lê Nhật đã bình luận trong bài viết Quy trình xử lý khiếu nại cước dịch vụ - Phiên bản cập nhật 2026',
    timestamp: '20/11/2026 10:51',
    isRead: false,
    targetTab: 'library',
    articleId: 'kb-1',
  },
  {
    id: 'kbn-3',
    message: 'Trần Minh đã phê duyệt bài viết Hướng dẫn xử lý giao dịch chuyển tiền bị trừ tiền',
    timestamp: '22/10/2026 10:05',
    isRead: true,
    targetTab: 'library',
    articleId: 'kb-2',
  },
];

export const INITIAL_ARTICLE_TYPES: KbConfigItem[] = [
  { id: 'at-1', name: 'Quy trình nghiệp vụ', description: 'Tài liệu hướng dẫn quy trình chuẩn hóa toàn trung tâm' },
  { id: 'at-2', name: 'Xử lý vấn đề', description: 'Hướng dẫn xử lý sự cố và khiếu nại phát sinh' },
  { id: 'at-3', name: 'Kịch bản mẫu', description: 'Mẫu câu giao tiếp chuẩn cho Voice, Chat, Email và Fanpage' },
];

export const INITIAL_TAGS: KbConfigItem[] = [
  { id: 'tag-1', name: 'Khiếu nại', description: 'Bài viết thuộc nhóm tiếp nhận và xử lý khiếu nại' },
  { id: 'tag-2', name: 'Cước dịch vụ', description: 'Liên quan đến cước thuê bao, GTGT, roaming' },
  { id: 'tag-3', name: 'Chuyển tiền', description: 'Nghiệp vụ chuyển khoản nhanh 24/7 và liên ngân hàng' },
  { id: 'tag-4', name: 'Thẻ tín dụng', description: 'Nghiệp vụ phát hành, khóa/mở và hoàn phí thẻ' },
  { id: 'tag-5', name: 'Bảo mật', description: 'Quy định bảo vệ dữ liệu khách hàng' },
  { id: 'tag-6', name: 'CSKH', description: 'Kịch bản chăm sóc khách hàng đa kênh' },
];

export const INITIAL_IMPORTANCE_LEVELS: KbConfigItem[] = [
  { id: 'imp-1', name: 'Cao', description: 'Bắt buộc đọc và nắm vững trước khi vào ca trực' },
  { id: 'imp-2', name: 'Trung bình', description: 'Tài liệu tham khảo nghiệp vụ thường xuyên' },
  { id: 'imp-3', name: 'Thấp', description: 'Tài liệu lưu trữ hoặc tham khảo bổ sung' },
];
