import { useState, type FormEvent, type ReactNode } from 'react';
import { Building2, ChevronDown, ChevronsUpDown, ChevronUp, CreditCard, LockKeyhole, Search, Smartphone, Wallet } from 'lucide-react';
import type { LinkedCustomerProfile } from '../data/chatSessionsData';
import { stripVietnameseAccents } from '../data/menuConfig';
import catalogData from '../data/spdvCatalog.json';
import {
  CommonCardOpsPanel,
  CreditCardResendStatementForm,
  DebitCardOperationsPanel,
  DomesticDebitSection,
  WalletLinkedPanel,
} from './spdv/SpdvCardsPanel';
import {
  AuthMethodsPanel,
  DigibankPanel,
  LegacyDigitalCancelPanel,
  MoneyTransferPanel,
  OtherDigitalPanel,
  SmsBankingPanel,
  VcbRewardsPanel,
} from './spdv/SpdvDigitalPanel';
import { CsatInboundPanel, SmeServicesPanel, SmeStatementPanel } from './spdv/SpdvSmePanel';

const categories = [
  {
    id: 'account',
    label: 'Tài khoản',
    icon: Wallet,
    groups: ['Danh sách tài khoản thanh toán', 'Danh sách tài khoản tiết kiệm', 'Danh sách khoản vay'],
  },
  { id: 'card', label: 'Thẻ', icon: CreditCard, groups: ['Thẻ tín dụng', 'Thẻ ghi nợ quốc tế', 'Thẻ ghi nợ nội địa', 'Liên kết ví', 'Thẻ'] },
  { id: 'digital', label: 'Ngân hàng điện tử', icon: Smartphone, groups: ['Digibank', 'SMS Banking', 'VCB Rewards', 'Phương thức xác thực', 'Ngân hàng điện tử khác', 'Chuyển tiền (IBPS/SWIFT)', 'Ngân hàng điện tử'] },
  { id: 'sme', label: 'SME', icon: Building2, groups: ['Tra cứu dịch vụ SME', 'Tra cứu giao dịch bảng kê SME', 'CSAT Inbound'] },
] as const;

const sampleProducts: Record<string, string[]> = {
  'Thẻ tín dụng': ['Mastercard Platinum', 'Visa Signature', 'Visa Platinum'],
  'Thẻ ghi nợ quốc tế': ['Visa Debit', 'Visa Debit Platinum'],
  'Thẻ ghi nợ nội địa': ['Connect24'],
  'Liên kết ví': ['Apple Pay', 'Google Pay'],
  'Thẻ': ['Mastercard Platinum'],
  'Danh sách tài khoản thanh toán': ['Tài khoản thanh toán VND', 'Tài khoản thanh toán USD'],
  'Danh sách tài khoản tiết kiệm': ['Tiết kiệm trực tuyến 6 tháng', 'Tiết kiệm tại quầy 12 tháng'],
  'Danh sách khoản vay': ['Vay mua nhà'],
  'Digibank': ['VCB Digibank'],
  'SMS Banking': ['SMS Banking'],
  'VCB Rewards': ['VCB Loyalty'],
  'Phương thức xác thực': ['Smart OTP'],
  'Ngân hàng điện tử khác': ['Phone Banking', 'Ví điện tử'],
  'Chuyển tiền (IBPS/SWIFT)': ['IBPS / SWIFT'],
  'Ngân hàng điện tử': ['Internet & Mobile Banking'],
  'Tra cứu dịch vụ SME': ['VCB DigiBiz'],
  'Tra cứu giao dịch bảng kê SME': ['Bảng kê thanh toán'],
  'CSAT Inbound': ['CSAT Inbound'],
};

const sampleAccounts = [
  { number: '9900000000268', oldNumber: '9800000001042' },
  { number: '9900000003624', oldNumber: '9800000002186' },
  { number: '9900000007351', oldNumber: '9800000003084' },
];
const sampleCardNumbers = ['9900000000006842', '9900000000009206', '9900000000007351'];

const sampleLoanGroup = 'Danh sách khoản vay';
const sampleLoanDetails: Record<string, string> = {
  'ma chi nhanh': '001',
  'loan type': 'Vay mua nhà',
  'type description': 'Vay mua nhà trả góp',
  'lai cong don': '3.410.000 VND',
  'ngay rut von dau tien': '18/03/2025',
  'ngay rut von gan nhat': '18/03/2025',
  'ky han': '48 tháng',
  'lai suat (%)': '8,5%',
  'ngay den han lai': '18/11/2026',
  'so tien goc ban dau': '600.000.000 VND',
  'lai suat qua han (%)': '12,75%',
  'tien goc tra/ ky': '12.500.000 VND',
  'so tien goc ky cuoi phai tra': '12.500.000 VND',
};

const groupLabels: Record<string, string> = {
  'Danh sách tài khoản thanh toán': 'Tài khoản thanh toán',
  'Danh sách tài khoản tiết kiệm': 'Tài khoản tiết kiệm',
  'Danh sách khoản vay': 'Khoản vay',
  'Thẻ': 'Tác nghiệp chung',
  'Ngân hàng điện tử': 'Tác nghiệp chung',
  'VCB Rewards': 'VCB Loyalty',
};

const unavailableLabels: Record<string, string> = {
  waiting: 'Chờ API',
  clarify: 'Cần làm rõ',
  inactive: 'Ngừng sử dụng',
};

const fieldClass = 'min-h-8 min-w-0 rounded-lg border border-[#DCE4EB] bg-white px-2.5 py-1.5 text-[12px] text-[#334E63] focus-visible:outline-2 focus-visible:outline-[#D45B27]';
const normalize = (value: string) => stripVietnameseAccents(value.normalize('NFC')).trim();
const tableStatusCodes: Record<string, string> = {
  'hoat dong': '1',
  'dang hold': '1',
  'tam khoa': '2',
  'chua kich hoat': '3',
  'ngung hoat dong': '3',
  'dong': '4',
};

function tableStatusCode(value: string) {
  if (/^[1-4]$/.test(value)) return value;
  return tableStatusCodes[normalize(value)] ?? '—';
}

interface Screen {
  id: number;
  group: string;
  title: string;
  kind: string;
  status: string;
  workcode?: string;
  inputs?: string[];
  actions?: string[];
  fields: { label: string; important?: boolean }[];
}
const catalog: Screen[] = catalogData.filter(screen => screen.id !== 24);
type Product = { id: string; name: string; status: string; currency: string; amount: string; accountNumber: string; oldAccountNumber?: string; cardNumber?: string; rowNumber: number; creditAccountLocked?: boolean };
type CreditCardUpdate = Partial<Pick<Product, 'status' | 'creditAccountLocked'>>;
type ProductColumn = { label: string; value: (product: Product) => string; sortValue?: (product: Product) => string; opensDetails?: boolean; numeric?: boolean };
type LookupField = { label: string; value: string; important?: boolean };
type CardLookupTab = typeof cardLookupTabs[number]['id'];
type SearchValues = Record<string, string>;

const searchLabelAliases: Record<string, string[]> = {
  'tokend the': ['Token thẻ'],
  'thoi gian phat hanh/ het han': ['Ngày phát hành', 'Ngày hết hạn'],
  'thoi gian phat hanh': ['Ngày phát hành'],
  'thoi gian het han': ['Ngày hết hạn'],
  'tu ngay den ngay': ['Từ ngày', 'Đến ngày'],
  'o nhap/loc: thong tin tim kiem: tu ngay den ngay': ['Từ ngày', 'Đến ngày'],
  'cif/dkkd/ma truy cap/sdt sme': ['CIF', 'ĐKKD', 'Mã truy cập', 'SĐT SME'],
  'cif khach hang': ['CIF'],
};

const serviceSearchFields: Record<string, string[]> = {
  Thẻ: ['CIF', 'CMND', 'Token thẻ', 'Số tài khoản', 'Số thẻ', 'Tên chủ thẻ', 'Ngày hết hạn'],
  Digibank: ['CIF', 'CMND/CC', 'Số điện thoại', 'Email'],
  'SMS Banking': ['Số điện thoại', 'CIF'],
  'Ngân hàng điện tử khác': ['CIF', 'CMND', 'Số điện thoại'],
  'Tra cứu dịch vụ SME': ['CIF', 'ĐKKD', 'Mã truy cập', 'SĐT SME'],
};

const historySearchOverrides: Record<number, string[]> = {
  55: ['Từ ngày', 'Đến ngày', 'Loại giao dịch'],
  57: ['CIF', 'Số điện thoại', 'Từ ngày', 'Đến ngày', 'Đối tác', 'Nhà mạng', 'Nguồn', 'Loại tin nhắn'],
};

const serviceSearchOptions = {
  'Đối tác': ['VCB'],
  'Nhà mạng': ['Viettel', 'VinaPhone', 'MobiFone'],
  'Nguồn': ['SMS Banking', 'Digibank'],
  'Loại tin nhắn': ['Biến động số dư', 'OTP'],
  'Loại giao dịch': ['Đăng ký', 'Thay đổi', 'Hủy đăng ký'],
};

const dateSearchFields = ['Từ ngày', 'Đến ngày', 'Ngày phát hành', 'Ngày hết hạn', 'Ngày tạo'];
const sampleIssueDate = '2025-03-18';
const sampleExpiryDate = '2029-03-18';
const sampleActivityDate = '2026-11-09';

function expandSearchLabels(inputs: string[]) {
  return [...new Set(inputs.flatMap(input => searchLabelAliases[normalize(input)] ?? [input]))];
}

function SearchForm({ label, fields, options, onSearch }: {
  label: string; fields: string[]; options: Record<string, string[]>; onSearch: (values: SearchValues) => void;
}) {
  const [from, setFrom] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSearch(Object.fromEntries(fields.map(field => [
      field, String(data.get(field) ?? '').trim(),
    ]).filter(([, value]) => value)));
  };

  return (
    <form aria-label={label} onSubmit={submit} onReset={() => { setFrom(''); onSearch({}); }}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,155px),1fr))] gap-x-3 gap-y-2">
        {fields.map(field => (
          <label key={field} className="grid min-w-0 gap-1 text-[11px] font-semibold text-[#465E70]">
            {field}
            {options[field] ? (
              <select name={field} className={`w-full ${fieldClass}`}>
                <option value="">Tất cả</option>
                {options[field].map(option => <option key={option}>{option}</option>)}
              </select>
            ) : (
              <input name={field} type={dateSearchFields.includes(field) ? 'date' : 'text'}
                min={field === 'Đến ngày' ? from || undefined : undefined}
                onChange={field === 'Từ ngày' ? event => setFrom(event.target.value) : undefined}
                className={`w-full ${fieldClass}`} />
            )}
          </label>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap justify-end gap-2">
        <button type="reset" className="rounded-md border border-[#DCE4EB] px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50">
          Làm mới
        </button>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-[#D45B27] px-2.5 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D]">
          <Search aria-hidden="true" size={13} />
          Tìm kiếm
        </button>
      </div>
    </form>
  );
}

function matchesSearch(criteria: SearchValues, getValue: (field: string) => string, options: Record<string, string[]>) {
  return Object.entries(criteria).every(([field, value]) => {
    const actual = getValue(field);
    if (field === 'Từ ngày') return actual !== '' && actual >= value;
    if (field === 'Đến ngày') return actual !== '' && actual <= value;
    if (dateSearchFields.includes(field) || options[field]) return actual === value;
    const searchText = (text: string) => normalize(text).replace(/[\s•]/g, '');
    const query = searchText(value);
    return query !== '' && searchText(actual).includes(query);
  });
}

const cardLookupTabs = [
  { id: 'card', label: 'Thông tin thẻ' },
  { id: 'status', label: 'Trạng thái và tính năng' },
  { id: 'limits', label: 'Thông số – Hạn mức' },
  { id: 'statements', label: 'Sao kê' },
  { id: 'transactions', label: 'Lịch sử giao dịch' },
  { id: 'operations', label: 'Tác nghiệp' },
] as const;

function LookupTabBar<T extends string | number>({ tabs, active, onChange, label, nested = false }: {
  tabs: readonly { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  nested?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={nested
      ? 'flex flex-wrap gap-1.5 px-3 py-2.5'
      : 'flex flex-wrap gap-x-3 border-b border-[#E2E8EE] bg-[#F8FAFC] px-3'}>
      {tabs.map(tab => (
        <button key={tab.id} type="button" aria-pressed={active === tab.id} onClick={() => onChange(tab.id)}
          className={nested
            ? 'max-w-full break-words rounded-md border border-[#DCE4EB] px-2.5 py-1.5 text-left text-[11.5px] font-medium text-slate-600 hover:border-[#D45B27] aria-pressed:border-[#E9AD8F] aria-pressed:bg-[#FFF5EE] aria-pressed:text-[#A83E17]'
            : 'whitespace-nowrap border-b-2 border-transparent px-0.5 py-2 text-[11.5px] font-semibold text-slate-600 hover:text-[#A83E17] aria-pressed:border-[#D45B27] aria-pressed:text-[#A83E17]'}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function LookupScreenTabs({ label, screens, selected, onChange, showSingle = false }: {
  label: string; screens: Screen[]; selected: number; onChange: (id: number) => void; showSingle?: boolean;
}) {
  if (screens.length === 0 || (screens.length === 1 && !showSingle)) return null;
  return (
    <LookupTabBar
      nested
      label={label}
      active={selected}
      onChange={onChange}
      tabs={screens.map(screen => ({
        id: screen.id,
        label: screen.workcode ? `${screen.title} · ${screen.workcode}` : screen.title,
      }))}
    />
  );
}

function cardFieldGroup(label: string): 'personal' | 'status' | 'limits' | 'card' {
  const key = normalize(label);
  if (/^(cif|ten chu the|email$|dia chi kh|ho ten|ngay sinh|cmnd|cccd)/.test(key)) return 'personal';
  if (/han muc|^hm |^tong hm|lai suat|phi thuong nien/.test(key)) return 'limits';
  if (/trang thai|^xpac|^last xpac|^acct -|trich no|xac thuc|3ds|block code|tac dong cuoi|^user$/.test(key)) return 'status';
  return 'card';
}

function LookupFields({ fields }: { fields: LookupField[] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 @min-[590px]:grid-cols-2">
      {fields.map(({ label, value, important }) => (
        <div key={label} className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 text-[11.5px]">
          <dt className={`break-words text-slate-600 ${important ? 'font-semibold' : ''}`}>{label}</dt>
          <dd className="min-h-7 min-w-0 break-words rounded-md border border-[#E2E8EE] bg-[#F8FAFC] px-2 py-1.5 font-medium text-[#173240]">
            {value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function LookupHistory({ label, columns, rows, emptyMessage }: {
  label: string; columns: readonly string[]; rows: ReactNode[][]; emptyMessage?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#E2E8EE]">
      <table aria-label={label} className="w-full min-w-max text-left text-[11.5px]">
        <thead className="bg-[#F1F5F8] text-slate-600">
          <tr>{columns.map(column => <th key={column} scope="col" className="px-2.5 py-2 font-semibold">{column}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8EE]">
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((value, cell) => {
                const column = columns[cell];
                const isStatus = /^(trang thai|tinh trang|status|teller account status)$/.test(normalize(column));
                return (
                  <td key={column} className="px-2.5 py-2 text-[#173240]" title={isStatus && typeof value === 'string' ? value : undefined}>
                    {isStatus && typeof value === 'string' ? tableStatusCode(value) : value || '—'}
                  </td>
                );
              })}
            </tr>
          ))}
          {rows.length === 0 && emptyMessage && (
            <tr><td colSpan={columns.length} className="px-3 py-4 text-center text-slate-600">{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function getSampleValue(label: string, product: Product, group: string, customer: LinkedCustomerProfile, screen: Screen): string {
  const key = normalize(label);
  if (screen.id === 21 && Object.hasOwn(sampleLoanDetails, key)) return sampleLoanDetails[key];
  if (/^(cif( khach hang)?|ma khach hang|customer number)$/.test(key)) return customer.cif;
  if (/^(ten chu the|ho ten( khach hang| chu the)?|ten khach hang|customer name|ten tai khoan)$/.test(key)) return customer.name;
  if (key === 'email') return customer.email;
  if (/^(sdt|so dien thoai|mobile|phone)/.test(key)) return customer.phone;
  if (/^(chi nhanh|branch name)/.test(key)) return customer.branch;
  if (/^(trang thai|tinh trang)$/.test(key)) return product.status;
  if (/^(loai tien|ma tien te|currency)$/.test(key)) return product.currency;
  if (key === 'so the' || key === 'so the ghi no') return screen.kind === 'list' ? product.id : product.cardNumber ?? product.id;
  if (key === 'ma dich vu' || key === 'so so') return product.id;
  if (/^(so tai khoan( moi| the)?|tai khoan (the( tin dung)?|trich no))$/.test(key)) return product.accountNumber;
  if (screen.id === 38 && key === 'primary acct') return product.accountNumber;
  if (screen.id === 38 && key === 'id number') return customer.identityDocument ?? '';
  if (key === 'so tai khoan cu') return product.oldAccountNumber ?? '';
  if (/^token[d]? the$/.test(key)) return sampleCardToken(product);
  if (key === 'so tham chieu') return product.id;
  if (/^(ten san pham( the)?|san pham( the)?|ten dich vu|goi dich vu)$/.test(key)) return product.name;
  if (/^(loai the|loai tai khoan|loai dich vu|loan type)$/.test(key)) return groupLabels[group] ?? group;
  if (/^(ngay phat hanh|ngay mo( tk)?|ngay dang ky dau tien)$/.test(key)) return '18/03/2025';
  if (/^(ngay het han( the)?|ngay den han( goc)?)$/.test(key)) return '18/03/2029';
  if (/^(so du (hien tai|kha dung)|du no hien tai|han muc tk the|han muc the|so du goc hien tai)$/.test(key)) return product.amount;
  if (/^(ngay gd cuoi|ngay giao dich cuoi)$/.test(key)) return '09/11/2026';
  if (key === 'relation') return 'Chính';
  if (key === 'phong phat hanh the' && (group === 'Thẻ tín dụng' || group === 'Thẻ ghi nợ quốc tế')) return 'Phòng Dịch vụ thẻ';
  if (group === 'Thẻ ghi nợ quốc tế' && screen.kind === 'list' && key === 'tk mac dinh') return product.accountNumber;
  if (group === 'Thẻ ghi nợ quốc tế' && screen.kind === 'list' && key === 'hashcardnumber') return `HASH-MAU-${product.id.slice(-4)}`;
  if (group === 'Thẻ tín dụng') {
    if (key === 'rownum') return String(product.rowNumber);
    if (key === 'rownumonline') return String(100 + product.rowNumber);
  }
  if (key === 'hinh thai the hien tai' || key === 'hinh thai the') return 'Vật lý';
  if (key === 'thuong hieu the' && /mastercard|visa/i.test(product.name)) return product.name.split(' ')[0];
  if (screen.kind === 'history') {
    if (/^(thoi gian giao dich|ngay giao dich|ngay xu ly)$/.test(key)) return '09/11/2026';
    if (/^(ma giao dich|so giao dich|ma giao dich goc)$/.test(key)) return 'GD-MAU-01';
    if (/^(so tien( giao dich)?|tong so tien)$/.test(key)) return '350.000 VND';
  }
  return '';
}

function sampleCardToken(product: Product) {
  return `TOKEN-MAU-${product.id.split(/[ -]/).at(-1)}`;
}

function getSearchValue(field: string, product: Product, customer: LinkedCustomerProfile): string {
  switch (field) {
    case 'CIF': return customer.cif;
    case 'CMND':
    case 'CMND/CC': return customer.customerType === 'KHDN' ? '' : customer.identityDocument ?? '';
    case 'ĐKKD': return customer.customerType === 'KHDN' ? customer.identityDocument ?? '' : '';
    case 'ĐKKD/Passport': return customer.customerType === 'KHDN' ? customer.identityDocument ?? '' : '';
    case 'Tên chủ thẻ': return customer.name;
    case 'Số thẻ':
    case 'Số thẻ ghi nợ':
    case 'Số tham chiếu':
    case 'Mã truy cập': return product.id;
    case 'Số tài khoản':
    case 'Tài khoản trích nợ': return product.accountNumber;
    case 'Token thẻ': return sampleCardToken(product);
    case 'Trạng thái':
    case 'Tình trạng': return product.status;
    case 'Số điện thoại':
    case 'SĐT SME': return customer.phone;
    case 'Email': return customer.email;
    case 'Chi nhánh': return customer.branch;
    case 'Ngày phát hành': return sampleIssueDate;
    case 'Ngày hết hạn': return sampleExpiryDate;
    case 'Ngày tạo':
    case 'Từ ngày':
    case 'Đến ngày': return sampleActivityDate;
    case 'Loại ví': return product.name;
    case 'Người upload': return 'ba.tuann';
    case 'Người xử lý': return 'minhduc';
    case 'Cổng thanh toán': return 'VCB';
    case 'Đối tác': return 'VCB';
    case 'Nhà mạng': return 'Viettel';
    case 'Nguồn': return product.name;
    case 'Loại tin nhắn': return 'Biến động số dư';
    case 'Loại giao dịch': return 'Đăng ký';
    case 'Nhà cung cấp': return product.name;
    case 'Kênh giao dịch': return 'VCB Digibank';
    case 'Mã TTV': return 'TTV-MAU-01';
    default: return '';
  }
}

const historySearchFields = new Set([
  'CIF', 'CMND', 'CMND/CC', 'ĐKKD/Passport', 'Số điện thoại', 'Email', 'Số tài khoản', 'Số thẻ',
  'Số thẻ ghi nợ', 'Tên chủ thẻ', 'Token thẻ', 'Từ ngày', 'Đến ngày', 'Ngày phát hành',
  'Ngày hết hạn', 'Trạng thái', 'Tình trạng', 'Cổng thanh toán', 'Chi nhánh', 'Loại ví',
  'Nhà cung cấp', 'Kênh giao dịch', 'Mã TTV',
]);

function ScreenDetails({ screen, product, group, customer, showHistoryTable = false, showFields = true }: {
  screen: Screen; product: Product; group: string; customer: LinkedCustomerProfile; showHistoryTable?: boolean; showFields?: boolean;
}) {
  const [notice, setNotice] = useState('');
  const [criteria, setCriteria] = useState<SearchValues>({});
  const inputs = screen.inputs ?? [];
  const actions = (screen.actions ?? []).filter(label => !['Làm mới', 'Tìm kiếm', 'Nhấn', 'Lịch sử'].includes(label));
  const searchFields = historySearchOverrides[screen.id] ?? (screen.kind === 'history'
    ? expandSearchLabels(inputs).filter(field => historySearchFields.has(field))
    : []);
  const searchOptions = { ...serviceSearchOptions, 'Trạng thái': [product.status], 'Tình trạng': [product.status], 'Loại ví': [product.name] };
  const hasMatch = matchesSearch(criteria, field => getSearchValue(field, product, customer), searchOptions);
  const showAction = screen.status === 'ready' && (screen.kind === 'operation' || actions.length > 0);
  const action = actions[0] ?? 'Lưu yêu cầu mẫu';
  const actionInputs = inputs.some(input => input.endsWith('*')) ? inputs.filter(input => input.endsWith('*')) : inputs;
  const fields = screen.fields.map(field => ({ ...field, value: getSampleValue(field.label, product, group, customer, screen) }));
  const historyFields = showFields && showHistoryTable && screen.kind === 'history' ? fields.filter(field =>
    /giao dich|cap phep|ngoai te|so tien|ghi chu|thanh toan|dvcnt|tham chieu|phi|trace|thoi gian|tin nhan|tac dong|^diem|hach toan|ngay xu ly|ngay tao/.test(normalize(field.label))
  ) : [];
  const submitAction = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice('Đã ghi nhận thao tác mô phỏng.');
  };

  return (
    <section aria-label={screen.title} className="min-w-0 border-t border-[#E2E8EE] px-3 py-3">
      {screen.status !== 'ready' && (
        <p className="mb-3 rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
          {unavailableLabels[screen.status]}
        </p>
      )}
      {searchFields.length > 0 && (
        <div className="mb-3">
          <SearchForm label={`Tìm kiếm ${screen.title}`} fields={searchFields} options={searchOptions} onSearch={setCriteria} />
        </div>
      )}
      {hasMatch && historyFields.length > 0 && (
        <LookupHistory label={screen.title} columns={historyFields.map(field => field.label)} rows={[historyFields.map(field => field.value)]} />
      )}
      {showFields && (!hasMatch ? (
        <p role="status" className="py-2 text-[12px] text-slate-600">Không có dữ liệu phù hợp.</p>
      ) : fields.length > 0 ? (
        historyFields.length > 0 ? (
          <details className="mt-3">
            <summary className="mb-2 cursor-pointer text-[11.5px] font-semibold text-[#A83E17]">Thông tin bổ sung</summary>
            <LookupFields fields={fields.filter(field => !historyFields.includes(field))} />
          </details>
        ) : <LookupFields fields={fields} />
      ) : (
        <p className="text-[12px] text-slate-600">Chưa có trường hiển thị trong đặc tả.</p>
      ))}
      {showAction && (
        <form onSubmit={submitAction} className="mt-3 rounded-lg border border-[#E2E8EE] p-2.5">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,165px),1fr))] gap-2">
            {(actionInputs.length ? actionInputs : ['Lý do *']).map(input => {
              const label = input.replace(/\*$/, '').trim();
              const key = normalize(label);
              const type = /ngay|expired date/.test(key) ? 'date' : /^thang/.test(key) ? 'month' : 'text';
              return (
                <label key={input} className="grid min-w-0 gap-1 text-[11px] font-semibold text-slate-600">
                  {input}
                  <input className={`w-full ${fieldClass}`} name={label} type={type} required={input.endsWith('*')}
                    defaultValue={type === 'text' ? getSampleValue(label, product, group, customer, screen) : ''}
                    onChange={() => setNotice('')} />
                </label>
              );
            })}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
            <span role="status" className="text-[11px] text-slate-600">{notice}</span>
            <button type="submit" className="rounded-md bg-[#D45B27] px-2.5 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D]">
              {action === 'Lưu yêu cầu mẫu' ? action : `Mô phỏng: ${action}`}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

const creditCardActions = [
  { id: 'lock', label: 'Khóa thẻ tín dụng', available: (product: Product) => product.status === 'Hoạt động', update: { status: 'Tạm khóa' } },
  { id: 'activate', label: 'Kích hoạt thẻ tín dụng', available: (product: Product) => product.status === 'Chưa kích hoạt', update: { status: 'Hoạt động' } },
  { id: 'unlock', label: 'Mở khóa thẻ tín dụng', available: (product: Product) => product.status === 'Tạm khóa', update: { status: 'Hoạt động' } },
  { id: 'unlock-account', label: 'Mở khóa tài khoản thẻ tín dụng', available: (product: Product) => product.creditAccountLocked === true, update: { creditAccountLocked: false } },
] as const;

function CreditCardActions({ product, customer, onUpdate }: {
  product: Product; customer: LinkedCustomerProfile; onUpdate: (update: CreditCardUpdate) => void;
}) {
  const [selectedId, setSelectedId] = useState<typeof creditCardActions[number]['id']>(
    () => creditCardActions.find(action => action.available(product))?.id ?? 'lock'
  );
  const [completedAction, setCompletedAction] = useState<string>();
  const action = creditCardActions.find(item => item.id === selectedId) ?? creditCardActions[0];
  const fields = [
    { label: 'Số thẻ', value: product.cardNumber ?? product.id },
    { label: 'Tên chủ thẻ', value: customer.name },
    { label: 'Trạng thái thẻ', value: product.status },
    ...(action.id === 'unlock-account' ? [
      { label: 'Tài khoản thẻ tín dụng', value: product.accountNumber },
      { label: 'Trạng thái tài khoản thẻ', value: product.creditAccountLocked ? 'Tạm khóa' : 'Hoạt động' },
    ] : []),
  ];

  return (
    <>
      <LookupTabBar tabs={creditCardActions} active={selectedId} nested label="Tác nghiệp thẻ tín dụng" onChange={id => {
        setSelectedId(id);
        setCompletedAction(undefined);
      }} />
      <div className="border-t border-[#E2E8EE] px-3 py-3">
        <LookupFields fields={fields} />
        <div className="mt-3 flex justify-center">
          <button type="button" disabled={!action.available(product)} onClick={() => {
            onUpdate(action.update);
            setCompletedAction(action.label);
          }}
            className="rounded-md bg-[#D45B27] px-3 py-1.5 text-[11.5px] font-semibold text-white enabled:hover:bg-[#BC4C1D] disabled:opacity-50">
            {action.label}
          </button>
        </div>
        {completedAction && <p role="status" className="mt-2 text-center text-[11.5px] text-emerald-800">{completedAction} thành công trong mô phỏng.</p>}
      </div>
    </>
  );
}

const cardStatementHistoryColumns = [
  'Ngày giao dịch', 'Ngày hệ thống', 'Số tiền GD gốc', 'Mã ngoại tệ', 'Số tiền thanh toán VND', 'Ghi chú', 'Loại giao dịch',
];
type CardHistoryFilters = { from: string; to: string; option: string };
type CardHistoryView<T extends string> = {
  id: T; label: string; columns: readonly string[]; dateRange?: boolean; cardLabel?: string; resultsTitle?: string;
  filter?: { label: string; options: readonly { value: string; label: string }[] };
};
const sampleStatementDates = ['2026-11-20', '2026-10-20', '2026-09-20'];
const creditCardHistoryViews = [
  {
    id: 'authorized',
    label: 'Lịch sử giao dịch cấp phép',
    dateRange: true,
    cardLabel: 'Số thẻ',
    resultsTitle: 'Lịch sử giao dịch cấp phép',
    columns: ['Số thẻ', 'Token thẻ', 'Ngày giao dịch', 'Giờ giao dịch', 'Số tiền giao dịch', 'Mã ngoại tệ GD', 'Số tiền hóa đơn',
      'Response code', 'Reversal code', 'Hạn mức thẻ sau giao dịch', 'Netw Resp', 'Số cấp phép', 'Mã ĐVCNT', 'Tên ĐVCNT', 'Trace ID', 'Loại hình ĐVCNT'],
  },
  {
    id: 'pending',
    label: 'Lịch sử giao dịch chờ xử lý',
    columns: ['Ngày cấp phép', 'Số tiền cấp phép', 'Số cấp phép', 'Ngày còn lại', 'Ghi chú', 'Số tham chiếu'],
  },
  { id: 'unbilled', label: 'Lịch sử giao dịch chờ sao kê', columns: cardStatementHistoryColumns },
  { id: 'billed', label: 'Lịch sử giao dịch sao kê', columns: cardStatementHistoryColumns,
    filter: { label: 'Ngày sao kê', options: sampleStatementDates.map(date => ({ value: date, label: formatCardHistoryDate(date) })) } },
] as const;
type CreditCardHistoryView = typeof creditCardHistoryViews[number]['id'];

const debitCardHistoryViews = [
  { id: 'transactions', label: 'Lịch sử giao dịch', resultsTitle: 'Danh sách lịch sử giao dịch', dateRange: true,
    filter: { label: 'Tình trạng', options: [
      { value: '', label: 'Tất cả' }, { value: 'success', label: 'Thành công' }, { value: 'failed', label: 'Không thành công' },
    ] },
    columns: ['Message type', 'Số thẻ', 'Token thẻ', 'Số tài khoản', 'Loại giao dịch', 'Số tiền', 'Phí', 'Số trace',
      'Response Code', 'Máy ATM', 'Ngày giao dịch', 'Giờ giao dịch', 'Số Terminal trace', 'Số acquire', 'Tên ĐVCNT', 'Pcode'] },
  { id: 'changes', label: 'Lịch sử tác động', resultsTitle: 'Danh sách lịch sử tác động', dateRange: true,
    columns: ['Số thẻ', 'Ngày thực hiện', 'Giờ thực hiện', 'Loại tác nghiệp', 'User thực hiện', 'Reason'] },
  { id: 'online', label: 'Lịch sử giao dịch thẻ trực tuyến', resultsTitle: 'Danh sách lịch sử giao dịch thẻ trực tuyến', dateRange: true,
    filter: { label: 'Cổng thanh toán', options: [
      { value: '', label: 'Tất cả' }, { value: 'Visa', label: 'Visa' }, { value: 'NAPAS', label: 'NAPAS' },
    ] },
    columns: ['Ngày giao dịch', 'Tên khách hàng', 'Số thẻ', 'Mã giao dịch', 'Số tài khoản', 'Đơn vị CNT',
      'Số tiền', 'Teller', 'Trạng thái', 'Message', 'Cổng'] },
] as const;
type DebitCardHistoryView = typeof debitCardHistoryViews[number]['id'];

function formatCardHistoryDate(value: string) {
  return value.split('-').reverse().join('/');
}

function inCardHistoryRange(date: string, filters: CardHistoryFilters) {
  return (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to);
}

function getCreditCardHistoryRows(view: CreditCardHistoryView, product: Product, filters: CardHistoryFilters) {
  const cardNumber = product.cardNumber ?? product.id;
  const suffix = cardNumber.slice(-4);
  const formatAmount = new Intl.NumberFormat('vi-VN').format;
  if (view === 'authorized') {
    const date = '2026-11-18';
    if (!inCardHistoryRange(date, filters)) return [];
    return [[cardNumber, sampleCardToken(product), formatCardHistoryDate(date), '14:28:13', '162.400', 'VND', '162.400',
      '00', '—', product.amount, '00', '018351', 'DVCNT-001', 'Cửa hàng trực tuyến', `TRACE-${suffix}`, 'Bán lẻ']];
  }
  if (view === 'pending') {
    return [[formatCardHistoryDate('2026-11-19'), '83.376', '018352', '3', 'Đang chờ xử lý', `REF-${suffix}`]];
  }
  const month = view === 'billed' ? filters.option.slice(0, 7) : '2026-11';
  const amounts = view === 'billed' ? [125_000, 250_000] : [67_000, 83_376, 162_400, -143_480, 183_200, 250_000];
  return amounts.map((amount, index) => {
    const date = `${month}-${18 - index}`;
    const signedAmount = `${amount > 0 ? '+' : ''}${formatAmount(amount)}`;
    return [formatCardHistoryDate(date), formatCardHistoryDate(date), signedAmount, 'VND', signedAmount,
      amount > 0 ? 'Cửa hàng trực tuyến' : 'Hoàn tiền giao dịch', amount > 0 ? 'Thanh toán' : 'Hoàn tiền'];
  });
}

function getDebitCardHistoryRows(view: DebitCardHistoryView, product: Product, customer: LinkedCustomerProfile, filters: CardHistoryFilters) {
  const cardNumber = product.cardNumber ?? product.id;
  const suffix = cardNumber.slice(-4);
  if (view === 'changes') {
    const date = '2026-11-12';
    return inCardHistoryRange(date, filters)
      ? [[cardNumber, formatCardHistoryDate(date), '09:15:00', 'Cập nhật thông tin thẻ', 'minhduc', 'Cập nhật thông tin 3DS']]
      : [];
  }
  const formatAmount = new Intl.NumberFormat('vi-VN').format;
  if (view === 'online') {
    return [
      { date: '2026-11-19', gateway: 'Visa', amount: 325_000, status: '1', message: 'Thành công' },
      { date: '2026-11-15', gateway: 'NAPAS', amount: 85_000, status: '2', message: 'Không thành công' },
    ].filter(row => inCardHistoryRange(row.date, filters) && (!filters.option || row.gateway === filters.option))
      .map((row, index) => [formatCardHistoryDate(row.date), customer.name, cardNumber, `GD-${suffix}-${row.gateway}`,
        product.accountNumber, 'Cửa hàng trực tuyến', formatAmount(row.amount), `TTV-0${index + 1}`, row.status, row.message, row.gateway]);
  }
  return [250_000, 0, 180_000, 0, 85_000, 120_000].map((amount, index) => ({
    amount, date: `2026-11-${19 - index}`, sequence: `GD${suffix}${index + 1}`, status: amount ? 'success' : 'failed',
  })).filter(row => inCardHistoryRange(row.date, filters) && (!filters.option || row.status === filters.option))
    .map(row => [row.amount ? '0210' : '210', cardNumber, sampleCardToken(product), product.accountNumber, 'Thanh toán',
      formatAmount(row.amount), '0', row.sequence, row.amount ? '00' : '05', '—', formatCardHistoryDate(row.date),
      '10:42:00', '—', '—', 'Đơn vị chấp nhận thẻ', '000000']);
}

function CardHistory<T extends string>({ product, views, title, cardLabel, getRows }: {
  product: Product; views: readonly [CardHistoryView<T>, ...CardHistoryView<T>[]]; title: string; cardLabel: string;
  getRows: (view: T, filters: CardHistoryFilters) => string[][];
}) {
  const [view, setView] = useState<T>(views[0].id);
  const [filters, setFilters] = useState<CardHistoryFilters>();
  const [from, setFrom] = useState('');
  const [page, setPage] = useState(0);
  const screen = views.find(item => item.id === view) ?? views[0];
  const rows = filters ? getRows(view, filters) : [];
  const pageSize = 5;
  const start = page * pageSize;
  const end = Math.min(start + pageSize, rows.length);

  return (
    <>
      <LookupTabBar tabs={views} active={view} nested label={title} onChange={id => {
        if (id === view) return;
        setView(id);
        setFilters(undefined);
        setFrom('');
        setPage(0);
      }} />
      <div className="space-y-3 px-3 pb-3">
        <section className="overflow-hidden rounded-lg border border-[#DCE4EB]">
          <h3 className={lookupSectionHeadingClass}>Thông tin tìm kiếm</h3>
          <form key={view} aria-label={`Tìm kiếm ${screen.label.toLowerCase()}`} className="p-3" onSubmit={event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setFilters({ from: String(data.get('from') ?? ''), to: String(data.get('to') ?? ''), option: String(data.get('option') ?? '') });
            setPage(0);
          }}>
            <div className="grid gap-3 @min-[590px]:grid-cols-2">
              <label className="grid min-w-0 gap-1 text-[11.5px] font-semibold text-slate-600">
                {screen.cardLabel ?? cardLabel}
                <span className="relative">
                  <LockKeyhole size={13} aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={product.cardNumber ?? product.id} readOnly className={`${fieldClass} w-full pl-8 font-mono read-only:bg-[#F1F5F8]`} />
                </span>
              </label>
              {screen.dateRange && (
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid min-w-0 gap-1 text-[11.5px] font-semibold text-slate-600">
                    Từ ngày
                    <input name="from" type="date" onChange={event => setFrom(event.target.value)} className={fieldClass} />
                  </label>
                  <label className="grid min-w-0 gap-1 text-[11.5px] font-semibold text-slate-600">
                    Đến ngày
                    <input name="to" type="date" min={from || undefined} className={fieldClass} />
                  </label>
                </div>
              )}
              {screen.filter && (
                <label className="grid min-w-0 gap-1 text-[11.5px] font-semibold text-slate-600">
                  {screen.filter.label}
                  <select name="option" className={fieldClass}>
                    {screen.filter.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
              )}
            </div>
            <div className="mt-3 flex justify-center">
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-[#D45B27] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D]">
                <Search size={13} aria-hidden="true" /> Tìm kiếm
              </button>
            </div>
          </form>
        </section>
        <section className="overflow-hidden rounded-lg border border-[#DCE4EB]">
          <h3 className={lookupSectionHeadingClass}>{screen.resultsTitle ?? 'Lịch sử giao dịch'}</h3>
          <div className="p-3">
            <LookupHistory label={screen.label} columns={screen.columns} rows={rows.slice(start, end)}
              emptyMessage={filters ? 'Không tìm thấy giao dịch.' : 'Chưa có kết quả.'} />
            {rows.length > pageSize && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-600">
                <span role="status">Hiển thị {start + 1}–{end} trong {rows.length} giao dịch</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}
                    className="rounded-md border border-[#DCE4EB] px-2.5 py-1 disabled:opacity-50">Trước</button>
                  <button type="button" disabled={end === rows.length} onClick={() => setPage(page + 1)}
                    className="rounded-md border border-[#DCE4EB] px-2.5 py-1 disabled:opacity-50">Sau</button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

function CardLookup({ screens, product, group, customer, onCreditCardUpdate }: {
  screens: Screen[]; product: Product; group: string; customer: LinkedCustomerProfile;
  onCreditCardUpdate: (update: CreditCardUpdate) => void;
}) {
  const [active, setActive] = useState<CardLookupTab>('card');
  const [screenId, setScreenId] = useState<number>();
  const credit = group === 'Thẻ tín dụng';
  const internationalDebit = group === 'Thẻ ghi nợ quốc tế';
  const showCombinedDetails = credit || internationalDebit;
  const detail = screens.find(item => item.kind === 'detail') ?? screens[0];
  const tabs = cardLookupTabs.filter(tab => {
    if (tab.id === 'status' || tab.id === 'limits') return !showCombinedDetails;
    if (tab.id === 'operations') return credit || internationalDebit;
    return credit || tab.id !== 'statements';
  }).map(tab => internationalDebit && tab.id === 'transactions' ? { ...tab, label: 'Lịch sử' } : tab);
  const statementScreens = screens.filter(item => item.id === 36);
  const transactionScreens = screens.filter(item => item.kind === 'history' && item.id !== 35);
  const lookupScreens = active === 'statements' ? statementScreens : transactionScreens;
  const lookup = lookupScreens.find(item => item.id === screenId) ?? lookupScreens[0];
  const fields = detail.fields
    .filter(field => !/^pdv de xuat/.test(normalize(field.label)))
    .map(field => ({ ...field, value: getSampleValue(field.label, product, group, customer, detail) }));
  const eligible = fields.filter(field => cardFieldGroup(field.label) === active);
  const cardInformation: LookupField[] = showCombinedDetails ? fields : [
    { label: 'CIF khách hàng', value: customer.cif },
    { label: 'Họ và tên', value: customer.name },
    { label: 'Ngày sinh', value: customer.birthDate ?? '' },
    { label: 'Giới tính', value: customer.gender ?? '' },
    { label: 'Số điện thoại', value: customer.phone },
    { label: 'Email', value: customer.email },
    ...fields.filter(field => cardFieldGroup(field.label) === 'personal' &&
      !/^(cif khach hang|ten chu the|email)$/.test(normalize(field.label))),
    ...fields.filter(field => cardFieldGroup(field.label) === 'card' || normalize(field.label) === 'trang thai'),
  ];

  return (
    <section aria-label="Tra cứu thẻ" className="@container">
      <LookupTabBar tabs={tabs} active={active} label="Nội dung tra cứu thẻ" onChange={id => { setActive(id); setScreenId(undefined); }} />
      {active === 'card' && (
        <div className="px-3 py-3">
          <LookupFields fields={cardInformation} />
        </div>
      )}
      {(active === 'status' || active === 'limits') && (
        <div className="px-3 py-3">
          {eligible.length > 0 ? <LookupFields fields={eligible} /> : (
            <p className="text-[12px] text-slate-600">Chưa có thông tin cho loại thẻ này.</p>
          )}
        </div>
      )}
      {active === 'transactions' && credit && (
        <CardHistory key={product.id} product={product} views={creditCardHistoryViews} title="Lịch sử giao dịch thẻ tín dụng"
          cardLabel="Số thẻ tín dụng" getRows={(view, filters) => getCreditCardHistoryRows(view, product, filters)} />
      )}
      {active === 'transactions' && internationalDebit && (
        <CardHistory key={product.id} product={product} views={debitCardHistoryViews} title="Lịch sử thẻ ghi nợ quốc tế"
          cardLabel="Số thẻ ghi nợ" getRows={(view, filters) => getDebitCardHistoryRows(view, product, customer, filters)} />
      )}
      {active === 'statements' && credit && (
        <CreditCardResendStatementForm key={`stmt-${product.id}`} product={product} customer={customer} />
      )}
      {active === 'statements' && !credit && lookup && (
        <>
          <LookupScreenTabs label="Loại sao kê"
            screens={lookupScreens} selected={lookup.id} onChange={setScreenId} />
          <ScreenDetails key={`${lookup.id}-${product.id}`} screen={lookup} product={product} group={group} customer={customer}
            showHistoryTable showFields={lookup.id !== 36} />
        </>
      )}
      {active === 'transactions' && !showCombinedDetails && lookup && (
        <>
          <LookupScreenTabs label="Loại lịch sử"
            screens={lookupScreens} selected={lookup.id} onChange={setScreenId} />
          <ScreenDetails key={`${lookup.id}-${product.id}`} screen={lookup} product={product} group={group} customer={customer}
            showHistoryTable showFields={lookup.id !== 36} />
        </>
      )}
      {active === 'operations' && credit && (
        <CreditCardActions key={product.id} product={product} customer={customer} onUpdate={onCreditCardUpdate} />
      )}
      {active === 'operations' && internationalDebit && (
        <DebitCardOperationsPanel key={`debit-ops-${product.id}`} product={product} customer={customer} />
      )}
    </section>
  );
}

const productLookupTabs = [
  { id: 'info', label: 'Thông tin' },
  { id: 'statements', label: 'Sao kê' },
  { id: 'history', label: 'Lịch sử' },
  { id: 'services', label: 'Dịch vụ và tính năng' },
  { id: 'operations', label: 'Tác nghiệp' },
  { id: 'approval', label: 'Duyệt yêu cầu' },
] as const;

type ProductLookupTab = typeof productLookupTabs[number]['id'];
const accountLookupTabOrder: Partial<Record<ProductLookupTab, number>> = {
  info: 0,
  history: 1,
  statements: 2,
  operations: 3,
};
const accountHoldScreenId = 4;
const accountUnholdScreenId = 92;

function productLookupSection(screen: Screen): ProductLookupTab | undefined {
  if (screen.id === accountHoldScreenId || screen.id === accountUnholdScreenId) return undefined;
  if (screen.id === 8 || screen.id === 9 || screen.id === 17) return 'history';
  if (screen.id === 11 || screen.id === 12) return 'statements';
  const title = normalize(screen.title);
  if (screen.kind === 'operation') return title.startsWith('man hinh duyet') ? 'approval' : 'operations';
  if (title === 'so du') return undefined;
  if (title.includes('sao ke')) return 'statements';
  if (/lich su|^log |giao dich tich diem|hach toan tich diem|doi qua/.test(title)) return 'history';
  if (screen.kind === 'history') return 'services';
  return 'info';
}

function AccountHoldForm({ product }: { product: Product }) {
  const [submitted, setSubmitted] = useState(false);
  const fields = [
    { label: 'Số tài khoản mới', value: product.accountNumber, required: true },
    { label: 'Số tài khoản cũ', value: product.oldAccountNumber, required: true },
    { label: 'HD Purpose code', required: true },
    { label: 'Expired Date', type: 'date' },
    { label: 'Số tiền', type: 'number', required: true },
    { label: 'Type code', required: true },
    { label: 'Lý do hold', required: true },
    { label: 'Loại tiền', value: product.currency, required: true },
  ];

  return (
    <section aria-label="Hold tài khoản" className="m-3 overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
      <h3 className="border-b border-[#DCE4EB] bg-[#F1F5F8] px-3 py-2 text-[12px] font-bold">Hold tài khoản</h3>
      <form className="p-3" onChange={() => setSubmitted(false)} onSubmit={event => {
        event.preventDefault();
        setSubmitted(true);
      }}>
        <div className="grid grid-cols-1 gap-x-5 gap-y-2 @min-[590px]:grid-flow-col @min-[590px]:grid-cols-2 @min-[590px]:grid-rows-4">
          {fields.map(({ label, value, type = 'text', required }) => (
            <label key={label} className="grid min-w-0 grid-cols-[minmax(6.5rem,auto)_1fr] items-center gap-2 text-[11.5px] font-semibold text-slate-600">
              <span>{label}{required && <span aria-hidden="true" className="ml-0.5 text-red-600">*</span>}</span>
              <input name={label} type={type} required={required} defaultValue={value} readOnly={Boolean(value)}
                min={type === 'number' ? '0.01' : undefined} step={type === 'number' ? '0.01' : undefined}
                className={`${fieldClass} w-full read-only:bg-[#F1F5F8]`} />
            </label>
          ))}
        </div>
        <div className="mt-3 flex justify-center">
          <button type="submit" className="rounded-md bg-[#D45B27] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D]">
            Hold
          </button>
        </div>
        {submitted && <p role="status" className="mt-2 text-center text-[11.5px] text-emerald-800">Đã ghi nhận yêu cầu Hold mô phỏng, chờ duyệt.</p>}
      </form>
    </section>
  );
}

function SavingsAccountLock({ product, customer }: { product: Product; customer: LinkedCustomerProfile }) {
  const [submitted, setSubmitted] = useState(false);
  const fields = [
    { label: 'Số tài khoản cũ', value: product.oldAccountNumber },
    { label: 'Số tài khoản', value: product.accountNumber },
    { label: 'Loại tiền', value: product.currency },
    { label: 'Trạng thái', value: product.status },
    { label: 'Tên tài khoản', value: customer.name },
    { label: 'Chi nhánh', value: customer.branch },
    { label: 'Loại tài khoản', value: 'Tài khoản tiết kiệm' },
  ];
  const eligible = product.status === 'Hoạt động';
  return (
    <section aria-label="Khóa tài khoản tiết kiệm" className="m-3 overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
      <h3 className={lookupSectionHeadingClass}>Khóa tài khoản tiết kiệm</h3>
      <form className="p-3" onSubmit={event => {
        event.preventDefault();
        if (eligible && !submitted) setSubmitted(true);
      }}>
        <div className="grid grid-cols-1 gap-x-5 gap-y-2 @min-[590px]:grid-cols-2">
          {fields.map(field => {
            const value = field.value?.trim() ?? '';
            return (
              <label key={field.label} className="grid min-w-0 grid-cols-[minmax(6.5rem,auto)_1fr] items-center gap-2 text-[11.5px] font-semibold text-slate-600">
                <span>{field.label}<span aria-hidden="true" className="ml-0.5 text-red-600">*</span></span>
                <input name={field.label} defaultValue={value} required readOnly={value !== ''} pattern={'.*\\S.*'}
                  className={`${fieldClass} w-full read-only:bg-[#F1F5F8] ${field.label.startsWith('Số tài khoản') ? 'font-mono' : ''}`} />
              </label>
            );
          })}
        </div>
        <div className="mt-3 flex justify-center">
          <button type="submit" disabled={!eligible || submitted}
            className="rounded-md bg-[#D45B27] px-3 py-1.5 text-[11.5px] font-semibold text-white enabled:hover:bg-[#BC4C1D]">
            Khóa tài khoản
          </button>
        </div>
        {eligible && submitted && <p role="status" className="mt-2 text-center text-[11.5px] text-emerald-800">Đã ghi nhận yêu cầu mô phỏng, chờ duyệt.</p>}
      </form>
    </section>
  );
}

function AccountHoldHistory({ screen, product, customer, selector, showResults = true, tableLabel = 'Danh sách tài khoản Hold' }: {
  screen: Screen; product: Product; customer: LinkedCustomerProfile; selector?: ReactNode; showResults?: boolean; tableLabel?: string;
}) {
  const hold: Record<string, string> = {
    'Số hold sequence': `HOLD-${product.id.slice(-4)}`,
    Status: 'Đang hold',
    'Ngày giờ hold': '09/11/2026 10:30',
    'Số tiền hold': product.currency === 'USD' ? '100' : '500.000',
    'Diễn giải': 'Khoản hold mô phỏng',
    'Ngày hết hạn': '30/11/2026',
    'User thực hiện': 'minhduc',
    'Username thực hiện': 'minhduc',
    'Chi nhánh thực hiện': customer.branch,
    'Teller Account Status': product.status,
    'Loại tiền': product.currency,
  };
  const columns = screen.fields
    .map(field => field.label)
    .filter(label => Object.hasOwn(hold, label));

  const row = columns.map(label => hold[label]);
  return <LookupHistory label={tableLabel} columns={selector ? ['Chọn', ...columns] : columns}
    rows={showResults ? [selector ? [selector, ...row] : row] : []}
    emptyMessage="Bấm Tìm kiếm để xem các khoản hold." />;
}

function AccountNumberLookup({ accountNumber, searchLabel, resultsTitle, renderResults }: {
  accountNumber: string;
  searchLabel: string;
  resultsTitle: string;
  renderResults: (searched: boolean) => ReactNode;
}) {
  const [searched, setSearched] = useState(false);

  return (
    <div className="space-y-3 p-3">
      <section className="overflow-hidden rounded-lg border border-[#DCE4EB]">
        <h3 className={lookupSectionHeadingClass}>Thông tin tìm kiếm</h3>
        <form aria-label={searchLabel} className="max-w-xl space-y-2 p-3" onSubmit={event => {
          event.preventDefault();
          setSearched(true);
        }}>
          <label className="grid items-center gap-2 text-[11.5px] font-semibold text-slate-600 @min-[420px]:grid-cols-[9rem_1fr]">
            Số tài khoản
            <span className="relative">
              <LockKeyhole size={13} aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input className={`${fieldClass} w-full pl-8 font-mono read-only:bg-[#F1F5F8]`} value={accountNumber} readOnly />
            </span>
          </label>
          <div className="flex justify-end">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-[#D45B27] px-2.5 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D]">
              <Search size={13} aria-hidden="true" /> Tìm kiếm
            </button>
          </div>
        </form>
      </section>
      <section className="overflow-hidden rounded-lg border border-[#DCE4EB]">
        <h3 className={lookupSectionHeadingClass}>{resultsTitle}</h3>
        <div className="p-3">{renderResults(searched)}</div>
      </section>
    </div>
  );
}

function AccountSelectionAction({ title, action, selectionLabel, eligible = true, renderTable }: {
  title: string; action: string; selectionLabel: string; eligible?: boolean;
  renderTable: (selector: ReactNode) => ReactNode;
}) {
  const [selected, setSelected] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <section aria-label={title} className="m-3 overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
      <h3 className={lookupSectionHeadingClass}>{title}</h3>
      <form className="p-3" onSubmit={event => {
        event.preventDefault();
        if (selected && !submitted && eligible) setSubmitted(true);
      }}>
        {renderTable(
          <input type="checkbox" aria-label={selectionLabel}
            checked={selected} disabled={submitted || !eligible} onChange={event => setSelected(event.target.checked)}
            className="size-4 cursor-pointer align-middle accent-[#D45B27] disabled:cursor-default" />
        )}
        <div className="mt-3 flex justify-center">
          <button type="submit" disabled={!selected || submitted || !eligible}
            className="rounded-md bg-[#D45B27] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#BC4C1D] disabled:opacity-50">
            {action}
          </button>
        </div>
        {submitted && <p role="status" className="mt-2 text-center text-[11.5px] text-emerald-800">Đã ghi nhận yêu cầu {action} mô phỏng, chờ duyệt.</p>}
      </form>
    </section>
  );
}

function SavingsAccountRestore({ product, customer }: { product: Product; customer: LinkedCustomerProfile }) {
  const fields = [
    { label: 'Số tài khoản mới', value: product.accountNumber },
    { label: 'Số tài khoản cũ', value: product.oldAccountNumber },
    { label: 'Loại tiền', value: product.currency },
    { label: 'Trạng thái', value: product.status },
    { label: 'Tên tài khoản', value: customer.name },
    { label: 'Chi nhánh', value: customer.branch },
    { label: 'Loại tài khoản', value: 'Tài khoản tiết kiệm' },
  ];

  return <AccountSelectionAction title="Khôi phục trạng thái tài khoản tiết kiệm" action="Khôi phục trạng thái"
    selectionLabel={`Chọn tài khoản tiết kiệm ${product.accountNumber} để khôi phục`}
    eligible={product.status === 'Tạm khóa'}
    renderTable={selector => (
      <LookupHistory label="Tài khoản tiết kiệm cần khôi phục" columns={['Chọn', ...fields.map(field => field.label)]}
        rows={[[selector, ...fields.map(({ label, value }) => value?.trim() || (
          <input aria-label={label} required pattern={'.*\\S.*'} className={`${fieldClass} w-32`} />
        ))]]} />
    )} />;
}

type SampleTransaction = {
  date: string; time?: string; credit: boolean; amount: number; balance?: number; note: string; sequence: string;
};

const accountTransactions: SampleTransaction[] = [
  { date: '2026-11-18', time: '14:28:13', credit: true, amount: 300_000, note: 'Nhận chuyển khoản', sequence: '01835' },
  { date: '2026-11-08', time: '11:39:42', credit: true, amount: 250_000, note: 'Hoàn tiền giao dịch', sequence: '11918' },
  { date: '2026-11-07', time: '09:23:00', credit: false, amount: 210_000, note: 'Chuyển khoản qua Digibank', sequence: '38311' },
  { date: '2026-11-04', time: '15:35:06', credit: false, amount: 33_000, note: 'Thanh toán hóa đơn', sequence: '06042' },
  { date: '2026-11-02', time: '21:28:17', credit: false, amount: 585_000, note: 'Thanh toán tại điểm bán', sequence: '12011' },
  { date: '2026-11-01', time: '08:10:24', credit: true, amount: 1_200_000, note: 'Nộp tiền vào tài khoản', sequence: '03624' },
];
const loanTransactions: SampleTransaction[] = [
  { date: '2026-11-18', credit: true, amount: 12_500_000, balance: 480_000_000, note: 'Thu nợ gốc kỳ tháng 11', sequence: 'KV-003' },
  { date: '2026-10-18', credit: true, amount: 12_500_000, balance: 492_500_000, note: 'Thu nợ gốc kỳ tháng 10', sequence: 'KV-002' },
  { date: '2026-09-18', credit: true, amount: 12_500_000, balance: 505_000_000, note: 'Thu nợ gốc kỳ tháng 9', sequence: 'KV-001' },
];
const lookupSectionHeadingClass = 'border-b border-[#DCE4EB] bg-[#F1F5F8] px-3 py-2 text-[12px] font-bold';

function AccountTransactionHistory({ product, customer, columns, transactions = accountTransactions }: {
  product: Product; customer: LinkedCustomerProfile; columns: string[]; transactions?: SampleTransaction[];
}) {
  const [criteria, setCriteria] = useState<SearchValues>({});
  const [page, setPage] = useState(0);
  const pageSize = 5;
  const matches = transactions.filter(transaction => matchesSearch(criteria, () => transaction.date, {}));
  const start = page * pageSize;
  const end = Math.min(start + pageSize, matches.length);
  const number = new Intl.NumberFormat('vi-VN');
  const rows = matches.slice(start, end).map(transaction => {
    const values: Record<string, string> = {
      'Ngày giao dịch': transaction.date.split('-').reverse().join('/'),
      'Giờ giao dịch': transaction.time ?? '',
      'Loại giao dịch': transaction.credit ? 'Có' : 'Nợ',
      'Số tiền': number.format(product.currency === 'USD' ? transaction.amount / 25_000 : transaction.amount),
      'Loại tiền': product.currency,
      'Số dư': transaction.balance === undefined ? '' : number.format(transaction.balance),
      'Thông tin': transaction.note,
      'Số seq': transaction.sequence,
      User: 'minhduc',
      Branch: customer.branch,
    };
    return columns.map(column => values[column] ?? '');
  });
  const pageButtonClass = 'rounded-md border border-[#DCE4EB] px-2.5 py-1 font-semibold hover:bg-slate-50 disabled:opacity-50';

  return (
    <div className="space-y-3 p-3">
      <section className="overflow-hidden rounded-lg border border-[#DCE4EB]">
        <h3 className={lookupSectionHeadingClass}>Thông tin tìm kiếm</h3>
        <div className="max-w-xl p-3">
          <SearchForm label="Tìm kiếm lịch sử giao dịch" fields={['Từ ngày', 'Đến ngày']} options={{}}
            onSearch={values => { setCriteria(values); setPage(0); }} />
        </div>
      </section>
      <section className="overflow-hidden rounded-lg border border-[#DCE4EB]">
        <h3 className={lookupSectionHeadingClass}>Danh sách lịch sử giao dịch</h3>
        <div className="p-3">
          <LookupHistory label="Danh sách lịch sử giao dịch" columns={columns} rows={rows} />
          {matches.length === 0 ? (
            <p role="status" className="px-3 py-4 text-center text-[11.5px] text-slate-600">
              Không có giao dịch trong khoảng ngày đã chọn.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-600">
              <span role="status">Hiển thị {start + 1}–{end} trong {matches.length} giao dịch</span>
              {matches.length > pageSize && (
                <div className="flex gap-2" role="group" aria-label="Phân trang lịch sử giao dịch">
                  <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pageButtonClass}>Trước</button>
                  <button type="button" onClick={() => setPage(page + 1)} disabled={end >= matches.length} className={pageButtonClass}>Sau</button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ProductLookup({ screens, product, group, customer }: {
  screens: Screen[]; product: Product; group: string; customer: LinkedCustomerProfile;
}) {
  const [active, setActive] = useState<ProductLookupTab>();
  const [screenId, setScreenId] = useState<number>();
  const detail = screens.find(screen => screen.kind === 'detail' && screen.status === 'ready');
  const holdScreen = screens.find(screen => screen.id === accountHoldScreenId);
  const unholdScreen = screens.find(screen => screen.id === accountUnholdScreenId);
  const tabs = productLookupTabs.filter(tab =>
    !(group === 'Danh sách tài khoản thanh toán' && tab.id === 'approval') &&
    screens.some(screen => productLookupSection(screen) === tab.id)
  );
  const isAccountGroup = categories[0].groups.some(accountGroup => accountGroup === group);
  if (isAccountGroup) {
    tabs.sort((left, right) =>
      (accountLookupTabOrder[left.id] ?? 4) - (accountLookupTabOrder[right.id] ?? 4)
    );
  }
  const currentTab = tabs.some(tab => tab.id === active) ? active : tabs[0]?.id;
  if (!currentTab) return null;
  const options = screens.filter(screen =>
    productLookupSection(screen) === currentTab &&
    !(isAccountGroup && screen.kind === 'list')
  ).map(screen => {
    if (screen.id === 11) return { ...screen, title: 'Tạo Memo', workcode: undefined };
    if (screen.id === 12) return { ...screen, title: 'Xóa Memo', workcode: undefined };
    if (currentTab !== 'history') return screen;
    if (screen.id === 6) return {
      ...screen,
      title: 'Lịch sử giao dịch',
      workcode: undefined,
      fields: screen.fields.slice(0, screen.fields.findIndex(field => field.label === 'Số hold sequence')),
    };
    if (screen.id === 8) return { ...screen, title: 'Khoản hold thanh toán', workcode: undefined };
    if (screen.id === 15) return {
      ...screen,
      title: 'Lịch sử giao dịch',
      workcode: undefined,
      fields: screen.fields.slice(0, screen.fields.findIndex(field => field.label === 'Số tài khoản cũ')),
    };
    if (screen.id === 17) return { ...screen, title: 'Khoản hold tiết kiệm', workcode: undefined };
    if (screen.id === 9 || screen.id === 19) return { ...screen, workcode: undefined };
    if (screen.id === 22) return { ...screen, title: 'Lịch sử khoản vay', workcode: undefined };
    return screen;
  });
  const selected = options.find(screen => screen.id === screenId) ??
    (currentTab === 'info' ? detail : undefined) ?? options[0];

  const infoLabels: Record<string, string> = {
    'Danh sách tài khoản thanh toán': 'Thông tin tài khoản',
    'Danh sách tài khoản tiết kiệm': 'Thông tin tiết kiệm',
    'Danh sách khoản vay': 'Thông tin khoản vay',
    'Liên kết ví': 'Thông tin liên kết ví',
  };
  const contentLabel = tabs.find(tab => tab.id === currentTab)?.label ?? 'Tra cứu';
  return (
    <section aria-label={`Tra cứu ${groupLabels[group] ?? group}`}>
      <LookupTabBar
        tabs={tabs.map(tab => tab.id === 'info' ? { ...tab, label: infoLabels[group] ?? 'Thông tin dịch vụ' } : tab)}
        active={currentTab}
        onChange={id => { setActive(id); setScreenId(undefined); }}
        label="Nội dung tra cứu sản phẩm"
      />
      {selected && (
        <>
          <LookupScreenTabs label={`Nội dung: ${contentLabel}`} screens={options} selected={selected.id} onChange={setScreenId}
            showSingle={currentTab === 'history' && group === sampleLoanGroup} />
          {currentTab === 'history' && (selected.id === 6 || selected.id === 15 || selected.id === 22) ? (
            <AccountTransactionHistory key={product.id} product={product} customer={customer}
              columns={selected.fields.map(field => field.label)} transactions={selected.id === 22 ? loanTransactions : undefined} />
          ) : currentTab === 'history' && (selected.id === 8 || selected.id === 17) ? (
            <AccountNumberLookup key={`hold-lookup-${product.id}`} accountNumber={product.accountNumber}
              searchLabel={`Tìm kiếm ${selected.title.toLowerCase()}`}
              resultsTitle={selected.id === 17 ? 'Danh sách tài khoản' : 'Danh sách tài khoản Hold'}
              renderResults={searched => (
                <AccountHoldHistory screen={selected} product={product} customer={customer} showResults={searched}
                  tableLabel={selected.id === 17 ? 'Danh sách khoản hold tiết kiệm' : undefined} />
              )} />
          ) : currentTab === 'history' && selected.id === 9 ? (
            <AccountNumberLookup key={`co-owner-lookup-${product.id}`} accountNumber={product.accountNumber}
              searchLabel="Tìm kiếm đồng sở hữu" resultsTitle="Danh sách tài khoản"
              renderResults={searched => (
                <LookupHistory label="Danh sách đồng sở hữu" columns={selected.fields.map(field => field.label)}
                  rows={searched && product.accountNumber === sampleAccounts[0].number
                    ? [['99001234', 'Nguyễn Minh Anh', 'Đồng sở hữu']]
                    : []}
                  emptyMessage={searched ? 'Không tìm thấy đồng sở hữu.' : 'Bấm Tìm kiếm để xem danh sách đồng sở hữu.'} />
              )} />
          ) : currentTab === 'history' && selected.id === 19 ? (
            <AccountNumberLookup key={`ownership-lookup-${product.id}`} accountNumber={product.accountNumber}
              searchLabel="Tìm kiếm lịch sử chuyển quyền" resultsTitle="Lịch sử chuyển quyền"
              renderResults={searched => (
                <LookupHistory label="Lịch sử chuyển quyền" columns={selected.fields.map(field => field.label)}
                  rows={searched && product.accountNumber === sampleAccounts[0].number
                    ? [['Nguyễn Minh Anh', '99001234', customer.name, customer.cif, product.amount, '05/11/2026', 'Chuyển quyền sở hữu', 'minhduc']]
                    : []}
                  emptyMessage={searched ? 'Không tìm thấy lịch sử chuyển quyền.' : 'Bấm Tìm kiếm để xem lịch sử chuyển quyền.'} />
              )} />
          ) : (
            <ScreenDetails key={`${selected.id}-${product.id}`} screen={selected} product={product} group={group} customer={customer}
              showHistoryTable={currentTab === 'history' || currentTab === 'statements'} />
          )}
        </>
      )}
      {currentTab === 'info' && holdScreen && <AccountHoldForm key={`hold-${product.id}`} product={product} />}
      {currentTab === 'info' && unholdScreen && (
        <AccountSelectionAction key={`unhold-${product.id}`} title={unholdScreen.title} action="Unhold"
          selectionLabel={`Chọn khoản hold của tài khoản ${product.accountNumber}`}
          renderTable={selector => <AccountHoldHistory screen={unholdScreen} product={product} customer={customer} selector={selector} />} />
      )}
      {currentTab === 'info' && group === 'Danh sách tài khoản tiết kiệm' && (
        <>
          <SavingsAccountLock key={`savings-lock-${product.id}`} product={product} customer={customer} />
          <SavingsAccountRestore key={`savings-restore-${product.id}`} product={product} customer={customer} />
        </>
      )}
    </section>
  );
}

function ProductGroup({ category, group, customer }: { category: typeof categories[number]['id']; group: string; customer: LinkedCustomerProfile }) {
  const [criteria, setCriteria] = useState<SearchValues>({});
  const [selectedId, setSelectedId] = useState('');
  const [sort, setSort] = useState<{ column: string; ascending: boolean }>();
  const [creditCardUpdates, setCreditCardUpdates] = useState<Record<string, CreditCardUpdate>>({});
  const isCard = category === 'card';
  const isAccount = category === 'account';
  const isCreditCard = group === 'Thẻ tín dụng';
  const isInternationalDebitCard = group === 'Thẻ ghi nợ quốc tế';
  const isDomesticDebit = group === 'Thẻ ghi nợ nội địa';
  if (isDomesticDebit) {
    return <DomesticDebitSection key={customer.id} customer={customer} />;
  }
  if (group === 'Chuyển tiền (IBPS/SWIFT)') {
    return <MoneyTransferPanel key={customer.id} customer={customer} />;
  }
  if (group === 'Ngân hàng điện tử khác') {
    const defaultOtherProduct: Product = {
      id: 'SPDV-01',
      name: 'Phone Banking',
      status: 'Hoạt động',
      currency: 'VND',
      amount: '0 VND',
      accountNumber: sampleAccounts[0].number,
      rowNumber: 1,
    };
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <OtherDigitalPanel key={`other-digital-${customer.id}`} product={defaultOtherProduct} customer={customer} />
      </div>
    );
  }
  if (group === 'Ngân hàng điện tử') {
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <LegacyDigitalCancelPanel key={`legacy-${customer.id}`} customer={customer} />
      </div>
    );
  }
  if (group === 'CSAT Inbound') {
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <CsatInboundPanel key={`csat-${customer.id}`} customer={customer} />
      </div>
    );
  }
  if (group === 'Tra cứu giao dịch bảng kê SME') {
    const defaultSmeProduct: Product = {
      id: 'SPDV-01',
      name: 'Bảng kê thanh toán',
      status: 'Hoạt động',
      currency: 'VND',
      amount: '0 VND',
      accountNumber: sampleAccounts[0].number,
      rowNumber: 1,
    };
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <SmeStatementPanel key={`sme-stmt-${customer.id}`} product={defaultSmeProduct} customer={customer} />
      </div>
    );
  }
  if (group === 'Liên kết ví') {
    const defaultWalletProduct: Product = {
      id: `•••• ${sampleCardNumbers[0].slice(-4)}`,
      cardNumber: sampleCardNumbers[0],
      name: 'Apple Pay',
      status: 'Hoạt động',
      currency: 'VND',
      amount: '0 VND',
      accountNumber: sampleAccounts[0].number,
      rowNumber: 1,
    };
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <WalletLinkedPanel key={`wallet-${customer.id}`} product={defaultWalletProduct} customer={customer} />
      </div>
    );
  }
  if (group === 'VCB Rewards') {
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <VcbRewardsPanel key={`rewards-${customer.id}`} customer={customer} />
      </div>
    );
  }
  if (group === 'Phương thức xác thực') {
    return (
      <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
        <AuthMethodsPanel key={`auth-${customer.id}`} customer={customer} />
      </div>
    );
  }
  const isCommonCardOps = group === 'Thẻ';
  const isDigibank = group === 'Digibank';
  const isSmsBanking = group === 'SMS Banking';
  const isSmeServices = group === 'Tra cứu dịch vụ SME';
  const detailedCardList = isCreditCard || isInternationalDebitCard || isCommonCardOps;
  const sortableList = isAccount || detailedCardList || isDigibank || isSmsBanking || isSmeServices;
  const records: Product[] = (sampleProducts[group] ?? []).map((name, index) => {
    const account = sampleAccounts[isAccount || isCard ? index : 0] ?? sampleAccounts[0];
    const cardNumber = isCard ? sampleCardNumbers[index] : undefined;
    const id = cardNumber ? `•••• ${cardNumber.slice(-4)}` : isAccount ? account.number : `SPDV-0${index + 1}`;
    return {
      id,
      cardNumber,
      accountNumber: account.number,
      oldAccountNumber: isAccount ? account.oldNumber : undefined,
      rowNumber: index + 1,
      name,
      status: index === 0 ? 'Hoạt động' : index === 2 && isCreditCard ? 'Chưa kích hoạt' : 'Tạm khóa',
      creditAccountLocked: isCreditCard && index === 1,
      currency: name.endsWith('USD') ? 'USD' : 'VND',
      amount: group === sampleLoanGroup ? '480.000.000 VND'
        : isCard ? (index === 0 ? '120.000.000 VND' : '25.000.000 VND')
        : name.endsWith('USD') ? '1.250 USD' : '28.650.000 VND',
      ...creditCardUpdates[id],
    };
  });
  const screens = catalog.filter(screen => screen.group === group);
  const listScreen = screens.find(screen => screen.kind === 'list');
  const listInputs = listScreen?.inputs?.length ? listScreen.inputs : undefined;
  const searchFields = expandSearchLabels(listInputs ?? serviceSearchFields[group] ?? ['CIF'])
    .filter(field => !(group === 'Thẻ ghi nợ nội địa' && /^token[d]? thẻ$/i.test(field)));
  const searchOptions = { ...serviceSearchOptions, 'Trạng thái': [...new Set(records.map(record => record.status))], 'Loại ví': records.map(record => record.name) };
  const visible = records.filter(record => matchesSearch(criteria, field => getSearchValue(field, record, customer), searchOptions));
  const current = visible.find(record => record.id === selectedId) ?? (isAccount ? undefined : visible[0]);
  const accountListTitle = criteria['Trạng thái'] === 'Hoạt động'
    ? `${group} đang hoạt động`
    : group;
  const listTitle = isDigibank
    ? 'Danh sách dịch vụ Digibank'
    : isSmsBanking
    ? 'Danh sách dịch vụ SMS B@nking'
    : isSmeServices
    ? 'Danh sách dịch vụ SME'
    : detailedCardList
    ? 'Danh sách thẻ'
    : isAccount
    ? accountListTitle
    : groupLabels[group] ?? group;
  const smeServiceColumns: ProductColumn[] = [
    { label: 'CIF', value: () => customer.cif, opensDetails: true, numeric: true },
    { label: 'Tên khách hàng', value: () => customer.name },
    { label: 'Số ĐKKD', value: () => customer.identityDocument ?? '0100112437', numeric: true },
    { label: 'TK mặc định', value: product => product.accountNumber, numeric: true },
    { label: 'Gói dịch vụ', value: () => 'SME Online' },
    { label: 'Trạng thái', value: product => product.status, sortValue: product => tableStatusCode(product.status) },
  ];
  const smsBankingColumns: ProductColumn[] = [
    { label: 'CIF', value: () => customer.cif, numeric: true },
    { label: 'Tên truy cập SMSBanking', value: () => customer.phone, opensDetails: true, numeric: true },
    { label: 'Số TK', value: product => product.accountNumber, numeric: true },
    { label: 'Trạng thái', value: product => product.status, sortValue: product => tableStatusCode(product.status) },
    { label: 'Tình trạng tin nhắn chủ động', value: () => 'Đang đăng ký' },
    { label: 'Miễn phí', value: () => 'Không' },
  ];
  const digibankColumns: ProductColumn[] = [
    { label: 'MB', value: () => 'Có' },
    { label: 'Web', value: () => 'Có' },
    { label: 'CIF', value: () => customer.cif, opensDetails: true, numeric: true },
    { label: 'Họ tên', value: () => customer.name },
    { label: 'SĐT Digibank', value: () => customer.phone, numeric: true },
    { label: 'Trạng thái', value: product => product.status, sortValue: product => tableStatusCode(product.status) },
    { label: 'Lần thay đổi gần nhất', value: () => '09/11/2026 10:15' },
    { label: 'Email', value: () => customer.email || '-' },
    { label: 'SMS OTP', value: () => 'Có' },
    { label: 'Branch code', value: () => '001', numeric: true },
    { label: 'Branch name', value: () => customer.branch },
  ];
  const commonCardColumns: ProductColumn[] = [
    { label: 'Số thẻ', value: product => product.cardNumber ?? product.id, opensDetails: true, numeric: true },
    { label: 'Token thẻ', value: product => sampleCardToken(product), numeric: true },
    { label: 'Loại thẻ', value: () => 'C' },
    { label: 'Thương hiệu thẻ', value: product => (/mastercard|visa/i.test(product.name) ? product.name.split(' ')[0] : 'VCB') },
    { label: 'Sản phẩm thẻ', value: product => product.name },
    { label: 'Tên chủ thẻ', value: () => customer.name },
    { label: 'Ngày phát hành', value: () => '18/03/2025' },
    { label: 'Ngày hết hạn', value: () => '18/03/2029' },
    { label: 'Chi nhánh phát hành', value: () => customer.branch },
    { label: 'Trạng thái', value: product => product.status, sortValue: product => tableStatusCode(product.status) },
    { label: 'Email', value: () => customer.email || '-' },
    { label: 'TK mặc định', value: product => product.accountNumber, numeric: true },
    { label: 'Relation', value: () => 'P' },
    { label: 'ROWNUM', value: product => String(product.rowNumber), numeric: true },
    { label: 'ROWNUMONLINE', value: product => String(100 + product.rowNumber), numeric: true },
  ];
  const standardColumns: ProductColumn[] = isAccount ? [
    { label: 'Số tài khoản mới', value: product => product.accountNumber, opensDetails: true, numeric: true },
    { label: 'Số tài khoản cũ', value: product => product.oldAccountNumber ?? '', numeric: true },
    { label: 'Loại tiền', value: product => product.currency },
    { label: 'Trạng thái', value: product => product.status, sortValue: product => tableStatusCode(product.status) },
    { label: 'Tên tài khoản', value: () => customer.name },
    { label: 'Chi nhánh', value: () => customer.branch },
    { label: 'Loại tài khoản', value: () => groupLabels[group] ?? group },
    ...(group === 'Danh sách tài khoản thanh toán' ? [{
      label: 'Số dư',
      value: (product: Product) => product.amount,
      sortValue: (product: Product) => product.amount.replaceAll('.', ''),
      numeric: true,
    }] : []),
  ] : [
    { label: 'Sản phẩm', value: product => product.name, opensDetails: true },
    { label: isCard ? 'Số thẻ / Mã liên kết' : 'Mã dịch vụ', value: product => product.id, numeric: true },
    { label: 'Trạng thái', value: product => product.status },
  ];
  const columns = isDigibank
    ? digibankColumns
    : isSmsBanking
    ? smsBankingColumns
    : isSmeServices
    ? smeServiceColumns
    : isCommonCardOps
    ? commonCardColumns
    : detailedCardList && listScreen ? listScreen.fields.map(({ label }): ProductColumn => ({
      label: label.normalize('NFC').replace(/^Tokend thẻ$/i, 'Token thẻ'),
      value: product => getSampleValue(label, product, group, customer, listScreen),
      sortValue: label === 'Trạng thái' ? product => tableStatusCode(product.status)
        : dateSearchFields.includes(label) ? product => getSampleValue(label, product, group, customer, listScreen).split('/').reverse().join('-')
        : undefined,
      opensDetails: label === 'Số thẻ',
      numeric: /^(Số thẻ|Tokend? thẻ|Tài khoản thẻ|TK mặc định|ROWNUM|ROWNUMONLINE|HASHCARDNUMBER)$/.test(label),
    })) : standardColumns;
  const sortedColumn = columns.find(column => column.label === sort?.column);
  const rows = sort && sortedColumn ? [...visible].sort((left, right) => {
    const sortValue = sortedColumn.sortValue ?? sortedColumn.value;
    const order = sortValue(left).localeCompare(sortValue(right), 'vi', { numeric: true });
    return sort.ascending ? order : -order;
  }) : visible;

  return (
    <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
      <div className="px-3 py-2.5">
        <SearchForm label={`Tìm kiếm ${groupLabels[group] ?? group}`} fields={searchFields} options={searchOptions} onSearch={values => {
          setCriteria(values);
          if (isAccount) setSelectedId('');
        }} />
      </div>
      {sortableList && <h3 className="border-t border-[#E2E8EE] px-3 py-2.5 text-[12px] font-bold">{listTitle}</h3>}
      <div className="overflow-x-auto border-y border-[#E2E8EE]">
        <table aria-label={listTitle}
          className={`w-full text-left text-[12px] ${sortableList ? 'min-w-max' : 'min-w-[325px]'}`}>
          <thead className="bg-[#F1F5F8] text-[11px] text-[#465E70]">
            <tr>
              {columns.map(column => {
                const direction = sort?.column === column.label ? (sort.ascending ? 'ascending' : 'descending') : undefined;
                const Icon = direction === 'ascending' ? ChevronUp : direction === 'descending' ? ChevronDown : ChevronsUpDown;
                return (
                  <th key={column.label} scope="col" aria-sort={direction} className="whitespace-nowrap px-3 py-2">
                    {sortableList ? (
                      <button type="button" className="flex w-full items-center justify-between gap-1.5 text-left hover:text-[#A83E17]"
                        onClick={() => setSort({ column: column.label, ascending: direction !== 'ascending' })}>
                        {column.label}
                        <Icon size={12} aria-hidden="true" className={direction ? 'text-[#A83E17]' : 'text-slate-500'} />
                      </button>
                    ) : column.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8EEF3]">
            {rows.map(product => (
              <tr key={product.id} onClick={isAccount ? () => setSelectedId(product.id) : undefined}
                className={`${isAccount ? 'cursor-pointer ' : ''}${current?.id === product.id ? 'bg-[#FFF5EE]' : 'hover:bg-slate-50'}`}>
                {columns.map(column => (
                  <td key={column.label} className={`px-3 py-2 ${column.numeric ? 'whitespace-nowrap font-mono text-slate-600' : ''}`}>
                    {column.opensDetails ? (
                      <button type="button" aria-pressed={current?.id === product.id} onClick={event => {
                        event.stopPropagation();
                        setSelectedId(product.id);
                      }}
                        className="rounded text-left font-semibold text-[#A83E17] hover:underline">
                        {column.value(product)}
                      </button>
                    ) : column.label === 'Trạng thái' ? (
                      <span title={product.status}>{tableStatusCode(product.status)}</span>
                    ) : column.value(product) || '—'}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={columns.length} className="px-3 py-5 text-center text-slate-600">
                <p role="status">{detailedCardList ? 'Không có thẻ phù hợp.' : isAccount ? 'Không có tài khoản phù hợp.' : 'Không có sản phẩm phù hợp.'}</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      {current && group === 'Thẻ' && (
        <CommonCardOpsPanel key={`common-card-${current.id}`} product={current} customer={customer} />
      )}
      {current && group === 'SMS Banking' && (
        <SmsBankingPanel key={`sms-${current.id}`} product={current} customer={customer} />
      )}
      {current && group === 'Digibank' && (
        <DigibankPanel key={`digibank-${current.id}`} product={current} customer={customer} />
      )}
      {current && group === 'Tra cứu dịch vụ SME' && (
        <SmeServicesPanel key={`sme-svc-${current.id}`} product={current} customer={customer} />
      )}
      {current &&
        screens.length > 0 &&
        !['Thẻ', 'Thẻ ghi nợ nội địa', 'Liên kết ví', 'Ngân hàng điện tử', 'SMS Banking', 'Digibank', 'Ngân hàng điện tử khác', 'VCB Rewards', 'Phương thức xác thực', 'Tra cứu dịch vụ SME', 'Tra cứu giao dịch bảng kê SME'].includes(group) &&
        (isCard && ['Thẻ tín dụng', 'Thẻ ghi nợ quốc tế'].includes(group) ? (
          <CardLookup key={isCreditCard ? group : current.id} screens={screens} product={current} group={group} customer={customer}
            onCreditCardUpdate={update => setCreditCardUpdates(previous => ({
              ...previous, [current.id]: { ...previous[current.id], ...update },
            }))} />
        ) : (
          <ProductLookup key={isAccount ? group : current.id} screens={screens} product={current} group={group} customer={customer} />
        ))}
    </div>
  );
}

export function ChatProductsServices({ customer }: { customer: LinkedCustomerProfile }) {
  const [categoryId, setCategoryId] = useState<typeof categories[number]['id']>(categories[0].id);
  const [group, setGroup] = useState<string>(categories[0].groups[0]);
  const category = categories.find(item => item.id === categoryId) ?? categories[0];

  return (
    <div className="space-y-3 p-3 text-[#173240]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="break-words text-[14px] font-bold">{customer.name}</h2>
          {customer.cif && <p className="mt-0.5 text-[11px] text-slate-600">CIF <span className="font-mono">{customer.cif}</span></p>}
        </div>
        <span className="rounded-md border border-[#F3D9C8] bg-[#FFF5EE] px-2 py-1 text-[10px] font-semibold text-[#A83E17]">
          Dữ liệu mô phỏng
        </span>
      </div>
      {!customer.cif ? (
        <p className="rounded-lg border border-[#DCE4EB] bg-white px-3 py-4 text-[12px] text-slate-600">
          Chọn hồ sơ khách hàng có CIF để tra cứu sản phẩm dịch vụ.
        </p>
      ) : (
        <>
          <div role="group" aria-label="Nhóm sản phẩm dịch vụ" className="flex flex-wrap gap-1 rounded-lg bg-[#EDF3F6] p-1">
            {categories.map(({ id, label, icon: Icon, groups }) => (
              <button key={id} type="button" aria-pressed={id === categoryId} onClick={() => {
                if (id !== categoryId) {
                  setCategoryId(id);
                  setGroup(groups[0]);
                }
              }} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:bg-white/60 aria-pressed:bg-white aria-pressed:text-[#A83E17] aria-pressed:shadow-xs">
                <Icon size={14} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          {category.groups.length > 1 && (
            <div role="group" aria-label="Loại sản phẩm dịch vụ" className="flex flex-wrap gap-1.5">
              {category.groups.map(item => (
                <button key={item} type="button" aria-pressed={item === group} onClick={() => setGroup(item)}
                  className="rounded-full border border-[#DCE4EB] bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-[#D45B27] aria-pressed:border-[#E9AD8F] aria-pressed:bg-[#FFF5EE] aria-pressed:text-[#A83E17]">
                  {groupLabels[item] ?? item}
                </button>
              ))}
            </div>
          )}
          <ProductGroup key={`${customer.id}-${group}`} category={categoryId} group={group} customer={customer} />
        </>
      )}
    </div>
  );
}
