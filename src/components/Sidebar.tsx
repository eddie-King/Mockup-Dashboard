import { AlignLeft, MessageSquare } from 'lucide-react';

interface SidebarProps {
  label: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ label, collapsed, onToggleCollapse }: SidebarProps) {
  const collapseLabel = collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng';

  return (
    <aside
      className={`flex h-screen shrink-0 select-none flex-col border-r border-[#DFE6EC] bg-white transition-[width] duration-200 ease-out ${collapsed ? 'w-[68px]' : 'w-[258px]'}`}
    >
      <div className="flex h-[58px] shrink-0 items-center justify-between px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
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
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapseLabel}
          title={collapseLabel}
          aria-expanded={!collapsed}
          className={`rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-[#D45B27] ${collapsed ? 'mx-auto' : ''}`}
        >
          <AlignLeft size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Menu điều hướng chính" className="px-2.5 pt-2">
        <a
          href="#chat-sessions"
          aria-current="page"
          aria-label={label}
          title={collapsed ? label : undefined}
          className={`flex min-h-9 items-center gap-2.5 rounded-md bg-[#EDF3F6] px-2.5 py-2 text-[13px] font-semibold text-[#173240] hover:bg-[#E1EAF0] focus-visible:outline-2 focus-visible:outline-[#D45B27] ${collapsed ? 'justify-center' : ''}`}
        >
          <MessageSquare size={18} strokeWidth={1.75} aria-hidden="true" />
          {!collapsed && <span>{label}</span>}
        </a>
      </nav>
    </aside>
  );
}
