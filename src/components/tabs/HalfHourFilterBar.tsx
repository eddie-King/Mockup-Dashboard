import React from 'react';
import { Clock, RotateCw } from 'lucide-react';
import type { TimeframeKey } from '../../data/mockDashboardData';

export interface HalfHourRange {
  startSlot: number;
  endSlot: number;
}

export function formatMinuteLabel(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export const HALF_HOUR_LABELS = Array.from({ length: 49 }, (_, i) => formatMinuteLabel(i * 30));

// Sample traffic reports end at 18:00. The 15-minute period uses half of the last slot.
export const TIMEFRAME_RANGES: Record<TimeframeKey, HalfHourRange> = {
  '15m': { startSlot: 35.5, endSlot: 36 },
  '1h': { startSlot: 34, endSlot: 36 },
  today: { startSlot: 0, endSlot: 36 },
};

export const TIMEFRAME_LABELS: Record<TimeframeKey, string> = {
  '15m': '15 phút',
  '1h': '1 giờ',
  today: 'Hôm nay',
};
const timeframeOptions = (['15m', '1h', 'today'] as const).map(value => ({
  value,
  label: TIMEFRAME_LABELS[value],
}));

export function formatSlotRange(range: HalfHourRange): string {
  return `${formatMinuteLabel(range.startSlot * 30)} – ${formatMinuteLabel(range.endSlot * 30)}`;
}

export function getHalfHourOverlap(slot: number, range: HalfHourRange): number {
  return Math.max(0, Math.min(slot + 1, range.endSlot) - Math.max(slot, range.startSlot));
}

/** Deterministic intraday traffic curve (48 half-hour slots from 00:00 to 23:30) */
export function getHalfHourWeight(slotIndex: number): number {
  const hour = slotIndex / 2;
  if (hour < 6) return 0.12 + (slotIndex % 3) * 0.02;
  if (hour < 8) return 0.35 + (hour - 6) * 0.25;
  if (hour < 11.5) return 0.85 + Math.sin((hour - 8) * 0.9) * 0.35;
  if (hour < 13.5) return 0.72 + (slotIndex % 2) * 0.08;
  if (hour < 17) return 0.95 + Math.sin((hour - 13.5) * 0.85) * 0.32;
  if (hour < 20) return 0.62 - (hour - 17) * 0.1;
  return 0.24 - Math.min(0.14, (hour - 20) * 0.03);
}

export interface DashboardUpdateProps {
  timeframe: TimeframeKey;
  onChangeTimeframe: (timeframe: TimeframeKey) => void;
  clockText: string;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function DashboardUpdateClock({ value }: { value: string }) {
  return (
    <span title="Thời điểm cập nhật gần nhất" className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-slate-500">
      <Clock size={13} aria-hidden="true" />
      {value}
    </span>
  );
}

type FilterBarProps<T extends string> = Omit<DashboardUpdateProps, 'timeframe' | 'onChangeTimeframe'> & {
  timeframe: T;
  onChangeTimeframe: (value: T) => void;
  channelName: string;
};

export function HalfHourFilterBar(props: FilterBarProps<TimeframeKey>) {
  return <DashboardFilterBar {...props} options={timeframeOptions} />;
}

export function DashboardFilterBar<T extends string>({
  timeframe,
  onChangeTimeframe,
  clockText,
  isRefreshing,
  onRefresh,
  channelName,
  options,
}: FilterBarProps<T> & { options: readonly { value: T; label: string }[] }) {
  return (
    <div role="group" aria-label={`Bộ lọc và cập nhật ${channelName}`}
      className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E9F2] bg-white px-4 py-2.5">
      <DashboardUpdateClock value={clockText} />
      <div role="group" aria-label={`Khung thời gian ${channelName}`} className="inline-flex rounded-lg bg-[#EFF3F8] p-0.5">
        {options.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={timeframe === value} onClick={() => onChangeTimeframe(value)}
            className="rounded-md px-2.5 py-1 text-xs font-semibold text-slate-500 hover:text-slate-900 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-xs">
            {label}
          </button>
        ))}
      </div>
      <DashboardRefreshButton channelName={channelName} isRefreshing={isRefreshing} onRefresh={onRefresh} />
    </div>
  );
}

export function DashboardRefreshButton({
  channelName,
  isRefreshing,
  onRefresh,
  disabled,
}: Pick<DashboardUpdateProps, 'isRefreshing' | 'onRefresh'> & { channelName: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={`Làm mới dữ liệu ${channelName}`}
      title="Làm mới dữ liệu"
      onClick={onRefresh}
      disabled={disabled}
      className="grid size-8 shrink-0 place-items-center rounded-md border border-[#DCE3EE] bg-[#F4F7FA] text-slate-500 hover:text-slate-900 disabled:opacity-50"
    >
      <RotateCw size={14} aria-hidden="true" className={isRefreshing ? 'animate-spin text-[#F05A28]' : undefined} />
    </button>
  );
}
