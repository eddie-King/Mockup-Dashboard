import React, { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChatDemandPoint,
  ChatQueueCapacity,
  formatDuration,
  formatHms,
} from '../../data/mockDashboardData';
import {
  TIMEFRAME_RANGES,
  TIMEFRAME_LABELS,
  HALF_HOUR_LABELS,
  HalfHourFilterBar,
  type DashboardUpdateProps,
  getHalfHourWeight,
} from './HalfHourFilterBar';

interface ChatTabProps extends DashboardUpdateProps {
  isLive: boolean;
  stats: {
    totalIncoming: number;
    accepted: number;
    awtSec: number;
    frtSec: number;
    slaPercent: number;
    active: number;
    waiting: number;
    ahtSec: number;
    botDeflection: number;
    csat: number;
  };
  chatQueues: ChatQueueCapacity[];
  demandTrend: ChatDemandPoint[];
  onAdjustChatSlot: (queueId: string, delta: number) => void;
}

export const ChatTab: React.FC<ChatTabProps> = ({
  timeframe,
  onChangeTimeframe,
  clockText,
  isRefreshing,
  onRefresh,
  isLive,
  stats,
  chatQueues,
  demandTrend,
}) => {
  const hourRange = TIMEFRAME_RANGES[timeframe];

  // Build full 48 half-hour slots (00:00..23:30) and filter to selected [startSlot, endSlot)
  const filteredTrend = useMemo<ChatDemandPoint[]>(() => {
    const existingByTime = new Map(demandTrend.map((d) => [d.time, d]));
    const full48: ChatDemandPoint[] = Array.from({ length: 48 }, (_, idx) => {
      const label = HALF_HOUR_LABELS[idx];
      const existing = existingByTime.get(label);
      if (existing) return existing;
      const w = getHalfHourWeight(idx);
      const demand = Math.max(4, Math.round(38 * w + ((idx * 5) % 6)));
      const capacity = idx >= 16 && idx < 36 ? 48 : idx >= 12 && idx < 42 ? 32 : 18;
      return { time: label, demand, capacity };
    });
    return full48.slice(Math.floor(hourRange.startSlot), hourRange.endSlot);
  }, [demandTrend, hourRange]);
  const showTrendDots = filteredTrend.length === 1;

  // Aggregate ALL QUEUES capacity metrics dynamically
  const totals = useMemo(() => {
    const inQueue = chatQueues.reduce((s, q) => s + q.inQueue, 0);
    const activeChats = chatQueues.reduce((s, q) => s + q.activeChats, 0);
    const availableSlots = chatQueues.reduce((s, q) => s + q.availableSlots, 0);
    const totalCapacity = activeChats + availableSlots;
    const occupancy =
      totalCapacity > 0 ? Math.round((activeChats / totalCapacity) * 100) : 0;
    const longestWaitSec = chatQueues.reduce(
      (max, q) => (q.inQueue > 0 ? Math.max(max, q.longestWaitSec) : max),
      0
    );
    return { inQueue, activeChats, availableSlots, occupancy, longestWaitSec };
  }, [chatQueues]);

  // Compute dynamic capacity shortfall estimate based on filtered 30-min trend
  const peakInfo = useMemo(() => {
    const source = filteredTrend.length > 0 ? filteredTrend : demandTrend;
    let peakIdx = 0;
    for (let i = 1; i < source.length; i++) {
      if (source[i].demand > source[peakIdx].demand) peakIdx = i;
    }
    const peakPoint = source[peakIdx];
    const startLabel = peakPoint?.time ?? '08:00';
    const startSlotIdx = HALF_HOUR_LABELS.indexOf(startLabel);
    const endLabel = startSlotIdx >= 0 ? HALF_HOUR_LABELS[startSlotIdx + 1] ?? '08:30' : '08:30';
    const currentTotalCap = totals.activeChats + totals.availableSlots;
    const shortfall = Math.max(0, (peakPoint?.demand ?? 0) - currentTotalCap);
    return {
      windowText: `${startLabel} - ${endLabel}`,
      shortfall,
    };
  }, [filteredTrend, demandTrend, totals.activeChats, totals.availableSlots]);

  return (
    <div className="space-y-4">
      <HalfHourFilterBar
        timeframe={timeframe}
        onChangeTimeframe={onChangeTimeframe}
        clockText={clockText}
        isRefreshing={isRefreshing}
        onRefresh={onRefresh}
        channelName="Chat"
      />

      <section className="rounded-xl border border-[#E5E9F2] bg-white overflow-hidden">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-[14.5px] font-bold text-[#0F172A]">
            1. Tổng quan Chat
          </h2>
          <p className="text-[12.5px] font-semibold text-slate-600">
            Lũy kế · {TIMEFRAME_LABELS[timeframe]}
          </p>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* TOTAL CHATS */}
          <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-4 py-4">
            <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              TOTAL CHATS
            </div>
            <div className="mt-2 text-[28px] leading-none font-extrabold text-[#0F172A] tabular-nums">
              {stats.totalIncoming.toLocaleString('vi-VN')}
            </div>
            <div className="mt-2 text-[11.5px] text-slate-400">
              Tổng lượng chat phát sinh
            </div>
          </div>

          {/* ACCEPTED CHATS */}
          <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-4 py-4">
            <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              ACCEPTED CHATS
            </div>
            <div className="mt-2 text-[28px] leading-none font-extrabold text-[#0F172A] tabular-nums">
              {stats.accepted.toLocaleString('vi-VN')}
            </div>
            <div className="mt-2 text-[11.5px] text-slate-400">
              Chat được agent nhận
            </div>
          </div>

          {/* AWT */}
          <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-4 py-4">
            <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              AWT
            </div>
            <div className="mt-2 text-[28px] leading-none font-extrabold font-mono text-[#0F172A] tabular-nums">
              {formatDuration(stats.awtSec)}
            </div>
            <div className="mt-2 text-[11.5px] text-slate-400">
              Thời gian chờ trung bình
            </div>
          </div>

          {/* FIRST RESPONSE TIME */}
          <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-4 py-4">
            <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              FIRST RESPONSE TIME
            </div>
            <div className="mt-2 text-[28px] leading-none font-extrabold font-mono text-[#0F172A] tabular-nums">
              {formatDuration(stats.frtSec)}
            </div>
            <div className="mt-2 text-[11.5px] text-slate-400">
              Thời gian phản hồi đầu tiên
            </div>
          </div>

          {/* SLA % */}
          <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-4 py-4">
            <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              SLA %
            </div>
            <div className="mt-2 text-[28px] leading-none font-extrabold text-[#0F172A] tabular-nums">
              {stats.slaPercent.toFixed(1)}%
            </div>
            <div className="mt-2 text-[11.5px] text-slate-400">
              Tỷ lệ đáp ứng cam kết
            </div>
          </div>
        </div>
      </section>

      {/* 2. Năng lực queue realtime */}
      <section className="rounded-xl border border-[#E5E9F2] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[14.5px] font-bold text-[#0F172A]">
              2. Năng lực queue realtime
            </h2>
            <span className="text-[12.5px] text-slate-500">realtime</span>
          </div>

          <div className="flex items-center gap-3 text-[12px]">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isLive ? 'text-[#16A34A]' : 'text-slate-500'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLive ? 'bg-[#16A34A]' : 'bg-slate-400'
                }`}
              />
              {isLive ? 'Live' : 'Tạm dừng'}
            </span>
          </div>
        </div>

        <div className="p-5">
          {/* ALL QUEUES Summary Strip */}
          <div className="rounded-xl border border-[#E5E9F2] bg-[#FAFBFD] p-4 grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-center">
            <div className="xl:col-span-2 px-1">
              <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                ALL QUEUES
              </div>
              <div className="mt-0.5 text-[15px] font-extrabold text-[#0F172A] leading-snug">
                Tổng quan năng lực phục vụ
              </div>
            </div>

            <div className="xl:col-span-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {/* IN QUEUE */}
              <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-3.5 py-3">
                <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                  IN QUEUE
                </div>
                <div className="mt-1 text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                  {totals.inQueue}
                </div>
                <div className="mt-1 text-[11px] text-slate-400 leading-tight">
                  Số chat đang chờ được xử lý
                </div>
              </div>

              {/* ACTIVE CHATS */}
              <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-3.5 py-3">
                <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                  ACTIVE CHATS
                </div>
                <div className="mt-1 text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                  {totals.activeChats}
                </div>
                <div className="mt-1 text-[11px] text-slate-400 leading-tight">
                  Chat đang được agent xử lý
                </div>
              </div>

              {/* AVAILABLE SLOTS */}
              <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-3.5 py-3">
                <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                  AVAILABLE SLOTS
                </div>
                <div className="mt-1 text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                  {totals.availableSlots}
                </div>
                <div className="mt-1 text-[11px] text-slate-400 leading-tight">
                  Slot còn lại có thể nhận thêm
                </div>
              </div>

              {/* OCCUPANCY % */}
              <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-3.5 py-3">
                <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                  OCCUPANCY %
                </div>
                <div className="mt-1 text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                  {totals.occupancy}%
                </div>
                <div className="mt-1 text-[11px] text-slate-400 leading-tight">
                  Mức sử dụng năng lực hiện tại
                </div>
              </div>

              {/* LONGEST WAIT */}
              <div className="rounded-[10px] border border-[#E6EAF2] bg-white px-3.5 py-3">
                <div className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                  LONGEST WAIT
                </div>
                <div className="mt-1 text-[21px] font-extrabold font-mono text-[#DC2626] tabular-nums">
                  {formatHms(totals.longestWaitSec)}
                </div>
                <div className="mt-1 text-[11px] text-slate-400 leading-tight">
                  Chat chờ lâu nhất trên hàng đợi
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Xu hướng nhu cầu & năng lực phục vụ */}
      <section className="rounded-xl border border-[#E5E9F2] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2.5 flex-wrap">
          <h2 className="text-[14.5px] font-bold text-[#0F172A]">
            3. Xu hướng nhu cầu & năng lực phục vụ
          </h2>
          <span className="text-[12.5px] text-slate-500">Khung 30 phút</span>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Chart Area */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="flex items-center gap-4 text-[12px] font-medium text-slate-600 mb-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                Nhu cầu Chat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
                Năng lực phục vụ
              </span>
            </div>

            <div className="flex-1 min-h-[250px] w-full">
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart
                  data={filteredTrend}
                  margin={{ top: 10, right: 10, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="chatDemandFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E5E9F2" vertical={false} />
                  <XAxis
                    dataKey="time"
                    interval="preserveStartEnd"
                    minTickGap={18}
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    }}
                    formatter={(val, name) => [
                      `${val ?? 0} slot`,
                      name === 'demand' ? 'Nhu cầu Chat' : 'Năng lực phục vụ',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="demand"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#chatDemandFill)"
                    dot={showTrendDots}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="capacity"
                    stroke="#16A34A"
                    strokeWidth={2.2}
                    strokeDasharray="5 5"
                    dot={showTrendDots}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right 2 Stacked Insight Cards matching screenshot */}
          <div className="lg:col-span-4 flex flex-col gap-4 justify-between">
            <div className="flex-1 rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-center">
              <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                CAO ĐIỂM HIỆN TẠI
              </div>
              <div className="mt-2 text-[24px] font-extrabold text-[#0F172A] tabular-nums">
                {peakInfo.windowText}
              </div>
              <p className="mt-1.5 text-[12.5px] text-slate-500">
                Khung thời gian cần giữ người và slot sát nhất.
              </p>
            </div>

            <div className="flex-1 rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-center">
              <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                THIẾU NĂNG LỰC ƯỚC TÍNH
              </div>
              <div
                className={`mt-2 text-[22px] font-extrabold tabular-nums ${
                  peakInfo.shortfall > 0 ? 'text-[#DC2626]' : 'text-[#0F172A]'
                }`}
              >
                {peakInfo.shortfall > 0
                  ? `Thiếu ${peakInfo.shortfall} slot — cần bổ sung`
                  : '0 slot — đủ năng lực'}
              </div>
              <p className="mt-1.5 text-[12.5px] text-slate-500">
                Số slot còn thiếu nếu giữ nguyên pattern hiện tại.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
