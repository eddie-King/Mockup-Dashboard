import { ChartNoAxesCombined, ClipboardCheck, LayoutDashboard, Mail, MessageSquare, Settings2, SlidersHorizontal, Users } from 'lucide-react';

const OPERATION_LINKS = [
  { id: 'chat-sessions', label: 'Quản lý phiên chat', icon: MessageSquare },
  { id: 'email-management', label: 'Quản lý Email', icon: Mail },
  { id: 'channel-settings', label: 'Cấu hình kênh tiếp nhận', icon: Settings2 },
  { id: 'receiving-limits', label: 'Giới hạn tiếp nhận & Tài khoản Agent', icon: SlidersHorizontal },
] as const;

export const DASHBOARD_LINKS = [
  { id: 'inbound-omni-dashboard', label: 'Omni Dashboard', icon: ChartNoAxesCombined },
  { id: 'common-general-dashboard', label: 'General', icon: LayoutDashboard },
  { id: 'common-qa-dashboard', label: 'Quality Assurance', icon: ClipboardCheck },
  { id: 'common-wfm-dashboard', label: 'Workforce Management', icon: Users },
] as const;

export const WORKSPACE_LINKS = [...OPERATION_LINKS, ...DASHBOARD_LINKS] as const;
export type DashboardWorkspaceId = typeof DASHBOARD_LINKS[number]['id'];
export type WorkspaceId = typeof WORKSPACE_LINKS[number]['id'];

interface SidebarProps {
  activeWorkspace: WorkspaceId;
  onNavigate: () => void;
}

export function Sidebar({ activeWorkspace, onNavigate }: SidebarProps) {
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
        <span className="text-[15px] font-bold tracking-tight text-[#173240] whitespace-nowrap">
          CMS
        </span>
      </div>
      {OPERATION_LINKS.map(renderLink)}
      <div role="group" aria-label="Dashboard" className="mt-2 border-t border-[#DFE6EC] pt-2">
        <p className="px-2.5 py-1 text-[11px] font-semibold text-[#536B7C]">Dashboard</p>
        {DASHBOARD_LINKS.map(renderLink)}
      </div>
    </nav>
  );

  function renderLink({ id, label, icon: Icon }: typeof WORKSPACE_LINKS[number]) {
    return (
        <a
          key={id}
          href={`#${id}`}
          onClick={onNavigate}
          aria-current={activeWorkspace === id ? 'page' : undefined}
          className="flex min-h-9 items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-semibold text-[#173240] hover:bg-[#E1EAF0] focus-visible:outline-2 focus-visible:outline-[#D45B27] aria-[current=page]:bg-[#EDF3F6]"
        >
          <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{label}</span>
        </a>
    );
  }
}
