import React, { useEffect, useRef, useState } from 'react';
import { AlignLeft, Check, ChevronDown } from 'lucide-react';
import type { ChatRole } from '../data/chatSessionsData';
import { AgentPresence } from '../data/mockDashboardData';
import { Sidebar, type WorkspaceId } from './Sidebar';

interface TopBarProps {
  title: string;
  activeWorkspace: WorkspaceId;
  role: ChatRole;
  onRoleChange: (role: ChatRole) => void;
  agentStatus: AgentPresence;
  agentReason: string;
  onChangeAgentStatus: (status: AgentPresence, reason: string) => void;
}

const STATUS_OPTIONS: {
  status: AgentPresence;
  label: string;
  reason: string;
  dotColor: string;
  textColor: string;
}[] = [
  {
    status: 'ready',
    label: 'Ready',
    reason: 'Sẵn sàng tiếp nhận đa kênh',
    dotColor: 'bg-emerald-500',
    textColor: 'text-emerald-700',
  },
  {
    status: 'not-ready',
    label: 'Not ready',
    reason: 'Chưa sẵn sàng · Giám sát ca trực',
    dotColor: 'bg-red-500',
    textColor: 'text-red-700',
  },
  {
    status: 'not-ready',
    label: 'Not ready (Nghỉ giải lao)',
    reason: 'Nghỉ giải lao theo ca',
    dotColor: 'bg-red-500',
    textColor: 'text-red-700',
  },
  {
    status: 'wrap-up',
    label: 'Wrap-up',
    reason: 'Hoàn thiện ticket sau tương tác',
    dotColor: 'bg-amber-500',
    textColor: 'text-amber-700',
  },
];

export const TopBar: React.FC<TopBarProps> = ({
  title,
  activeWorkspace,
  role,
  onRoleChange,
  agentStatus,
  agentReason,
  onChangeAgentStatus,
}) => {
  const [statusOpen, setStatusOpen] = useState(false);
  const navigationRef = useRef<HTMLDivElement>(null);
  const hideNavigation = () => navigationRef.current?.hidePopover();
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const statusMeta = (() => {
    if (agentStatus === 'ready') {
      return {
        label: 'Ready',
        btnStyle:
          'border-[#2D6A5B] bg-[#1C3D4B] text-emerald-300 hover:bg-[#224A5B]',
        dot: 'bg-[#22C55E]',
      };
    }
    if (agentStatus === 'wrap-up') {
      return {
        label: 'Wrap-up',
        btnStyle:
          'border-[#78572A] bg-[#1C3D4B] text-amber-300 hover:bg-[#224A5B]',
        dot: 'bg-amber-400',
      };
    }
    return {
      label: 'Not ready',
      btnStyle:
        'border-[#8A3B36] bg-[#1C3D4B] text-rose-200 hover:bg-[#224A5B]',
      dot: 'bg-[#EF4444]',
    };
  })();

  return (
    <header className="h-[52px] bg-[#16313E] border-b border-[#234556] px-5 flex items-center justify-between gap-6 shrink-0 text-white">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          popoverTarget="main-navigation"
          aria-label="Menu điều hướng"
          title="Menu điều hướng"
          className="shrink-0 rounded-md p-1.5 text-slate-200 hover:bg-[#234556] focus-visible:outline-2 focus-visible:outline-[#D45B27]"
        >
          <AlignLeft size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <div
          id="main-navigation"
          ref={navigationRef}
          popover="auto"
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') hideNavigation();
          }}
          className="fixed inset-auto top-[46px] left-3 m-0 max-h-[calc(100vh-64px)] w-[272px] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-lg border border-[#DFE6EC] bg-white shadow-lg"
        >
          <Sidebar activeWorkspace={activeWorkspace} onNavigate={hideNavigation} />
        </div>
        <div className="inline-flex shrink-0 items-center gap-1.5">
          <span className="inline-flex h-7 items-center rounded-md bg-[#DF5D27] px-2 text-[11.5px] font-extrabold text-white shadow-xs">
            CSM
          </span>
          <span className="inline-flex h-6 items-center rounded bg-[#234556] px-1.5 text-[10.5px] font-bold text-slate-200">
            V12
          </span>
        </div>
        <span className="h-4 w-px shrink-0 bg-[#2C5265]" />
        <h1 className="truncate text-[13px] font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Agent Pill matching template dark header */}
        <div className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-[#1E3E4E] border border-[#2C5366]">
          <div className="w-7 h-7 rounded-full bg-[#325A6E] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            BT
          </div>
          <div className="leading-tight">
            <div className="text-[12px] font-semibold text-white whitespace-nowrap">
              ba.tuann
            </div>
            <div className="text-[10px] font-medium text-slate-300 whitespace-nowrap">
              {role === 'sup' ? 'Supervisor' : 'Agent'} · Ca 1
            </div>
          </div>
        </div>

        <select
          aria-label="Vai trò"
          value={role}
          onChange={(event) => onRoleChange(event.target.value === 'sup' ? 'sup' : 'agent')}
          className="h-[34px] rounded-md border border-[#2C5366] bg-[#1E3E4E] px-2 text-[12px] font-semibold text-white"
        >
          <option value="agent">Agent</option>
          <option value="sup">SUP</option>
        </select>

        {/* Status Selector */}
        <div className="relative" ref={statusRef}>
          <button
            type="button"
            onClick={() => setStatusOpen((prev) => !prev)}
            className={`h-[34px] px-3 rounded-lg border text-[12.5px] font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D45B27] ${statusMeta.btnStyle}`}
            aria-expanded={statusOpen}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dot}`} />
            <span>{statusMeta.label}</span>
            <ChevronDown size={14} className="opacity-80" />
          </button>

          {statusOpen && (
            <div className="absolute right-0 mt-1.5 w-64 bg-white border border-[#DCE4EB] rounded-lg shadow-xl py-1.5 z-50 text-slate-800">
              <div className="px-3 py-1.5 border-b border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500">
                  Trạng thái trực của ba.tuann
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">{agentReason}</p>
              </div>
              {STATUS_OPTIONS.map((opt) => {
                const isSelected =
                  opt.status === agentStatus && opt.reason === agentReason;
                return (
                  <button
                    key={`${opt.status}-${opt.label}`}
                    type="button"
                    onClick={() => {
                      onChangeAgentStatus(opt.status, opt.reason);
                      setStatusOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[#F4F7F9] flex items-start justify-between gap-2 transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${opt.dotColor}`}
                      />
                      <div className="min-w-0">
                        <div className={`text-[12.5px] font-medium ${opt.textColor}`}>
                          {opt.label}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {opt.reason}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <Check size={14} className="text-[#D45B27] mt-1 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
