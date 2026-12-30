import { useState, type FormEvent } from 'react';
import { ChevronDown, ChevronsUpDown, ChevronUp, Search } from 'lucide-react';
import type { LinkedCustomerProfile } from '../../data/chatSessionsData';
import {
  SpdvApiBadge,
  SpdvDataTable,
  SpdvFieldGrid,
  SpdvSearchCard,
  SpdvSimActionForm,
  SpdvSubTabs,
  spdvBtnPrimary,
  spdvBtnSecondary,
  spdvFieldClass,
  spdvFormatDate,
  spdvHeadingClass,
  spdvInDateRange,
  type SpdvProduct,
} from './SpdvShared';

/**
 * Thẻ chung (WC101, WC104, WC110, WC114, WC115)
 * ĐÃ LOẠI BỎ Huỷ cấp phép thẻ (WC102) theo quy ước đã chốt.
 */
export function CommonCardOpsPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [op, setOp] = useState<'wc101' | 'wc104' | 'wc110' | 'wc114' | 'wc115'>('wc101');
  const [merchantInfo, setMerchantInfo] = useState<{
    merchantId: string;
    dkkd: string;
    name: string;
    account: string;
    status: string;
    branch: string;
    address: string;
    collection: string;
    currency: string;
  } | null>(null);

  const cardNo = product.cardNumber ?? '9900000000006842';
  const rowNum = String(product.rowNumber);
  const rowNumOnline = String(100 + product.rowNumber);

  return (
    <div className="space-y-3 border-t border-[#E2E8EE]">
      <SpdvSubTabs
        label="Tác nghiệp thẻ chung"
        active={op}
        onChange={setOp}
        tabs={[
          { id: 'wc101', label: 'Cấp phép thẻ · WC101' },
          { id: 'wc104', label: 'Khoá code Internet (E) · WC104' },
          { id: 'wc110', label: 'Mở code Internet (E) · WC110' },
          { id: 'wc114', label: 'Đổi HM chi tiêu · WC114' },
          { id: 'wc115', label: 'Đổi HM rút tiền mặt · WC115' },
        ]}
      />
      <div className="space-y-3 px-3 pb-3">
        {op === 'wc101' && (
          <>
            <SpdvSearchCard
              title="Tra cứu thông tin đơn vị (Merchant)"
              apiState="ready"
              apiNote="CSM_GetInfoMerchant"
              fields={[{ name: 'merchant', label: 'Số Merchant', defaultValue: '001023456789' }]}
              onSearch={(vals) => {
                if (!vals.merchant) {
                  setMerchantInfo(null);
                  return;
                }
                setMerchantInfo({
                  merchantId: vals.merchant,
                  dkkd: '0100112437',
                  name: 'ĐVCNT Siêu thị Hà Nội',
                  account: '0011001234567',
                  status: 'Hoạt động',
                  branch: customer.branch,
                  address: '198 Trần Quang Khải, Hoàn Kiếm, Hà Nội',
                  collection: 'Có',
                  currency: 'VND',
                });
              }}
            />
            {merchantInfo && (
              <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                <div className={spdvHeadingClass}>
                  <span>Thông tin Merchant</span>
                  <SpdvApiBadge state="ready" note="CSM_GetInfoMerchant" />
                </div>
                <div className="p-3">
                  <SpdvFieldGrid
                    fields={[
                      { label: 'Số Merchant', value: merchantInfo.merchantId, mono: true },
                      { label: 'Số DKKD', value: merchantInfo.dkkd, mono: true },
                      { label: 'Tên Merchant', value: merchantInfo.name },
                      { label: 'Số tài khoản', value: merchantInfo.account, mono: true },
                      { label: 'Trạng thái', value: merchantInfo.status },
                      { label: 'Chi nhánh', value: merchantInfo.branch },
                      { label: 'Địa chỉ', value: merchantInfo.address },
                      { label: 'Nhờ thu', value: merchantInfo.collection },
                      { label: 'Loại tiền', value: merchantInfo.currency },
                    ]}
                  />
                </div>
              </section>
            )}
            <SpdvSimActionForm
              title="Cấp phép thẻ (WC101)"
              actionLabel="Cấp phép thẻ"
              apiName="AuthorizationCardByCardnumber"
              customer={customer}
              fields={[
                { name: 'cardNo', label: 'Số thẻ', required: true, defaultValue: cardNo, mono: true },
                { name: 'expiry', label: 'Ngày hết hạn', required: true, defaultValue: '03/29' },
                { name: 'merchantId', label: 'Số hiệu đơn vị', required: true, defaultValue: merchantInfo?.merchantId ?? '' },
                { name: 'amount', label: 'Số tiền', type: 'number', required: true, defaultValue: '1000000' },
                { name: 'cvv', label: 'Số CVV/CVC/CSC', defaultValue: '' },
                { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
              ]}
            />
          </>
        )}

        {op === 'wc104' && (
          <SpdvSimActionForm
            title="Khoá code chi tiêu Internet (E) (WC104)"
            actionLabel="Khoá code E"
            apiName="LockOnlinePayment"
            customer={customer}
            fields={[
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'rowNum', label: 'ROWNUM', readOnly: true, defaultValue: rowNum, mono: true },
              { name: 'rowNumOnline', label: 'ROWNUMONLINE', readOnly: true, defaultValue: rowNumOnline, mono: true },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}

        {op === 'wc110' && (
          <SpdvSimActionForm
            title="Mở code chi tiêu Internet (E) (WC110)"
            actionLabel="Mở code E"
            apiName="UnLockOnlinePayment"
            customer={customer}
            fields={[
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'rowNum', label: 'ROWNUM', readOnly: true, defaultValue: rowNum, mono: true },
              { name: 'rowNumOnline', label: 'ROWNUMONLINE', readOnly: true, defaultValue: rowNumOnline, mono: true },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}

        {op === 'wc114' && (
          <SpdvSimActionForm
            title="Thay đổi hạn mức chi tiêu Thẻ/CIF (WC114)"
            actionLabel="Cập nhật hạn mức chi tiêu"
            apiName="CreditAdvLimitTemprary/Default (Explorer: UpdateCreditLimitTemprary)"
            customer={customer}
            fields={[
              { name: 'cardNo', label: 'Số thẻ', required: true, readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'cardAcct', label: 'Số tài khoản thẻ', readOnly: true, defaultValue: product.accountNumber, mono: true },
              { name: 'rowNum', label: 'ROWNUM', readOnly: true, defaultValue: rowNum, mono: true },
              { name: 'rowNumOnline', label: 'ROWNUMONLINE', readOnly: true, defaultValue: rowNumOnline, mono: true },
              { name: 'orgLimit', label: 'Hạn mức CIF của tổ chức', readOnly: true, defaultValue: '200.000.000 VND' },
              { name: 'cifLimit', label: 'Hạn mức chi tiêu thẻ mức CIF', readOnly: true, defaultValue: product.amount },
              { name: 'newLimit', label: 'Hạn mức chi tiêu thẻ mới', type: 'number', required: true, defaultValue: '150000000' },
              { name: 'letterNo', label: 'Letter no', required: true, defaultValue: 'LTR-2026-001' },
              { name: 'startDate', label: 'Ngày bắt đầu', type: 'date', required: true, defaultValue: '2026-12-30' },
              { name: 'endDate', label: 'Ngày hiệu lực', type: 'date', required: true, defaultValue: '2027-01-30' },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}

        {op === 'wc115' && (
          <SpdvSimActionForm
            title="Thay đổi hạn mức rút tiền mặt Thẻ/CIF (WC115)"
            actionLabel="Cập nhật hạn mức rút tiền mặt"
            apiName="CashAdvLimitTemprary/Default (Explorer: UpdateCashAdvLimitTemprary)"
            customer={customer}
            fields={[
              { name: 'cardNo', label: 'Số thẻ', required: true, readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'cardAcct', label: 'Số tài khoản thẻ', readOnly: true, defaultValue: product.accountNumber, mono: true },
              { name: 'rowNum', label: 'ROWNUM', readOnly: true, defaultValue: rowNum, mono: true },
              { name: 'rowNumOnline', label: 'ROWNUMONLINE', readOnly: true, defaultValue: rowNumOnline, mono: true },
              { name: 'orgCashLimit', label: 'Hạn mức rút tiền mặt của tổ chức', readOnly: true, defaultValue: '50.000.000 VND' },
              { name: 'cifCashLimit', label: 'Hạn mức rút tiền mặt mức CIF', readOnly: true, defaultValue: '25.000.000 VND' },
              { name: 'newCashLimit', label: 'Hạn mức rút tiền mặt thẻ mới', type: 'number', required: true, defaultValue: '30000000' },
              { name: 'letterNo', label: 'Letter no', required: true, defaultValue: 'LTR-2026-002' },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Thẻ tín dụng · Gửi lại sao kê thẻ tín dụng qua email (WC106)
 */
export function CreditCardResendStatementForm({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  return (
    <div className="p-3">
      <SpdvSimActionForm
        title="Gửi lại sao kê thẻ tín dụng qua email (WC106)"
        actionLabel="Gửi lại sao kê"
        apiName="SendStatements"
        customer={customer}
        fields={[
          { name: 'cardNo', label: 'Số thẻ', required: true, readOnly: true, defaultValue: product.cardNumber ?? product.id, mono: true },
          { name: 'rowNum', label: 'ROWNUM', readOnly: true, defaultValue: String(product.rowNumber), mono: true },
          { name: 'rowNumOnline', label: 'ROWNUMONLINE', readOnly: true, defaultValue: String(100 + product.rowNumber), mono: true },
          { name: 'month', label: 'Tháng sao kê', type: 'month', required: true, defaultValue: '2026-11' },
          { name: 'email', label: 'Email nhận sao kê', readOnly: true, defaultValue: customer.email },
          { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
        ]}
      />
    </div>
  );
}

/**
 * Thẻ ghi nợ quốc tế · Tác nghiệp WC107, WC108, WC116 + Khoá vĩnh viễn (Chưa có API)
 */
export function DebitCardOperationsPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [tab, setTab] = useState<'lock' | 'activate' | 'unlock' | 'perm-lock' | 'perm-approve'>('lock');
  const cardNo = product.cardNumber ?? product.id;
  const hashCard = `HASH-${cardNo.slice(-4)}`;

  return (
    <div>
      <SpdvSubTabs
        nested
        label="Tác nghiệp thẻ ghi nợ quốc tế"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'lock', label: 'Khoá thẻ · WC107' },
          { id: 'activate', label: 'Kích hoạt thẻ · WC108' },
          { id: 'unlock', label: 'Mở khoá thẻ · WC116' },
          { id: 'perm-lock', label: 'Khoá vĩnh viễn', apiState: 'missing' },
          { id: 'perm-approve', label: 'Duyệt khoá vĩnh viễn', apiState: 'missing' },
        ]}
      />
      <div className="px-3 pb-3">
        {tab === 'lock' && (
          <SpdvSimActionForm
            title="Khoá thẻ ghi nợ (WC107)"
            actionLabel="Khoá thẻ ghi nợ"
            apiName="LockDebitCard"
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'hash', label: 'Hash số thẻ', readOnly: true, defaultValue: hashCard, mono: true },
              { name: 'blockCode', label: 'Trạng thái mới (block code)', type: 'select', options: ['L - Mất thẻ', 'S - Nghi lộ thông tin', 'T - Tạm khóa'] },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}
        {tab === 'activate' && (
          <SpdvSimActionForm
            title="Kích hoạt thẻ ghi nợ (WC108)"
            actionLabel="Kích hoạt thẻ"
            apiName="ActiveDebitCard"
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'hash', label: 'Hash số thẻ', readOnly: true, defaultValue: hashCard, mono: true },
              { name: 'status', label: 'Trạng thái hiện tại', readOnly: true, defaultValue: product.status },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}
        {tab === 'unlock' && (
          <SpdvSimActionForm
            title="Mở khoá thẻ ghi nợ (WC116)"
            actionLabel="Mở khoá thẻ"
            apiName="UnLockDebitCard"
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'hash', label: 'Hash số thẻ', readOnly: true, defaultValue: hashCard, mono: true },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        )}
        {tab === 'perm-lock' && (
          <SpdvSimActionForm
            title="Khoá vĩnh viễn thẻ ghi nợ"
            actionLabel="Gửi yêu cầu khoá vĩnh viễn"
            apiState="missing"
            note="Thêm mới (chưa có API) theo API SPDV R840. CSM hiện tại chưa có Workcode tác nghiệp này — giao diện đang dùng dữ liệu mô phỏng."
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'bulletin', label: 'Bulletin', type: 'select', options: ['Không chọn', 'Bản tin rủi ro nội bộ', 'Yêu cầu khách hàng'] },
              { name: 'reason', label: 'Lý do khóa thẻ', required: true, defaultValue: 'Thất lạc thẻ vĩnh viễn' },
              { name: 'feeCheck', label: 'Check phí phát hành lại', readOnly: true, defaultValue: 'Miễn phí (mô phỏng)' },
            ]}
          />
        )}
        {tab === 'perm-approve' && (
          <SpdvSimActionForm
            title="Duyệt yêu cầu khóa thẻ vĩnh viễn cho thẻ ghi nợ"
            actionLabel="Duyệt yêu cầu (KSV/LĐP)"
            apiState="missing"
            note="Thêm mới (chưa có API) theo API SPDV R841. Phân quyền KSV/LĐP trở lên (Duyệt / Từ chối)."
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'maker', label: 'Người khởi tạo', readOnly: true, defaultValue: 'agent_hn05' },
              { name: 'decision', label: 'Quyết định phê duyệt', type: 'select', options: ['Duyệt', 'Từ chối'] },
              { name: 'note', label: 'Ghi chú phê duyệt', defaultValue: '' },
            ]}
          />
        )}
      </div>
    </div>
  );
}

interface DomesticDebitRow {
  cardNo: string;
  displayCardNo: string;
  token: string;
  cardType: string;
  brand: string;
  productCode: string;
  issueDept: string;
  formFactor: string;
  cardTier: string;
  holderName: string;
  issueDate: string;
  expiryDate: string;
  issueBranch: string;
  statusCode: string;
  email: string;
  defaultAcct: string;
  relation: string;
  fullAccountNo: string;
}

const DOMESTIC_DEBIT_COLUMNS = [
  { key: 'displayCardNo', label: 'Số thẻ' },
  { key: 'token', label: 'Token thẻ' },
  { key: 'cardType', label: 'Loại thẻ' },
  { key: 'brand', label: 'Thương hiệu thẻ' },
  { key: 'productCode', label: 'Sản phẩm thẻ' },
  { key: 'issueDept', label: 'Phòng phát hành thẻ' },
  { key: 'formFactor', label: 'Hình thái thẻ hiện tại' },
  { key: 'cardTier', label: 'Hạng thẻ' },
  { key: 'holderName', label: 'Tên chủ thẻ' },
  { key: 'issueDate', label: 'Ngày phát hành' },
  { key: 'expiryDate', label: 'Ngày hết hạn' },
  { key: 'issueBranch', label: 'Chi nhánh phát hành' },
  { key: 'statusCode', label: 'Trạng thái' },
  { key: 'email', label: 'Email' },
  { key: 'defaultAcct', label: 'TK mặc định' },
  { key: 'relation', label: 'Relation' },
] as const;

type DomesticSortKey = (typeof DOMESTIC_DEBIT_COLUMNS)[number]['key'];

function buildDomesticDebitRows(customer: LinkedCustomerProfile): DomesticDebitRow[] {
  const holder = customer.name.toUpperCase();
  return [
    {
      cardNo: '9704368600001011',
      displayCardNo: '97043686...',
      token: '97043686J57dc85000000001',
      cardType: 'D',
      brand: 'VCB C24 EMV',
      productCode: '0197',
      issueDept: '',
      formFactor: '',
      cardTier: '',
      holderName: holder,
      issueDate: '12/17/2022 12:00:00 AM',
      expiryDate: '12/17/2028 12:00:00 AM',
      issueBranch: '25 - Sài Gòn Chợ Lớn',
      statusCode: '60',
      email: '-',
      defaultAcct: '000',
      relation: 'P',
      fullAccountNo: '9900000000268',
    },
    {
      cardNo: '9704368600002022',
      displayCardNo: '97043686...',
      token: '97043686U5d2b42000000002',
      cardType: 'D',
      brand: 'VCB C24 EMV',
      productCode: '0197',
      issueDept: '',
      formFactor: '',
      cardTier: '',
      holderName: holder,
      issueDate: '2/11/2020 12:00:00 AM',
      expiryDate: '2/11/2026 4:52:40 PM',
      issueBranch: '7 - Hồ Chí Minh',
      statusCode: '60',
      email: '-',
      defaultAcct: '000',
      relation: 'P',
      fullAccountNo: '9900000003624',
    },
    {
      cardNo: '9704360300003033',
      displayCardNo: '97043603...',
      token: '97043603S0040f4000000003',
      cardType: 'D',
      brand: '-',
      productCode: '0428',
      issueDept: '',
      formFactor: '',
      cardTier: '',
      holderName: holder,
      issueDate: '12/17/2021 12:00:00 AM',
      expiryDate: '12/17/2027 12:00:00 AM',
      issueBranch: '7 - Hồ Chí Minh',
      statusCode: '50',
      email: '-',
      defaultAcct: '000',
      relation: 'P',
      fullAccountNo: '9900000007351',
    },
    {
      cardNo: '9704368600004044',
      displayCardNo: '97043686...',
      token: '97043686Sad36d4000000004',
      cardType: 'D',
      brand: 'VCB C24 EMV',
      productCode: '0197',
      issueDept: '',
      formFactor: '',
      cardTier: '',
      holderName: holder,
      issueDate: '10/21/2021 12:00:00 AM',
      expiryDate: '10/21/2027 12:00:00 AM',
      issueBranch: '7 - Hồ Chí Minh',
      statusCode: '60',
      email: '-',
      defaultAcct: '000',
      relation: 'P',
      fullAccountNo: '9900000000268',
    },
    {
      cardNo: '9704368600005055',
      displayCardNo: '97043686...',
      token: '97043686X18bd13000000005',
      cardType: 'D',
      brand: 'VCB C24 EMV',
      productCode: '0197',
      issueDept: '',
      formFactor: '',
      cardTier: '',
      holderName: holder,
      issueDate: '4/29/2021 12:00:00 AM',
      expiryDate: '4/29/2027 12:00:00 AM',
      issueBranch: '7 - Hồ Chí Minh',
      statusCode: '60',
      email: '-',
      defaultAcct: '000',
      relation: 'P',
      fullAccountNo: '9900000003624',
    },
  ];
}

/**
 * Thẻ ghi nợ nội địa — Thông tin tìm kiếm, Danh sách thẻ (16 cột theo mẫu thực tế),
 * và các tab chi tiết / lịch sử bên dưới.
 */
export function DomesticDebitSection({ customer }: { customer: LinkedCustomerProfile }) {
  const allRows = buildDomesticDebitRows(customer);
  const [filters, setFilters] = useState({
    cif: '',
    cmnd: '',
    token: '',
    account: '',
    cardNo: '',
    holderName: '',
    issueDate: '',
    expiryDate: '',
  });
  const [sort, setSort] = useState<{ key: DomesticSortKey; asc: boolean } | null>(null);
  const [selectedToken, setSelectedToken] = useState<string>(allRows[0].token);
  const [mainTab, setMainTab] = useState<'info' | 'history'>('info');
  const [historySubTab, setHistorySubTab] = useState<'tx' | 'changes' | 'ecom'>('tx');
  const [txFilters, setTxFilters] = useState<Record<string, string>>({});
  const [changeFilters, setChangeFilters] = useState<Record<string, string>>({});
  const [ecomFilters, setEcomFilters] = useState<Record<string, string>>({});

  const filtered = allRows.filter((row) => {
    const q = (v: string) => v.trim().toLowerCase();
    if (q(filters.cif) && !customer.cif.toLowerCase().includes(q(filters.cif))) return false;
    if (q(filters.cmnd) && !(customer.identityDocument ?? '').toLowerCase().includes(q(filters.cmnd)))
      return false;
    if (q(filters.token) && !row.token.toLowerCase().includes(q(filters.token))) return false;
    if (q(filters.account) && !row.fullAccountNo.includes(q(filters.account)) && !row.defaultAcct.includes(q(filters.account)))
      return false;
    if (q(filters.cardNo) && !row.cardNo.toLowerCase().includes(q(filters.cardNo))) return false;
    if (q(filters.holderName) && !row.holderName.toLowerCase().includes(q(filters.holderName)))
      return false;
    if (q(filters.issueDate) && !row.issueDate.toLowerCase().includes(q(filters.issueDate)))
      return false;
    if (q(filters.expiryDate) && !row.expiryDate.toLowerCase().includes(q(filters.expiryDate)))
      return false;
    return true;
  });

  const sortedRows = sort
    ? [...filtered].sort((a, b) => {
        const cmp = a[sort.key].localeCompare(b[sort.key], 'vi', { numeric: true });
        return sort.asc ? cmp : -cmp;
      })
    : filtered;

  const selected = sortedRows.find((r) => r.token === selectedToken) ?? sortedRows[0] ?? allRows[0];
  const hashCard = `HASH-ND-${selected.cardNo.slice(-4)}`;

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setFilters({
      cif: String(data.get('cif') ?? ''),
      cmnd: String(data.get('cmnd') ?? ''),
      token: String(data.get('token') ?? ''),
      account: String(data.get('account') ?? ''),
      cardNo: String(data.get('cardNo') ?? ''),
      holderName: String(data.get('holderName') ?? ''),
      issueDate: String(data.get('issueDate') ?? ''),
      expiryDate: String(data.get('expiryDate') ?? ''),
    });
  };

  const txRows = [
    { date: '2026-11-18', time: '09:21:35', type: 'Rút tiền ATM', amount: '1.000.000', fee: '1.100', trace: '812401', resp: '00', atm: 'ATM-HN-02', ok: 'Thành công' },
    { date: '2026-11-14', time: '16:10:04', type: 'Thanh toán POS', amount: '350.000', fee: '0', trace: '812355', resp: '00', atm: '—', ok: 'Thành công' },
    { date: '2026-11-10', time: '20:05:19', type: 'Rút tiền ATM', amount: '0', fee: '0', trace: '812302', resp: '05', atm: 'ATM-HN-05', ok: 'Không thành công' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, txFilters.dateFrom, txFilters.dateTo) &&
      (!txFilters.status || r.ok === txFilters.status)
  );

  const changeRows = [
    { date: '2026-11-12', time: '09:15:00', action: 'Cập nhật thông tin thẻ nội địa', user: 'minhduc', reason: 'Cập nhật SĐT 3DS' },
  ].filter((r) => spdvInDateRange(r.date, changeFilters.from, changeFilters.to));

  const ecomRows = [
    { date: '2026-11-17', txId: `ECOM-ND-${selected.cardNo.slice(-4)}1`, merchant: 'Cổng thanh toán NAPAS', amount: '245.000', teller: 'TTV-01', status: '1', msg: 'Thành công', gateway: 'NAPAS' },
    { date: '2026-11-11', txId: `ECOM-ND-${selected.cardNo.slice(-4)}2`, merchant: 'Dịch vụ điện lực EVN', amount: '620.000', teller: 'TTV-02', status: '1', msg: 'Thành công', gateway: 'NAPAS' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, ecomFilters.from, ecomFilters.to) &&
      (!ecomFilters.gateway || r.gateway === ecomFilters.gateway)
  );

  const domesticSearchFields = [
    { name: 'cif', label: 'CIF', type: 'text' },
    { name: 'cmnd', label: 'CMND', type: 'text' },
    { name: 'token', label: 'Token thẻ', type: 'text' },
    { name: 'account', label: 'Số tài khoản', type: 'text' },
    { name: 'cardNo', label: 'Số thẻ', type: 'text' },
    { name: 'holderName', label: 'Tên chủ thẻ', type: 'text' },
    { name: 'issueDate', label: 'Ngày phát hành', type: 'date' },
    { name: 'expiryDate', label: 'Ngày hết hạn', type: 'date' },
  ] as const;

  return (
    <div className="@container overflow-hidden rounded-xl border border-[#DCE4EB] bg-white">
      {/* 1. Form tìm kiếm — giữ nguyên layout giống Thẻ ghi nợ quốc tế */}
      <div className="px-3 py-2.5">
        <form
          aria-label="Tìm kiếm Thẻ ghi nợ nội địa"
          onSubmit={handleSearch}
          onReset={() =>
            setFilters({
              cif: '',
              cmnd: '',
              token: '',
              account: '',
              cardNo: '',
              holderName: '',
              issueDate: '',
              expiryDate: '',
            })
          }
        >
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,155px),1fr))] gap-x-3 gap-y-2">
            {domesticSearchFields.map((field) => (
              <label
                key={field.name}
                className="grid min-w-0 gap-1 text-[11px] font-semibold text-[#465E70]"
              >
                {field.label}
                <input
                  name={field.name}
                  type={field.type}
                  className={`w-full ${spdvFieldClass}`}
                />
              </label>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <button type="reset" className={spdvBtnSecondary}>
              Làm mới
            </button>
            <button type="submit" className={spdvBtnPrimary}>
              <Search size={13} aria-hidden="true" /> Tìm kiếm
            </button>
          </div>
        </form>
      </div>

      {/* 2. Danh sách thẻ — cùng layout Thẻ ghi nợ quốc tế, đúng 16 cột theo mẫu thực tế */}
      <h3 className="border-t border-[#E2E8EE] px-3 py-2.5 text-[12px] font-bold">
        Danh sách thẻ
      </h3>
      <div className="overflow-x-auto border-y border-[#E2E8EE]">
        <table aria-label="Danh sách thẻ ghi nợ nội địa" className="w-full min-w-max text-left text-[12px]">
          <thead className="bg-[#F1F5F8] text-[11px] text-[#465E70]">
            <tr>
              {DOMESTIC_DEBIT_COLUMNS.map((col) => {
                const dir = sort?.key === col.key ? (sort.asc ? 'ascending' : 'descending') : undefined;
                const Icon = dir === 'ascending' ? ChevronUp : dir === 'descending' ? ChevronDown : ChevronsUpDown;
                return (
                  <th key={col.key} scope="col" aria-sort={dir} className="whitespace-nowrap px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setSort({ key: col.key, asc: dir !== 'ascending' })}
                      className="flex w-full items-center justify-between gap-1.5 text-left hover:text-[#A83E17]"
                    >
                      <span>{col.label}</span>
                      <Icon size={12} aria-hidden="true" className={dir ? 'text-[#A83E17]' : 'text-slate-500'} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8EEF3]">
            {sortedRows.map((row) => {
              const isActive = row.token === selected.token;
              return (
                <tr
                  key={row.token}
                  onClick={() => setSelectedToken(row.token)}
                  className={`cursor-pointer ${isActive ? 'bg-[#FFF5EE]' : 'hover:bg-slate-50'}`}
                >
                  <td className="whitespace-nowrap px-3 py-2 font-mono">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedToken(row.token);
                      }}
                      className="rounded text-left font-semibold text-[#A83E17] hover:underline"
                      title={row.cardNo}
                    >
                      {row.displayCardNo}
                    </button>
                  </td>
                  <td className="max-w-[190px] truncate whitespace-nowrap px-3 py-2 font-mono text-slate-600" title={row.token}>
                    {row.token}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">{row.cardType}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.brand}</td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono">{row.productCode}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.issueDept || '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.formFactor || '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.cardTier || '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.holderName}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">{row.issueDate}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">{row.expiryDate}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.issueBranch}</td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono">{row.statusCode}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.email}</td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono">{row.defaultAcct}</td>
                  <td className="whitespace-nowrap px-3 py-2">{row.relation}</td>
                </tr>
              );
            })}
            {sortedRows.length === 0 && (
              <tr>
                <td colSpan={DOMESTIC_DEBIT_COLUMNS.length} className="px-3 py-5 text-center text-slate-600">
                  Không có thẻ phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Khu vực tra cứu chi tiết theo template chuẩn Tài khoản thanh toán */}
      <SpdvSubTabs
        label="Nội dung tra cứu thẻ ghi nợ nội địa"
        active={mainTab}
        onChange={setMainTab}
        tabs={[
          { id: 'info', label: 'Thông tin thẻ ghi nợ' },
          { id: 'history', label: 'Lịch sử' },
        ]}
      />

      {mainTab === 'info' && (
        <div className="p-3">
          <SpdvFieldGrid
            fields={[
              { label: 'CIF', value: customer.cif, important: true, mono: true },
              { label: 'Số thẻ', value: selected.cardNo, important: true, mono: true },
              { label: 'Token thẻ', value: selected.token, mono: true },
              { label: 'Hash số thẻ', value: hashCard, mono: true },
              { label: 'Loại thẻ', value: selected.cardType },
              { label: 'Thương hiệu thẻ', value: selected.brand },
              { label: 'Sản phẩm thẻ', value: selected.productCode },
              { label: 'Tên chủ thẻ', value: selected.holderName },
              { label: 'Ngày phát hành', value: selected.issueDate },
              { label: 'Ngày hết hạn', value: selected.expiryDate },
              { label: 'Chi nhánh phát hành', value: selected.issueBranch },
              { label: 'Phòng phát hành thẻ', value: selected.issueDept || '—' },
              { label: 'Hình thái thẻ hiện tại', value: selected.formFactor || '—' },
              { label: 'Hạng thẻ', value: selected.cardTier || '—' },
              { label: 'Trạng thái', value: selected.statusCode },
              { label: 'Email', value: selected.email },
              { label: 'TK mặc định', value: selected.defaultAcct, mono: true },
              { label: 'Relation', value: selected.relation },
              { label: 'Primary Acct', value: selected.fullAccountNo, mono: true },
              { label: 'Phone', value: customer.phone },
              { label: 'ID Number', value: customer.identityDocument ?? '—' },
              { label: 'Tình trạng xác thực thẻ', value: 'Đã xác thực' },
            ]}
          />
        </div>
      )}

      {mainTab === 'history' && (
        <>
          <SpdvSubTabs
            nested
            label="Loại lịch sử thẻ ghi nợ nội địa"
            active={historySubTab}
            onChange={setHistorySubTab}
            tabs={[
              { id: 'tx', label: 'Lịch sử giao dịch' },
              { id: 'changes', label: 'Lịch sử tác động' },
              { id: 'ecom', label: 'Lịch sử GD TMĐT', apiState: 'clarify' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {historySubTab === 'tx' && (
              <>
                <SpdvSearchCard
                  key={`tx-search-${selected.cardNo}`}
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetDebitCardTransactionHistory"
                  fields={[
                    { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                    { name: 'cardNumber', label: 'Số thẻ ghi nợ', readOnly: true, defaultValue: selected.cardNo, mono: true },
                    { name: 'hashnumber', label: 'Hash số thẻ', readOnly: true, defaultValue: hashCard, mono: true },
                    { name: 'dateFrom', label: 'Từ ngày', type: 'date' },
                    { name: 'dateTo', label: 'Đến ngày', type: 'date' },
                    { name: 'status', label: 'Tình trạng', type: 'select', options: ['Thành công', 'Không thành công'] },
                  ]}
                  onSearch={setTxFilters}
                />
                <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                  <h3 className={spdvHeadingClass}>
                    <span>Danh sách lịch sử giao dịch</span>
                  </h3>
                  <div className="p-3">
                    <SpdvDataTable
                      label="Danh sách lịch sử giao dịch thẻ ghi nợ nội địa"
                      columns={[
                        'Message type',
                        'Số thẻ',
                        'Số tài khoản',
                        'Loại giao dịch',
                        'Số tiền',
                        'Phí',
                        'Số trace',
                        'Response Code',
                        'Máy ATM',
                        'LOCALDATE',
                        'LOCALTIME',
                        'TERMINALTRA',
                        'Pcode',
                      ]}
                      rows={txRows.map((r) => [
                        r.resp === '00' ? '0200' : '0420',
                        selected.cardNo,
                        selected.fullAccountNo,
                        r.type,
                        r.amount,
                        r.fee,
                        r.trace,
                        r.resp,
                        r.atm,
                        spdvFormatDate(r.date),
                        r.time,
                        `TM${r.trace}`,
                        '000000',
                      ])}
                      emptyMessage="Không có giao dịch trong khoảng ngày đã chọn."
                    />
                    {txRows.length > 0 && (
                      <p role="status" className="mt-2 text-[11.5px] text-slate-600">
                        Hiển thị 1–{txRows.length} trong {txRows.length} giao dịch
                      </p>
                    )}
                  </div>
                </section>
              </>
            )}

            {historySubTab === 'changes' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetDebitCardActionHistory"
                  fields={[
                    { name: 'cardNo', label: 'Số thẻ ghi nợ', readOnly: true, defaultValue: selected.cardNo, mono: true },
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setChangeFilters}
                />
                <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                  <h3 className={spdvHeadingClass}>
                    <span>Danh sách lịch sử tác động</span>
                  </h3>
                  <div className="p-3">
                    <SpdvDataTable
                      label="Danh sách lịch sử tác động thẻ ghi nợ nội địa"
                      columns={['Số thẻ', 'Ngày thực hiện', 'Giờ thực hiện', 'Loại tác nghiệp', 'User thực hiện', 'Reason']}
                      rows={changeRows.map((r) => [
                        selected.cardNo,
                        spdvFormatDate(r.date),
                        r.time,
                        r.action,
                        r.user,
                        r.reason,
                      ])}
                      emptyMessage="Không có lịch sử tác động trong khoảng ngày đã chọn."
                    />
                    {changeRows.length > 0 && (
                      <p role="status" className="mt-2 text-[11.5px] text-slate-600">
                        Hiển thị 1–{changeRows.length} trong {changeRows.length} bản ghi
                      </p>
                    )}
                  </div>
                </section>
              </>
            )}

            {historySubTab === 'ecom' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="GetCardEcommerceTransactionHistory — API SPDV R1042: Cần đánh giá lại"
                  fields={[
                    { name: 'cardNo', label: 'Số thẻ ghi nợ', readOnly: true, defaultValue: selected.cardNo, mono: true },
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                    { name: 'gateway', label: 'Cổng thanh toán / Loại merchant', type: 'select', options: ['NAPAS'] },
                  ]}
                  onSearch={setEcomFilters}
                />
                <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                  <h3 className={spdvHeadingClass}>
                    <span>Danh sách lịch sử giao dịch thương mại điện tử</span>
                    <SpdvApiBadge state="clarify" note="API SPDV R1042: Cần đánh giá lại" />
                  </h3>
                  <div className="space-y-2.5 p-3">
                    <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-800">
                      Cần đánh giá lại theo API SPDV R1042 (hiện tại một số trường chưa lấy được dữ liệu từ API). Hiển thị dữ liệu mô phỏng.
                    </p>
                    <SpdvDataTable
                      label="Danh sách lịch sử GD TMĐT thẻ ghi nợ nội địa"
                      columns={['Ngày giao dịch', 'Tên khách hàng', 'Số thẻ', 'Mã giao dịch', 'Số tài khoản', 'Đơn vị CNT', 'Số tiền', 'Teller', 'Trạng thái', 'Message', 'Cổng']}
                      rows={ecomRows.map((r) => [
                        spdvFormatDate(r.date),
                        customer.name,
                        selected.cardNo,
                        r.txId,
                        selected.fullAccountNo,
                        r.merchant,
                        r.amount,
                        r.teller,
                        r.status,
                        r.msg,
                        r.gateway,
                      ])}
                      emptyMessage="Không có giao dịch thương mại điện tử phù hợp."
                    />
                    {ecomRows.length > 0 && (
                      <p role="status" className="text-[11.5px] text-slate-600">
                        Hiển thị 1–{ecomRows.length} trong {ecomRows.length} giao dịch
                      </p>
                    )}
                  </div>
                </section>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Liên kết ví (WC432 · GetWalletLinkedInfo · NAPAS · JCB · WC155 · WC156)
 */
export function WalletLinkedPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [tab, setTab] = useState<'tokens' | 'napas' | 'jcb' | 'wc155' | 'wc156' | 'r1789' | 'r1788'>('tokens');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [linkedFilters, setLinkedFilters] = useState<Record<string, string>>({});
  const cardNo = product.cardNumber ?? '9900000000006842';
  const tokenVal = `TOK-${cardNo.slice(-4)}-${product.name.slice(0, 2).toUpperCase()}`;

  const rows = [
    { card: cardNo, cardToken: '97043686J57dc85000000001', wallet: 'Apple Pay', token: `AP-TOK-${cardNo.slice(-4)}`, tokenStatus: 'Đang hoạt động', code: '00', status: 'Thành công', otpPhone: customer.phone, ptxt: 'Smart OTP', seid: 'SEID-04882910', device: 'iPhone 15 Pro', activated: '2026-08-12', flow: 'Push Provisioning' },
    { card: cardNo, cardToken: '97043686U5d2b42000000002', wallet: 'Google Pay', token: `GP-TOK-${cardNo.slice(-4)}`, tokenStatus: 'Đang hoạt động', code: '00', status: 'Thành công', otpPhone: customer.phone, ptxt: 'SMS OTP', seid: 'SEID-99210412', device: 'Android Pixel', activated: '2026-09-20', flow: 'Manual Entry' },
    { card: '9900000000009206', cardToken: '97043603S0040f4000000003', wallet: 'Samsung Pay', token: 'SP-TOK-9206', tokenStatus: 'Tạm khóa', code: '05', status: 'Đã khóa tạm thời', otpPhone: customer.phone, ptxt: 'Smart OTP', seid: 'SEID-77120344', device: 'Galaxy S24 Ultra', activated: '2026-10-05', flow: 'Push Provisioning' },
  ].filter(
    (r) =>
      (!filters.wallet || r.wallet === filters.wallet) &&
      (!filters.cardToken || r.cardToken.toLowerCase().includes(filters.cardToken.trim().toLowerCase())) &&
      (!filters.from || r.activated >= filters.from) &&
      (!filters.to || r.activated <= filters.to)
  );

  return (
    <div>
      <SpdvSubTabs
        label="Liên kết ví & Token thẻ"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'tokens', label: 'Token liên kết ví · WC432', apiState: 'clarify' },
          { id: 'napas', label: 'Token NAPAS', apiState: 'clarify' },
          { id: 'jcb', label: 'Token JCB', apiState: 'clarify' },
          { id: 'wc155', label: 'Khoá Token · WC155', apiState: 'missing' },
          { id: 'wc156', label: 'Kích hoạt lại Token · WC156', apiState: 'missing' },
          { id: 'r1789', label: 'Dịch vụ liên kết thẻ', apiState: 'missing' },
          { id: 'r1788', label: 'Khoá/Khôi phục/Huỷ/Ngắt token', apiState: 'missing' },
        ]}
      />
      <div className="space-y-3 p-3">
        {tab === 'tokens' && (
          <>
            <SpdvSearchCard
              title="Thông tin tìm kiếm"
              apiState="clarify"
              apiNote="GetWalletLinkedInfo — cần xác nhận model trả về"
              fields={[
                { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                { name: 'cardToken', label: 'Token thẻ', mono: true },
                { name: 'from', label: 'Từ ngày', type: 'date' },
                { name: 'to', label: 'Đến ngày', type: 'date' },
                { name: 'wallet', label: 'Loại ví', type: 'select', options: ['Apple Pay', 'Google Pay', 'Samsung Pay', 'Garmin Pay'] },
              ]}
              onSearch={setFilters}
            />
            <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
              <h3 className={spdvHeadingClass}>
                <span>Danh sách token thẻ liên kết ví (WC432)</span>
                <SpdvApiBadge state="clarify" note="GetWalletLinkedInfo — cần xác nhận model trả về" />
              </h3>
              <div className="space-y-2.5 p-3">
                <SpdvDataTable
                  label="Danh sách token thẻ liên kết ví"
                  columns={[
                    'Số thẻ',
                    'Token thẻ',
                    'Loại ví',
                    'Giá trị token ví',
                    'Trạng thái của token ví',
                    'Code',
                    'Trạng thái',
                    'Số điện thoại nhận OTP',
                    'PTXT của giao dịch liên kết',
                    'Số SEID của thiết bị',
                    'Loại thiết bị',
                    'Ngày kích hoạt',
                    'Luồng xử lý',
                  ]}
                  rows={rows.map((r) => [
                    r.card,
                    r.cardToken,
                    r.wallet,
                    r.token,
                    r.tokenStatus,
                    r.code,
                    r.status,
                    r.otpPhone,
                    r.ptxt,
                    r.seid,
                    r.device,
                    spdvFormatDate(r.activated),
                    r.flow,
                  ])}
                />
                {rows.length > 0 && (
                  <p role="status" className="text-[11.5px] text-slate-600">
                    Hiển thị 1–{rows.length} trong {rows.length} token
                  </p>
                )}
              </div>
            </section>
          </>
        )}
        {(tab === 'napas' || tab === 'jcb') && (
          <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
            <div className={spdvHeadingClass}>
              <span>Tra cứu token thẻ liên kết {tab === 'napas' ? 'NAPAS' : 'JCB'}</span>
              <SpdvApiBadge state="clarify" note="Input/Output tương tự Apple Pay (R1158/R1159)" />
            </div>
            <div className="p-3">
              <SpdvDataTable
                label={`Token thẻ ${tab.toUpperCase()}`}
                columns={['Loại mạng lưới', 'Số thẻ', 'Giá trị token ví', 'Trạng thái token', 'Ngày kích hoạt', 'Luồng xử lý']}
                rows={[
                  [tab.toUpperCase(), cardNo, `${tab.toUpperCase()}-${cardNo.slice(-4)}`, 'Đang hoạt động', '15/10/2026', 'Tokenization'],
                ]}
              />
            </div>
          </section>
        )}
        {tab === 'wc155' && (
          <SpdvSimActionForm
            title="WC 155 · Khóa Token thẻ (ApplePay/SamsungPay/Google Wallet...)"
            actionLabel="Khóa Token thẻ"
            apiState="missing"
            note="Thêm mới (chưa có API) theo API SPDV R1160 — CSM có WC 155 nhưng chưa tích hợp."
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'token', label: 'Giá trị token ví', required: true, defaultValue: tokenVal, mono: true },
              { name: 'wallet', label: 'Loại ví', type: 'select', options: ['Apple Pay', 'Google Pay', 'Samsung Pay', 'Garmin Pay'] },
              { name: 'reason', label: 'Lý do khóa token', required: true, defaultValue: 'Khách hàng nghi ngờ lộ thiết bị' },
            ]}
          />
        )}
        {tab === 'wc156' && (
          <SpdvSimActionForm
            title="WC 156 · Kích hoạt / kích hoạt lại Token thẻ"
            actionLabel="Kích hoạt lại Token"
            apiState="missing"
            note="Thêm mới (chưa có API) theo API SPDV R1161 — CSM có WC 156 nhưng chưa tích hợp."
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'token', label: 'Giá trị token ví', required: true, defaultValue: tokenVal, mono: true },
              { name: 'wallet', label: 'Loại ví', type: 'select', options: ['Apple Pay', 'Google Pay', 'Samsung Pay', 'Garmin Pay'] },
            ]}
          />
        )}
        {tab === 'r1789' && (
          <>
            <SpdvSearchCard
              title="Inquiry thông tin thẻ truy vấn dịch vụ liên kết"
              apiState="missing"
              apiNote="API SPDV R1789 — Chưa có API"
              fields={[
                { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                { name: 'cardNo', label: 'Số thẻ', defaultValue: cardNo, mono: true },
                { name: 'type', label: 'Loại liên kết', type: 'select', options: ['Ví điện tử', 'Apple Pay', 'Samsung Pay', 'Google Pay'] },
              ]}
              onSearch={setLinkedFilters}
            />
            <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
              <h3 className={spdvHeadingClass}>
                <span>Danh sách dịch vụ liên kết từ nguồn thẻ</span>
                <SpdvApiBadge state="missing" note="API SPDV R1789 — Chưa có API" />
              </h3>
              <div className="space-y-2.5 p-3">
                <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-800">
                  Thêm mới (chưa có API, R1789 — BA VCB đánh giá). Dữ liệu hiển thị đang mô phỏng.
                </p>
                <SpdvDataTable
                  label="Dịch vụ liên kết thẻ"
                  columns={['Loại liên kết', 'Nhà cung cấp', 'Số thẻ', 'Mã token', 'Trạng thái', 'Ngày liên kết']}
                  rows={[
                    ['Ví điện tử', 'MoMo', cardNo, `EWS-${cardNo.slice(-4)}`, 'Đang liên kết', '10/06/2025'],
                    ['Apple Pay', 'Apple', cardNo, `AP-TOK-${cardNo.slice(-4)}`, 'Đang hoạt động', '12/08/2026'],
                    ['Samsung Pay', 'Samsung', cardNo, `SP-TOK-${cardNo.slice(-4)}`, 'Đang hoạt động', '22/09/2026'],
                  ].filter((r) => !linkedFilters.type || r[0] === linkedFilters.type)}
                />
              </div>
            </section>
          </>
        )}
        {tab === 'r1788' && (
          <SpdvSimActionForm
            title="Khoá / khôi phục / huỷ / ngắt token thẻ"
            actionLabel="Thực hiện thao tác"
            apiState="missing"
            note="Thêm mới (chưa có API, R1788 — BA VCB đánh giá). Hỗ trợ ngắt liên kết VĐT đi từ nguồn thẻ."
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'cardNo', label: 'Số thẻ', readOnly: true, defaultValue: cardNo, mono: true },
              { name: 'token', label: 'Giá trị token thẻ / ví', required: true, defaultValue: tokenVal, mono: true },
              { name: 'action', label: 'Thao tác', type: 'select', options: ['Khoá token thẻ', 'Khôi phục token thẻ', 'Huỷ token thẻ', 'Ngắt liên kết ví điện tử'] },
              { name: 'service', label: 'Dịch vụ liên kết', type: 'select', options: ['Ví điện tử', 'Apple Pay', 'Samsung Pay', 'Google Pay'] },
              { name: 'reason', label: 'Lý do', required: true, defaultValue: 'Theo yêu cầu khách hàng' },
            ]}
          />
        )}
      </div>
    </div>
  );
}
