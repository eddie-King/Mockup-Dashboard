export type UcxAttentionTabKey =
  | 'digibank'
  | 'credit'
  | 'international'
  | 'domestic'
  | 'digibiz';

export interface UcxAttentionProductDef {
  key: UcxAttentionTabKey;
  name: string;
  columns: readonly string[];
}

export const UCX_ATTENTION_PRODUCTS: readonly UcxAttentionProductDef[] = [
  {
    key: 'digibank',
    name: 'Digibank',
    columns: [
      'Thời gian giao dịch',
      'Tên giao dịch',
      'Loại giao dịch',
      'Số TK/số thẻ trích nợ',
      'Tài khoản ghi có',
      'Số Trace',
      'Ngân hàng hưởng',
      'Tên người hưởng',
      'Số tiền giao dịch',
      'Phí',
      'Loại tiền',
      'Remark',
      'Trans note',
      'Nội dung',
      'Phương thức nhận OTP',
      'Kênh giao dịch',
      'Teller',
      'Sequence',
      'SĐT Digibank',
      'CIF',
      'Tên CN',
    ],
  },
  {
    key: 'credit',
    name: 'Thẻ tín dụng',
    columns: [
      'Số thẻ',
      'Token thẻ',
      'Ngày giao dịch',
      'Giờ giao dịch',
      'Số tiền giao dịch',
      'Mã ngoại tệ giao dịch',
      'Số tiền hóa đơn',
      'Response Code',
      'Reversal code',
      'Hạn mức thẻ sau giao dịch',
      'Netw Resp',
      'Số cấp phép',
      'Mã ĐVCNT',
      'Tên ĐVCNT',
      'Trace ID',
      'Loại hình ĐVCNT',
    ],
  },
  {
    key: 'international',
    name: 'Thẻ ghi nợ quốc tế',
    columns: [
      'Message type',
      'Số thẻ',
      'Token thẻ',
      'Số tài khoản',
      'Loại giao dịch',
      'Số tiền',
      'Phí',
      'Số trace',
      'Response Code',
      'Máy ATM',
      'Ngày giao dịch',
      'Giờ giao dịch',
      'Số Terminal trace',
      'Số accquire',
      'Tên ĐVCNT',
      'Pcode',
    ],
  },
  {
    key: 'domestic',
    name: 'Thẻ ghi nợ nội địa',
    columns: [
      'Message type',
      'Số thẻ',
      'Token thẻ',
      'Số tài khoản',
      'Loại giao dịch',
      'Số tiền',
      'Phí',
      'Số trace',
      'Response Code',
      'Máy ATM',
      'Ngày giao dịch',
      'Giờ giao dịch',
      'Số Terminal trace',
      'Số accquire',
      'Tên ĐVCNT',
      'Pcode',
    ],
  },
  {
    key: 'digibiz',
    name: 'Digibiz',
    columns: [
      'Thời gian khởi tạo GD',
      'Thời gian phê duyệt GD',
      'Tên giao dịch',
      'Loại giao dịch',
      'Trạng thái GD',
      'Số tiền GD',
      'Loại tiền',
      'TK trích nợ',
      'TK ghi có/Số thẻ ghi có',
      'Tên người hưởng',
      'Ngân hàng hưởng',
      'Remark',
      'Mã truy cập khởi tạo',
      'SĐT khởi tạo',
      'Mã truy cập phê duyệt',
      'Kênh giao dịch',
    ],
  },
] as const;

export function buildUcxAttentionRows(
  key: UcxAttentionTabKey,
  customerCif?: string,
  customerPhone?: string,
  branchName?: string
): Record<string, string>[] {
  const dates = ['18/11/2026', '17/11/2026', '16/11/2026'];
  const times = ['09:21:35', '16:05:02', '11:42:18'];
  const approvalTimes = ['09:24:08', '16:06:55', '11:43:19'];
  const amounts = ['5.000.000', '1.200.000', '350.000'];
  const phone = customerPhone || '0377377955';
  const cif = customerCif || '281020251128952507';
  const branch = branchName || 'VCB Hà Nội';

  return [0, 1, 2].map((index) => {
    const base: Record<string, string> = {
      'Thời gian giao dịch': `${dates[index]} ${times[index]}`,
      'Thời gian khởi tạo GD': `${dates[index]} ${times[index]}`,
      'Thời gian phê duyệt GD': `${dates[index]} ${approvalTimes[index]}`,
      'Ngày giao dịch': dates[index],
      'Giờ giao dịch': times[index],
      'Tên giao dịch': ['Chuyển khoản', 'Thanh toán hóa đơn', 'Tra cứu / rút tiền'][index],
      'Loại giao dịch': ['CK liên ngân hàng', 'Thanh toán', 'Rút tiền'][index],
      'Số TK/số thẻ trích nợ': '0123456789012',
      'Số tài khoản': '0123456789012',
      'TK trích nợ': '0123456789012',
      'Tài khoản ghi có': '0987654321123',
      'TK ghi có/Số thẻ ghi có': '0987654321123',
      'Số Trace': `7854${215630 + index}`,
      'Số trace': `7854${215630 + index}`,
      'Ngân hàng hưởng': ['VCB', 'BIDV', 'VietinBank'][index],
      'Tên người hưởng': ['NGUYEN VAN AN', 'TRAN THI BICH', 'LE HOANG MINH'][index],
      'Số tiền giao dịch': amounts[index],
      'Số tiền GD': amounts[index],
      'Số tiền': amounts[index],
      Phí: index === 0 ? '7.700' : '0',
      'Loại tiền': 'VND',
      'Mã ngoại tệ giao dịch': '704',
      Remark: ['Chuyen tien mua hang', 'Thanh toan hoa don', 'Rut tien ATM'][index],
      'Trans note': ['GD qua Digibank', 'Thanh toan truc tuyen', 'Giao dich the'][index],
      'Nội dung': ['Chuyển tiền liên ngân hàng', 'Thanh toán tiền điện', 'Rút tiền ATM'][index],
      'Phương thức nhận OTP': index === 1 ? 'Smart OTP' : 'SMS OTP',
      'Kênh giao dịch': key === 'digibiz' ? 'VCB Digibiz' : 'VCB Digibank',
      Teller: '-',
      Sequence: `126845${index}`,
      'SĐT Digibank': phone,
      CIF: cif,
      'Tên CN': branch,
      'Số thẻ':
        key === 'domestic'
          ? ['**** **** **** 0917', '**** **** **** 7520', '**** **** **** 5820'][index]
          : ['**** **** **** 4821', '**** **** **** 7500', '**** **** **** 3062'][index],
      'Token thẻ': ['TOK-31024821', 'TOK-31027500', 'TOK-31023062'][index],
      'Số tiền hóa đơn': amounts[index],
      'Response Code': index === 2 ? '05' : '00',
      'Reversal code': '00',
      'Hạn mức thẻ sau giao dịch': ['42.500.000', '40.800.000', '39.200.000'][index],
      'Netw Resp': 'Approved',
      'Số cấp phép': `AP${660012 + index}`,
      'Mã ĐVCNT': `MCC${541100 + index}`,
      'Tên ĐVCNT': ['Siêu thị Hà Nội', 'Cửa hàng tiện lợi', 'Thương mại điện tử'][index],
      'Trace ID': `TRX${912300 + index}`,
      'Loại hình ĐVCNT': ['Bán lẻ', 'Dịch vụ', 'Thương mại điện tử'][index],
      'Message type': index === 2 ? '0420' : '0200',
      'Máy ATM': `ATM-HN-0${index + 1}`,
      'Số Terminal trace': `TM${670010 + index}`,
      'Số accquire': 'VCB-001',
      Pcode: index === 2 ? '010000' : '000000',
      'Trạng thái GD': index === 2 ? 'Chờ duyệt' : 'Thành công',
      'Mã truy cập khởi tạo': `maker0${index + 1}`,
      'SĐT khởi tạo': phone,
      'Mã truy cập phê duyệt': `checker0${index + 1}`,
    };
    return base;
  });
}

export interface UcxIdentityFilterState {
  cif: string;
  phone: string;
  email: string;
  cardToken: string;
  dataType: 'CC/PP/ĐKKD/QĐTL' | 'OL/OC' | 'MST';
  dataValue: string;
  accountType: 'Tất cả' | 'Thanh toán' | 'Tiết kiệm' | 'Vay';
  accountNo: string;
  customerName: string;
  cardBin: string;
  cardLast4: string;
  cardMonth: string;
}

export const EMPTY_UCX_IDENTITY_FILTERS: UcxIdentityFilterState = {
  cif: '',
  phone: '',
  email: '',
  cardToken: '',
  dataType: 'CC/PP/ĐKKD/QĐTL',
  dataValue: '',
  accountType: 'Tất cả',
  accountNo: '',
  customerName: '',
  cardBin: '',
  cardLast4: '',
  cardMonth: '',
};

export type UcxFilterFieldConfig =
  | { key: keyof UcxIdentityFilterState; label: string; type: 'text' | 'month' }
  | { key: keyof UcxIdentityFilterState; label: string; type: 'select'; options: readonly string[] };

export const UCX_IDENTITY_FILTER_FIELDS: readonly UcxFilterFieldConfig[] = [
  { key: 'cif', label: 'CIF', type: 'text' },
  { key: 'phone', label: 'Số điện thoại', type: 'text' },
  { key: 'email', label: 'Email', type: 'text' },
  { key: 'cardToken', label: 'Token thẻ', type: 'text' },
  {
    key: 'dataType',
    label: 'Phân loại dữ liệu tìm kiếm',
    type: 'select',
    options: ['CC/PP/ĐKKD/QĐTL', 'OL/OC', 'MST'],
  },
  { key: 'dataValue', label: 'Số ID', type: 'text' },
  {
    key: 'accountType',
    label: 'Loại tài khoản',
    type: 'select',
    options: ['Tất cả', 'Thanh toán', 'Tiết kiệm', 'Vay'],
  },
  { key: 'accountNo', label: 'Số tài khoản', type: 'text' },
  { key: 'customerName', label: 'Tên Khách hàng', type: 'text' },
  { key: 'cardBin', label: 'Số thẻ (6 số đầu)', type: 'text' },
  { key: 'cardLast4', label: 'Số thẻ (4 số cuối)', type: 'text' },
  { key: 'cardMonth', label: 'Thời gian phát hành/hết hạn thẻ', type: 'month' },
] as const;
