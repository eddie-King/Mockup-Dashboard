export const emailStatusLabels = {
  received: 'Đã tiếp nhận',
  processing: 'Đang xử lý',
  spam: 'Spam',
  processed: 'Đã xử lý',
  error: 'Lỗi',
  approval: 'Chờ duyệt',
  rejected: 'Bị từ chối',
  unreceived: 'Chưa tiếp nhận',
} as const;

export type ManagedEmailStatus = keyof typeof emailStatusLabels;

export const currentEmailAgent = 'ba.tuann';
export const emailAgents = ['ba.tuann', 'minhduc', 'thuphuong'] as const;
export const emailMailboxes = ['cskh@example.com', 'tra-soat@example.com'] as const;

export interface EmailReply {
  from: string;
  to: string;
  cc: string;
  subject: string;
  body: string;
  attachments: string[];
  sentAt?: string;
}

export interface ManagedEmail {
  id: string;
  from: string;
  to: string;
  cc: string;
  subject: string;
  body: string;
  attachments?: string[];
  sentAt: string;
  status: ManagedEmailStatus;
  statusBeforeSpam?: Exclude<ManagedEmailStatus, 'spam'>;
  agent: string;
  priority: string;
  interactionId?: string;
  customerId?: string;
  ticket?: { subject: string; description: string };
  reply?: EmailReply;
  reviewer?: string;
  submittedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

const examples = [
  ['Yêu cầu sao kê', 'Tôi muốn nhận sao kê tài khoản tháng 11.'],
  ['Cập nhật địa chỉ', 'Tôi muốn đổi địa chỉ liên hệ.'],
  ['Hỏi phí chuyển khoản', 'Vui lòng cho tôi biết mức phí chuyển khoản.'],
  ['Hỗ trợ đăng nhập', 'Tôi cần hỗ trợ đăng nhập vào ứng dụng.'],
  ['Tra cứu giao dịch', 'Nhờ kiểm tra giúp tôi trạng thái giao dịch hôm qua.'],
  ['Đổi số điện thoại', 'Tôi muốn cập nhật số điện thoại liên hệ.'],
  ['Yêu cầu cấp lại thẻ', 'Tôi cần cấp lại thẻ ngân hàng.'],
  ['Đăng ký thông báo', 'Tôi muốn nhận thông báo biến động số dư.'],
  ['Hỏi giờ giao dịch', 'Chi nhánh mở cửa lúc mấy giờ?'],
  ['Cập nhật hồ sơ', 'Tôi muốn bổ sung thông tin cá nhân.'],
];

const spamExamples = [
  ['Ưu đãi trong tháng', 'Xem thông tin chương trình ưu đãi.'],
  ['Thư mời đăng ký', 'Mời bạn đăng ký nhận bản tin.'],
  ['Khảo sát dịch vụ', 'Mời bạn tham gia khảo sát.'],
  ['Thông báo khuyến mãi', 'Chương trình ưu đãi cuối tuần.'],
];

export const emailFolders: { status: ManagedEmailStatus; count: number }[] = [
  { status: 'received', count: 30 },
  { status: 'processing', count: 46 },
  { status: 'spam', count: 4 },
  { status: 'processed', count: 30 },
  { status: 'error', count: 1 },
  { status: 'approval', count: 2 },
  { status: 'rejected', count: 2 },
];

export const initialManagedEmails: ManagedEmail[] = [
  ...emailFolders,
  { status: 'unreceived' as const, count: 3 },
].flatMap(({ status, count }, folderIndex) => Array.from({ length: count }, (_, index) => {
  const isSpam = status === 'spam';
  const [subject, preview] = isSpam ? spamExamples[index] : examples[(index + folderIndex) % examples.length];
  const day = String(20 - index % 20).padStart(2, '0');
  const month = index < 20 ? '11' : index < 40 ? '10' : '09';
  const sentAt = `2026-${month}-${day}T${index % 2 ? '14:30' : '09:15'}:11`;
  const reviewed = status === 'processed' || status === 'rejected';
  const submitted = status === 'approval' || reviewed;
  return {
    id: `${status}-${index + 1}`,
    from: `${isSpam ? 'promo' : 'customer'}${String(folderIndex * 50 + index + 1).padStart(2, '0')}@example.com`,
    to: emailMailboxes[index % emailMailboxes.length],
    cc: '',
    subject,
    body: `${preview}\n\n${isSpam ? 'Vui lòng phản hồi nếu bạn quan tâm.' : 'Mong nhận được hỗ trợ. Cảm ơn anh/chị.'}`,
    sentAt,
    interactionId: submitted || status === 'processing' ? `EM-${status}-${index + 1}` : undefined,
    status,
    statusBeforeSpam: isSpam ? 'received' : undefined,
    attachments: status === 'unreceived' && index === 0 ? ['yeu-cau-khach-hang.txt'] : undefined,
    agent: status === 'unreceived' ? '' : currentEmailAgent,
    priority: index % 7 === 0 ? 'Cao' : 'Không có',
    reviewer: submitted ? ['Mai Anh', 'Minh Khang', 'Thu Hà'][index % 3] : undefined,
    submittedAt: submitted ? `${sentAt.slice(0, 10)}T15:20:00` : undefined,
    reviewedAt: reviewed ? `${sentAt.slice(0, 10)}T16:00:00` : undefined,
    rejectionReason: status === 'rejected' ? ['Cần bổ sung thông tin.', 'Vui lòng kiểm tra nội dung.'][index % 2] : undefined,
    reply: submitted ? {
      from: emailMailboxes[index % emailMailboxes.length],
      to: `customer${String(folderIndex * 50 + index + 1).padStart(2, '0')}@example.com`,
      cc: '',
      subject: `RE: ${subject} (EM-${status}-${index + 1})`,
      body: 'Kính chào anh/chị,\n\nChúng tôi đã kiểm tra yêu cầu và sẽ hỗ trợ anh/chị theo thông tin đã trao đổi.\n\nTrân trọng.',
      attachments: [],
      sentAt: status === 'processed' ? `${sentAt.slice(0, 10)}T16:00:00` : undefined,
    } : undefined,
  };
}));

initialManagedEmails.push(
  { ...initialManagedEmails[0], id: 'team-received-1', agent: 'minhduc', from: 'team.customer@example.com' },
  { ...initialManagedEmails[30], id: 'team-processing-1', interactionId: 'EM-team-processing-1', agent: 'thuphuong', from: 'support.customer@example.com' },
);

export const initialEmailCustomers = [
  { id: '00192844', from: 'customer01@example.com', name: 'Trần Khánh Linh', phone: '0912 884 510', birth: '19/03/1999', identity: '0011••••8827' },
  { id: '00881209', from: 'customer351@example.com', name: 'Nguyễn Minh Khang', phone: '0914 208 152', birth: '04/06/1991', identity: '0010••••9081' },
];
export type EmailCustomer = typeof initialEmailCustomers[number];
