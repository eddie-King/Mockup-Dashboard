export type QaChannel = 'Điện thoại' | 'Chat' | 'Email' | 'Gọi lại' | 'App to call';
export type QaEvalStatus = 'Chưa phân công' | 'Đã phân công' | 'Nháp' | 'Chờ duyệt' | 'Đã chấm' | 'Chấm lại';
export type QaResult = 'Đạt' | 'Không đạt' | 'Rất tệ';
export type QaDirection = 'Inbound (IB)' | 'Outbound (OB)';
export type QaCriterionType = 'Điểm trừ' | 'Điểm cộng';
export type QaDeductMode = 'Trừ cố định' | 'Trừ trong khoảng';

export interface QaCriterion {
  id: string;
  name: string;
  type: QaCriterionType;
  deductMode?: QaDeductMode;
  fixedDeduct?: number;
  minScore?: number;
  maxScore?: number;
  required: boolean;
  hasTraining: boolean;
  trainingContent?: string;
  createdAt?: string;
}

export interface QaCriterionGroup {
  id: string;
  name: string;
  criteria: QaCriterion[];
}

export interface QaScoringForm {
  id: string;
  name: string;
  status: 'Đang áp dụng' | 'Nháp';
  passScore: number;
  veryBadThreshold?: number;
  direction: QaDirection;
  channel: QaChannel | '';
  description: string;
  createdAt: string;
  groups: QaCriterionGroup[];
}

export interface QaNote {
  id: string;
  timeSec?: number;
  content: string;
  author: string;
  createdAt: string;
}

export interface QaDiscussionItem {
  id: string;
  username: string;
  roleLabel: string;
  createdAt: string;
  content: string;
}

export interface QaCriterionScore {
  criterionId: string;
  criterionName: string;
  type: QaCriterionType;
  violated?: boolean;
  deductLabel?: string;
  score: number;
}

export interface QaScoringAttempt {
  attempt: number;
  scoredAt: string;
  scorer: string;
  formId: string;
  formName: string;
  result: QaResult;
  score: number;
  approvalResult?: 'Đã duyệt' | 'Từ chối';
  rejectReason?: string;
  generalComment: string;
  items: QaCriterionScore[];
}

export interface QaInteraction {
  id: string;
  direction: 'IB' | 'OB';
  channel: QaChannel;
  code: string; // Mã tương tác (IB) or UCID (OB)
  date: string;
  senderOrPhone: string;
  durationSec?: number;
  durationLabel?: string;
  agent: string;
  agentUsername: string;
  agentUnit: string;
  workcode?: string;
  emailSubject?: string;
  mailbox?: string;
  // Outbound fields
  campaign?: string;
  customerName?: string;
  callStatus?: string;
  callResult?: string;
  callReason?: string;
  callAttempt?: number;
  isCallback?: 'Có' | 'Không';
  // QA evaluation fields
  evalStatus: QaEvalStatus;
  result?: QaResult;
  score?: number;
  scoredAt?: string;
  hasRebuttal: boolean;
  qaAssignee?: string;
  qaUnit?: string;
  assignedBy?: string;
  assignedAt?: string;
  rejectReason?: string;
  // Detail content
  notes: QaNote[];
  discussions: QaDiscussionItem[];
  history: QaScoringAttempt[];
  draft?: {
    formId: string;
    savedAt: string;
    generalComment: string;
    values: Record<string, { violated: boolean; scoreInput: string }>;
  };
  sampleChat?: { sender: 'customer' | 'agent'; name: string; time: string; text: string }[];
  sampleEmail?: { subject: string; from: string; to: string; time: string; body: string };
}

export interface QaAgentOption {
  username: string;
  unit: string;
  pendingCount: number;
}

export interface QaNotification {
  id: string;
  code: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  interactionId?: string;
}

export const QA_AGENTS: QaAgentOption[] = [
  { username: 'qa.hoa', unit: 'Inbound - QLCL 1', pendingCount: 3 },
  { username: 'qa.nam', unit: 'Inbound - QLCL 1', pendingCount: 2 },
  { username: 'qa.lan', unit: 'Inbound - QLCL 2', pendingCount: 1 },
  { username: 'qa.minh', unit: 'Inbound - QLCL 2', pendingCount: 4 },
  { username: 'qa.thu', unit: 'Inbound - QLCL 3', pendingCount: 2 },
  { username: 'sonlv', unit: 'Outbound - QLCL', pendingCount: 0 },
];

export const INITIAL_SAMPLE_CRITERIA: QaCriterion[] = [
  {
    id: 'sc-1',
    name: 'Chào hỏi đúng kịch bản',
    type: 'Điểm trừ',
    deductMode: 'Trừ cố định',
    fixedDeduct: 5,
    required: true,
    hasTraining: true,
    trainingContent: 'Ôn lại kịch bản chào hỏi và giới thiệu bản thân.',
    createdAt: '30/10/2026 10:06:11',
  },
  {
    id: 'sc-2',
    name: 'Chủ động tư vấn thêm sản phẩm / dịch vụ',
    type: 'Điểm cộng',
    minScore: 0,
    maxScore: 5,
    required: false,
    hasTraining: false,
    createdAt: '30/10/2026 10:06:11',
  },
  {
    id: 'sc-3',
    name: 'Thái độ lịch sự, tôn trọng khách hàng',
    type: 'Điểm trừ',
    deductMode: 'Trừ trong khoảng',
    minScore: 2,
    maxScore: 5,
    required: true,
    hasTraining: true,
    trainingContent: 'Tham gia buổi đào tạo kỹ năng giao tiếp với khách hàng.',
    createdAt: '30/10/2026 10:06:11',
  },
  {
    id: 'sc-4',
    name: 'Xác thực thông tin khách hàng',
    type: 'Điểm trừ',
    deductMode: 'Trừ cố định',
    fixedDeduct: 5,
    required: true,
    hasTraining: false,
    createdAt: '30/10/2026 10:06:11',
  },
  {
    id: 'sc-5',
    name: 'Vi phạm nghiêm trọng (lộ thông tin khách hàng)',
    type: 'Điểm trừ',
    deductMode: 'Trừ cố định',
    fixedDeduct: 100,
    required: false,
    hasTraining: true,
    trainingContent: 'Đào tạo lại quy định bảo mật thông tin khách hàng PCI-DSS.',
    createdAt: '27/11/2026 23:59:34',
  },
];

export const INITIAL_QA_FORMS: QaScoringForm[] = [
  {
    id: 'form-ib-voice',
    name: 'Form chấm điểm thoại',
    status: 'Đang áp dụng',
    passScore: 80,
    veryBadThreshold: 50,
    direction: 'Inbound (IB)',
    channel: 'Điện thoại',
    description: 'Form đánh giá chất lượng cuộc gọi Inbound kênh thoại.',
    createdAt: '30/10/2026 10:06',
    groups: [
      {
        id: 'g-1',
        name: 'Mở đầu cuộc gọi',
        criteria: [
          {
            id: 'c-1',
            name: 'Chào hỏi đúng kịch bản',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 5,
            required: true,
            hasTraining: true,
            trainingContent: 'Ôn lại kịch bản chào hỏi và giới thiệu bản thân.',
          },
          {
            id: 'c-2',
            name: 'Xác thực thông tin khách hàng',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 5,
            required: false,
            hasTraining: false,
          },
        ],
      },
      {
        id: 'g-2',
        name: 'Xử lý yêu cầu',
        criteria: [
          {
            id: 'c-3',
            name: 'Cung cấp thông tin chính xác, đầy đủ',
            type: 'Điểm trừ',
            deductMode: 'Trừ trong khoảng',
            minScore: 3,
            maxScore: 10,
            required: true,
            hasTraining: true,
            trainingContent: 'Đọc lại tài liệu nghiệp vụ sản phẩm.',
          },
          {
            id: 'c-4',
            name: 'Tuân thủ quy trình chuyển tiếp / tạo ticket',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 5,
            required: false,
            hasTraining: false,
          },
          {
            id: 'c-5',
            name: 'Chủ động tư vấn thêm sản phẩm / dịch vụ',
            type: 'Điểm cộng',
            minScore: 0,
            maxScore: 5,
            required: false,
            hasTraining: false,
          },
          {
            id: 'c-6',
            name: 'Vi phạm nghiêm trọng (lộ thông tin khách hàng)',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 100,
            required: false,
            hasTraining: false,
          },
        ],
      },
      {
        id: 'g-3',
        name: 'Thái độ và kết thúc',
        criteria: [
          {
            id: 'c-7',
            name: 'Thái độ lịch sự, tôn trọng khách hàng',
            type: 'Điểm trừ',
            deductMode: 'Trừ trong khoảng',
            minScore: 2,
            maxScore: 5,
            required: true,
            hasTraining: true,
            trainingContent: 'Tham gia buổi đào tạo kỹ năng giao tiếp với khách hàng.',
          },
          {
            id: 'c-8',
            name: 'Kết thúc cuộc gọi chuyên nghiệp',
            type: 'Điểm cộng',
            minScore: 0,
            maxScore: 3,
            required: false,
            hasTraining: false,
          },
        ],
      },
    ],
  },
  {
    id: 'form-ib-chat',
    name: 'Form chấm điểm Chat - Email',
    status: 'Đang áp dụng',
    passScore: 80,
    veryBadThreshold: 50,
    direction: 'Inbound (IB)',
    channel: 'Chat',
    description: 'Áp dụng cho phiên chat đa kênh và phản hồi Email.',
    createdAt: '30/10/2026 10:06',
    groups: [
      {
        id: 'gc-1',
        name: 'Tiếp nhận & Phản hồi',
        criteria: [
          {
            id: 'cc-1',
            name: 'Phản hồi đúng SLA quy định',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 10,
            required: true,
            hasTraining: false,
          },
          {
            id: 'cc-2',
            name: 'Văn phong chuẩn mực, không sai chính tả',
            type: 'Điểm trừ',
            deductMode: 'Trừ trong khoảng',
            minScore: 2,
            maxScore: 8,
            required: true,
            hasTraining: true,
            trainingContent: 'Kiểm tra lại mẫu câu chuẩn trước khi gửi.',
          },
        ],
      },
    ],
  },
  {
    id: 'form-ib-email',
    name: 'Form chấm điểm Email chuẩn',
    status: 'Đang áp dụng',
    passScore: 80,
    veryBadThreshold: 50,
    direction: 'Inbound (IB)',
    channel: 'Email',
    description: 'Form đánh giá chất lượng xử lý Email Inbound.',
    createdAt: '30/10/2026 10:06',
    groups: [
      {
        id: 'ge-1',
        name: 'Cấu trúc & Nội dung Email',
        criteria: [
          {
            id: 'ce-1',
            name: 'Đầy đủ lời chào, chữ ký và thông tin tra soát',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 10,
            required: true,
            hasTraining: false,
          },
        ],
      },
    ],
  },
  {
    id: 'form-ob-call',
    name: 'Form chấm OB - thử nghiệm',
    status: 'Đang áp dụng',
    passScore: 80,
    veryBadThreshold: 50,
    direction: 'Outbound (OB)',
    channel: 'Điện thoại',
    description: 'Form chấm điểm cuộc gọi ra Outbound Collection & Telesale.',
    createdAt: '19/11/2026 21:40',
    groups: [
      {
        id: 'go-1',
        name: 'Tuân thủ kịch bản gọi ra',
        criteria: [
          {
            id: 'co-1',
            name: 'Giới thiệu đúng danh nghĩa Vietcombank',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 10,
            required: true,
            hasTraining: false,
          },
          {
            id: 'co-2',
            name: 'Ghi nhận đúng Action code & Ngày cam kết',
            type: 'Điểm trừ',
            deductMode: 'Trừ cố định',
            fixedDeduct: 15,
            required: true,
            hasTraining: true,
            trainingContent: 'Ôn lại quy trình nhập Action code Collection.',
          },
        ],
      },
    ],
  },
  {
    id: 'form-ob-draft',
    name: 'Form chấm điểm OB',
    status: 'Nháp',
    passScore: 85,
    veryBadThreshold: 55,
    direction: 'Outbound (OB)',
    channel: 'Điện thoại',
    description: 'Dự thảo form chấm điểm Outbound năm 2027.',
    createdAt: '26/11/2026 09:12',
    groups: [],
  },
];

export const INITIAL_QA_INTERACTIONS: QaInteraction[] = [
  // Inbound - Unassigned (tab Tương tác)
  {
    id: 'qa-ib-1',
    direction: 'IB',
    channel: 'Điện thoại',
    code: '26121200010',
    date: '12/12/2026 16:07:41',
    senderOrPhone: '0901 234 560',
    durationSec: 183,
    durationLabel: '03:03',
    agent: 'Lê Nhật Linh',
    agentUsername: 'linhln',
    agentUnit: 'Inbound - VCB_Hà Nội',
    workcode: 'Thẻ > Xử lý nghiệp vụ > Khóa Thẻ',
    evalStatus: 'Chưa phân công',
    hasRebuttal: false,
    notes: [],
    discussions: [],
    history: [],
  },
  {
    id: 'qa-ib-2',
    direction: 'IB',
    channel: 'Chat',
    code: '26121200008',
    date: '12/12/2026 15:39:49',
    senderOrPhone: '8365450357613195451',
    agent: 'Phạm Minh Châu',
    agentUsername: 'chaupm',
    agentUnit: 'Inbound - VCB_Hà Nội',
    workcode: 'Khiếu nại > Khiếu nại dịch vụ',
    evalStatus: 'Chưa phân công',
    hasRebuttal: false,
    notes: [],
    discussions: [],
    history: [],
    sampleChat: [
      {
        sender: 'customer',
        name: '8365450357613195451',
        time: '12/12/2026 15:38:24',
        text: 'Chào bạn, tôi chuyển khoản trên app sáng nay nhưng giao dịch báo lỗi mà tài khoản vẫn bị trừ tiền.',
      },
      {
        sender: 'agent',
        name: 'Phạm Minh Châu',
        time: '12/12/2026 15:39:04',
        text: 'Dạ em chào anh/chị. Anh/chị vui lòng cho em xin họ tên và 4 số cuối tài khoản để em kiểm tra ạ.',
      },
      {
        sender: 'customer',
        name: '8365450357613195451',
        time: '12/12/2026 15:39:44',
        text: 'Nguyễn Văn Nam, 4 số cuối là 1234.',
      },
      {
        sender: 'agent',
        name: 'Phạm Minh Châu',
        time: '12/12/2026 15:41:44',
        text: 'Giao dịch lúc 9:15 sáng nay đang được tạm giữ, số tiền sẽ hoàn về tài khoản của anh trong vòng 24 giờ ạ.',
      },
    ],
  },
  {
    id: 'qa-ib-3',
    direction: 'IB',
    channel: 'Email',
    code: '26121200006',
    date: '12/12/2026 15:13:43',
    senderOrPhone: 'khach.hang5@example.com',
    agent: 'Lê Nhật Linh',
    agentUsername: 'linhln',
    agentUnit: 'Inbound - VCB_TP Hồ Chí Minh',
    workcode: 'Tư vấn > Thông tin sản phẩm',
    mailbox: 'cskh@vietcombank.com.vn',
    emailSubject: 'Yêu cầu tra soát giao dịch chuyển khoản không thành công',
    evalStatus: 'Chưa phân công',
    hasRebuttal: false,
    notes: [],
    discussions: [],
    history: [],
    sampleEmail: {
      subject: 'Yêu cầu tra soát giao dịch chuyển khoản không thành công',
      from: 'khach.hang5@example.com',
      to: 'cskh@vietcombank.com.vn',
      time: '12/12/2026 15:13:43',
      body: `Kính gửi Ngân hàng,

Sáng nay lúc 9:15 tôi thực hiện chuyển khoản 5.000.000 VND trên ứng dụng nhưng giao dịch báo không thành công, trong khi tài khoản của tôi vẫn bị trừ tiền.

Đề nghị Ngân hàng kiểm tra và hoàn tiền giúp tôi. Số tài khoản: ****1234.

Trân trọng,
Nguyễn Văn Nam`,
    },
  },
  // Inbound - Assigned / Evaluated (tab Đánh giá)
  {
    id: 'qa-ib-4',
    direction: 'IB',
    channel: 'Điện thoại',
    code: '26110900005',
    date: '09/11/2026 13:38:02',
    senderOrPhone: '0377377955',
    durationSec: 75,
    durationLabel: '01:15',
    agent: 'Lê Nhật Linh',
    agentUsername: 'linhln',
    agentUnit: 'Inbound - VCB_Hà Nội',
    workcode: 'Thẻ > Xử lý nghiệp vụ > Mở khóa Thẻ',
    evalStatus: 'Đã phân công',
    hasRebuttal: false,
    qaAssignee: 'ba.tuann',
    qaUnit: 'Inbound - QLCL 1',
    assignedBy: 'sup.nga',
    assignedAt: '15/11/2026 21:18:52',
    notes: [
      {
        id: 'n-1',
        timeSec: 5,
        content: 'Agent nói hơi nhỏ ở đoạn đầu',
        author: 'ba.tuann',
        createdAt: '14/11/2026 13:24:45',
      },
    ],
    discussions: [],
    history: [],
  },
  {
    id: 'qa-ib-5',
    direction: 'IB',
    channel: 'Điện thoại',
    code: '26121200011',
    date: '12/12/2026 16:07:41',
    senderOrPhone: '0901 234 560',
    durationSec: 183,
    agent: 'Lê Nhật Linh',
    agentUsername: 'linhln',
    agentUnit: 'Inbound - VCB_Hà Nội',
    workcode: 'Thẻ > Xử lý nghiệp vụ > Khóa Thẻ',
    evalStatus: 'Đã chấm',
    result: 'Đạt',
    score: 89,
    scoredAt: '13/12/2026 16:50:11',
    hasRebuttal: true,
    qaAssignee: 'qa.hoa',
    qaUnit: 'Inbound - QLCL 1',
    assignedBy: 'qa.hoa',
    assignedAt: '13/12/2026 10:15:00',
    notes: [
      {
        id: 'n-2',
        timeSec: 12,
        content: 'Chào hỏi hơi vội',
        author: 'qa.hoa',
        createdAt: '13/12/2026 16:45:00',
      },
    ],
    discussions: [
      {
        id: 'd-1',
        username: 'linhln',
        roleLabel: 'Agent',
        createdAt: '15/12/2026 20:10:05',
        content: 'Đề nghị QM xem lại tiêu chí Chào hỏi đúng kịch bản.',
      },
      {
        id: 'd-2',
        username: 'qa.hoa',
        roleLabel: 'QM',
        createdAt: '15/12/2026 20:32:18',
        content: 'Đã nghe lại cuộc gọi, QM giữ nguyên kết quả chấm.',
      },
    ],
    history: [
      {
        attempt: 1,
        scoredAt: '13/12/2026 16:50:11',
        scorer: 'qa.hoa',
        formId: 'form-ib-voice',
        formName: 'Form chấm điểm thoại',
        result: 'Đạt',
        score: 89,
        generalComment: 'Agent chào chưa đúng kịch bản và chưa xác thực thông tin khách hàng theo quy trình.',
        items: [
          { criterionId: 'c-1', criterionName: 'Chào hỏi đúng kịch bản', type: 'Điểm trừ', deductLabel: 'Vi phạm (−5)', score: 5 },
          { criterionId: 'c-2', criterionName: 'Xác thực thông tin khách hàng', type: 'Điểm trừ', deductLabel: 'Vi phạm (−5)', score: 5 },
          { criterionId: 'c-3', criterionName: 'Cung cấp thông tin chính xác, đầy đủ', type: 'Điểm trừ', deductLabel: 'Vi phạm', score: 6 },
          { criterionId: 'c-5', criterionName: 'Chủ động tư vấn thêm sản phẩm / dịch vụ', type: 'Điểm cộng', score: 3 },
          { criterionId: 'c-8', criterionName: 'Kết thúc cuộc gọi chuyên nghiệp', type: 'Điểm cộng', score: 2 },
        ],
      },
    ],
  },
  {
    id: 'qa-ib-6',
    direction: 'IB',
    channel: 'Chat',
    code: '26121200012',
    date: '12/12/2026 15:39:49',
    senderOrPhone: '8365450357613195452',
    agent: 'Nguyễn Thu Hà',
    agentUsername: 'hant',
    agentUnit: 'Inbound - VCB_Hà Nội',
    workcode: 'Tra soát > Tra soát giao dịch',
    evalStatus: 'Chờ duyệt',
    result: 'Rất tệ',
    score: 0,
    scoredAt: '13/12/2026 16:52:11',
    hasRebuttal: false,
    qaAssignee: 'qa.lan',
    qaUnit: 'Inbound - QLCL 2',
    assignedBy: 'qa.lan',
    assignedAt: '13/12/2026 11:00:00',
    notes: [],
    discussions: [],
    sampleChat: [
      {
        sender: 'customer',
        name: '8365450357613195452',
        time: '12/12/2026 15:39:00',
        text: 'Em ơi kiểm tra giúp chị số thẻ 4123********8899 sao không quẹt được?',
      },
      {
        sender: 'agent',
        name: 'Nguyễn Thu Hà',
        time: '12/12/2026 15:39:49',
        text: 'Dạ thẻ 4123556677888899 của chị đang bị khóa do nhập sai PIN ạ.',
      },
    ],
    history: [
      {
        attempt: 1,
        scoredAt: '13/12/2026 16:52:11',
        scorer: 'qa.lan',
        formId: 'form-ib-chat',
        formName: 'Form chấm điểm Chat - Email',
        result: 'Rất tệ',
        score: 0,
        generalComment: 'Agent đọc đầy đủ số thẻ khách hàng qua kênh chat, vi phạm nghiêm trọng bảo mật.',
        items: [
          { criterionId: 'c-6', criterionName: 'Vi phạm nghiêm trọng (lộ thông tin khách hàng)', type: 'Điểm trừ', deductLabel: 'Vi phạm (−100)', score: 100 },
        ],
      },
    ],
  },
  // Outbound - Unassigned (tab Cuộc gọi)
  {
    id: 'qa-ob-1',
    direction: 'OB',
    channel: 'Điện thoại',
    code: 'cc1ftistg-6510eb9845e7cbb5',
    date: '15/11/2026 16:17:17',
    campaign: 'Pro01 Hien',
    senderOrPhone: '0335701426',
    customerName: 'Nguyễn Minh Anh 05',
    agent: 'Nguyễn Mai Hiên',
    agentUsername: 'hiennm',
    agentUnit: 'Outbound - VCC Miền Nam',
    durationSec: 91,
    durationLabel: '00:01:31',
    callStatus: 'Connected',
    callResult: 'Hứa thanh toán',
    callReason: 'KH hứa trả nợ kỳ này',
    callAttempt: 1,
    isCallback: 'Không',
    evalStatus: 'Chưa phân công',
    hasRebuttal: false,
    notes: [],
    discussions: [],
    history: [],
  },
  {
    id: 'qa-ob-2',
    direction: 'OB',
    channel: 'Điện thoại',
    code: 'cc1ftistg-1df7b7d47c200051',
    date: '15/11/2026 15:50:48',
    campaign: 'Collection_NhacNo_The',
    senderOrPhone: '0971438892',
    customerName: 'Nguyễn Minh Anh 50',
    agent: 'Nguyễn Mai Hiên',
    agentUsername: 'hiennm',
    agentUnit: 'Outbound - VCC Miền Nam',
    durationSec: 206,
    durationLabel: '00:03:26',
    callStatus: 'Connected',
    callResult: 'Hẹn gọi lại',
    callReason: 'Khách hàng bận cần gọi lại',
    callAttempt: 2,
    isCallback: 'Có',
    evalStatus: 'Chưa phân công',
    hasRebuttal: false,
    notes: [],
    discussions: [],
    history: [],
  },
  // Outbound - Assigned (tab Đánh giá)
  {
    id: 'qa-ob-3',
    direction: 'OB',
    channel: 'Điện thoại',
    code: 'cc1ftistg-40ead10eaebf4f18',
    date: '05/11/2026 17:19:31',
    campaign: 'Test cd CIF (202412090099)',
    senderOrPhone: '0963945132',
    customerName: 'Thùy 2',
    agent: 'Lê Lệ Thắm',
    agentUsername: 'tham.5898',
    agentUnit: 'Outbound - VCC Miền Nam',
    durationSec: 19,
    durationLabel: '00:00:19',
    callStatus: 'Tham',
    callResult: 'Không nghe máy',
    callReason: 'Khách hàng bận cần gọi lại',
    callAttempt: 1,
    isCallback: 'Không',
    evalStatus: 'Đã phân công',
    hasRebuttal: false,
    qaAssignee: 'ba.tuann',
    qaUnit: 'Outbound - QLCL',
    assignedBy: 'sonlv',
    assignedAt: '16/11/2026 09:00:00',
    notes: [],
    discussions: [],
    history: [],
  },
  {
    id: 'qa-ob-4',
    direction: 'OB',
    channel: 'Điện thoại',
    code: 'cc1ftistg-953fc447b1e5c44f',
    date: '15/11/2026 16:13:02',
    campaign: 'Pro02 Nhắc nợ',
    senderOrPhone: '0971438892',
    customerName: 'Trần Quang Minh',
    agent: 'Nguyễn Mai Hiên',
    agentUsername: 'hiennm',
    agentUnit: 'Outbound - VCC Miền Nam',
    durationSec: 148,
    durationLabel: '00:02:28',
    callStatus: 'Connected',
    callResult: 'Đồng ý thanh toán',
    callAttempt: 1,
    isCallback: 'Không',
    evalStatus: 'Đã chấm',
    result: 'Đạt',
    score: 92,
    scoredAt: '26/11/2026 09:13:03',
    hasRebuttal: true,
    qaAssignee: 'qa.minh',
    qaUnit: 'Outbound - QLCL',
    assignedBy: 'sonlv',
    assignedAt: '25/11/2026 14:20:00',
    notes: [],
    discussions: [
      {
        id: 'd-ob-1',
        username: 'hiennm',
        roleLabel: 'Agent',
        createdAt: '26/11/2026 10:00:00',
        content: 'Cảm ơn QM đã đánh giá chi tiết.',
      },
    ],
    history: [
      {
        attempt: 1,
        scoredAt: '26/11/2026 09:13:03',
        scorer: 'qa.minh',
        formId: 'form-ob-call',
        formName: 'Form chấm OB - thử nghiệm',
        result: 'Đạt',
        score: 92,
        generalComment: 'Cuộc gọi tốt, tuân thủ kịch bản.',
        items: [
          { criterionId: 'co-1', criterionName: 'Giới thiệu đúng danh nghĩa Vietcombank', type: 'Điểm trừ', deductLabel: 'Không vi phạm', score: 0 },
          { criterionId: 'co-2', criterionName: 'Ghi nhận đúng Action code & Ngày cam kết', type: 'Điểm trừ', deductLabel: 'Không vi phạm', score: 0 },
        ],
      },
    ],
  },
];

export const INITIAL_QA_NOTIFICATIONS: QaNotification[] = [
  {
    id: 'qan-1',
    code: 'Noti_04',
    title: 'Cảnh báo tương tác cần duyệt kết quả',
    message: 'qa.lan đã chấm tương tác 26121200012 với kết quả Rất tệ (0 điểm) đang chờ duyệt.',
    timestamp: '13/12/2026 16:52',
    isRead: false,
    interactionId: 'qa-ib-6',
  },
  {
    id: 'qan-2',
    code: 'Noti_02',
    title: 'Cảnh báo tương tác có phản biện mới',
    message: 'linhln (Agent) đã gửi phản biện mới trong tương tác 26121200011.',
    timestamp: '15/12/2026 20:10',
    isRead: false,
    interactionId: 'qa-ib-5',
  },
  {
    id: 'qan-3',
    code: 'Noti_01',
    title: 'Cảnh báo phân công chấm điểm lại',
    message: 'sup.nga đã phân công tương tác 26110900005 cho bạn (ba.tuann).',
    timestamp: '15/11/2026 21:18',
    isRead: true,
    interactionId: 'qa-ib-4',
  },
];
