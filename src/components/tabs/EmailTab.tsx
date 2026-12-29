import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { createDemoEmailResponses, getEmailSlaSummary, emailPeriodStart, type EmailSlaPeriod } from '../../data/emailSlaData';
import {
  EMAIL_CENTER_STATUS,
  EmailStatusSlice,
} from '../../data/mockDashboardData';
import { DashboardRefreshButton, DashboardUpdateClock, HALF_HOUR_LABELS, getHalfHourWeight } from './HalfHourFilterBar';

const periods = { day: 'Hôm nay', week: 'Tuần này', month: 'Tháng này' };
const vietnamDate = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit' });

const percentFormat = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 });

function EmailSlaCard({ period, asOf }: { period: EmailSlaPeriod; asOf: number }) {
  const sla = useMemo(() => getEmailSlaSummary(createDemoEmailResponses(asOf), period, asOf), [period, asOf]);

  return (
    <section aria-labelledby="email-sla-title" className="flex min-h-[118px] flex-col gap-2 rounded-xl border border-[#E5E9F2] bg-white px-4 py-3.5">
      <h2 id="email-sla-title" className="text-[14px] font-bold text-[#1E293B]">SLA toàn trình</h2>
      <div aria-live="polite" className="mt-auto">
        <p className="text-[28px] leading-none font-bold tabular-nums text-black">
          {sla.rate === null ? '—' : percentFormat.format(sla.rate)}
        </p>
        <p className="mt-1 text-[11.5px] text-slate-600">
          {sla.replied ? `${sla.onTime} / ${sla.replied} email đúng hạn` : 'Chưa có email được phản hồi'}
        </p>
      </div>
    </section>
  );
}

interface DonutWidgetProps {
  title: string;
  data: EmailStatusSlice[];
}

const DonutWidget: React.FC<DonutWidgetProps> = ({ title, data }) => {
  const total = useMemo(
    () => data.reduce((sum, item) => sum + item.value, 0),
    [data]
  );

  return (
    <section className="rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-[14.5px] font-bold text-[#1E293B] truncate">
          {title}
        </h2>
      </div>

      {/* Donut Chart + Legend */}
      <div className="flex-1 flex flex-col xl:flex-row items-center justify-center gap-5 py-2">
        <div className="relative w-[204px] h-[204px] shrink-0">
          <ResponsiveContainer width="100%" height={204}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={94}
                paddingAngle={1.5}
                stroke="#FFFFFF"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
                formatter={(val, name) => {
                  const num = Number(val ?? 0);
                  const pct = total > 0 ? ((num / total) * 100).toFixed(1) : '0';
                  return [`${num} email (${pct}%)`, String(name ?? '')];
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[26px] leading-none font-bold text-[#1E293B] tabular-nums">
              {total.toLocaleString('vi-VN')}
            </span>
            <span className="mt-1 text-[12.5px] font-medium text-slate-500">
              Total
            </span>
          </div>
        </div>

        {/* Status Breakdown Legend */}
        <div className="w-full xl:w-auto xl:min-w-[185px] space-y-2.5">
          {data.map((slice) => {
            const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : '0.0';
            return (
              <div
                key={slice.name}
                className="flex items-center justify-between gap-3 text-[12.5px]"
              >
                <span className="inline-flex items-center gap-2 text-slate-700 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate">{slice.name}</span>
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                  {slice.value}{' '}
                  <span className="text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const EmailTab: React.FC = () => {
  const [period, setPeriod] = useState<EmailSlaPeriod>('day');
  const [snapshot, setSnapshot] = useState<{ asOf: number; weights: number[] } | null>(null);
  const [error, setError] = useState(false);
  const [isRefreshing, setRefreshing] = useState(false);
  const request = useRef<AbortController | null>(null);
  const onRefresh = React.useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setRefreshing(true);
    setError(false);
    try {
      const response = await fetch(import.meta.env.BASE_URL + 'email-report.json', { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error();
      const { weekdayWeights } = await response.json();
      if (!Array.isArray(weekdayWeights) || weekdayWeights.length !== 7 ||
          !weekdayWeights.every(w => Number.isFinite(w) && w > 0)) throw new Error();
      if (!controller.signal.aborted) setSnapshot({ asOf: Date.now(), weights: weekdayWeights });
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    void onRefresh();
    return () => request.current?.abort();
  }, [onRefresh]);

  const filteredSeries = useMemo(() => {
    if (!snapshot) return [];
    const points = [];
    const dayMs = 86_400_000;
    for (let day = emailPeriodStart(period, snapshot.asOf); day <= snapshot.asOf; day += dayMs) {
      const weight = snapshot.weights[new Date(day + 7 * 3_600_000).getUTCDay()];
      const daily = { hour: vietnamDate.format(day), accepted: 0, unassigned: 0, spam: 0 };
      for (let slot = 0; slot < 48; slot++) {
        const elapsed = Math.min(1, (snapshot.asOf - day) / 1_800_000 - slot);
        if (elapsed <= 0) break;
        const w = getHalfHourWeight(slot);
        const row = {
          hour: HALF_HOUR_LABELS[slot],
          accepted: Math.round((14 * w + slot * 3 % 4) * weight * elapsed),
          unassigned: Math.round((2.6 * w + Number(slot % 3 === 0)) * weight * elapsed),
          spam: Math.round((1.1 * w + Number(slot % 5 === 0)) * weight * elapsed),
        };
        if (period === 'day') points.push(row);
        daily.accepted += row.accepted;
        daily.unassigned += row.unassigned;
        daily.spam += row.spam;
      }
      if (period !== 'day') points.push(daily);
    }
    return points;
  }, [period, snapshot]);

  const filteredKpis = useMemo(() => {
    const accepted = filteredSeries.reduce((s, r) => s + r.accepted, 0);
    const unassigned = filteredSeries.reduce((s, r) => s + r.unassigned, 0);
    const spam = filteredSeries.reduce((s, r) => s + r.spam, 0);
    const received = accepted + unassigned + spam;
    return { received, accepted, unassigned, spam };
  }, [filteredSeries]);

  const filteredDonutData = useMemo<EmailStatusSlice[]>(() => {
    const [unassignedStatus, ...acceptedStatuses] = EMAIL_CENTER_STATUS;
    const acceptedWeight = acceptedStatuses.reduce((sum, status) => sum + status.value, 0);
    let cumulative = 0;
    let allocated = 0;
    const acceptedSlices = acceptedStatuses.map(status => {
      cumulative += status.value;
      const next = Math.round(cumulative / acceptedWeight * filteredKpis.accepted);
      const value = next - allocated;
      allocated = next;
      return { ...status, value };
    });
    return [{ ...unassignedStatus, value: filteredKpis.unassigned }, ...acceptedSlices];
  }, [filteredKpis.accepted, filteredKpis.unassigned]);

  const replied = filteredDonutData.find(status => status.name === 'Đã xử lý')?.value ?? 0;
  const unreplied = filteredKpis.received - replied - filteredKpis.spam;

  const kpiCards = [
    {
      id: 'kpi-total',
      title: 'Tổng Email',
      value: filteredKpis.received,
      valueColor: 'text-[#1E293B]',
    },
    {
      id: 'kpi-replied',
      title: 'Email đã phản hồi',
      value: replied,
      valueColor: 'text-[#1E293B]',
    },
    {
      id: 'kpi-unreplied',
      title: 'Email chưa phản hồi',
      value: unreplied,
      valueColor: 'text-black',
    },
    {
      id: 'kpi-spam',
      title: 'Email Spam',
      value: filteredKpis.spam,
      valueColor: 'text-[#1E293B]',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
        <span role="status" className="text-xs text-slate-600">
          {snapshot && (
            <DashboardUpdateClock value={new Date(snapshot.asOf).toLocaleTimeString('vi-VN', {
              timeZone: 'Asia/Ho_Chi_Minh',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })} />
          )}
          {error && <span className={snapshot ? 'ml-2' : undefined}>Cập nhật thất bại. Vui lòng thử lại.</span>}
          {!snapshot && isRefreshing && 'Đang tải số liệu…'}
        </span>
        <div role="group" aria-label="Kỳ báo cáo Email" className="inline-flex rounded-lg bg-[#EFF3F8] p-0.5">
          {(['day', 'week', 'month'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold text-slate-500 hover:text-slate-900 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-xs"
            >
              {periods[value]}
            </button>
          ))}
        </div>
        <DashboardRefreshButton
          channelName="Email"
          isRefreshing={isRefreshing}
          onRefresh={onRefresh}
          disabled={isRefreshing}
        />
      </div>
      {snapshot && <>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => (
          <div
            key={card.id}
            className="rounded-xl border border-[#E5E9F2] bg-white px-5 py-4 min-h-[118px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold text-[#1E293B] truncate">
                {card.title}
              </h2>
            </div>

            <div
              className={`text-center text-[34px] leading-none font-bold pb-2 tabular-nums ${card.valueColor}`}
            >
              {card.value.toLocaleString('vi-VN')}
            </div>
          </div>
        ))}
        <EmailSlaCard period={period} asOf={snapshot.asOf} />
      </div>

      {/* Row 2: Balanced 2-Column Layout — Email trong ngày (7 cols) + Trung tâm Donut (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-7 rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div>
                <h2 className="text-[14.5px] font-bold text-[#1E293B]">
                  {period === 'day' ? 'Email theo khung giờ' : 'Email theo ngày'}
                </h2>
                <div className="text-[11.5px] font-mono text-slate-500 tabular-nums mt-0.5">
                  {periods[period]}
                </div>
              </div>
              <div className="flex items-center gap-3.5 text-[12px] text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" />
                  Đã tiếp nhận
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#F05A28]" />
                  Chưa tiếp nhận
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#94A3B8]" />
                  Email Spam
                </span>
              </div>
            </div>

          </div>

          <div className="w-full flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height={265}>
              <BarChart
                data={filteredSeries}
                margin={{ top: 8, right: 10, left: -20, bottom: 0 }}
                barGap={2}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                <XAxis
                  dataKey="hour"
                  interval="preserveStartEnd"
                  minTickGap={18}
                  tick={{ fontSize: 11.5, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11.5, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                  formatter={(val, name) => {
                    const labels: Record<string, string> = {
                      accepted: 'Đã tiếp nhận',
                      unassigned: 'Chưa tiếp nhận',
                      spam: 'Email Spam',
                    };
                    const key = String(name ?? '');
                    return [`${val ?? 0} email`, labels[key] || key];
                  }}
                />
                <Bar
                  dataKey="accepted"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="unassigned"
                  fill="#F05A28"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="spam"
                  fill="#94A3B8"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={14}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="lg:col-span-5">
          <DonutWidget title="Trung tâm: Email theo trạng thái" data={filteredDonutData} />
        </div>
      </div>
      </>}
    </div>
  );
};
