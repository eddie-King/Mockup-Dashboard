import { useState } from 'react';
import type { LinkedCustomerProfile } from '../../data/chatSessionsData';
import {
  SpdvApiBadge,
  SpdvDataTable,
  SpdvFieldGrid,
  SpdvSearchCard,
  SpdvSimActionForm,
  SpdvSubTabs,
  spdvFormatDate,
  spdvHeadingClass,
  spdvInDateRange,
  type SpdvApiState,
  type SpdvProduct,
} from './SpdvShared';

function HistoryListCard({
  title,
  label,
  columns,
  rows,
  apiState,
  apiNote,
  note,
  unit = 'bản ghi',
  emptyMessage = 'Không có dữ liệu phù hợp.',
}: {
  title: string;
  label: string;
  columns: readonly string[];
  rows: (string | number)[][];
  apiState?: SpdvApiState;
  apiNote?: string;
  note?: string;
  unit?: string;
  emptyMessage?: string;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
      <h3 className={spdvHeadingClass}>
        <span>{title}</span>
        {apiState && <SpdvApiBadge state={apiState} note={apiNote} />}
      </h3>
      <div className="space-y-2.5 p-3">
        {note && (
          <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-800">
            {note}
          </p>
        )}
        <SpdvDataTable label={label} columns={columns} rows={rows} emptyMessage={emptyMessage} />
        {rows.length > 0 && (
          <p role="status" className="text-[11.5px] text-slate-600">
            Hiển thị 1–{rows.length} trong {rows.length} {unit}
          </p>
        )}
      </div>
    </section>
  );
}

/**
 * 1. Dịch vụ chung · Hủy dịch vụ NHĐT cũ (IB/MB/VCBPAY) · WC149
 */
export function LegacyDigitalCancelPanel({ customer }: { customer: LinkedCustomerProfile }) {
  const [section, setSection] = useState<'cancel'>('cancel');
  const [tab, setTab] = useState<'info' | 'ops'>('info');
  const [found, setFound] = useState(true);

  return (
    <div>
      <SpdvSubTabs
        label="Tác nghiệp chung ngân hàng điện tử"
        active={section}
        onChange={setSection}
        tabs={[{ id: 'cancel', label: 'Hủy ngân hàng điện tử' }]}
      />
      <SpdvSubTabs
        nested
        label="Hủy ngân hàng điện tử"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'info', label: 'Thông tin dịch vụ' },
          { id: 'ops', label: 'Tác nghiệp' },
        ]}
      />
      {tab === 'info' && (
        <div className="space-y-3 px-3 pb-3">
          <SpdvSearchCard
            key={`legacy-search-${customer.cif}`}
            title="Thông tin tìm kiếm"
            apiState="ready"
            apiNote="OMI_GetOldCustomerInfo — Explorer chưa khai báo model trả về"
            fields={[{ name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true }]}
            onSearch={(vals) => setFound(Boolean(vals.cif || customer.cif))}
          />
          <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
            <h3 className={spdvHeadingClass}>
              <span>Thông tin dịch vụ NHĐT cũ (IB/MB/VCBPAY)</span>
              <SpdvApiBadge state="clarify" note="OMI_GetOldCustomerInfo (model trả về chưa khai báo)" />
            </h3>
            <div className="p-3">
              {found ? (
                <SpdvFieldGrid
                  fields={[
                    { label: 'MB', value: 'Đang đăng ký (cũ)' },
                    { label: 'IB', value: 'Đã ngừng chuyển đổi' },
                    { label: 'CIF', value: customer.cif, mono: true },
                    { label: 'Họ tên', value: customer.name },
                    { label: 'CMND', value: customer.identityDocument ?? '—' },
                  ]}
                />
              ) : (
                <p className="py-4 text-center text-[12px] text-slate-500">Không có dữ liệu phù hợp.</p>
              )}
            </div>
          </section>
        </div>
      )}
      {tab === 'ops' && (
        <div className="px-3 pb-3">
          <SpdvSimActionForm
            title="Hủy ngân hàng điện tử · WC149"
            actionLabel="Hủy ngân hàng điện tử"
            apiName="OMI_CancelOldCustomer"
            apiState="ready"
            customer={customer}
            fields={[
              { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
              { name: 'user', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
            ]}
          />
        </div>
      )}
    </div>
  );
}

/**
 * 2. SMS Banking (WC420, WC128, WC129, WC130)
 */
export function SmsBankingPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [tab, setTab] = useState<'info' | 'history' | 'ops'>('info');
  const [historySub, setHistorySub] = useState<'messages' | 'actions'>('messages');
  const [op, setOp] = useState<'lock' | 'cancel' | 'register'>('lock');
  const [msgFilters, setMsgFilters] = useState<Record<string, string>>({});
  const [hisFilters, setHisFilters] = useState<Record<string, string>>({});

  const messages = [
    { date: '2026-11-18', time: '09:21:40', partner: 'VCB', source: 'SMS Banking', carrier: 'Viettel', type: 'Biến động số dư', status: 'Thành công', text: `SD TK ${product.accountNumber.slice(-4)} +300,000 VND luc 18/11/2026 09:21.` },
    { date: '2026-11-17', time: '16:05:12', partner: 'VCB', source: 'Digibank', carrier: 'Viettel', type: 'OTP', status: 'Thành công', text: 'Ma OTP xac thuc giao dich cua Quy khach la ••••••.' },
    { date: '2026-11-15', time: '11:42:08', partner: 'VCB', source: 'SMS Banking', carrier: 'VinaPhone', type: 'Biến động số dư', status: 'Thất bại', text: 'Gui tin nhan SMS chu dong that bai (nha mang bao ban).' },
  ].filter(
    (m) =>
      spdvInDateRange(m.date, msgFilters.dateFrom, msgFilters.dateTo) &&
      (!msgFilters.type || m.type === msgFilters.type) &&
      (!msgFilters.partner || m.partner === msgFilters.partner) &&
      (!msgFilters.telecom || m.carrier === msgFilters.telecom) &&
      (!msgFilters.source || m.source === msgFilters.source)
  );

  const history = [
    { date: '2026-11-05', type: 'Đăng ký', status: 'Thành công', channel: 'Quầy', teller: 'TTV01', seq: 'SMS-011', sup: 'SUP01' },
    { date: '2026-10-18', type: 'Thay đổi', status: 'Thành công', channel: 'Digibank', teller: 'AUTO', seq: 'SMS-008', sup: '—' },
  ].filter(
    (h) =>
      spdvInDateRange(h.date, hisFilters.dateFrom, hisFilters.dateTo) &&
      (!hisFilters.transactionType || h.type === hisFilters.transactionType)
  );

  return (
    <div>
      <SpdvSubTabs
        label="Nội dung tra cứu SMS Banking"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'info', label: 'Thông tin dịch vụ' },
          { id: 'history', label: 'Lịch sử' },
          { id: 'ops', label: 'Tác nghiệp' },
        ]}
      />

      {tab === 'info' && (
        <div className="p-3">
          <SpdvFieldGrid
            fields={[
              { label: 'SĐT đăng ký SMS', value: customer.phone, important: true },
              { label: 'Chi nhánh', value: customer.branch },
              { label: 'User ĐK', value: 'TTV-01' },
              { label: 'Ngày ĐK đầu tiên', value: '18/03/2025' },
              { label: 'Ngày ĐK gần nhất', value: '05/11/2026' },
              { label: 'Kênh GD', value: 'Quầy giao dịch' },
              { label: 'Trạng thái', value: product.status },
              { label: 'Tài khoản MĐ', value: product.accountNumber, mono: true },
              { label: 'Tình trạng tin nhắn chủ động', value: 'Đang kích hoạt' },
              { label: 'Miễn phí', value: 'Không' },
            ]}
          />
        </div>
      )}

      {tab === 'history' && (
        <>
          <SpdvSubTabs
            nested
            label="Loại lịch sử SMS Banking"
            active={historySub}
            onChange={setHistorySub}
            tabs={[
              { id: 'messages', label: 'Danh sách tin nhắn' },
              { id: 'actions', label: 'Lịch sử tương tác tin nhắn chủ động' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {historySub === 'messages' && (
              <>
                <SpdvSearchCard
                  key={`sms-msg-${customer.phone}`}
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetSMSList"
                  fields={[
                    { name: 'dateFrom', label: 'Từ ngày', type: 'date' },
                    { name: 'dateTo', label: 'Đến ngày', type: 'date' },
                    { name: 'partner', label: 'Đối tác', type: 'select', options: ['VCB'] },
                    { name: 'phoneNumber', label: 'Số điện thoại *', defaultValue: customer.phone },
                    { name: 'telecom', label: 'Nhà mạng', type: 'select', options: ['Viettel', 'VinaPhone', 'MobiFone'] },
                    { name: 'source', label: 'Nguồn', type: 'select', options: ['SMS Banking', 'Digibank'] },
                    { name: 'type', label: 'Loại tin nhắn', type: 'select', options: ['Biến động số dư', 'OTP'] },
                  ]}
                  onSearch={setMsgFilters}
                />
                <HistoryListCard
                  title="Danh sách tin nhắn"
                  label="Danh sách tin nhắn SMS Banking"
                  columns={[
                    'Số điện thoại',
                    'Thời gian gửi tin nhắn',
                    'Đối tác',
                    'Nguồn',
                    'Nhà mạng',
                    'Loại tin nhắn',
                    'Tình trạng',
                    'Nội dung tin nhắn',
                  ]}
                  rows={messages.map((m) => [
                    customer.phone,
                    `${spdvFormatDate(m.date)} ${m.time}`,
                    m.partner,
                    m.source,
                    m.carrier,
                    m.type,
                    m.status,
                    m.text,
                  ])}
                  unit="tin nhắn"
                />
              </>
            )}
            {historySub === 'actions' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetSMSActionHistory"
                  fields={[
                    { name: 'phoneNumber', label: 'Số điện thoại', readOnly: true, defaultValue: customer.phone },
                    { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                    { name: 'dateFrom', label: 'Từ ngày', type: 'date' },
                    { name: 'dateTo', label: 'Đến ngày', type: 'date' },
                    { name: 'transactionType', label: 'Loại giao dịch', type: 'select', options: ['Đăng ký', 'Thay đổi', 'Hủy đăng ký'] },
                  ]}
                  onSearch={setHisFilters}
                />
                <HistoryListCard
                  title="Danh sách lịch sử tương tác tin nhắn chủ động"
                  label="Lịch sử tương tác SMS"
                  columns={[
                    'CIF',
                    'Số điện thoại',
                    'Số tài khoản',
                    'Tên khách hàng',
                    'Loại giao dịch',
                    'Trạng thái giao dịch',
                    'Số tài khoản mới',
                    'Ngày GD',
                    'Kênh GD',
                    'Chi nhánh',
                    'Teller ID',
                    'Sequence',
                    'SupID',
                  ]}
                  rows={history.map((h) => [
                    customer.cif,
                    customer.phone,
                    product.accountNumber,
                    customer.name,
                    h.type,
                    h.status,
                    product.accountNumber,
                    spdvFormatDate(h.date),
                    h.channel,
                    customer.branch,
                    h.teller,
                    h.seq,
                    h.sup,
                  ])}
                />
              </>
            )}
          </div>
        </>
      )}

      {tab === 'ops' && (
        <>
          <SpdvSubTabs
            nested
            label="Tác nghiệp SMS Banking"
            active={op}
            onChange={setOp}
            tabs={[
              { id: 'lock', label: 'Khoá VCB SMS B@nking · WC128' },
              { id: 'cancel', label: 'Huỷ SMS chủ động · WC129' },
              { id: 'register', label: 'Đăng ký SMS chủ động · WC130' },
            ]}
          />
          <div className="px-3 pb-3">
            {op === 'lock' && (
              <SpdvSimActionForm
                title="Khoá VCB SMS B@nking (WC128)"
                actionLabel="Khoá SMS Banking"
                apiName="StopSMSBanking"
                customer={customer}
                fields={[
                  { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'phoneNumber', label: 'Số điện thoại', readOnly: true, defaultValue: customer.phone },
                  { name: 'vccUser', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
            {(op === 'cancel' || op === 'register') && (
              <SpdvSimActionForm
                title={op === 'cancel' ? 'Huỷ SMS chủ động (WC129)' : 'Đăng ký SMS chủ động (WC130)'}
                actionLabel={op === 'cancel' ? 'Huỷ SMS chủ động' : 'Đăng ký SMS chủ động'}
                apiName="RUSMSActive"
                customer={customer}
                fields={[
                  { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'phoneNumber', label: 'Số điện thoại', readOnly: true, defaultValue: customer.phone },
                  { name: 'accountnumber', label: 'Số tài khoản', defaultValue: product.accountNumber, mono: true },
                  { name: 'type', label: 'Loại tác động (Hủy/ĐK)', readOnly: true, defaultValue: op === 'cancel' ? 'Hủy' : 'Đăng ký' },
                  { name: 'vccUser', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * 3. Digibank (OMI · WC430, WC137-154, + các mục Chưa có API)
 */
export function DigibankPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [tab, setTab] = useState<'info' | 'history' | 'ops'>('info');
  const [historySub, setHistorySub] = useState<'tx' | 'actions' | 'app-log' | 'ott'>('tx');
  const [op, setOp] = useState<'lock' | 'reset' | 'cancel' | 'channel' | 'browser' | 'wc117'>('lock');
  const [txFilters, setTxFilters] = useState<Record<string, string>>({});
  const [actionFilters, setActionFilters] = useState<Record<string, string>>({});
  const [appFilters, setAppFilters] = useState<Record<string, string>>({});
  const [ottFilters, setOttFilters] = useState<Record<string, string>>({});
  const [browsers, setBrowsers] = useState([
    { id: 'BR-01', name: 'Chrome', browserId: 'CHR-88412A', ip: '14.231.12.8', created: '16/11/2026 14:02' },
    { id: 'BR-02', name: 'Safari', browserId: 'SAF-19304B', ip: '113.190.4.22', created: '10/11/2026 08:45' },
  ]);

  const txs = [
    {
      date: '2026-11-18',
      time: '09:21:35',
      name: 'Chuyển khoản',
      type: 'CK liên ngân hàng',
      toAcct: '0987654321123',
      bank: 'BIDV',
      receiver: 'NGUYEN VAN AN',
      amount: '5.000.000',
      fee: '7.700',
      remark: 'Chuyen tien mua hang',
      transNote: 'GD qua Digibank',
      content: 'Chuyển tiền liên ngân hàng',
      otp: 'Smart OTP',
      teller: 'AUTO',
      trace: '785421',
      seq: '126845',
    },
    {
      date: '2026-11-16',
      time: '14:12:08',
      name: 'Thanh toán hóa đơn',
      type: 'Thanh toán điện',
      toAcct: 'EVN-HN-01',
      bank: 'VCB',
      receiver: 'EVN HANOI',
      amount: '1.200.000',
      fee: '0',
      remark: 'Thanh toan tien dien',
      transNote: 'Thanh toan truc tuyen',
      content: 'Thanh toán hóa đơn điện EVN',
      otp: 'Smart OTP',
      teller: 'AUTO',
      trace: '785399',
      seq: '126812',
    },
  ].filter((t) => spdvInDateRange(t.date, txFilters.fromDate, txFilters.toDate));

  const actionRows = [
    { date: '2026-11-09', time: '09:10', maker: 'agent_hn05', checker: 'sup_hcm03', approveTime: '09/11/2026 09:15', channel: 'CSM', type: 'Đổi hạn mức giao dịch' },
  ].filter((a) => spdvInDateRange(a.date, actionFilters.fromDate, actionFilters.toDate));

  const appRows = [
    {
      date: '2026-11-18',
      time: '09:20:11',
      req: 'LOGIN',
      source: 'Mobile App',
      device: 'iPhone 15 Pro',
      deviceVer: 'iPhone16,1',
      os: 'iOS',
      osVer: '18.2',
      imei: '358912094412345',
      status: 'Thành công',
      respTime: '09:20:12',
      traceId: 'TR-APP-001',
      desc: 'Đăng nhập thành công',
    },
  ].filter((a) => spdvInDateRange(a.date, appFilters.fromDate, appFilters.toDate));

  const ottRows = [
    {
      date: '2026-11-18',
      recvMb: '18/11/2026 09:21:40',
      sendMb: '18/11/2026 09:21:39',
      sendOtt: '18/11/2026 09:21:40',
      viewTime: '18/11/2026 09:22:05',
      device: 'iPhone 15 Pro',
      msgType: 'Biến động số dư',
      recvStatus: 'Đã nhận',
      sendStatus: 'Đã gửi',
      content: 'SD TK +300,000 VND luc 18/11/2026 09:21.',
    },
  ].filter(
    (o) =>
      spdvInDateRange(o.date, ottFilters.fromDate, ottFilters.toDate) &&
      (!ottFilters.sendStatus || o.sendStatus === ottFilters.sendStatus)
  );

  return (
    <div>
      <SpdvSubTabs
        label="Nội dung tra cứu Digibank"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'info', label: 'Thông tin dịch vụ' },
          { id: 'history', label: 'Lịch sử' },
          { id: 'ops', label: 'Tác nghiệp' },
        ]}
      />

      {tab === 'info' && (
        <div className="p-3">
          <SpdvFieldGrid
            fields={[
              { label: 'Số điện thoại', value: customer.phone, important: true },
              { label: 'Trạng thái', value: product.status },
              { label: 'Chi nhánh', value: customer.branch },
              { label: 'User ĐK', value: 'TTV-01' },
              { label: 'Ngày ĐK gần nhất', value: '05/11/2026' },
              { label: 'Ngày đăng ký đầu tiên', value: '18/03/2025' },
              { label: 'Gói dịch vụ', value: 'Digibank Standard' },
              { label: 'Email', value: customer.email },
              { label: 'Tài khoản MĐ', value: product.accountNumber, mono: true },
              { label: 'Lần thay đổi gần nhất', value: '09/11/2026 10:15' },
              { label: 'Hạn mức chuyển tiền/ ngày', value: '3.000.000.000 VND' },
              { label: 'Số lần đăng nhập sai', value: '0' },
            ]}
          />
        </div>
      )}

      {tab === 'history' && (
        <>
          <SpdvSubTabs
            nested
            label="Loại lịch sử Digibank"
            active={historySub}
            onChange={setHistorySub}
            tabs={[
              { id: 'tx', label: 'Lịch sử giao dịch' },
              { id: 'actions', label: 'Lịch sử tác động' },
              { id: 'app-log', label: 'LS truy cập app', apiState: 'missing' },
              { id: 'ott', label: 'Báo cáo tin OTT', apiState: 'missing' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {historySub === 'tx' && (
              <>
                <SpdvSearchCard
                  key={`db-tx-${customer.phone}`}
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="OMI_GetTransaction"
                  fields={[
                    { name: 'mobileNo', label: 'Số điện thoại', defaultValue: customer.phone },
                    { name: 'fromDate', label: 'Từ ngày', type: 'date' },
                    { name: 'toDate', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setTxFilters}
                />
                <HistoryListCard
                  title="Danh sách lịch sử giao dịch"
                  label="Lịch sử giao dịch Digibank"
                  columns={[
                    'Thời gian giao dịch', 'Tên giao dịch', 'Loại giao dịch', 'Số TK/ số thẻ trích nợ',
                    'Tài khoản ghi có', 'Số Trace', 'Ngân hàng hưởng', 'Tên người hưởng', 'Số tiền giao dịch',
                    'Phí', 'Loại tiền', 'Remark', 'Trans note', 'Nội dung', 'Phương thức nhận OTP',
                    'Kênh giao dịch', 'Teller', 'Sequence', 'SĐT Digibank', 'CIF', 'Tên CN',
                  ]}
                  rows={txs.map((t) => [
                    `${spdvFormatDate(t.date)} ${t.time}`, t.name, t.type, product.accountNumber,
                    t.toAcct, t.trace, t.bank, t.receiver, t.amount, t.fee, 'VND',
                    t.remark, t.transNote, t.content, t.otp, 'VCB Digibank', t.teller,
                    t.seq, customer.phone, customer.cif, customer.branch,
                  ])}
                  unit="giao dịch"
                />
              </>
            )}

            {historySub === 'actions' && (
              <>
                <SpdvSearchCard
                  key={`db-act-${customer.phone}`}
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="OMI_GetActionHis"
                  fields={[
                    { name: 'mobileNo', label: 'Số điện thoại', defaultValue: customer.phone },
                    { name: 'fromDate', label: 'Từ ngày', type: 'date' },
                    { name: 'toDate', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setActionFilters}
                />
                <HistoryListCard
                  title="Danh sách lịch sử tác động"
                  label="Lịch sử tác động Digibank"
                  columns={['User khởi tạo', 'Thời gian khởi tạo', 'User duyệt', 'Chi nhánh duyệt', 'Thời gian duyệt', 'Kênh thực hiện', 'Loại giao dịch']}
                  rows={actionRows.map((a) => [
                    a.maker, `${spdvFormatDate(a.date)} ${a.time}`, a.checker, customer.branch, a.approveTime, a.channel, a.type,
                  ])}
                />
              </>
            )}

            {historySub === 'app-log' && (
              <>
                <SpdvSearchCard
                  key={`db-app-${customer.phone}`}
                  title="Thông tin tìm kiếm"
                  apiState="missing"
                  apiNote="Thêm mới (chưa có API) — BA VCB đánh giá"
                  fields={[
                    { name: 'mobileNo', label: 'Số điện thoại', defaultValue: customer.phone },
                    { name: 'fromDate', label: 'Từ ngày', type: 'date' },
                    { name: 'toDate', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setAppFilters}
                />
                <HistoryListCard
                  title="Danh sách lịch sử truy cập ứng dụng VCB Digibank"
                  label="Lịch sử truy cập app Digibank"
                  apiState="missing"
                  note="Mục đề xuất thêm mới (chưa có API, chờ BA VCB đánh giá). Hiển thị dữ liệu mô phỏng."
                  columns={[
                    'No', 'Mobile No', 'Request', 'Source', 'Device', 'Device Version',
                    'OS', 'OS Version', 'IMei', 'Status', 'Requested date', 'Responsed date',
                    'Trace ID', 'Description',
                  ]}
                  rows={appRows.map((a, idx) => [
                    String(idx + 1), customer.phone, a.req, a.source, a.device, a.deviceVer,
                    a.os, a.osVer, a.imei, a.status, `${spdvFormatDate(a.date)} ${a.time}`,
                    `${spdvFormatDate(a.date)} ${a.respTime}`, a.traceId, a.desc,
                  ])}
                />
              </>
            )}

            {historySub === 'ott' && (
              <>
                <SpdvSearchCard
                  key={`db-ott-${customer.cif}`}
                  title="Thông tin tìm kiếm"
                  apiState="missing"
                  apiNote="Thêm mới (chưa có API) — BA VCB đánh giá"
                  fields={[
                    { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                    { name: 'username', label: 'User name', defaultValue: customer.phone },
                    { name: 'sendStatus', label: 'Send Status (OTT)', type: 'select', options: ['Đã gửi', 'Thất bại'] },
                    { name: 'receiveStatus', label: 'Receive Status (MB)', type: 'select', options: ['Đã nhận', 'Chưa nhận'] },
                    { name: 'messageType', label: 'Message Type', type: 'select', options: ['Biến động số dư', 'Khuyến mãi'] },
                    { name: 'searchType', label: 'Search Type', type: 'select', options: ['Tất cả', 'Theo ngày'] },
                    { name: 'fromDate', label: 'From Date', type: 'date' },
                    { name: 'toDate', label: 'To Date', type: 'date' },
                  ]}
                  onSearch={setOttFilters}
                />
                <HistoryListCard
                  title="Báo cáo chi tiết lịch sử tin nhắn OTT"
                  label="Lịch sử tin nhắn OTT"
                  apiState="missing"
                  note="Mục đề xuất thêm mới (chưa có API, chờ BA VCB đánh giá). Hiển thị dữ liệu mô phỏng."
                  columns={[
                    'No', 'CIF', 'User name', 'Receive Time (MB)', 'Send Time (MB)',
                    'Send Time (OTT)', 'Viewtime (Customer)', 'Receive Device',
                    'Message Type', 'Receive Status (MB)', 'Send Status (OTT)', 'Message Content',
                  ]}
                  rows={ottRows.map((o, idx) => [
                    String(idx + 1), customer.cif, customer.phone, o.recvMb, o.sendMb,
                    o.sendOtt, o.viewTime, o.device, o.msgType, o.recvStatus, o.sendStatus, o.content,
                  ])}
                  unit="tin nhắn"
                />
              </>
            )}
          </div>
        </>
      )}

      {tab === 'ops' && (
        <>
          <SpdvSubTabs
            nested
            label="Tác nghiệp Digibank"
            active={op}
            onChange={setOp}
            tabs={[
              { id: 'lock', label: 'Khoá Digibank · WC137' },
              { id: 'reset', label: 'Cấp lại mật khẩu · WC138' },
              { id: 'cancel', label: 'Huỷ Digibank · WC139' },
              { id: 'channel', label: 'Khoá/Mở kênh · WC140/154' },
              { id: 'browser', label: 'Xóa trình duyệt web', apiState: 'missing' },
              { id: 'wc117', label: 'Khôi phục KH thẻ · WC117', apiState: 'missing' },
            ]}
          />
          <div className="px-3 pb-3">
            {op === 'lock' && (
              <SpdvSimActionForm
                title="Khoá Digibank (WC137)"
                actionLabel="Khoá Digibank"
                apiName="OMI_LockCustomer"
                customer={customer}
                fields={[
                  { name: 'cifno', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'branchCode', label: 'Mã chi nhánh', readOnly: true, defaultValue: '001' },
                  { name: 'teller', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
            {op === 'reset' && (
              <SpdvSimActionForm
                title="Cấp lại mật khẩu Digibank (WC138)"
                actionLabel="Cấp lại mật khẩu"
                apiName="OMI_ResetPassword"
                customer={customer}
                fields={[
                  { name: 'cifno', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'branchCode', label: 'Mã chi nhánh', readOnly: true, defaultValue: '001' },
                  { name: 'teller', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
            {op === 'cancel' && (
              <SpdvSimActionForm
                title="Huỷ Digibank (WC139)"
                actionLabel="Huỷ Digibank"
                apiName="OMI_CancelCustomer"
                customer={customer}
                fields={[
                  { name: 'cifno', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'branchCode', label: 'Mã chi nhánh', readOnly: true, defaultValue: '001' },
                  { name: 'teller', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
            {op === 'channel' && (
              <SpdvSimActionForm
                title="Khoá/Mở khoá kênh giao dịch Digibank (WC140 / WC154)"
                actionLabel="Thực hiện"
                apiName="OMI_LockAndUnlockChannelCustomer"
                customer={customer}
                fields={[
                  { name: 'cusId', label: 'Mã KH trên OMI', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'branchCode', label: 'Mã chi nhánh', readOnly: true, defaultValue: '001' },
                  { name: 'isLocked', label: 'Cờ khóa', type: 'select', options: ['Khóa', 'Mở khóa'] },
                  { name: 'channel', label: 'Kênh', type: 'select', options: ['Mobile App', 'Web'] },
                  { name: 'teller', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
            {op === 'browser' && (
              <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                <h3 className={spdvHeadingClass}>
                  <span>Tác nghiệp xóa trình duyệt web đã lưu</span>
                  <SpdvApiBadge state="missing" note="Thêm mới (chưa có API) — BA VCB đánh giá" />
                </h3>
                <div className="space-y-2.5 p-3">
                  <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-800">
                    Thêm mới (chưa có API, chờ BA VCB đánh giá). Input: Số điện thoại ({customer.phone}).
                  </p>
                  <SpdvDataTable
                    label="Trình duyệt web đã lưu"
                    columns={['No', 'Username', 'Browser Name', 'Browser Id', 'Device IP', 'Create Date', 'Action']}
                    rows={browsers.map((b, idx) => [
                      String(idx + 1),
                      customer.phone,
                      b.name,
                      b.browserId,
                      b.ip,
                      b.created,
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBrowsers((prev) => prev.filter((x) => x.id !== b.id))}
                        className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Xóa
                      </button>,
                    ])}
                    emptyMessage="Đã xóa hết trình duyệt web đã lưu (mô phỏng)."
                  />
                </div>
              </section>
            )}
            {op === 'wc117' && (
              <SpdvSimActionForm
                title="117 · Khôi phục chức năng kích hoạt thẻ trên SMS/Digibank"
                actionLabel="Khôi phục chức năng"
                apiState="missing"
                note="Thêm mới (chưa có API, chờ BA VCB đánh giá)."
                customer={customer}
                fields={[
                  { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'phone', label: 'Số điện thoại', readOnly: true, defaultValue: customer.phone },
                  { name: 'channel', label: 'Kênh khôi phục', type: 'select', options: ['SMS', 'Digibank'] },
                ]}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * 4. Ngân hàng điện tử khác: Phone Banking (WC421/131) & Ví điện tử (EWS · WC421/131)
 */
export function OtherDigitalPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [sub, setSub] = useState<'pb' | 'ews'>(
    product.name.toLowerCase().includes('ví') ? 'ews' : 'pb'
  );
  const [pbTab, setPbTab] = useState<'info' | 'history' | 'ops'>('info');
  const [ewsTab, setEwsTab] = useState<'info' | 'history' | 'ops'>('info');
  const [pbOp, setPbOp] = useState<'reset' | 'lock'>('reset');
  const [pbFilters, setPbFilters] = useState<Record<string, string>>({});
  const [ewsInfoFilters, setEwsInfoFilters] = useState<Record<string, string>>({});
  const [ewsFilters, setEwsFilters] = useState<Record<string, string>>({});

  const pbRows = [
    { date: '2026-11-09', time: '10:12', op: 'Xác thực qua PB', user: 'agent_hn05', info: 'Xác thực thành công' },
  ].filter((r) => spdvInDateRange(r.date, pbFilters.dateFrom, pbFilters.dateTo));

  const ewsCustomers = [
    { date: '2025-06-10', txType: 'Liên kết ví', provider: 'MoMo', cmt: customer.identityDocument ?? '—', ttv: 'TTV-01', doc: 'CT-001', status: 'Đang liên kết' },
    { date: '2026-08-15', txType: 'Liên kết ví', provider: 'ZaloPay', cmt: customer.identityDocument ?? '—', ttv: 'TTV-02', doc: 'CT-019', status: 'Đang liên kết' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, ewsInfoFilters.from, ewsInfoFilters.to) &&
      (!ewsInfoFilters.partner || r.provider === ewsInfoFilters.partner)
  );

  const ewsRows = [
    { date: '2025-06-10', provider: 'MoMo', txType: 'Liên kết ví', cmt: customer.identityDocument ?? '—', ttv: 'TTV-01', doc: 'CT-001', status: 'Thành công' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, ewsFilters.from, ewsFilters.to) &&
      (!ewsFilters.partner || r.provider === ewsFilters.partner)
  );

  return (
    <div>
      <SpdvSubTabs
        label="Ngân hàng điện tử khác"
        active={sub}
        onChange={setSub}
        tabs={[
          { id: 'pb', label: 'Phone Banking', apiState: 'clarify' },
          { id: 'ews', label: 'Ví điện tử (EWS)', apiState: 'ready' },
        ]}
      />

      {sub === 'pb' && (
        <>
          <SpdvSubTabs
            nested
            label="Tra cứu Phone Banking"
            active={pbTab}
            onChange={setPbTab}
            tabs={[
              { id: 'info', label: 'Thông tin dịch vụ', apiState: 'clarify' },
              { id: 'history', label: 'Lịch sử', apiState: 'clarify' },
              { id: 'ops', label: 'Tác nghiệp' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {pbTab === 'info' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="API SPDV R1537 — Explorer có GetPBInfo"
                  fields={[
                    { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                    { name: 'cmnd', label: 'CMND', defaultValue: customer.identityDocument ?? '' },
                  ]}
                  onSearch={() => {}}
                />
                <SpdvFieldGrid
                  fields={[
                    { label: 'Tên truy cập Phone Banking', value: customer.phone },
                    { label: 'Trạng thái', value: product.status },
                    { label: 'Ngày đăng ký', value: '18/03/2025' },
                    { label: 'Ngày thay đổi gần nhất', value: '02/11/2026' },
                  ]}
                />
              </>
            )}
            {pbTab === 'history' && (
              <>
                <SpdvSearchCard
                  key={`pb-his-${customer.cif}`}
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="API SPDV R1539 — Explorer có GetPBActionLog"
                  fields={[
                    { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                    { name: 'dateFrom', label: 'Từ ngày', type: 'date' },
                    { name: 'dateTo', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setPbFilters}
                />
                <HistoryListCard
                  title="Danh sách lịch sử tác động"
                  label="Lịch sử tác động Phone Banking"
                  columns={['Loại tác nghiệp', 'Ngày giờ', 'User tác nghiệp', 'Username', 'Cif', 'Email', 'Info']}
                  rows={pbRows.map((r) => [
                    r.op, `${spdvFormatDate(r.date)} ${r.time}`, r.user, customer.phone, customer.cif, customer.email, r.info,
                  ])}
                />
              </>
            )}
            {pbTab === 'ops' && (
              <div className="space-y-3">
                <SpdvSubTabs
                  nested
                  label="Tác nghiệp Phone Banking"
                  active={pbOp}
                  onChange={setPbOp}
                  tabs={[
                    { id: 'reset', label: 'Cấp lại mật khẩu PB · WC131', apiState: 'clarify' },
                    { id: 'lock', label: 'Khoá Phone Banking · WC131' },
                  ]}
                />
                {pbOp === 'reset' ? (
                  <SpdvSimActionForm
                    title="Cấp lại mật khẩu Phone Banking (WC131)"
                    actionLabel="Cấp lại mật khẩu PB"
                    apiName="ResetPBPassword (Explorer)"
                    apiState="clarify"
                    customer={customer}
                    fields={[
                      { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                      { name: 'vccUser', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                    ]}
                  />
                ) : (
                  <SpdvSimActionForm
                    title="Khoá Phone Banking (WC131)"
                    actionLabel="Khoá Phone Banking"
                    apiName="LockPB"
                    apiState="ready"
                    customer={customer}
                    fields={[
                      { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                      { name: 'vccUser', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                    ]}
                  />
                )}
              </div>
            )}
          </div>
        </>
      )}

      {sub === 'ews' && (
        <>
          <SpdvSubTabs
            nested
            label="Tra cứu Ví điện tử (EWS)"
            active={ewsTab}
            onChange={setEwsTab}
            tabs={[
              { id: 'info', label: 'Danh sách KH dùng ví' },
              { id: 'history', label: 'Lịch sử', apiState: 'clarify' },
              { id: 'ops', label: 'Tác nghiệp' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {ewsTab === 'info' && (
              <>
                <SpdvSearchCard
                  key={`ews-info-${customer.cif}`}
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetEWCustomerInfo / GetPartnerEWS"
                  fields={[
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                    { name: 'branch', label: 'Chi nhánh' },
                    { name: 'partner', label: 'Nhà cung cấp', type: 'select', options: ['MoMo', 'ZaloPay', 'VNPay', 'ShopeePay'] },
                    { name: 'channel', label: 'Kênh giao dịch', type: 'select', options: ['VCB Digibank', 'Quầy'] },
                    { name: 'status', label: 'Tình trạng', type: 'select', options: ['Đang liên kết', 'Đã ngắt'] },
                    { name: 'accountnumber', label: 'Số tài khoản', defaultValue: product.accountNumber, mono: true },
                    { name: 'phonenumber', label: 'Số điện thoại', defaultValue: customer.phone },
                    { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                    { name: 'TTV', label: 'Mã TTV' },
                  ]}
                  onSearch={setEwsInfoFilters}
                />
                <HistoryListCard
                  title="Danh sách KH sử dụng dịch vụ ví điện tử"
                  label="Danh sách KH sử dụng ví điện tử"
                  apiState="ready"
                  apiNote="GetEWCustomerInfo"
                  columns={[
                    'Loại giao dịch', 'Tên khách hàng', 'Số CMT', 'Số điện thoại', 'Nhà cung cấp',
                    'Số tài khoản', 'Ngày đăng ký', 'Mã TTV', 'Số chứng từ', 'Chi nhánh', 'Tình trạng',
                  ]}
                  rows={ewsCustomers.map((r) => [
                    r.txType, customer.name, r.cmt, customer.phone, r.provider,
                    product.accountNumber, spdvFormatDate(r.date), r.ttv, r.doc, customer.branch, r.status,
                  ])}
                />
              </>
            )}
            {ewsTab === 'history' && (
              <>
                <SpdvSearchCard
                  key={`ews-his-${customer.cif}`}
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="GetEWActionLog — kiểm tra EWSActionLog.*"
                  fields={[
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                    { name: 'branch', label: 'Chi nhánh' },
                    { name: 'partner', label: 'Nhà cung cấp', type: 'select', options: ['MoMo', 'ZaloPay', 'VNPay', 'ShopeePay'] },
                    { name: 'channel', label: 'Kênh giao dịch', type: 'select', options: ['VCB Digibank', 'Quầy'] },
                    { name: 'type', label: 'Loại giao dịch', type: 'select', options: ['Liên kết ví', 'Ngắt liên kết'] },
                    { name: 'accountnumber', label: 'Số tài khoản', defaultValue: product.accountNumber, mono: true },
                    { name: 'phonenumber', label: 'Số điện thoại', defaultValue: customer.phone },
                    { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                    { name: 'TTV', label: 'Mã TTV' },
                  ]}
                  onSearch={setEwsFilters}
                />
                <HistoryListCard
                  title="Danh sách lịch sử tương tác ví điện tử"
                  label="Lịch sử tương tác ví điện tử"
                  columns={[
                    'Loại giao dịch', 'Tên khách hàng', 'Số CMT', 'Số điện thoại', 'Nhà cung cấp',
                    'Số tài khoản', 'Tài khoản mặc định mới', 'Ngày đăng ký', 'Mã TTV',
                    'Số chứng từ', 'Chi nhánh', 'Tình trạng',
                  ]}
                  rows={ewsRows.map((r) => [
                    r.txType, customer.name, r.cmt, customer.phone, r.provider,
                    product.accountNumber, product.accountNumber, spdvFormatDate(r.date),
                    r.ttv, r.doc, customer.branch, r.status,
                  ])}
                />
              </>
            )}
            {ewsTab === 'ops' && (
              <SpdvSimActionForm
                title="Ngắt dịch vụ ví điện tử (WC131)"
                actionLabel="Ngắt dịch vụ ví"
                apiName="DeActiveEWS"
                customer={customer}
                fields={[
                  { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'phonenumber', label: 'Số điện thoại', readOnly: true, defaultValue: customer.phone },
                  { name: 'partner', label: 'Nhà cung cấp', type: 'select', options: ['MoMo', 'ZaloPay', 'VNPay', 'ShopeePay'] },
                  { name: 'teller', label: 'User/Mã GDV', readOnly: true, defaultValue: 'ba.tuann' },
                ]}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * 5. VCB Loyalty (WC431 — Chưa có API)
 */
export function VcbRewardsPanel({ customer }: { customer: LinkedCustomerProfile }) {
  const [tab, setTab] = useState<'info' | 'history'>('info');
  const [historySub, setHistorySub] = useState<'earn' | 'post' | 'redeem' | 'log'>('earn');
  const [filters, setFilters] = useState<Record<string, string>>({});

  return (
    <div>
      <SpdvSubTabs
        label="VCB Loyalty"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'info', label: 'Thông tin điểm thưởng', apiState: 'missing' },
          { id: 'history', label: 'Lịch sử', apiState: 'missing' },
        ]}
      />

      {tab === 'info' && (
        <div className="p-3">
          <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
            <h3 className={spdvHeadingClass}>
              <span>Thông tin khách hàng / tài khoản điểm thưởng (WC431)</span>
              <SpdvApiBadge state="missing" note="Chưa có API" />
            </h3>
            <div className="p-3">
              <SpdvFieldGrid
                fields={[
                  { label: 'CIF', value: customer.cif, mono: true },
                  { label: 'Họ tên KH', value: customer.name },
                  { label: 'Số điện thoại', value: customer.phone },
                  { label: 'Trạng thái', value: 'Đang hoạt động' },
                  { label: 'Thời gian đăng ký', value: '18/03/2025' },
                  { label: 'Kênh đăng ký', value: 'VCB Digibank' },
                  { label: 'Phân khúc khách hàng', value: customer.segment },
                  { label: 'Chi nhánh quản lý/CSKH', value: customer.branch },
                ]}
              />
            </div>
          </section>
        </div>
      )}

      {tab === 'history' && (
        <>
          <SpdvSubTabs
            nested
            label="Loại lịch sử VCB Loyalty"
            active={historySub}
            onChange={(id) => {
              setHistorySub(id);
              setFilters({});
            }}
            tabs={[
              { id: 'earn', label: 'Giao dịch tích điểm', apiState: 'missing' },
              { id: 'post', label: 'Hạch toán tích điểm', apiState: 'missing' },
              { id: 'redeem', label: 'Đổi quà', apiState: 'missing' },
              { id: 'log', label: 'Log tác động', apiState: 'missing' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            <SpdvSearchCard
              key={`ly-${historySub}-${customer.cif}`}
              title="Thông tin tìm kiếm"
              apiState="missing"
              apiNote="VCB Loyalty — Chưa có API"
              fields={[
                { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                { name: 'from', label: 'Từ ngày', type: 'date' },
                { name: 'to', label: 'Đến ngày', type: 'date' },
                { name: 'phone', label: 'Số điện thoại', defaultValue: customer.phone },
              ]}
              onSearch={setFilters}
            />
            {historySub === 'earn' && (
              <HistoryListCard
                title="Danh sách giao dịch tích điểm"
                label="Giao dịch tích điểm VCB Loyalty"
                columns={[
                  'Thời gian giao dịch', 'Thời gian tích điểm', 'Loại giao dịch', 'Mã giao dịch gốc',
                  'Mã giao dịch kênh', 'Số điện thoại', 'Số tiền giao dịch', 'Nguồn giao dịch',
                  'Mã hạch toán', 'Loại hạch toán', 'Tài khoản chuyển', 'Tài khoản nhận',
                  'Điểm tích', 'Trạng thái', 'Kênh giao dịch', 'CIF', 'Chi nhánh quản lý/CSKH', 'Phân khúc KH',
                ]}
                rows={
                  spdvInDateRange('2026-11-18', filters.from, filters.to)
                    ? [[
                        '18/11/2026 09:21', '18/11/2026 09:25', 'Chi tiêu thẻ tín dụng', 'GD-LY-001',
                        'CH-LY-001', customer.phone, '5.000.000', 'Thẻ', 'HT-LY-001', 'Cộng điểm',
                        '0011001', 'LOY-001', '+500', 'Thành công', 'POS', customer.cif, customer.branch, customer.segment,
                      ]]
                    : []
                }
                unit="giao dịch"
              />
            )}
            {historySub === 'post' && (
              <HistoryListCard
                title="Danh sách hạch toán tích điểm"
                label="Hạch toán tích điểm VCB Loyalty"
                columns={[
                  'Mã hạch toán', 'Mã giao dịch gốc', 'Mã giao dịch tại kênh', 'Thời gian giao dịch',
                  'Loại giao dịch', 'Tài khoản chuyển', 'Tên TK chuyển', 'Tài khoản nhận',
                  'Số điểm', 'Tên TK nhận', 'Số dư TK điểm sau giao dịch', 'Trạng thái',
                ]}
                rows={
                  spdvInDateRange('2026-11-18', filters.from, filters.to)
                    ? [[
                        'HT-LY-001', 'GD-LY-001', 'CH-LY-001', '18/11/2026 09:25',
                        'Cộng điểm', '0011001', 'Quỹ điểm VCB', 'LOY-001', '+500', customer.name, '12.450', 'Đã hạch toán',
                      ]]
                    : []
                }
              />
            )}
            {historySub === 'redeem' && (
              <HistoryListCard
                title="Danh sách đổi quà"
                label="Đổi quà VCB Loyalty"
                columns={[
                  'Thời gian giao dịch', 'Tên giao dịch đổi quà', 'Mã giao dịch gốc', 'Mã giao dịch kênh',
                  'Số thẻ tín dụng', 'Số điện thoại nạp', 'Số điểm giao dịch', 'Số tiền giao dịch',
                  'Mã hạch toán', 'Loại hạch toán', 'Tài khoản chuyển', 'Tài khoản nhận',
                  'Tên người hưởng', 'Tên người ủng hộ', 'Địa chỉ người ủng hộ', 'Hoàn cảnh ủng hộ',
                  'Trạng thái giao dịch', 'Kênh giao dịch', 'CIF', 'Phân khúc KH', 'Số điểm khả dụng còn lại',
                ]}
                rows={
                  spdvInDateRange('2026-11-10', filters.from, filters.to)
                    ? [[
                        '10/11/2026 15:10', 'Voucher mua sắm 100K', 'RD-LY-009', 'CH-RD-009',
                        '—', customer.phone, '-2.000', '100.000', 'HT-RD-009', 'Trừ điểm',
                        'LOY-001', 'VOUCHER-POOL', customer.name, '—', '—', '—',
                        'Thành công', 'VCB Digibank', customer.cif, customer.segment, '11.950',
                      ]]
                    : []
                }
              />
            )}
            {historySub === 'log' && (
              <HistoryListCard
                title="Danh sách log tác động"
                label="Log tác động VCB Loyalty"
                columns={['Loại giao dịch', 'Tên KH', 'Loại giao dịch (2)', 'User khởi tạo', 'Thời gian khởi tạo', 'User duyệt', 'Thời gian duyệt', 'Kênh thực hiện']}
                rows={
                  spdvInDateRange('2026-11-18', filters.from, filters.to)
                    ? [['Tự động tích điểm', customer.name, 'Tích điểm thẻ', 'SYSTEM', '18/11/2026 09:25', 'SYSTEM', '18/11/2026 09:25', 'Core Loyalty']]
                    : []
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * 6. Phương thức xác thực (WC429 — Chưa xác định API)
 */
export function AuthMethodsPanel({ customer }: { customer: LinkedCustomerProfile }) {
  const [tab, setTab] = useState<'info' | 'history' | 'ops'>('info');
  const [historySub, setHistorySub] = useState<'tx' | 'actions'>('tx');
  const [opsSub, setOpsSub] = useState<'lock' | 'cancel'>('lock');
  const [infoFilters, setInfoFilters] = useState<Record<string, string>>({});
  const [filters, setFilters] = useState<Record<string, string>>({});

  const ptxtRows = [
    [customer.cif, customer.name, customer.phone, 'Smart OTP', 'SER-SOTP-8821', customer.phone, '18/03/2025', customer.customerType ?? 'KHCN', 'Hoạt động', '18/11/2026 09:21', 'SYSTEM'],
    [customer.cif, customer.name, customer.phone, 'SMS OTP', '—', customer.phone, '18/03/2025', customer.customerType ?? 'KHCN', 'Hoạt động', '17/11/2026 16:05', 'TTV-01'],
  ].filter(
    (r) =>
      (!infoFilters.cif?.trim() || r[0].toLowerCase().includes(infoFilters.cif.trim().toLowerCase())) &&
      (!infoFilters.phone?.trim() || r[5].toLowerCase().includes(infoFilters.phone.trim().toLowerCase()))
  );

  return (
    <div>
      <SpdvSubTabs
        label="Phương thức xác thực"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'info', label: 'Thông tin PTXT', apiState: 'clarify' },
          { id: 'history', label: 'Lịch sử', apiState: 'clarify' },
          { id: 'ops', label: 'Log / Tác nghiệp PTXT', apiState: 'clarify' },
        ]}
      />

      {tab === 'info' && (
        <div className="space-y-3 p-3">
          <SpdvSearchCard
            key={`ptxt-search-${customer.cif}`}
            title="Thông tin tìm kiếm"
            apiState="clarify"
            apiNote="WC429 Digiweb - Inquiry Smart OTP độc lập"
            fields={[
              { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
              { name: 'phone', label: 'Số điện thoại', defaultValue: customer.phone },
            ]}
            onSearch={setInfoFilters}
          />
          <HistoryListCard
            title="Danh sách dịch vụ PTXT"
            label="Danh sách dịch vụ PTXT"
            apiState="clarify"
            apiNote="Chưa xác định tên API trong API SPDV"
            columns={[
              'Cif', 'Họ tên', 'Username', 'Loại PTXT', 'Số Seri của thiết bị',
              'Số điện thoại', 'Ngày đăng ký', 'Customer Type', 'Tình trạng hiện tại',
              'Thời gian sử dụng gần nhất', 'User tác động gần nhất',
            ]}
            rows={ptxtRows}
            unit="dịch vụ"
          />
        </div>
      )}

      {tab === 'history' && (
        <>
          <SpdvSubTabs
            nested
            label="Loại lịch sử PTXT"
            active={historySub}
            onChange={(id) => {
              setHistorySub(id);
              setFilters({});
            }}
            tabs={[
              { id: 'tx', label: 'Lịch sử giao dịch PTXT', apiState: 'clarify' },
              { id: 'actions', label: 'Lịch sử tương tác PTXT', apiState: 'clarify' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            <SpdvSearchCard
              key={`ptxt-${historySub}-${customer.cif}`}
              title="Thông tin tìm kiếm"
              apiState="clarify"
              apiNote="Chưa xác định API"
              fields={[
                { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                { name: 'from', label: 'Từ ngày', type: 'date' },
                { name: 'to', label: 'Đến ngày', type: 'date' },
              ]}
              onSearch={setFilters}
            />
            {historySub === 'tx' && (
              <HistoryListCard
                title="Danh sách lịch sử giao dịch PTXT"
                label="Lịch sử giao dịch của PTXT"
                columns={['Thời gian thực hiện', 'Kênh thực hiện', 'Loại giao dịch', 'Kết quả xác thực', 'Lý do']}
                rows={
                  spdvInDateRange('2026-11-18', filters.from, filters.to)
                    ? [['18/11/2026 09:21:30', 'VCB Digibank', 'Chuyển khoản', 'Thành công', '—']]
                    : []
                }
                unit="giao dịch"
              />
            )}
            {historySub === 'actions' && (
              <HistoryListCard
                title="Danh sách lịch sử tương tác PTXT"
                label="Lịch sử tương tác PTXT"
                columns={['Thời gian thực hiện', 'Loại PTXT', 'Loại tương tác', 'Chi tiết', 'User tác nghiệp', 'Xác thực', 'Lý do']}
                rows={
                  spdvInDateRange('2026-09-10', filters.from, filters.to)
                    ? [['10/09/2026 11:02', 'Smart OTP', 'Kích hoạt', 'Kích hoạt lại trên thiết bị mới', 'agent_hn05', 'Đã xác thực', 'Đổi điện thoại']]
                    : []
                }
              />
            )}
          </div>
        </>
      )}

      {tab === 'ops' && (
        <>
          <SpdvSubTabs
            nested
            label="Log và tác nghiệp PTXT"
            active={opsSub}
            onChange={setOpsSub}
            tabs={[
              { id: 'lock', label: 'Log xác thực / Khoá PTXT', apiState: 'clarify' },
              { id: 'cancel', label: 'Log truy cập / Huỷ PTXT', apiState: 'clarify' },
            ]}
          />
          <div className="px-3 pb-3">
            <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
              <h3 className={spdvHeadingClass}>
                <span>{opsSub === 'lock' ? 'Log xác thực / Khoá PTXT' : 'Log truy cập / Huỷ PTXT'}</span>
                <SpdvApiBadge state="clarify" note="Chưa xác định API và đặc tả trường dữ liệu" />
              </h3>
              <div className="p-3">
                <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-2 text-[11.5px] text-amber-800">
                  <strong>Chờ xác nhận API:</strong> Mục này trong spec chưa xác định API và đặc tả trường dữ liệu.
                </p>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * 7. VCC yêu cầu · Chuyển tiền IBPS / SWIFT (WC404, WC405, WC406)
 */
export function MoneyTransferPanel({ customer }: { customer: LinkedCustomerProfile }) {
  const [tab, setTab] = useState<'ibps-out' | 'ibps-in' | 'swift-in' | 'swift-out'>('ibps-out');

  return (
    <div>
      <SpdvSubTabs
        label="Chuyển tiền IBPS / SWIFT"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'ibps-out', label: 'Điện đi trong nước · WC404' },
          { id: 'ibps-in', label: 'Điện đến trong nước · WC404' },
          { id: 'swift-in', label: 'Điện đến nước ngoài · WC405' },
          { id: 'swift-out', label: 'Điện đi nước ngoài · WC406' },
        ]}
      />

      <div className="space-y-3 p-3">
        {tab === 'ibps-out' && (
          <>
            <SpdvSearchCard
              title="Thông tin tìm kiếm"
              apiState="ready"
              apiNote="GetTransferIbpsOut (R1716)"
              fields={[
                { name: 'ttv', label: 'Mã TTV' },
                { name: 'docNo', label: 'Số chứng từ' },
                { name: 'postDate', label: 'Ngày hạch toán', type: 'date' },
                { name: 'shgd', label: 'SHGD' },
                { name: 'fromAcct', label: 'Tài khoản trích nợ' },
                { name: 'toAcct', label: 'Tài khoản ghi có' },
                { name: 'msgNo', label: 'Số điện' },
                { name: 'recvBank', label: 'Ngân hàng nhận' },
                { name: 'beneBank', label: 'Ngân hàng hưởng' },
                { name: 'channel', label: 'Kênh khởi tạo', type: 'select', options: ['VCB Digibank', 'VCB Digibiz', 'Quầy'] },
                { name: 'ccy', label: 'Loại tiền', type: 'select', options: ['VND', 'USD'] },
                { name: 'amtFrom', label: 'Số tiền từ' },
                { name: 'amtTo', label: 'Số tiền đến' },
              ]}
              onSearch={() => {}}
            />
            <HistoryListCard
              title="Danh sách điện đi trong nước (IBPS)"
              label="WC 404 Chuyển tiền trong nước – điện đi"
              columns={[
                'Ngày hạch toán', 'Giờ giao dịch', 'Ngày gửi điện', 'Mã TTV/số chứng từ', 'SHGD',
                'Tên người chuyển', 'Tài khoản trích nợ', 'Loại tiền', 'Tài khoản ghi có',
                'Tên người hưởng', 'Số tiền chuyển', 'Ngân hàng nhận', 'Ngân hàng hưởng',
                'Tình trạng điện', 'Nguyên nhân lỗi',
              ]}
              rows={[
                ['18/11/2026', '09:21:35', '18/11/2026', 'TTV01/CT882', 'SH-01', customer.name, '9900000000268', 'VND', '19034452819011', 'NGUYEN VAN AN', '5.000.000', 'TCB', 'Techcombank', 'Thành công', '—'],
              ]}
            />
          </>
        )}

        {tab === 'ibps-in' && (
          <>
            <SpdvSearchCard
              title="Thông tin tìm kiếm"
              apiState="ready"
              apiNote="GetTransferIbpsIn (R1717)"
              fields={[
                { name: 'recvDate', label: 'Ngày nhận điện', type: 'date' },
                { name: 'msgNo', label: 'Số điện' },
                { name: 'ttv', label: 'Mã TTV' },
                { name: 'docNo', label: 'Số chứng từ' },
                { name: 'rem', label: 'REM' },
                { name: 'sender', label: 'Tên người gửi' },
                { name: 'bene', label: 'Tên người hưởng' },
                { name: 'beneAcct', label: 'Tài khoản người hưởng' },
                { name: 'branch', label: 'Chi nhánh quản lý TK ghi có' },
                { name: 'sendBank', label: 'NH gửi điện' },
              ]}
              onSearch={() => {}}
            />
            <HistoryListCard
              title="Danh sách điện đến trong nước (IBPS)"
              label="WC 404 Chuyển tiền trong nước – điện đến"
              columns={[
                'Số điện', 'Ngày hạch toán', 'Giờ giao dịch', 'Mã TTV/Số chứng từ', 'REM',
                'Tài khoản ghi nợ', 'Tài khoản ghi có', 'Tên người hưởng', 'Chi nhánh quản lý TK ghi có',
                'Loại tiền chuyển', 'Số tiền ghi nợ', 'Số tiền ghi có', 'SHGD', 'NH gửi điện', 'Nội dung giao dịch',
              ]}
              rows={[
                ['IBPS-IN-991', '17/11/2026', '14:02:10', 'TTV02/CT401', 'REM-01', '0123456789', '9900000000268', customer.name, customer.branch, 'VND', '12.000.000', '12.000.000', 'SH-09', 'BIDV', 'Thanh toán hợp đồng'],
              ]}
            />
          </>
        )}

        {(tab === 'swift-in' || tab === 'swift-out') && (
          <>
            <SpdvSearchCard
              title="Thông tin tìm kiếm"
              apiState="ready"
              apiNote={tab === 'swift-in' ? 'GetTransferSwiftIn (R1718)' : 'GetTransferSwiftOut (R1719)'}
              fields={[
                { name: 'msgType', label: 'Loại điện', type: 'select', options: ['MT103', 'MT202'] },
                { name: 'dateRange', label: 'Khoảng thời gian', type: 'date' },
                { name: 'amtFrom', label: 'Số tiền từ' },
                { name: 'amtTo', label: tab === 'swift-in' ? 'Số tiền đến' : 'Số tiền đi' },
                { name: 'ccy', label: 'Loại tiền', type: 'select', options: ['USD', 'EUR', 'JPY'] },
                { name: 'bene', label: 'Người hưởng' },
                { name: 'acct', label: 'Số tài khoản' },
                { name: 'sender', label: 'Người gửi' },
                { name: 'mtRef', label: 'MT REF' },
                { name: 'bic', label: 'BIC Code' },
              ]}
              onSearch={() => {}}
            />
            <HistoryListCard
              title={tab === 'swift-in' ? 'Danh sách điện đến nước ngoài (SWIFT)' : 'Danh sách điện đi nước ngoài (SWIFT)'}
              label={tab === 'swift-in' ? 'WC 405 Chuyển tiền đến nước ngoài' : 'WC 406 Chuyển tiền đi nước ngoài'}
              columns={[
                'MT REF', 'Ngày', 'Giờ giao dịch', 'Mã TTV/Số chứng từ', 'Người nhận',
                'Địa chỉ người nhận', 'Tài khoản', 'Số tiền gốc', 'Loại tiền', 'Trạng thái',
                ...(tab === 'swift-in' ? ['Trạng thái điện hạch toán'] : []),
                'Hạch toán', 'Loại điện', 'Số telex',
              ]}
              rows={[
                [
                  tab === 'swift-in' ? 'SW-IN-2026-01' : 'SW-OUT-2026-04',
                  '15/11/2026',
                  '16:40:00',
                  'TTV03/SW01',
                  customer.name,
                  'Hà Nội, Việt Nam',
                  '9900000003624',
                  '2.500',
                  'USD',
                  'Hoàn thành',
                  ...(tab === 'swift-in' ? ['Đã hạch toán'] : []),
                  'OK',
                  'MT103',
                  'TLX-001',
                ],
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
