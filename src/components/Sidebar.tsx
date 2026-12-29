import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  Database,
  FileCheck2,
  FileCode2,
  FileText,
  Gauge,
  KeyRound,
  LayoutDashboard,
  Library,
  ListChecks,
  Mail,
  MessageSquare,
  MessagesSquare,
  PhoneCall,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Tags,
  Target,
  Ticket,
  Timer,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import type { AdminSection } from './AdminWorkspace';

const INBOUND_LINKS = [
  { id: 'chat-sessions', label: 'Quản lý phiên chat', icon: MessageSquare },
  { id: 'email-management', label: 'Quản lý Email', icon: Mail },
  { id: 'fanpage-comment', label: 'Quản lý Fanpage Comment', icon: MessagesSquare },
  { id: 'knowledge-base', label: 'Knowledge base', icon: BookOpen },
] as const;

const ADMIN_CHANNEL_LINKS = [
  { id: 'channel-settings', label: 'Cấu hình tài khoản xã hội', icon: Settings2 },
  { id: 'receiving-limits', label: 'Giới hạn tiếp nhận & Tài khoản Agent', icon: SlidersHorizontal },
] as const;

export const ADMIN_LINKS: ReadonlyArray<{
  id: string;
  label: string;
  title: string;
  section: AdminSection;
  group: 'common' | 'identity';
  icon: typeof MessageSquare;
}> = [
  { id: 'admin-templates', label: 'Quản lý Template', title: 'Admin · Quản lý Template', section: 'templates', group: 'common', icon: FileText },
  { id: 'admin-personal-library', label: 'Thư viện cá nhân', title: 'Admin · Thư viện cá nhân', section: 'personal-library', group: 'common', icon: Library },
  { id: 'admin-dynamic-form', label: 'Cấu hình Dynamic Form', title: 'Admin · Cấu hình Dynamic Form', section: 'dynamic-form', group: 'common', icon: FileCode2 },
  { id: 'admin-keywords', label: 'Từ khóa', title: 'Admin · Từ khóa', section: 'keywords', group: 'common', icon: KeyRound },
  { id: 'admin-tags', label: 'Thẻ (Tag)', title: 'Admin · Thẻ (Tag)', section: 'tags', group: 'common', icon: Tags },
  { id: 'admin-working-hours', label: 'Cấu hình Giờ làm việc', title: 'Admin · Cấu hình Giờ làm việc', section: 'working-hours', group: 'common', icon: CalendarClock },
  { id: 'admin-sla', label: 'Cấu hình SLA', title: 'Admin · Cấu hình SLA', section: 'sla', group: 'common', icon: Timer },
  { id: 'admin-users', label: 'Quản lý người dùng', title: 'Admin · Quản lý người dùng', section: 'users', group: 'identity', icon: UserCog },
  { id: 'admin-branches', label: 'Chi nhánh / Phòng ban', title: 'Admin · Chi nhánh / Phòng ban', section: 'branches', group: 'identity', icon: Building2 },
  { id: 'admin-roles', label: 'Quản lý Vai trò', title: 'Admin · Quản lý Vai trò', section: 'roles', group: 'identity', icon: ShieldCheck },
] as const;

export const UCX_LINKS = [
  { id: 'ucx-identity', screen: 'identity', label: 'Giả lập nhận Call (Định danh KH)', title: 'UCX · Định danh khách hàng', icon: PhoneCall },
  { id: 'ucx-customers', screen: 'customer-manager', label: 'Quản lý Khách hàng', title: 'UCX · Quản lý Khách hàng', icon: Users },
  { id: 'ucx-interactions', screen: 'interaction-manager', label: 'Quản lý tương tác', title: 'UCX · Quản lý tương tác', icon: MessagesSquare },
  { id: 'ucx-tickets', screen: 'manager', label: 'Quản lý Ticket', title: 'UCX · Quản lý Ticket', icon: Ticket },
  { id: 'ucx-approvals', screen: 'approval-manager', label: 'Quản lý xét duyệt', title: 'UCX · Quản lý xét duyệt', icon: ClipboardCheck },
  { id: 'ucx-documents', screen: 'documents', label: 'Danh sách công văn', title: 'UCX · Danh sách công văn', icon: FileText },
  { id: 'ucx-workcode', screen: 'workcode-config', label: 'Cấu hình Workcode', title: 'UCX · Cấu hình Workcode', icon: Tag },
] as const;

export const OUTBOUND_LINKS = [
  { id: 'outbound-gs-mgr', label: 'Chiến dịch cho quản lý', title: 'Outbound · Chiến dịch cho quản lý', hash: 'm=gs&c=0', icon: Gauge },
  { id: 'outbound-gs-agent', label: 'Chiến dịch cho cá nhân', title: 'Outbound · Chiến dịch cho cá nhân', hash: 'm=gs&c=1', icon: Gauge },
  { id: 'outbound-gs-esms', label: 'Chiến dịch Email-SMS', title: 'Outbound · Chiến dịch Email-SMS', hash: 'm=gs&c=2', icon: Gauge },
  { id: 'outbound-cd', label: 'Quản lý chiến dịch', title: 'Outbound · Quản lý chiến dịch', hash: 'm=cd', icon: Target },
  { id: 'outbound-kh-list', label: 'Danh sách khách hàng', title: 'Outbound · Danh sách khách hàng', hash: 'm=kh&c=0', icon: Users },
  { id: 'outbound-kh-attr', label: 'Thuộc tính khách hàng', title: 'Outbound · Thuộc tính khách hàng', hash: 'm=kh&c=1', icon: Users },
  { id: 'outbound-kh-tpl', label: 'Mẫu danh sách khách hàng', title: 'Outbound · Mẫu danh sách khách hàng', hash: 'm=kh&c=2', icon: Users },
  { id: 'outbound-pc', label: 'Phân công khách hàng', title: 'Outbound · Phân công khách hàng', hash: 'm=pc', icon: UserCheck },
  { id: 'outbound-cg', label: 'Quản lý cuộc gọi', title: 'Outbound · Quản lý cuộc gọi', hash: 'm=cg&c=0', icon: PhoneCall },
  { id: 'outbound-cs-chain', label: 'Chuỗi hoạt động', title: 'Outbound · Chuỗi hoạt động', hash: 'm=cs&c=0', icon: Database },
  { id: 'outbound-cs-dnc', label: 'DNC', title: 'Outbound · DNC', hash: 'm=cs&c=1', icon: Database },
  { id: 'outbound-cs-tpl', label: 'Template', title: 'Outbound · Template', hash: 'm=cs&c=2', icon: Database },
  { id: 'outbound-cs-tree', label: 'Cây sản phẩm, kịch bản', title: 'Outbound · Cây sản phẩm, kịch bản', hash: 'm=cs&c=3', icon: Database },
] as const;

export const QA_LINKS = [
  { id: 'qa-inbound', label: 'QM Inbound · Tương tác & đánh giá', section: 'inbound', icon: ShieldAlert },
  { id: 'qa-outbound', label: 'QM Outbound · Cuộc gọi & đánh giá', section: 'outbound', icon: PhoneCall },
  { id: 'qa-forms', label: 'QM Cấu hình · Form chấm điểm', section: 'forms', icon: FileCheck2 },
  { id: 'qa-sample-criteria', label: 'QM Cấu hình · Tiêu chí mẫu', section: 'sample-criteria', icon: ListChecks },
] as const;

export const DASHBOARD_LINKS = [
  { id: 'inbound-omni-dashboard', label: 'Omni Dashboard', icon: ChartNoAxesCombined },
  { id: 'common-general-dashboard', label: 'General', icon: LayoutDashboard },
  { id: 'common-qa-dashboard', label: 'Quality Management', icon: ClipboardCheck },
  { id: 'common-wfm-dashboard', label: 'Workforce Management', icon: Users },
] as const;

export const WORKSPACE_LINKS = [
  ...INBOUND_LINKS,
  ...UCX_LINKS,
  ...OUTBOUND_LINKS,
  ...QA_LINKS,
  ...ADMIN_CHANNEL_LINKS,
  ...ADMIN_LINKS,
  ...DASHBOARD_LINKS,
] as const;

export type DashboardWorkspaceId = (typeof DASHBOARD_LINKS)[number]['id'];
export type OutboundWorkspaceId = (typeof OUTBOUND_LINKS)[number]['id'];
export type QaWorkspaceId = (typeof QA_LINKS)[number]['id'];
export type WorkspaceId = string;

const OUTBOUND_GROUPS = [
  {
    key: 'gs',
    label: 'Giám sát',
    icon: Gauge,
    items: ['outbound-gs-mgr', 'outbound-gs-agent', 'outbound-gs-esms'] as OutboundWorkspaceId[],
  },
  {
    key: 'cd',
    label: 'Quản lý chiến dịch',
    icon: Target,
    singleId: 'outbound-cd' as OutboundWorkspaceId,
  },
  {
    key: 'kh',
    label: 'Danh sách khách hàng',
    icon: Users,
    items: ['outbound-kh-list', 'outbound-kh-attr', 'outbound-kh-tpl'] as OutboundWorkspaceId[],
  },
  {
    key: 'pc',
    label: 'Phân công khách hàng',
    icon: UserCheck,
    singleId: 'outbound-pc' as OutboundWorkspaceId,
  },
  {
    key: 'cg',
    label: 'Quản lý cuộc gọi',
    icon: PhoneCall,
    singleId: 'outbound-cg' as OutboundWorkspaceId,
  },
  {
    key: 'cs',
    label: 'Dữ liệu cơ sở',
    icon: Database,
    items: [
      'outbound-cs-chain',
      'outbound-cs-dnc',
      'outbound-cs-tpl',
      'outbound-cs-tree',
    ] as OutboundWorkspaceId[],
  },
] as const;

interface SidebarProps {
  activeWorkspace: WorkspaceId;
  onNavigate: () => void;
}

export function Sidebar({ activeWorkspace, onNavigate }: SidebarProps) {
  const adminCommonLinks = ADMIN_LINKS.filter((l) => l.group === 'common');
  const adminIdentityLinks = ADMIN_LINKS.filter((l) => l.group === 'identity');

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    ucx: activeWorkspace.startsWith('ucx-'),
    gs: activeWorkspace.startsWith('outbound-gs'),
    kh: activeWorkspace.startsWith('outbound-kh'),
    cs: activeWorkspace.startsWith('outbound-cs'),
    adminChannel: activeWorkspace === 'channel-settings' || activeWorkspace === 'receiving-limits',
    adminCommon: adminCommonLinks.some((l) => l.id === activeWorkspace),
    adminIdentity: adminIdentityLinks.some((l) => l.id === activeWorkspace),
  });

  const toggleGroup = (key: string) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const renderCollapsible = (
    key: string,
    label: string,
    Icon: typeof MessageSquare,
    items: ReadonlyArray<{ id: string; label: string }>,
    hasActive: boolean
  ) => {
    const isOpen = !!openGroups[key];
    return (
      <div key={key}>
        <button
          type="button"
          onClick={() => toggleGroup(key)}
          aria-expanded={isOpen}
          className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-semibold transition-colors hover:bg-[#E1EAF0] focus-visible:outline-2 focus-visible:outline-[#D45B27] ${
            hasActive ? 'bg-[#EDF3F6] text-[#173240]' : 'text-[#173240]'
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <Icon size={17} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{label}</span>
          </span>
          <ChevronDown
            size={15}
            className={`shrink-0 text-slate-400 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {isOpen && (
          <div className="mt-0.5 space-y-0.5 pl-4">
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={onNavigate}
                aria-current={activeWorkspace === item.id ? 'page' : undefined}
                className="flex min-h-8 items-center rounded-md px-2.5 py-1.5 text-[12.5px] font-medium text-[#173240] hover:bg-[#E1EAF0] focus-visible:outline-2 focus-visible:outline-[#D45B27] aria-[current=page]:bg-[#FFF4EE] aria-[current=page]:font-semibold aria-[current=page]:text-[#D45B27]"
              >
                <span className="truncate">{item.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <nav aria-label="Menu điều hướng chính" className="p-2.5">
      <div className="flex items-center gap-2 px-2.5 pb-2">
        <svg
          width="34"
          height="26"
          viewBox="0 0 38 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M10.5 23.5H28.5C32.366 23.5 35.5 20.366 35.5 16.5C35.5 12.91 32.796 9.95 29.31 9.546C28.278 5.27 24.432 2.1 19.85 2.1C14.79 2.1 10.63 5.96 10.15 10.9C6.42 11.12 3.5 14.21 3.5 17.95C3.5 21.01 6.63 23.5 10.5 23.5Z"
            stroke="#DF5D27"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#FFF7F2"
          />
          <rect x="11.5" y="15.5" width="3" height="5" rx="0.8" fill="#173240" />
          <rect x="16.5" y="12.5" width="3" height="8" rx="0.8" fill="#173240" />
          <rect x="21.5" y="9.5" width="3" height="11" rx="0.8" fill="#173240" />
          <path
            d="M10.5 14.5C15 13.5 21 10.2 26.5 6.8"
            stroke="#DF5D27"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M23.2 6.2L27.1 6.5L26 10.2"
            stroke="#DF5D27"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-[#173240]">
          CMS
        </span>
      </div>

      {/* Inbound */}
      <div role="group" aria-label="Inbound" className="pt-1">
        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#536B7C]">
          Inbound
        </p>
        {INBOUND_LINKS.map(renderLink)}
        {renderCollapsible(
          'ucx',
          'CSM ticket',
          Briefcase,
          UCX_LINKS,
          activeWorkspace.startsWith('ucx-')
        )}
      </div>

      {/* Outbound */}
      <div role="group" aria-label="Outbound" className="mt-2 border-t border-[#DFE6EC] pt-2">
        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#536B7C]">
          Outbound
        </p>
        {OUTBOUND_GROUPS.map((group) => {
          if ('singleId' in group) {
            const item = OUTBOUND_LINKS.find((x) => x.id === group.singleId)!;
            return renderLink(item);
          }
          const subItems = group.items.map((id) => OUTBOUND_LINKS.find((x) => x.id === id)!);
          return renderCollapsible(
            group.key,
            group.label,
            group.icon,
            subItems,
            group.items.includes(activeWorkspace as OutboundWorkspaceId)
          );
        })}
      </div>

      {/* QM */}
      <div role="group" aria-label="QM" className="mt-2 border-t border-[#DFE6EC] pt-2">
        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#536B7C]">
          QM (Quản lý chất lượng)
        </p>
        {QA_LINKS.map(renderLink)}
      </div>

      {/* Admin / Configuration */}
      <div
        role="group"
        aria-label="Quản trị & Cấu hình"
        className="mt-2 border-t border-[#DFE6EC] pt-2"
      >
        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#536B7C]">
          Quản trị &amp; Cấu hình
        </p>
        {renderCollapsible(
          'adminChannel',
          'Kênh & Tiếp nhận',
          Settings2,
          ADMIN_CHANNEL_LINKS,
          activeWorkspace === 'channel-settings' || activeWorkspace === 'receiving-limits'
        )}
        {renderCollapsible(
          'adminCommon',
          'Dữ liệu chung & SLA',
          Database,
          adminCommonLinks,
          adminCommonLinks.some((l) => l.id === activeWorkspace)
        )}
        {renderCollapsible(
          'adminIdentity',
          'Quản lý danh tính',
          UserCog,
          adminIdentityLinks,
          adminIdentityLinks.some((l) => l.id === activeWorkspace)
        )}
      </div>

      {/* Dashboard */}
      <div role="group" aria-label="Dashboard" className="mt-2 border-t border-[#DFE6EC] pt-2">
        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#536B7C]">
          Dashboard
        </p>
        {DASHBOARD_LINKS.map(renderLink)}
      </div>
    </nav>
  );

  function renderLink({
    id,
    label,
    icon: Icon,
  }: {
    id: WorkspaceId;
    label: string;
    icon: typeof MessageSquare;
  }) {
    return (
      <a
        key={id}
        href={`#${id}`}
        onClick={onNavigate}
        aria-current={activeWorkspace === id ? 'page' : undefined}
        className="flex min-h-9 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-[#173240] hover:bg-[#E1EAF0] focus-visible:outline-2 focus-visible:outline-[#D45B27] aria-[current=page]:bg-[#EDF3F6] aria-[current=page]:text-[#D45B27]"
      >
        <Icon size={17} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{label}</span>
      </a>
    );
  }
}
