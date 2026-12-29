import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Folder,
  Plus,
  Search,
  Settings,
} from 'lucide-react';
import {
  INITIAL_ADMIN_ROLES,
  INITIAL_ADMIN_USERS,
  INITIAL_BRANCH_TREE,
  PERMISSION_MODULES,
  type AdminBranchNode,
  type AdminRole,
  type AdminUser,
} from '../../data/adminConfigData';
import {
  ADMIN_BTN_OUTLINE,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_SECTION_TITLE,
  AdminModal,
  AdminPagination,
} from './AdminShared';

export function AdminUsersView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [modalTab, setModalTab] = useState<'info' | 'roles' | 'org'>('info');

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.firstName.toLowerCase().includes(q) ||
      u.branchLabel.toLowerCase().includes(q)
    );
  });

  const openModal = (user: AdminUser, create: boolean) => {
    setIsNew(create);
    setModalTab('info');
    setEditing({ ...user });
  };

  return (
    <section className={`${ADMIN_CARD} flex h-full min-h-0 flex-col p-4`}>
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onNotify(`Đã xuất danh sách ${filtered.length} người dùng ra file Excel.`)}
          className={ADMIN_BTN_OUTLINE}
        >
          <Download size={14} /> Export
        </button>
        <button
          type="button"
          onClick={() =>
            openModal(
              {
                id: `u-${Date.now()}`,
                username: '',
                email: '',
                role: 'Agent',
                phone: '',
                firstName: '',
                middleName: '',
                active: true,
                branchId: 'br-ib-hn',
                branchLabel: 'Inbound - VCB_Hà Nội',
                updatedAt: '29/12/2026 22:00:00',
              },
              true
            )
          }
          className={ADMIN_BTN_PRIMARY}
        >
          <Plus size={14} /> Tạo mới
        </button>
      </div>

      <div className="mb-3 flex items-center justify-end gap-2">
        <label className="text-[12.5px] font-medium text-[#315C7C]">Tìm kiếm</label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${ADMIN_INPUT} max-w-[260px]`}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-auto rounded border border-[#E1E8EE]">
        <table className="w-full min-w-[960px] border-collapse text-[12.5px]">
          <thead className="sticky top-0 bg-[#F4F7FA] text-left text-[#315C7C]">
            <tr>
              <th className="w-[132px] whitespace-nowrap border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">
                Hành động
              </th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Tên đăng nhập</th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Địa chỉ Email</th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Vai trò CSM</th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Số điện thoại</th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Tên</th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Tên đệm</th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 text-center font-semibold">
                Active
              </th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">
                Chi nhánh/Phòng ban
              </th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">
                Ngày cập nhật gần nhất
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F6]">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-[#F8FAFC]">
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => openModal(user, false)}
                    className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-[5px] bg-[#F76522] px-2.5 text-[11.5px] font-semibold text-white hover:bg-[#D45116]"
                  >
                    <Settings size={12} /> Hành động
                  </button>
                </td>
                <td className="px-3 py-2 font-medium text-[#28485F]">{user.username}</td>
                <td className="px-3 py-2 text-[#52718A]">{user.email}</td>
                <td className="px-3 py-2 text-[#28485F]">{user.role}</td>
                <td className="whitespace-nowrap px-3 py-2 tabular-nums text-[#52718A]">
                  {user.phone}
                </td>
                <td className="px-3 py-2 text-[#28485F]">{user.firstName}</td>
                <td className="px-3 py-2 text-[#28485F]">{user.middleName}</td>
                <td className="px-3 py-2 text-center">
                  {user.active ? (
                    <Check size={16} className="mx-auto text-emerald-600" strokeWidth={2.5} />
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
                <td className="px-3 py-2 text-[#52718A]">{user.branchLabel}</td>
                <td className="whitespace-nowrap px-3 py-2 tabular-nums text-[#52718A]">
                  {user.updatedAt}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPagination total={filtered.length} page={1} pageSize={10} onPageChange={() => {}} />

      {editing && (
        <AdminModal
          title={isNew ? 'Tạo người dùng mới' : `Chỉnh sửa · ${editing.username}`}
          onClose={() => setEditing(null)}
          maxWidthClass="max-w-[580px]"
          footer={
            <>
              <button type="button" onClick={() => setEditing(null)} className={ADMIN_BTN_OUTLINE}>
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={!editing.username.trim() || !editing.email.trim()}
                onClick={() => {
                  if (isNew) {
                    setUsers((prev) => [editing, ...prev]);
                    onNotify(`Đã tạo người dùng "${editing.username}".`);
                  } else {
                    setUsers((prev) => prev.map((u) => (u.id === editing.id ? editing : u)));
                    onNotify(`Đã cập nhật người dùng "${editing.username}".`);
                  }
                  setEditing(null);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                ✓ Lưu
              </button>
            </>
          }
        >
          <div className="mb-4 flex gap-5 border-b border-[#E5ECF1]">
            {[
              { id: 'info', label: 'Thông tin người dùng' },
              { id: 'roles', label: `Vai trò (1)` },
              { id: 'org', label: `Đơn vị tổ chức (1)` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setModalTab(t.id as 'info' | 'roles' | 'org')}
                className={`border-b-2 pb-2 text-[12.5px] font-semibold ${
                  modalTab === t.id
                    ? 'border-[#F76522] text-[#F76522]'
                    : 'border-transparent text-[#52718A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {modalTab === 'info' && (
            <div className="space-y-3">
              <div>
                <label className={ADMIN_LABEL}>
                  Tên người dùng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editing.username}
                  onChange={(e) => setEditing({ ...editing, username: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL}>Tên</label>
                  <input
                    type="text"
                    value={editing.firstName}
                    onChange={(e) => setEditing({ ...editing, firstName: e.target.value })}
                    className={ADMIN_INPUT}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL}>Họ &amp; tên đệm</label>
                  <input
                    type="text"
                    value={editing.middleName}
                    onChange={(e) => setEditing({ ...editing, middleName: e.target.value })}
                    className={ADMIN_INPUT}
                  />
                </div>
              </div>
              <div>
                <label className={ADMIN_LABEL}>
                  Địa chỉ email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL}>Số điện thoại</label>
                <input
                  type="text"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#28485F]">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="accent-[#F76522]"
                />
                Active
              </label>
            </div>
          )}

          {modalTab === 'roles' && (
            <div className="space-y-2">
              {['Admin', 'Team Leader', 'Supervisor', 'Agent', 'QM'].map((role) => (
                <label
                  key={role}
                  className="flex cursor-pointer items-center gap-2 rounded border border-[#E1E8EE] px-3 py-2 text-[12.5px] hover:bg-[#FFF5EE]"
                >
                  <input
                    type="radio"
                    name="userRole"
                    checked={editing.role === role}
                    onChange={() => setEditing({ ...editing, role })}
                    className="accent-[#F76522]"
                  />
                  <span>{role}</span>
                </label>
              ))}
            </div>
          )}

          {modalTab === 'org' && (
            <div>
              <label className={ADMIN_LABEL}>Chi nhánh / Phòng ban trực thuộc</label>
              <select
                value={editing.branchLabel}
                onChange={(e) => setEditing({ ...editing, branchLabel: e.target.value })}
                className={ADMIN_INPUT}
              >
                {[
                  'Hội sở / Vận hành',
                  'Inbound - VCB_Hà Nội',
                  'Inbound - VCB_TP Hồ Chí Minh',
                  'Inbound - VCB_Quảng Ninh',
                  'Inbound - VCB_Cầu Giấy',
                  'Outbound - VCC Miền Bắc',
                  'Outbound - VCC Miền Nam',
                ].map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>
            </div>
          )}
        </AdminModal>
      )}
    </section>
  );
}

export function AdminBranchesView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [tree, setTree] = useState<AdminBranchNode[]>(INITIAL_BRANCH_TREE);
  const [selectedId, setSelectedId] = useState<string>('br-ib-hn');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'br-ib-mn': true,
    'br-ib-mt': true,
    'br-ib-mb': true,
    'br-ib-hn': true,
  });
  const [branchUsers, setBranchUsers] = useState<Record<string, string[]>>({
    'br-ib-hn': ['u-1', 'u-2', 'u-3', 'u-6', 'u-7', 'u-8', 'u-9', 'u-10'],
    'br-ib-hcm': ['u-4', 'u-5'],
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchGroup, setNewBranchGroup] = useState<'Inbound' | 'Outbound'>('Inbound');
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [pickedUsers, setPickedUsers] = useState<string[]>([]);

  const findNode = (nodes: AdminBranchNode[], id: string): AdminBranchNode | null => {
    for (const n of nodes) {
      if (n.id === id) return n;
      if (n.children) {
        const found = findNode(n.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedNode = findNode(tree, selectedId);
  const assignedIds = branchUsers[selectedId] ?? [];
  const assignedUsers = INITIAL_ADMIN_USERS.filter((u) => assignedIds.includes(u.id));

  const renderTree = (nodes: AdminBranchNode[], depth = 0) =>
    nodes.map((node) => {
      const hasKids = (node.children?.length ?? 0) > 0;
      const isOpen = !!expanded[node.id];
      const isSelected = selectedId === node.id;
      return (
        <div key={node.id}>
          <button
            type="button"
            onClick={() => setSelectedId(node.id)}
            style={{ paddingLeft: `${depth * 18 + 8}px` }}
            className={`flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left text-[12.5px] transition-colors ${
              isSelected
                ? 'bg-[#BEE7FB] font-semibold text-[#1E3B50]'
                : 'text-[#315C7C] hover:bg-[#F1F6FA]'
            }`}
          >
            {hasKids ? (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                }}
                className="grid size-4 place-items-center rounded border border-slate-300 bg-white text-slate-600"
              >
                {isOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              </span>
            ) : (
              <span className="inline-block size-4" />
            )}
            <Folder size={14} className="shrink-0 fill-amber-300 text-amber-500" />
            <span className="truncate">{node.name}</span>
          </button>
          {hasKids && isOpen && renderTree(node.children!, depth + 1)}
        </div>
      );
    });

  return (
    <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-[360px_minmax(0,1fr)]">
      <section className={`${ADMIN_CARD} flex min-h-0 flex-col p-4`}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className={ADMIN_SECTION_TITLE}>Chi nhánh / Phòng ban</h2>
          <button
            type="button"
            onClick={() => {
              setNewBranchName('');
              setNewBranchGroup('Inbound');
              setCreateOpen(true);
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            Tạo mới
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">{renderTree(tree)}</div>
      </section>

      <section className={`${ADMIN_CARD} flex min-h-0 flex-col p-4`}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className={`${ADMIN_SECTION_TITLE} mb-1`}>Người dùng</h2>
            <p className="text-[13px] font-bold uppercase text-[#F76522]">
              {selectedNode?.name ?? '—'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPickedUsers(assignedIds);
              setUserSearch('');
              setAddUserOpen(true);
            }}
            className={ADMIN_BTN_PRIMARY}
          >
            Thêm người dùng
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto rounded border border-[#E1E8EE]">
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#F4F7FA] text-left text-[#315C7C]">
              <tr>
                <th className="w-[90px] border-b border-[#E1E8EE] px-3 py-2 font-semibold">
                  Hoạt động
                </th>
                <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">
                  Tên đăng nhập ▲
                </th>
                <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">Địa chỉ Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F6]">
              {assignedUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBranchUsers((prev) => ({
                          ...prev,
                          [selectedId]: (prev[selectedId] ?? []).filter((id) => id !== u.id),
                        }));
                        onNotify(`Đã gỡ "${u.username}" khỏi ${selectedNode?.name}.`);
                      }}
                      className="rounded bg-[#F76522] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#D45116]"
                    >
                      Xóa
                    </button>
                  </td>
                  <td className="px-3 py-2 font-medium text-[#28485F]">{u.username}</td>
                  <td className="px-3 py-2 text-[#52718A]">{u.email}</td>
                </tr>
              ))}
              {assignedUsers.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-3 py-8 text-center text-slate-400">
                    Chưa có người dùng thuộc đơn vị này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          total={assignedUsers.length}
          page={1}
          pageSize={10}
          onPageChange={() => {}}
        />
      </section>

      {createOpen && (
        <AdminModal
          title="Chi nhánh mới"
          onClose={() => setCreateOpen(false)}
          maxWidthClass="max-w-[460px]"
          footer={
            <>
              <button type="button" onClick={() => setCreateOpen(false)} className={ADMIN_BTN_OUTLINE}>
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={!newBranchName.trim()}
                onClick={() => {
                  const node: AdminBranchNode = {
                    id: `br-${Date.now()}`,
                    name: `${newBranchGroup} - ${newBranchName.trim()}`,
                    group: newBranchGroup,
                    children: [],
                  };
                  setTree((prev) => [...prev, node]);
                  setSelectedId(node.id);
                  setCreateOpen(false);
                  onNotify(`Đã thêm chi nhánh "${node.name}".`);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                ✓ Lưu
              </button>
            </>
          }
        >
          <div className="space-y-3">
            <div>
              <label className={ADMIN_LABEL}>Tên chi nhánh</label>
              <input
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div className="flex items-center gap-6 text-[12.5px] text-[#28485F]">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  checked={newBranchGroup === 'Inbound'}
                  onChange={() => setNewBranchGroup('Inbound')}
                  className="accent-[#F76522]"
                />
                Inbound
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  checked={newBranchGroup === 'Outbound'}
                  onChange={() => setNewBranchGroup('Outbound')}
                  className="accent-[#F76522]"
                />
                Outbound
              </label>
            </div>
          </div>
        </AdminModal>
      )}

      {addUserOpen && (
        <AdminModal
          title="Người dùng"
          onClose={() => setAddUserOpen(false)}
          maxWidthClass="max-w-[640px]"
          footer={
            <>
              <button type="button" onClick={() => setAddUserOpen(false)} className={ADMIN_BTN_SECONDARY}>
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setBranchUsers((prev) => ({ ...prev, [selectedId]: pickedUsers }));
                  setAddUserOpen(false);
                  onNotify(`Đã cập nhật ${pickedUsers.length} người dùng cho ${selectedNode?.name}.`);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                Lưu
              </button>
            </>
          }
        >
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Tìm theo tên đăng nhập hoặc email..."
            className={`${ADMIN_INPUT} mb-3`}
          />
          <div className="max-h-[320px] overflow-y-auto rounded border border-[#E1E8EE]">
            <table className="w-full border-collapse text-[12.5px]">
              <thead className="sticky top-0 bg-[#F4F7FA] text-left text-[#315C7C]">
                <tr>
                  <th className="w-10 border-b border-[#E1E8EE] px-3 py-2" />
                  <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">
                    Tên đăng nhập
                  </th>
                  <th className="border-b border-[#E1E8EE] px-3 py-2 font-semibold">
                    Địa chỉ Email
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F6]">
                {INITIAL_ADMIN_USERS.filter((u) => {
                  const q = userSearch.trim().toLowerCase();
                  return !q || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
                }).map((u) => {
                  const checked = pickedUsers.includes(u.id);
                  return (
                    <tr
                      key={u.id}
                      onClick={() =>
                        setPickedUsers((prev) =>
                          prev.includes(u.id) ? prev.filter((x) => x !== u.id) : [...prev, u.id]
                        )
                      }
                      className="cursor-pointer hover:bg-[#FFF5EE]"
                    >
                      <td className="px-3 py-2">
                        <input type="checkbox" readOnly checked={checked} className="accent-[#F76522]" />
                      </td>
                      <td className="px-3 py-2 font-medium text-[#28485F]">{u.username}</td>
                      <td className="px-3 py-2 text-[#52718A]">{u.email}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminModal>
      )}
    </div>
  );
}

export function AdminRolesView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [roles, setRoles] = useState<AdminRole[]>(INITIAL_ADMIN_ROLES);
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDefault, setNewRoleDefault] = useState(false);
  const [permRole, setPermRole] = useState<AdminRole | null>(null);
  const [activePermGroup, setActivePermGroup] = useState<string>('Admin');

  const filtered = roles.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section className={`${ADMIN_CARD} flex h-full min-h-0 flex-col p-4`}>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => {
            setNewRoleName('');
            setNewRoleDefault(false);
            setCreateOpen(true);
          }}
          className={ADMIN_BTN_PRIMARY}
        >
          <Plus size={14} /> Vai trò mới
        </button>
      </div>

      <div className="mb-3 flex gap-0">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm"
          className={`${ADMIN_INPUT} rounded-r-none`}
        />
        <button
          type="button"
          className="grid h-[32px] w-10 shrink-0 place-items-center rounded-r-[5px] bg-[#F76522] text-white"
        >
          <Search size={14} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto rounded border border-[#E1E8EE]">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 bg-[#F4F7FA] text-left text-[#315C7C]">
            <tr>
              <th className="w-[150px] border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">
                Hành động
              </th>
              <th className="border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">Tên vai trò</th>
              <th className="w-[220px] border-b border-[#E1E8EE] px-3 py-2.5 font-semibold">
                Số lượng người dùng
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F6]">
            {filtered.map((role) => (
              <tr key={role.id} className="hover:bg-[#F8FAFC]">
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPermRole(JSON.parse(JSON.stringify(role)) as AdminRole);
                      setActivePermGroup('Admin');
                    }}
                    className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-[5px] bg-[#F76522] px-2.5 text-[11.5px] font-semibold text-white hover:bg-[#D45116]"
                  >
                    <Settings size={12} /> Hành động
                  </button>
                </td>
                <td className="px-3 py-2.5 font-medium text-[#28485F]">
                  {role.name}
                  {role.isDefault && (
                    <span className="ml-2 rounded bg-[#EFF5F9] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#315C7C]">
                      Mặc định
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 tabular-nums text-[#52718A]">{role.userCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPagination total={filtered.length} page={1} pageSize={10} onPageChange={() => {}} />

      {createOpen && (
        <AdminModal
          title="Vai trò mới"
          onClose={() => setCreateOpen(false)}
          maxWidthClass="max-w-[460px]"
          footer={
            <>
              <button type="button" onClick={() => setCreateOpen(false)} className={ADMIN_BTN_OUTLINE}>
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={!newRoleName.trim()}
                onClick={() => {
                  setRoles((prev) => [
                    ...prev,
                    {
                      id: `role-${Date.now()}`,
                      name: newRoleName.trim(),
                      isDefault: newRoleDefault,
                      userCount: 0,
                      allPermissions: false,
                      permissions: {},
                    },
                  ]);
                  setCreateOpen(false);
                  onNotify(`Đã tạo vai trò "${newRoleName.trim()}".`);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                ✓ Lưu
              </button>
            </>
          }
        >
          <div className="space-y-3">
            <div>
              <label className={ADMIN_LABEL}>
                Tên vai trò <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-[#28485F]">
              <input
                type="checkbox"
                checked={newRoleDefault}
                onChange={(e) => setNewRoleDefault(e.target.checked)}
                className="accent-[#F76522]"
              />
              Mặc định
            </label>
          </div>
        </AdminModal>
      )}

      {permRole && (
        <AdminModal
          title={`Quyền - ${permRole.name}`}
          onClose={() => setPermRole(null)}
          maxWidthClass="max-w-[740px]"
          footer={
            <>
              <button type="button" onClick={() => setPermRole(null)} className={ADMIN_BTN_SECONDARY}>
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoles((prev) => prev.map((r) => (r.id === permRole.id ? permRole : r)));
                  setPermRole(null);
                  onNotify(`Đã lưu phân quyền cho vai trò "${permRole.name}".`);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                ✓ Lưu quyền
              </button>
            </>
          }
        >
          <label className="mb-3 inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#28485F]">
            <input
              type="checkbox"
              checked={permRole.allPermissions}
              onChange={(e) => {
                const checked = e.target.checked;
                const nextPerms: AdminRole['permissions'] = {};
                PERMISSION_MODULES.forEach((grp) => {
                  grp.items.forEach((item) => {
                    nextPerms[item] = { create: checked, edit: checked, delete: checked };
                  });
                });
                setPermRole({ ...permRole, allPermissions: checked, permissions: nextPerms });
              }}
              className="accent-[#F76522]"
            />
            Cấp tất cả các quyền
          </label>
          <div className="grid grid-cols-1 gap-4 border-t border-[#E5ECF1] pt-3 sm:grid-cols-[170px_minmax(0,1fr)]">
            <div className="space-y-1">
              {PERMISSION_MODULES.map((grp) => (
                <button
                  key={grp.group}
                  type="button"
                  onClick={() => setActivePermGroup(grp.group)}
                  className={`block w-full rounded px-2.5 py-2 text-left text-[13px] font-semibold ${
                    activePermGroup === grp.group
                      ? 'bg-[#FFF4EC] text-[#F76522]'
                      : 'text-[#315C7C] hover:bg-[#F4F7FA]'
                  }`}
                >
                  {grp.group} ({grp.items.length})
                </button>
              ))}
            </div>
            <div className="space-y-4">
              {PERMISSION_MODULES.filter((g) => g.group === activePermGroup).map((grp) =>
                grp.items.map((item) => {
                  const p = permRole.permissions[item] ?? {
                    create: false,
                    edit: false,
                    delete: false,
                  };
                  const setFlag = (key: 'create' | 'edit' | 'delete', val: boolean) =>
                    setPermRole({
                      ...permRole,
                      allPermissions: false,
                      permissions: {
                        ...permRole.permissions,
                        [item]: { ...p, [key]: val },
                      },
                    });
                  return (
                    <div key={item} className="border-b border-[#EEF3F6] pb-3 last:border-b-0">
                      <p className="mb-2 text-[13px] font-bold text-[#1E3B50]">{item}</p>
                      <div className="flex flex-wrap gap-5 pl-4 text-[12.5px] text-[#315C7C]">
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={p.create}
                            onChange={(e) => setFlag('create', e.target.checked)}
                            className="accent-[#F76522]"
                          />
                          Tạo mới
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={p.edit}
                            onChange={(e) => setFlag('edit', e.target.checked)}
                            className="accent-[#F76522]"
                          />
                          Chỉnh sửa
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={p.delete}
                            onChange={(e) => setFlag('delete', e.target.checked)}
                            className="accent-[#F76522]"
                          />
                          Xóa
                        </label>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </AdminModal>
      )}
    </section>
  );
}
