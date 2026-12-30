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

function SmeListCard({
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
 * 1. Tra cứu dịch vụ SME (WC 645 Digibiz, WC 605, Thông tin KHTC)
 */
export function SmeServicesPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [tab, setTab] = useState<'info' | 'history' | 'khtc' | 'ops'>('info');
  const [infoSub, setInfoSub] = useState<'cif' | 'users'>('cif');
  const [historySub, setHistorySub] = useState<'tx' | 'actions'>('tx');
  const [khtcSub, setKhtcSub] = useState<'declare' | 'access' | 'relation'>('declare');
  const [opsSub, setOpsSub] = useState<'lock-user' | 'cancel-user' | 'wc605'>('lock-user');
  const [infoUsersFilters, setInfoUsersFilters] = useState<Record<string, string>>({});
  const [txFilters, setTxFilters] = useState<Record<string, string>>({});
  const [actionFilters, setActionFilters] = useState<Record<string, string>>({});
  const [declareFilters, setDeclareFilters] = useState<Record<string, string>>({});
  const [accessFilters, setAccessFilters] = useState<Record<string, string>>({});
  const [relationFilters, setRelationFilters] = useState<Record<string, string>>({});

  const q = (v?: string) => (v ?? '').trim().toLowerCase();

  const smeUsers = [
    { role: 'Lập lệnh', username: 'maker01', status: 'Hoạt động', auth: 'Smart OTP', serial: 'SOTP-DBZ-01', activated: '18/03/2025 10:30', failCount: '0', limit: '1.000.000.000 VND' },
    { role: 'Phê duyệt', username: 'checker01', status: 'Hoạt động', auth: 'Smart OTP', serial: 'SOTP-DBZ-02', activated: '18/03/2025 10:35', failCount: '0', limit: '5.000.000.000 VND' },
    { role: 'Lập lệnh', username: 'maker02', status: 'Tạm khóa', auth: 'Smart OTP', serial: 'SOTP-DBZ-03', activated: '02/06/2025 09:12', failCount: '5', limit: '500.000.000 VND' },
  ].filter(
    (u) =>
      (!q(infoUsersFilters.username) || u.username.toLowerCase().includes(q(infoUsersFilters.username))) &&
      (!infoUsersFilters.role || u.role === infoUsersFilters.role) &&
      (!infoUsersFilters.status || u.status === infoUsersFilters.status)
  );

  const txs = [
    {
      date: '2026-11-18',
      initTime: '18/11/2026 09:21:35',
      approveTime: '18/11/2026 09:24:08',
      name: 'Chuyển tiền theo lô',
      type: 'CK theo lô',
      status: 'Thành công',
      transNote: 'Bang ke luong T11',
      txId: 'DBZ-20261118-01',
      amount: '150.000.000',
      toAcct: '0987654321123',
      srcCard: '—',
      trace: '785421',
      receiver: 'CONG TY TNHH ABC',
      bank: 'VCB',
      fee: '0',
      feePayer: 'Người chuyển',
      ccy: 'VND',
      remark: 'Thanh toan luong',
      content: 'Chi lương tháng 11/2026',
      otpInit: 'Smart OTP',
      otpApprove: 'Smart OTP',
      maker: 'maker01',
      checker: 'checker01',
      chInit: 'VCB Digibiz Web',
      chApprove: 'VCB Digibiz App',
      devInit: 'DEV-W-01',
      devApprove: 'DEV-A-02',
      teller: 'AUTO',
      seq: '900121',
    },
    {
      date: '2026-11-16',
      initTime: '16/11/2026 14:05:10',
      approveTime: '—',
      name: 'Chuyển khoản liên ngân hàng',
      type: 'CK 24/7',
      status: 'Chờ duyệt',
      transNote: 'Thanh toan NCC',
      txId: 'DBZ-20261116-09',
      amount: '42.000.000',
      toAcct: '19034452819011',
      srcCard: '—',
      trace: '785399',
      receiver: 'DOANH NGHIEP XYZ',
      bank: 'Techcombank',
      fee: '7.700',
      feePayer: 'Người chuyển',
      ccy: 'VND',
      remark: 'Thanh toan HD',
      content: 'Thanh toán hóa đơn NCC XYZ',
      otpInit: 'Smart OTP',
      otpApprove: '—',
      maker: 'maker02',
      checker: '—',
      chInit: 'VCB Digibiz Web',
      chApprove: '—',
      devInit: 'DEV-W-03',
      devApprove: '—',
      teller: 'AUTO',
      seq: '900084',
    },
  ].filter(
    (t) =>
      spdvInDateRange(t.date, txFilters.from, txFilters.to) &&
      (!txFilters.status || t.status === txFilters.status) &&
      (!q(txFilters.user) || t.maker.toLowerCase().includes(q(txFilters.user)) || t.checker.toLowerCase().includes(q(txFilters.user))) &&
      (!txFilters.txType || t.type === txFilters.txType)
  );

  const actionRows = [
    { date: '2026-11-05', user: 'maker01', maker: 'agent_hn05', initTime: '05/11/2026 14:10', checker: 'sup_hn01', approveTime: '05/11/2026 14:20', channel: 'CSM', type: 'Đổi hạn mức GD', result: 'Thành công' },
    { date: '2026-10-28', user: 'maker02', maker: 'agent_hcm02', initTime: '28/10/2026 09:45', checker: 'sup_hcm01', approveTime: '28/10/2026 09:52', channel: 'CSM', type: 'Khóa mã truy cập', result: 'Thành công' },
  ].filter(
    (a) =>
      spdvInDateRange(a.date, actionFilters.from, actionFilters.to) &&
      (!q(actionFilters.user) || a.user.toLowerCase().includes(q(actionFilters.user)) || a.maker.toLowerCase().includes(q(actionFilters.user))) &&
      (!actionFilters.txType || a.type === actionFilters.txType) &&
      (!actionFilters.status || a.result === actionFilters.status)
  );

  const declareRows = [
    { date: '2025-03-18', username: 'maker01', role: 'Maker', method: 'Smart OTP', reqType: 'Khai báo mới', channel: 'Digibiz Web', device: 'DEV-01', ip: '10.10.2.1', status: 'Active', indCif: '00219882', indId: '001092001234' },
    { date: '2025-03-18', username: 'checker01', role: 'Checker', method: 'Smart OTP', reqType: 'Khai báo mới', channel: 'Digibiz Web', device: 'DEV-02', ip: '10.10.2.2', status: 'Active', indCif: '00219901', indId: '001089004567' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, declareFilters.from, declareFilters.to) &&
      (!q(declareFilters.username) || r.username.toLowerCase().includes(q(declareFilters.username))) &&
      (!q(declareFilters.cif) || customer.cif.toLowerCase().includes(q(declareFilters.cif)))
  );

  const accessRows = [
    { date: '2026-11-18', username: 'maker01', ip: '10.20.1.5', addr: 'Hà Nội', desc: 'VNPT Hanoi', recv: '18/11/2026 09:20:01', send: '18/11/2026 09:20:02', ov: '18.2', os: 'iOS', pm: 'iPhone 15', ps: '1.0', code: '00', msg: 'Thành công', ch: 'Digibiz App', trace: 'TR-DBZ-101' },
    { date: '2026-11-17', username: 'checker01', ip: '10.20.1.18', addr: 'Hà Nội', desc: 'FPT Telecom', recv: '17/11/2026 16:04:11', send: '17/11/2026 16:04:12', ov: '15', os: 'Android', pm: 'Samsung S24', ps: '1.0', code: '00', msg: 'Thành công', ch: 'Digibiz App', trace: 'TR-DBZ-098' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, accessFilters.from, accessFilters.to) &&
      (!q(accessFilters.username) || r.username.toLowerCase().includes(q(accessFilters.username)))
  );

  const relationRows = [
    { username: 'maker01', indCif: '00219882', role: 'Kế toán trưởng / Maker', status: 'Hoạt động' },
    { username: 'checker01', indCif: '00219901', role: 'Giám đốc tài chính / Checker', status: 'Hoạt động' },
  ].filter(
    (r) =>
      (!q(relationFilters.username) || r.username.toLowerCase().includes(q(relationFilters.username))) &&
      (!q(relationFilters.indCif) || r.indCif.toLowerCase().includes(q(relationFilters.indCif))) &&
      (!q(relationFilters.cif) || customer.cif.toLowerCase().includes(q(relationFilters.cif)))
  );

  return (
    <div>
      <SpdvSubTabs
        label="Tra cứu dịch vụ SME (Digibiz)"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'info', label: 'Thông tin dịch vụ' },
          { id: 'history', label: 'Lịch sử', apiState: 'clarify' },
          { id: 'khtc', label: 'Thông tin KHTC', apiState: 'missing' },
          { id: 'ops', label: 'Tác nghiệp', apiState: 'missing' },
        ]}
      />

      {tab === 'info' && (
        <>
          <SpdvSubTabs
            nested
            label="Chi tiết đăng ký WC 645"
            active={infoSub}
            onChange={setInfoSub}
            tabs={[
              { id: 'cif', label: 'Đăng ký DV của CIF' },
              { id: 'users', label: 'Mã truy cập thuộc CIF', apiState: 'clarify' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {infoSub === 'cif' ? (
              <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                <h3 className={spdvHeadingClass}>
                  <span>Thông tin đăng ký dịch vụ của CIF</span>
                </h3>
                <div className="p-3">
                  <SpdvFieldGrid
                    fields={[
                      { label: 'CIF', value: customer.cif, important: true, mono: true },
                      { label: 'Tên khách hàng', value: customer.name },
                      { label: 'Số ĐKKD', value: customer.identityDocument ?? '0100112437', mono: true },
                      { label: 'TK mặc định', value: product.accountNumber, mono: true },
                      { label: 'Trạng thái', value: product.status },
                      { label: 'Gói dịch vụ', value: 'SME Online' },
                      { label: 'Gói ưu đãi phí', value: 'SME Online (Ưu đãi phí)' },
                      { label: 'Gói hạn mức GD chuyển tiền VND', value: '5.000.000.000 VND/ngày' },
                      { label: 'Gói hạn mức GD chuyển tiền USD', value: '200.000 USD/ngày' },
                      { label: 'Mô hình duyệt', value: '1 lập - 1 duyệt' },
                      { label: 'Kênh đăng ký', value: 'Chi nhánh' },
                      { label: 'Thời gian đăng ký', value: '18/03/2025 10:15' },
                      { label: 'Branch chi nhánh đăng ký', value: customer.branch },
                      { label: 'Lần thay đổi dịch vụ gần nhất', value: '05/11/2026 14:20' },
                      { label: 'Teller', value: 'teller_hn01' },
                      { label: 'SUP', value: 'sup_hn01' },
                      { label: 'Thời gian', value: '05/11/2026 14:20' },
                    ]}
                  />
                </div>
              </section>
            ) : (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="R1727 — Chưa xác định tên API"
                  fields={[
                    { name: 'username', label: 'Tên đăng nhập' },
                    { name: 'role', label: 'Quyền', type: 'select', options: ['Lập lệnh', 'Phê duyệt'] },
                    { name: 'status', label: 'Trạng thái', type: 'select', options: ['Hoạt động', 'Tạm khóa'] },
                  ]}
                  onSearch={setInfoUsersFilters}
                />
                <SmeListCard
                  title="WC 645 · Thông tin đăng ký dịch vụ của mã truy cập thuộc CIF"
                  label="Danh sách mã truy cập SME"
                  apiState="clarify"
                  apiNote="R1727 — Chưa xác định tên API"
                  columns={[
                    'CIF', 'Quyền', 'Tên đăng nhập', 'Số điện thoại', 'Email', 'Trạng thái',
                    'Kênh đăng ký', 'Phương thức xác thực', 'Serial Number',
                    'Thời gian kích hoạt dịch vụ thành công', 'Số lần nhập sai mật khẩu', 'Hạn mức giao dịch',
                  ]}
                  rows={smeUsers.map((u) => [
                    customer.cif, u.role, u.username, customer.phone, customer.email, u.status,
                    'Quầy', u.auth, u.serial, u.activated, u.failCount, u.limit,
                  ])}
                  unit="mã truy cập"
                />
              </>
            )}
          </div>
        </>
      )}

      {tab === 'history' && (
        <>
          <SpdvSubTabs
            nested
            label="Loại lịch sử SME"
            active={historySub}
            onChange={setHistorySub}
            tabs={[
              { id: 'tx', label: 'Chi tiết LS giao dịch SME', apiState: 'clarify' },
              { id: 'actions', label: 'Lịch sử tương tác', apiState: 'clarify' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {historySub === 'tx' ? (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="WC 645 (R1728–R1730) — Chưa xác định tên API"
                  fields={[
                    { name: 'user', label: 'Mã truy cập', defaultValue: 'maker01' },
                    { name: 'from', label: 'Ngày tạo', type: 'date' },
                    { name: 'to', label: 'Đến', type: 'date' },
                    { name: 'status', label: 'Trạng thái', type: 'select', options: ['Thành công', 'Chờ duyệt'] },
                    { name: 'searchType', label: 'Loại tìm kiếm', type: 'select', options: ['Theo ngày tạo', 'Theo ngày duyệt'] },
                    { name: 'txType', label: 'Loại giao dịch', type: 'select', options: ['CK theo lô', 'CK 24/7'] },
                  ]}
                  onSearch={setTxFilters}
                />
                <SmeListCard
                  title="Danh sách chi tiết lịch sử giao dịch SME"
                  label="Chi tiết lịch sử giao dịch SME"
                  columns={[
                    'Thời gian khởi tạo GD', 'Thời gian phê duyệt GD', 'Tên giao dịch', 'Loại giao dịch',
                    'Trạng thái giao dịch', 'Trans note', 'Tranx id', 'Số tiền giao dịch',
                    'TK trích nợ', 'TK ghi có/ Số thẻ ghi có', 'Số thẻ nguồn', 'Số Trace',
                    'Tên người hưởng', 'Ngân hàng hưởng', 'Phí', 'Người chịu phí', 'Loại tiền',
                    'Remark', 'Nội dung', 'Phương thức nhận OTP tạo lệnh', 'Phương thức nhận OTP duyệt lệnh',
                    'Mã truy cập khởi tạo', 'Mã truy cập phê duyệt', 'Kênh giao dịch khởi tạo',
                    'Kênh giao dịch phê duyệt', 'Mã thiết bị tạo', 'Mã thiết bị duyệt', 'Teller', 'Sequence',
                  ]}
                  rows={txs.map((t) => [
                    t.initTime, t.approveTime, t.name, t.type, t.status, t.transNote, t.txId,
                    t.amount, product.accountNumber, t.toAcct, t.srcCard, t.trace, t.receiver,
                    t.bank, t.fee, t.feePayer, t.ccy, t.remark, t.content, t.otpInit, t.otpApprove,
                    t.maker, t.checker, t.chInit, t.chApprove, t.devInit, t.devApprove, t.teller, t.seq,
                  ])}
                  unit="giao dịch"
                />
              </>
            ) : (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="WC 645 (R1731–R1732) — Chưa xác định tên API"
                  fields={[
                    { name: 'user', label: 'Mã truy cập', defaultValue: 'maker01' },
                    { name: 'from', label: 'Ngày tạo', type: 'date' },
                    { name: 'to', label: 'Đến', type: 'date' },
                    { name: 'txType', label: 'Loại giao dịch', type: 'select', options: ['Đổi hạn mức GD', 'Khóa mã truy cập'] },
                    { name: 'status', label: 'Trạng thái', type: 'select', options: ['Thành công', 'Chờ duyệt'] },
                  ]}
                  onSearch={setActionFilters}
                />
                <SmeListCard
                  title="Danh sách lịch sử tương tác Digibiz"
                  label="Lịch sử tương tác Digibiz"
                  columns={[
                    'User khởi tạo', 'Thời gian khởi tạo', 'User duyệt', 'Chi nhánh duyệt',
                    'Thời gian duyệt', 'Kênh thực hiện', 'Loại giao dịch', 'Kết quả',
                  ]}
                  rows={actionRows.map((a) => [
                    a.maker, a.initTime, a.checker, customer.branch, a.approveTime, a.channel, a.type, a.result,
                  ])}
                />
              </>
            )}
          </div>
        </>
      )}

      {tab === 'khtc' && (
        <>
          <SpdvSubTabs
            nested
            label="Thông tin khách hàng tổ chức"
            active={khtcSub}
            onChange={setKhtcSub}
            tabs={[
              { id: 'declare', label: 'Khai báo người dùng (Digibiz)', apiState: 'missing' },
              { id: 'access', label: 'LS truy cập app Digibiz', apiState: 'missing' },
              { id: 'relation', label: 'Mối quan hệ người dùng', apiState: 'missing' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {khtcSub === 'declare' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="missing"
                  apiNote="API SPDV R1736 — Chưa có API"
                  fields={[
                    { name: 'username', label: 'Username' },
                    { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setDeclareFilters}
                />
                <SmeListCard
                  title="Truy vấn khai báo thông tin người dùng (Digibiz)"
                  label="Khai báo thông tin người dùng Digibiz"
                  apiState="missing"
                  note="Thêm mới (chưa có API, R1736). Hiện CSM chưa hỗ trợ."
                  columns={[
                    'No', 'CIF', 'Username', 'Role', 'Phone No', 'Email', 'Method',
                    'Request type', 'Channel', 'Trans Date', 'Device ID', 'IP',
                    'Maintained Status', 'Individual CIF', 'Individual ID Number',
                  ]}
                  rows={declareRows.map((r, idx) => [
                    String(idx + 1), customer.cif, r.username, r.role, customer.phone, customer.email,
                    r.method, r.reqType, r.channel, spdvFormatDate(r.date), r.device, r.ip,
                    r.status, r.indCif, r.indId,
                  ])}
                  unit="người dùng"
                />
              </>
            )}
            {khtcSub === 'access' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="missing"
                  apiNote="API SPDV R1739 — Chưa có API"
                  fields={[
                    { name: 'username', label: 'Tên đăng nhập' },
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                  ]}
                  onSearch={setAccessFilters}
                />
                <SmeListCard
                  title="Danh sách lịch sử truy cập ứng dụng VCB Digibiz"
                  label="Lịch sử truy cập app Digibiz"
                  apiState="missing"
                  note="Thêm mới (chưa có API, R1739)."
                  columns={[
                    'STT', 'Tên đăng nhập', 'IP Server', 'Địa chỉ', 'Mô tả địa chỉ',
                    'Thời gian nhận', 'Thời gian gửi', 'OV', 'OS', 'PM', 'PS',
                    'Mã phản hồi', 'Nội dung phản hồi', 'Kênh', 'TraceId',
                  ]}
                  rows={accessRows.map((r, idx) => [
                    String(idx + 1), r.username, r.ip, r.addr, r.desc, r.recv, r.send,
                    r.ov, r.os, r.pm, r.ps, r.code, r.msg, r.ch, r.trace,
                  ])}
                  unit="lượt truy cập"
                />
              </>
            )}
            {khtcSub === 'relation' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="missing"
                  apiNote="API SPDV R1735 — Chưa có API"
                  fields={[
                    { name: 'cif', label: 'CIF Tổ chức', defaultValue: customer.cif, mono: true },
                    { name: 'username', label: 'Tên đăng nhập' },
                    { name: 'indCif', label: 'CIF cá nhân', mono: true },
                  ]}
                  onSearch={setRelationFilters}
                />
                <SmeListCard
                  title="Mối quan hệ người dùng (KHTC)"
                  label="Mối quan hệ người dùng"
                  apiState="missing"
                  note="Thêm mới (chưa có API, R1735): Bổ sung tính năng tra cứu mối quan hệ người dùng lấy thông tin từ Sig."
                  columns={['CIF Tổ chức', 'Tên đăng nhập', 'CIF cá nhân', 'Vai trò / Mối quan hệ', 'Trạng thái']}
                  rows={relationRows.map((r) => [
                    customer.cif, r.username, r.indCif, r.role, r.status,
                  ])}
                  unit="mối quan hệ"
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
            label="Tác nghiệp SME (Digibiz)"
            active={opsSub}
            onChange={setOpsSub}
            tabs={[
              { id: 'lock-user', label: 'Chi tiết user / Khoá mã truy cập SME', apiState: 'clarify' },
              { id: 'cancel-user', label: 'Lịch sử giao dịch / Huỷ mã truy cập SME', apiState: 'clarify' },
              { id: 'wc605', label: 'Khóa VCB Digibiz · WC605', apiState: 'missing' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {opsSub === 'lock-user' && (
              <>
                <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                  <h3 className={spdvHeadingClass}>
                    <span>Chi tiết user SME</span>
                    <SpdvApiBadge state="clarify" note="API SPDV R1723 — Chưa xác định API và đặc tả trường" />
                  </h3>
                  <div className="p-3">
                    <SpdvFieldGrid
                      fields={[
                        { label: 'CIF', value: customer.cif, mono: true },
                        { label: 'Tên đăng nhập', value: 'maker01', mono: true },
                        { label: 'Quyền', value: 'Lập lệnh' },
                        { label: 'Trạng thái', value: 'Hoạt động' },
                        { label: 'Phương thức xác thực', value: 'Smart OTP' },
                        { label: 'Hạn mức giao dịch', value: '1.000.000.000 VND' },
                      ]}
                    />
                  </div>
                </section>
                <SpdvSimActionForm
                  title="Khoá mã truy cập SME"
                  actionLabel="Khoá mã truy cập"
                  apiState="clarify"
                  note="Thêm mới (R1723 — chưa xác định API, cần bổ sung chi tiết màn hình theo CSM hiện tại)."
                  customer={customer}
                  fields={[
                    { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                    { name: 'username', label: 'Mã truy cập', type: 'select', options: ['maker01', 'checker01', 'maker02'] },
                    { name: 'reason', label: 'Lý do khóa', required: true, defaultValue: 'Yêu cầu khách hàng tổ chức' },
                  ]}
                />
              </>
            )}
            {opsSub === 'cancel-user' && (
              <>
                <SmeListCard
                  title="Lịch sử giao dịch gần nhất của mã truy cập"
                  label="Lịch sử giao dịch mã truy cập SME"
                  apiState="clarify"
                  apiNote="API SPDV R1724 — Chưa xác định API"
                  columns={['Thời gian', 'Mã truy cập', 'Loại giao dịch', 'Số tiền', 'Trạng thái']}
                  rows={txs.map((t) => [t.initTime, t.maker, t.type, `${t.amount} ${t.ccy}`, t.status])}
                  unit="giao dịch"
                />
                <SpdvSimActionForm
                  title="Huỷ mã truy cập SME"
                  actionLabel="Huỷ mã truy cập"
                  apiState="clarify"
                  note="Thêm mới (R1724 — chưa xác định API, cần bổ sung chi tiết màn hình theo CSM hiện tại)."
                  customer={customer}
                  fields={[
                    { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                    { name: 'username', label: 'Mã truy cập', type: 'select', options: ['maker01', 'checker01', 'maker02'] },
                    { name: 'reason', label: 'Lý do hủy', required: true, defaultValue: 'Yêu cầu khách hàng tổ chức' },
                  ]}
                />
              </>
            )}
            {opsSub === 'wc605' && (
              <SpdvSimActionForm
                title="WC 605 Tác nghiệp NHĐT · Khóa VCB Digibiz"
                actionLabel="Khóa VCB Digibiz"
                apiState="missing"
                note="Thêm mới (chưa có API, R1734). Đã có WC trên CSM nhưng Agent hiện phải vào VCB Digibiz Backend."
                customer={customer}
                fields={[
                  { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
                  { name: 'target', label: 'Phạm vi khóa', type: 'select', options: ['Toàn bộ CIF', 'Mã truy cập maker01', 'Mã truy cập checker01'] },
                  { name: 'reason', label: 'Lý do khóa', required: true, defaultValue: 'Yêu cầu khách hàng tổ chức' },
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
 * 2. Tra cứu giao dịch bảng kê SME (WC644, KHTC IB đủ 5 tab, WC649 Digibank HKD)
 */
export function SmeStatementPanel({
  product,
  customer,
}: {
  product: SpdvProduct;
  customer: LinkedCustomerProfile;
}) {
  const [tab, setTab] = useState<'wc644' | 'ib' | 'hkd' | 'wc639'>('wc644');
  const [wc644Sub, setWc644Sub] = useState<'list' | 'cus-history' | 'user-history'>('list');
  const [ibSub, setIbSub] = useState<'list' | 'detail' | 'tx' | 'actions' | 'login'>('list');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [ibListFilters, setIbListFilters] = useState<Record<string, string>>({});
  const [ibTxFilters, setIbTxFilters] = useState<Record<string, string>>({});
  const [ibActionFilters, setIbActionFilters] = useState<Record<string, string>>({});
  const [ibLoginFilters, setIbLoginFilters] = useState<Record<string, string>>({});
  const [hkdFilters, setHkdFilters] = useState<Record<string, string>>({});

  const q = (v?: string) => (v ?? '').trim().toLowerCase();

  const batches = [
    {
      ref: 'BK-20261118-01',
      file: 'Bang_ke_luong_T11.xlsx',
      initTime: '18/11/2026 08:30',
      maker: 'maker01',
      procDate: '2026-11-18',
      checker: 'checker01',
      count: '42',
      total: '680.000.000',
      fee: '0',
      status: 'Hoàn thành',
      detail: '42/42 thành công',
      teller: 'AUTO',
      seq: '900121',
    },
    {
      ref: 'BK-20261115-03',
      file: 'Thanh_toan_NCC.xlsx',
      initTime: '15/11/2026 10:15',
      maker: 'maker02',
      procDate: '2026-11-15',
      checker: '—',
      count: '12',
      total: '215.500.000',
      fee: '24.000',
      status: 'Chờ duyệt',
      detail: 'Đang chờ phê duyệt',
      teller: 'AUTO',
      seq: '900084',
    },
  ].filter(
    (b) =>
      spdvInDateRange(b.procDate, filters.createdDate, filters.createdDate) &&
      (!filters.status || b.status === filters.status) &&
      (!q(filters.account) || product.accountNumber.toLowerCase().includes(q(filters.account))) &&
      (!q(filters.ref) || b.ref.toLowerCase().includes(q(filters.ref))) &&
      (!q(filters.uploader) || b.maker.toLowerCase().includes(q(filters.uploader))) &&
      (!q(filters.processor) || b.checker.toLowerCase().includes(q(filters.processor)))
  );

  const ibServices = [
    { user: 'khtc_admin01', pwLen: '12', status: 'Hoạt động', email: customer.email, segment: 'KHTC', role: 'Quản trị / Duyệt', otpCard: 'Có', token: 'Có', smsOtp: 'Có', mToken: 'Có', fail: '0' },
    { user: 'khtc_maker02', pwLen: '10', status: 'Hoạt động', email: customer.email, segment: 'KHTC', role: 'Lập lệnh', otpCard: 'Không', token: 'Có', smsOtp: 'Có', mToken: 'Có', fail: '1' },
  ].filter(
    (r) => !q(ibListFilters.cif) || customer.cif.toLowerCase().includes(q(ibListFilters.cif)) || r.user.toLowerCase().includes(q(ibListFilters.cif))
  );

  const ibTxs = [
    { date: '2026-11-18', time: '18/11/2026 11:02', type: 'Chuyển khoản', to: '0987654321123', amount: '85.000.000', ccy: 'VND', fee: '11.000', teller: 'AUTO', seq: '10442', code: 'IB-KHTC-01', status: 'Thành công', err: '—', ip: '10.10.2.15' },
    { date: '2026-11-15', time: '15/11/2026 15:40', type: 'Thanh toán', to: 'EVN-HN-00921', amount: '14.200.000', ccy: 'VND', fee: '0', teller: 'AUTO', seq: '10387', code: 'IB-KHTC-02', status: 'Thành công', err: '—', ip: '10.10.2.18' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, ibTxFilters.from, ibTxFilters.to) &&
      (!ibTxFilters.hisType || ibTxFilters.hisType === 'Tất cả' || r.type === ibTxFilters.hisType)
  );

  const ibActions = [
    { date: '2026-11-05', opType: 'Đổi hạn mức', intType: 'CSM', time: '05/11/2026 14:20', actor: 'sup_hn01', user: 'khtc_admin01', info: 'Cập nhật hạn mức 5 tỷ/ngày' },
    { date: '2026-10-19', opType: 'Cấp lại MK', intType: 'BOL', time: '19/10/2026 09:10', actor: 'teller_hn02', user: 'khtc_maker02', info: 'Cấp lại mật khẩu theo yêu cầu' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, ibActionFilters.from, ibActionFilters.to) &&
      (!ibActionFilters.opType || r.opType === ibActionFilters.opType) &&
      (!ibActionFilters.intType || r.intType === ibActionFilters.intType)
  );

  const ibLogins = [
    { month: '2026-11', time: '18/11/2026 08:15:22', user: 'khtc_admin01', info: 'Đăng nhập thành công trên Web IB KHTC', ip: '10.10.2.15' },
    { month: '2026-10', time: '29/10/2026 17:02:11', user: 'khtc_maker02', info: 'Đăng nhập thành công trên Web IB KHTC', ip: '10.10.2.21' },
  ].filter(
    (r) =>
      (!q(ibLoginFilters.username) || r.user.toLowerCase().includes(q(ibLoginFilters.username))) &&
      (!ibLoginFilters.month || r.month === ibLoginFilters.month)
  );

  const hkdRows = [
    { date: '2026-11-18', serviceType: 'HKD Basic', branch: '001', pkg: 'HKD Basic', limit: '500.000.000 VND', maker: 'maker01', checker: 'checker01', channel: 'Digibank HKD', time: '18/11/2026 09:20' },
    { date: '2026-10-22', serviceType: 'HKD Plus', branch: '002', pkg: 'HKD Plus', limit: '2.000.000.000 VND', maker: 'maker02', checker: 'checker01', channel: 'Digibank HKD', time: '22/10/2026 13:45' },
  ].filter(
    (r) =>
      spdvInDateRange(r.date, hkdFilters.from, hkdFilters.to) &&
      (!q(hkdFilters.cif) || customer.cif.toLowerCase().includes(q(hkdFilters.cif))) &&
      (!q(hkdFilters.mobileNo) || customer.phone.toLowerCase().includes(q(hkdFilters.mobileNo))) &&
      (!q(hkdFilters.cifHkd) || customer.cif.toLowerCase().includes(q(hkdFilters.cifHkd))) &&
      (!hkdFilters.serviceType || r.serviceType === hkdFilters.serviceType) &&
      (!q(hkdFilters.branch) || r.branch.includes(q(hkdFilters.branch)))
  );

  return (
    <div>
      <SpdvSubTabs
        label="Tra cứu bảng kê SME & KHTC IB"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'wc644', label: 'Bảng kê SME · WC644', apiState: 'clarify' },
          { id: 'ib', label: 'Dịch vụ IB (KHTC)', apiState: 'ready' },
          { id: 'hkd', label: 'Digibank HKD · WC649', apiState: 'missing' },
          { id: 'wc639', label: 'Inquiry TK KHTC · WC639', apiState: 'clarify' },
        ]}
      />

      {tab === 'wc644' && (
        <>
          <SpdvSubTabs
            nested
            label="Nội dung WC644"
            active={wc644Sub}
            onChange={setWc644Sub}
            tabs={[
              { id: 'list', label: 'Tra cứu bảng kê', apiState: 'clarify' },
              { id: 'cus-history', label: 'LS tương tác cấp KH', apiState: 'clarify' },
              { id: 'user-history', label: 'LS tương tác cấp người dùng', apiState: 'clarify' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {wc644Sub === 'list' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="clarify"
                  apiNote="WC644 (R1740–R1779) — đã gỡ ánh xạ nhầm CardInfoModel.*, chờ xác nhận API"
            fields={[
              { name: 'account', label: 'Tài khoản trích nợ', defaultValue: product.accountNumber, mono: true },
              { name: 'ref', label: 'Số tham chiếu' },
              { name: 'uploader', label: 'Người upload' },
              { name: 'processor', label: 'Người xử lý' },
              { name: 'status', label: 'Trạng thái', type: 'select', options: ['Hoàn thành', 'Chờ duyệt'] },
              { name: 'createdDate', label: 'Ngày tạo', type: 'date' },
            ]}
            onSearch={setFilters}
          />
          <SmeListCard
            title="Danh sách bảng kê dịch vụ SME (WC644)"
            label="Danh sách bảng kê SME"
            apiState="clarify"
            note="WC644 đang đánh giá lại API (R1740–R1779). Đã gỡ ánh xạ nhầm CardInfoModel.*"
            columns={[
              'Số tham chiếu', 'Tên file', 'Thời gian khởi tạo bảng kê',
              'Mã truy cập khởi tạo bảng kê', 'Ngày xử lý', 'Mã truy cập phê duyệt',
              'Tài khoản trích nợ', 'Số lượng giao dịch', 'Tổng số tiền', 'Loại tiền',
              'Tổng phí', 'Trạng thái', 'Chi tiết bảng kê', 'Teller', 'Seq',
            ]}
            rows={batches.map((b) => [
              b.ref, b.file, b.initTime, b.maker, spdvFormatDate(b.procDate), b.checker,
              product.accountNumber, b.count, b.total, 'VND', b.fee, b.status,
              b.detail, b.teller, b.seq,
            ])}
          />
              </>
            )}
            {wc644Sub === 'cus-history' && (
              <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                <h3 className={spdvHeadingClass}>
                  <span>WC644 · Lịch sử tương tác cấp khách hàng</span>
                  <SpdvApiBadge state="clarify" note="API SPDV R1778 — Cần đánh giá lại" />
                </h3>
                <div className="p-3">
                  <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-2 text-[11.5px] text-amber-800">
                    <strong>Chờ xác nhận API (R1778):</strong> Cần đánh giá lại API và xác định đặc tả trường dữ liệu.
                  </p>
                </div>
              </section>
            )}
            {wc644Sub === 'user-history' && (
              <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                <h3 className={spdvHeadingClass}>
                  <span>WC644 · Lịch sử tương tác cấp người dùng</span>
                  <SpdvApiBadge state="clarify" note="API SPDV R1779 — Cần đánh giá lại" />
                </h3>
                <div className="p-3">
                  <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-2 text-[11.5px] text-amber-800">
                    <strong>Chờ xác nhận API (R1779):</strong> Cần đánh giá lại API và xác định đặc tả trường dữ liệu.
                  </p>
                </div>
              </section>
            )}
          </div>
        </>
      )}

      {tab === 'wc639' && (
        <div className="p-3">
          <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
            <h3 className={spdvHeadingClass}>
              <span>WC 639 · Inquiry tài khoản (KHTC)</span>
              <SpdvApiBadge state="clarify" note="API SPDV R1780 — Chưa xác định API" />
            </h3>
            <div className="p-3">
              <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-2 text-[11.5px] text-amber-800">
                <strong>Chờ xác nhận API (R1780):</strong> Bổ sung chức năng Inquiry và các trường thông tin tương ứng như WC401 (Tài khoản thanh toán) cho KHTC trên UCX.
              </p>
            </div>
          </section>
        </div>
      )}

      {tab === 'ib' && (
        <>
          <SpdvSubTabs
            nested
            label="Chi tiết dịch vụ IB (KHTC)"
            active={ibSub}
            onChange={setIbSub}
            tabs={[
              { id: 'list', label: 'Danh sách DV IB' },
              { id: 'detail', label: 'Chi tiết DV IB' },
              { id: 'tx', label: 'Lịch sử giao dịch IB' },
              { id: 'actions', label: 'Lịch sử tương tác IB' },
              { id: 'login', label: 'LS đăng nhập IB' },
            ]}
          />
          <div className="space-y-3 px-3 pb-3">
            {ibSub === 'list' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetIBServicesList (R1781)"
                  fields={[
                    { name: 'cif', label: 'CIF/MST của KHTC', defaultValue: customer.cif, mono: true },
                  ]}
                  onSearch={setIbListFilters}
                />
                <SmeListCard
                  title="Danh sách dịch vụ IB (KHTC)"
                  label="Danh sách dịch vụ IB KHTC"
                  columns={[
                    'Tên truy cập', 'Số ký tự mật khẩu', 'Trạng thái', 'Email',
                    'Đối tượng khách hàng', 'Quyền', 'Thẻ OTP', 'Token',
                    'SMS OTP', 'VCB M-TOKEN', 'Số lần đăng nhập sai',
                  ]}
                  rows={ibServices.map((r) => [
                    r.user, r.pwLen, r.status, r.email, r.segment, r.role,
                    r.otpCard, r.token, r.smsOtp, r.mToken, r.fail,
                  ])}
                  unit="dịch vụ"
                />
              </>
            )}
            {ibSub === 'detail' && (
              <section className="overflow-hidden rounded-lg border border-[#DCE4EB] bg-white">
                <h3 className={spdvHeadingClass}>
                  <span>Chi tiết dịch vụ IB (KHTC)</span>
                  <SpdvApiBadge state="ready" note="GetIBDetail (R1782)" />
                </h3>
                <div className="p-3">
                  <SpdvFieldGrid
                    fields={[
                      { label: 'Username', value: 'khtc_admin01', mono: true },
                      { label: 'Chi nhánh', value: customer.branch },
                      { label: 'Ngày ĐK', value: '18/03/2025' },
                      { label: 'Gói dịch vụ', value: 'IB KHTC Standard' },
                      { label: 'Email', value: customer.email },
                      { label: 'Trạng thái', value: 'Hoạt động' },
                      { label: 'Hạn mức chuyển khoản trên IB', value: '5.000.000.000 VND' },
                      { label: 'SMS OTP', value: 'Có' },
                      { label: 'Số ký tự mật khẩu', value: '12' },
                      { label: 'User ĐK', value: 'teller_hn01' },
                      { label: 'Kênh GD', value: 'Quầy giao dịch' },
                      { label: 'Điện thoại', value: customer.phone },
                      { label: 'Quyền', value: 'Quản trị / Duyệt' },
                      { label: 'Tài khoản MĐ', value: product.accountNumber, mono: true },
                      { label: 'Thẻ OTP', value: 'Có' },
                      { label: 'Token', value: 'Có' },
                      { label: 'Số lần đăng nhập sai', value: '0' },
                    ]}
                  />
                </div>
              </section>
            )}
            {ibSub === 'tx' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetIBTransactionHistory (R1783)"
                  fields={[
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                    { name: 'hisType', label: 'Loại lịch sử', type: 'select', options: ['Tất cả', 'Chuyển khoản', 'Thanh toán'] },
                  ]}
                  onSearch={setIbTxFilters}
                />
                <SmeListCard
                  title="Danh sách lịch sử giao dịch IB (KHTC)"
                  label="Lịch sử giao dịch IB KHTC"
                  columns={[
                    'Thời gian giao dịch', 'Loại giao dịch', 'Tài khoản (hoặc số thẻ) trích nợ',
                    'Tài khoản (hoặc số thẻ) ghi có', 'Số tiền', 'Loại tiền', 'Phí giao dịch',
                    'Teller', 'Sequence', 'Mã giao dịch', 'Trạng thái giao dịch', 'Nguyên nhân lỗi', 'Client IP',
                  ]}
                  rows={ibTxs.map((r) => [
                    r.time, r.type, product.accountNumber, r.to, r.amount, r.ccy, r.fee,
                    r.teller, r.seq, r.code, r.status, r.err, r.ip,
                  ])}
                  unit="giao dịch"
                />
              </>
            )}
            {ibSub === 'actions' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetIBActionBOLHistory / GetIBActionMosaicCSMHistory (R1784)"
                  fields={[
                    { name: 'from', label: 'Từ ngày', type: 'date' },
                    { name: 'to', label: 'Đến ngày', type: 'date' },
                    { name: 'opType', label: 'Loại tác nghiệp', type: 'select', options: ['Cấp lại MK', 'Đổi hạn mức'] },
                    { name: 'intType', label: 'Loại tương tác', type: 'select', options: ['CSM', 'BOL'] },
                  ]}
                  onSearch={setIbActionFilters}
                />
                <SmeListCard
                  title="Danh sách lịch sử tương tác IB (KHTC)"
                  label="Lịch sử tương tác IB KHTC"
                  columns={['Loại tác nghiệp', 'Ngày giờ', 'User tác nghiệp', 'Username', 'CIF', 'Email', 'Info']}
                  rows={ibActions.map((r) => [
                    r.opType, r.time, r.actor, r.user, customer.cif, customer.email, r.info,
                  ])}
                />
              </>
            )}
            {ibSub === 'login' && (
              <>
                <SpdvSearchCard
                  title="Thông tin tìm kiếm"
                  apiState="ready"
                  apiNote="GetIBLoginHistory (R1785)"
                  fields={[
                    { name: 'username', label: 'Username' },
                    { name: 'month', label: 'Tháng', type: 'month' },
                  ]}
                  onSearch={setIbLoginFilters}
                />
                <SmeListCard
                  title="Danh sách lịch sử đăng nhập, sử dụng dịch vụ IB (KHTC)"
                  label="Lịch sử đăng nhập IB KHTC"
                  columns={['Thời gian', 'Thông tin', 'Client IP']}
                  rows={ibLogins.map((r) => [r.time, r.info, r.ip])}
                  unit="lượt đăng nhập"
                />
              </>
            )}
          </div>
        </>
      )}

      {tab === 'hkd' && (
        <div className="space-y-3 p-3">
          <SpdvSearchCard
            title="Thông tin tìm kiếm"
            apiState="missing"
            apiNote="WC 649 (R1786) — Chưa có API"
            fields={[
              { name: 'cif', label: 'CIF', defaultValue: customer.cif, mono: true },
              { name: 'mobileNo', label: 'Mobile No', defaultValue: customer.phone },
              { name: 'cifHkd', label: 'CIF HKD' },
              { name: 'serviceType', label: 'Service Type', type: 'select', options: ['HKD Basic', 'HKD Plus'] },
              { name: 'from', label: 'From Date', type: 'date' },
              { name: 'to', label: 'To Date', type: 'date' },
              { name: 'branch', label: 'Branch' },
            ]}
            onSearch={setHkdFilters}
          />
          <SmeListCard
            title="WC 649 · Inquiry Digibank HKD"
            label="Inquiry Digibank HKD"
            apiState="missing"
            note="Thêm mới (chưa có API, R1786) — lấy dữ liệu theo Mobilebackend tại Report Linked HKD History Report."
            columns={[
              'No', 'Service Type', 'CIF', 'Mobile No', 'CIF HKD', 'HKD Name',
              'HKD Default Account', 'HKD Default Account Ccy', 'Package',
              'Sub Service Limit', 'Branch Code', 'Maker', 'Checker', 'Channel', 'Tranx Time',
            ]}
            rows={hkdRows.map((r, idx) => [
              String(idx + 1), r.serviceType, customer.cif, customer.phone, customer.cif, customer.name,
              product.accountNumber, 'VND', r.pkg, r.limit, r.branch, r.maker, r.checker, r.channel, r.time,
            ])}
            unit="bản ghi"
          />
        </div>
      )}
    </div>
  );
}

/**
 * CSAT Inbound · Tích hợp CSAT Inbound để chấm điểm (R1787 — Chưa xác định API)
 */
export function CsatInboundPanel({ customer }: { customer: LinkedCustomerProfile }) {
  return (
    <div className="space-y-3 p-3">
      <SpdvSimActionForm
        title="Tích hợp CSAT Inbound để chấm điểm"
        actionLabel="Gửi đánh giá CSAT"
        apiState="clarify"
        note="Thêm mới (R1787 — chưa xác định API và đặc tả trường dữ liệu). Giao diện đang mô phỏng để tham khảo."
        customer={customer}
        fields={[
          { name: 'cif', label: 'CIF', readOnly: true, defaultValue: customer.cif, mono: true },
          { name: 'phone', label: 'Số điện thoại', readOnly: true, defaultValue: customer.phone },
          { name: 'score', label: 'Điểm đánh giá (1–5)', type: 'select', options: ['5 - Rất hài lòng', '4 - Hài lòng', '3 - Bình thường', '2 - Không hài lòng', '1 - Rất không hài lòng'] },
          { name: 'comment', label: 'Nhận xét', defaultValue: '' },
        ]}
      />
    </div>
  );
}
