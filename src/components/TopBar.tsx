import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Home,
  MoreVertical,
  RefreshCw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AgentPresence } from '../data/mockDashboardData';

interface TopBarProps {
  breadcrumb: string[];
  onGoHome: () => void;
  agentStatus: AgentPresence;
  agentReason: string;
  onChangeAgentStatus: (status: AgentPresence, reason: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onResetDemoData: () => void;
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
    reason: 'Hoàn thiện phiếu sau tương tác',
    dotColor: 'bg-amber-500',
    textColor: 'text-amber-700',
  },
];

export const TopBar: React.FC<TopBarProps> = ({
  breadcrumb,
  onGoHome,
  agentStatus,
  agentReason,
  onChangeAgentStatus,
  soundEnabled,
  onToggleSound,
  onResetDemoData,
}) => {
  const [statusOpen, setStatusOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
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
      {/* Left: Compact CSM V12 Badge + Home + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0 text-[13px]">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D45B27] rounded-md"
          title="Về Omni Dashboard"
          aria-label="Trang chủ Dashboard"
        >
          <span className="h-7 px-2 rounded-md bg-[#DF5D27] text-white text-[11.5px] font-extrabold tracking-tight inline-flex items-center justify-center shadow-xs">
            CSM
          </span>
          <span className="h-6 px-1.5 rounded bg-[#234556] text-slate-200 text-[10.5px] font-bold inline-flex items-center justify-center">
            V12
          </span>
        </button>

        <span className="h-4 w-px bg-[#2C5265] shrink-0" />

        <button
          type="button"
          onClick={onGoHome}
          className="text-slate-300 hover:text-white transition-colors p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D45B27] shrink-0"
          title="Về Omni Dashboard"
          aria-label="Trang chủ Dashboard"
        >
          <Home size={15} strokeWidth={2.1} />
        </button>
        <div className="flex items-center gap-1.5 text-slate-300 truncate">
          {breadcrumb.map((crumb, idx) => (
            <React.Fragment key={`${crumb}-${idx}`}>
              {idx > 0 && <span className="text-[#4B7489]">/</span>}
              <span
                className={
                  idx === breadcrumb.length - 1
                    ? 'text-white font-semibold truncate'
                    : 'text-slate-300 whitespace-nowrap'
                }
              >
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Right: Agent Identity + Status Selector + Quick Menu */}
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
              Supervisor · Ca 1
            </div>
          </div>
        </div>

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

        {/* Kebab Actions */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="relative p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-[#234759] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D45B27]"
            aria-label="Tùy chọn hệ thống"
            title="Tùy chọn phiên demo"
          >
            <MoreVertical size={17} />
            <span
              className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#DF5D27]"
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-56 bg-white border border-[#DCE4EB] rounded-lg shadow-xl py-1.5 z-50 text-slate-800">
              <button
                type="button"
                onClick={() => {
                  onToggleSound();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-[12.5px] text-slate-700 hover:bg-[#F4F7F9] flex items-center gap-2.5"
              >
                {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                <span>{soundEnabled ? 'Tắt âm báo ngưỡng SLA' : 'Bật âm báo ngưỡng SLA'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-[12.5px] text-slate-700 hover:bg-[#F4F7F9] flex items-center gap-2.5"
              >
                <RefreshCw size={15} />
                <span>Khôi phục dữ liệu demo gốc</span>
              </button>
              <div className="my-1 border-t border-slate-100" />
              <div className="px-3 py-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                <span>Quyền hạn: Supervisor Ca 1</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
