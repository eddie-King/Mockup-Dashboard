import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardFilterBar, type DashboardUpdateProps } from './HalfHourFilterBar';

interface TicketTabProps extends Omit<DashboardUpdateProps, 'timeframe' | 'onChangeTimeframe'> {
}

const ticketPeriods = [
  { value: 'day', label: 'Theo ngày' },
  { value: 'week', label: 'Theo tuần' },
  { value: 'month', label: 'Theo tháng' },
  { value: 'year', label: 'Theo năm' },
] as const;

type TicketPeriod = typeof ticketPeriods[number]['value'];

function ticketUnit(count: number) {
  return count === 1 ? 'ticket' : 'tickets';
}

function formatTicketCount(count: number) {
  return `${count.toLocaleString('vi-VN')} ${ticketUnit(count)}`;
}

interface TicketSeriesPoint {
  label: string;
  count: number;
  avg: number;
}

interface TicketWorkcodeRow {
  name: string;
  count: number;
}

interface TicketSlice {
  name: string;
  value: number;
  color: string;
}

interface TicketSnapshot {
  total: number;
  statuses: TicketSlice[];
  priorities: TicketSlice[];
  sla: { evaluated: number; onTime: number; overdue: number };
  chartTitle: string;
  tooltipPrefix: string;
  series: TicketSeriesPoint[];
  workcodes: TicketWorkcodeRow[];
  channels: TicketSlice[];
}

const BASE_HOURLY_COUNTS = [
  0, 0, 0, 0, 0, 0, 1, 3, 12, 18, 22, 24, 15, 17, 21, 16, 11, 5, 2, 1, 0, 0, 0,
  0,
];

const WEEK_COUNTS = [
  { label: 'T2', count: 162 },
  { label: 'T3', count: 178 },
  { label: 'T4', count: 154 },
  { label: 'T5', count: 185 },
  { label: 'T6', count: 168 },
  { label: 'T7', count: 84 },
  { label: 'CN', count: 55 },
];

const MONTH_COUNTS = [
  { label: '01', count: 118 },
  { label: '03', count: 134 },
  { label: '05', count: 149 },
  { label: '07', count: 122 },
  { label: '09', count: 165 },
  { label: '11', count: 172 },
  { label: '13', count: 158 },
  { label: '15', count: 184 },
  { label: '17', count: 141 },
  { label: '19', count: 168 },
  { label: '21', count: 155 },
  { label: '23', count: 139 },
  { label: '25', count: 176 },
  { label: '27', count: 162 },
  { label: '30', count: 148 },
];

const YEAR_COUNTS = [
  { label: 'Th1', count: 3120 },
  { label: 'Th2', count: 2890 },
  { label: 'Th3', count: 3540 },
  { label: 'Th4', count: 3410 },
  { label: 'Th5', count: 3680 },
  { label: 'Th6', count: 3890 },
  { label: 'Th7', count: 3720 },
  { label: 'Th8', count: 4050 },
  { label: 'Th9', count: 3810 },
  { label: 'Th10', count: 3940 },
  { label: 'Th11', count: 3620 },
  { label: 'Th12', count: 3170 },
];

function buildTicketData(period: TicketPeriod): TicketSnapshot {
  const scale =
    period === 'day'
      ? 1
      : period === 'week'
      ? 5.87
      : period === 'month'
      ? 23
      : 255;

  const workcodeBase: TicketWorkcodeRow[] = [
    { name: 'Ngành hàng bán lẻ', count: 38 },
    { name: 'WC lv1', count: 29 },
    { name: 'Ngành hàng điện gia dụng', count: 24 },
    { name: 'Test', count: 6 },
    { name: 'Chăm sóc thú cưng', count: 14 },
    { name: 'Voice_HTKT', count: 27 },
    { name: 'BT', count: 12 },
  ];

  const rankedWorkcodes = workcodeBase
    .map(row => ({ ...row, count: Math.round(row.count * scale) }))
    .sort((a, b) => b.count - a.count);
  const remainingWorkcodes = rankedWorkcodes.slice(5);
  // The original Other group already contains 27 workcodes and 18 tickets in the daily fixture.
  const otherCount = remainingWorkcodes.reduce((sum, row) => sum + row.count, Math.round(18 * scale));
  const otherLabel = `Other (${27 + remainingWorkcodes.length})`;
  const workcodes = [...rankedWorkcodes.slice(0, 5), { name: otherLabel, count: otherCount }];
  const total = workcodes.reduce((sum, row) => sum + row.count, 0);
  const pendingRatio =
    period === 'day'
      ? 0.2
      : period === 'week'
      ? 0.14
      : period === 'month'
      ? 0.09
      : 0.05;
  const pending =
    period === 'day' ? 34 : Math.max(1, Math.round(total * pendingRatio));
  // Split the existing mock totals so each period keeps the same ticket count.
  const resolved = total - pending;
  const newCount = Math.round(pending * 0.35);
  const waitingCount = Math.round(pending * 0.24);
  const rejectedCount = Math.round(resolved * 0.04);
  const notTransferredCount = Math.round(resolved * 0.02);
  const closedCount = Math.round(resolved * 0.18);
  const processedCount = resolved - rejectedCount - notTransferredCount - closedCount;
  const statuses: TicketSlice[] = [
    { name: 'Mới', value: newCount, color: '#2563EB' },
    { name: 'Chờ CN tiếp nhận', value: waitingCount, color: '#D97706' },
    { name: 'Đang xử lý', value: pending - newCount - waitingCount, color: '#EA580C' },
    { name: 'Đã xử lý', value: processedCount, color: '#16A34A' },
    { name: 'Từ chối', value: rejectedCount, color: '#DC2626' },
    { name: 'Không truyền', value: notTransferredCount, color: '#7C3AED' },
    { name: 'Đóng', value: closedCount, color: '#475569' },
  ];

  // The demo measures SLA for tickets that were processed or closed.
  const evaluated = processedCount + closedCount;
  const onTime = Math.round(evaluated * 0.88);
  const sla = { evaluated, onTime, overdue: evaluated - onTime };

  const highPriorityCount = Math.round(total * 0.25);
  const mediumPriorityCount = Math.round(total * 0.55);
  const priorities: TicketSlice[] = [
    { name: 'Cao', value: highPriorityCount, color: '#DC2626' },
    { name: 'Trung bình', value: mediumPriorityCount, color: '#D97706' },
    { name: 'Thấp', value: total - highPriorityCount - mediumPriorityCount, color: '#2563EB' },
  ];

  let rawPoints: { label: string; count: number }[];
  let chartTitle: string;
  let tooltipPrefix: string;

  if (period === 'day') {
    rawPoints = BASE_HOURLY_COUNTS.map((count, idx) => ({
      label: String(idx),
      count,
    }));
    chartTitle = 'Đơn vị: Ticket trong ngày';
    tooltipPrefix = 'Khung giờ';
  } else if (period === 'week') {
    rawPoints = WEEK_COUNTS;
    chartTitle = 'Đơn vị: Ticket trong tuần';
    tooltipPrefix = 'Thứ';
  } else if (period === 'month') {
    rawPoints = MONTH_COUNTS;
    chartTitle = 'Đơn vị: Ticket trong tháng';
    tooltipPrefix = 'Ngày';
  } else {
    rawPoints = YEAR_COUNTS;
    chartTitle = 'Đơn vị: Ticket trong năm';
    tooltipPrefix = 'Tháng';
  }

  const seriesSum = rawPoints.reduce((s, p) => s + p.count, 0);
  const avgVal = Number((seriesSum / rawPoints.length).toFixed(1));
  const series: TicketSeriesPoint[] = rawPoints.map((pt) => ({
    label: pt.label,
    count: pt.count,
    avg: avgVal,
  }));

  const voiceVal = Math.round(total * 0.41);
  const chatVal = Math.round(total * 0.27);
  const emailVal = Math.round(total * 0.18);
  const fanpageVal = Math.round(total * 0.1);

  const channels: TicketSlice[] = [
    { name: 'Voice', value: voiceVal, color: '#2563EB' },
    { name: 'Chat', value: chatVal, color: '#16A34A' },
    { name: 'Email', value: emailVal, color: '#F05A28' },
    { name: 'Fanpage', value: fanpageVal, color: '#8B5CF6' },
  ];

  return {
    total,
    statuses,
    priorities,
    sla,
    chartTitle,
    tooltipPrefix,
    series,
    workcodes,
    channels,
  };
}

export const TicketTab: React.FC<TicketTabProps> = ({
  clockText,
  isRefreshing,
  onRefresh,
}) => {
  const [period, setPeriod] = useState<TicketPeriod>('day');
  const [showCountSeries, setShowCountSeries] = useState(true);
  const [showAvgSeries, setShowAvgSeries] = useState(true);

  const data = useMemo(() => buildTicketData(period), [period]);
  const channelTotal = data.channels.reduce((sum, channel) => sum + channel.value, 0);
  const formatChannelShare = (value: number) =>
    (channelTotal > 0 ? value / channelTotal * 100 : 0).toFixed(1);
  const slaMetrics = [
    { label: 'Đúng hạn', count: data.sla.onTime, color: 'text-green-700' },
    { label: 'Quá hạn', count: data.sla.overdue, color: 'text-red-700' },
  ];

  return (
    <div className="space-y-4">
      <DashboardFilterBar
        timeframe={period}
        onChangeTimeframe={setPeriod}
        options={ticketPeriods}
        clockText={clockText}
        isRefreshing={isRefreshing}
        onRefresh={onRefresh}
        channelName="Ticket"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <section className="min-w-0 rounded-xl border border-[#E5E9F2] bg-white p-5 lg:col-span-8 lg:col-start-5 lg:row-start-1">
          <h2 className="text-[15px] font-bold text-[#1E293B]">SLA xử lý ticket</h2>
          <p className="mt-1 text-xs text-slate-600">
            {formatTicketCount(data.sla.evaluated)} đã xử lý hoặc đóng
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {slaMetrics.map(({ label, count, color }) => {
              const percentage = (count / data.sla.evaluated).toLocaleString('vi-VN', {
                style: 'percent',
                maximumFractionDigits: 1,
              });

              return (
                <li key={label} className="rounded-lg bg-slate-50 px-3 py-2">
                  <span className={`text-xs font-semibold ${color}`}>{label}</span>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                    <strong className={`text-xl ${color}`}>{percentage}</strong>
                    <span className="text-xs text-slate-600">
                      {formatTicketCount(count)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="min-w-0 flex flex-col gap-4 lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <section className="rounded-xl border border-[#E5E9F2] bg-white px-5 py-4 flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-bold text-[#1E293B]">
                  Ticket theo trạng thái
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Tổng ticket <strong className="text-slate-800 tabular-nums">{data.total.toLocaleString('vi-VN')}</strong>
                </p>
              </div>
            </div>

            <div className="my-auto">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={data.statuses}
                    dataKey="value"
                    nameKey="name"
                    outerRadius="90%"
                    startAngle={90}
                    endAngle={-270}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {data.statuses.map((status) => (
                      <Cell key={status.name} fill={status.color} />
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
                    formatter={(value, name) => [
                      formatTicketCount(Number(value ?? 0)),
                      String(name ?? ''),
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="space-y-2 text-xs text-slate-700">
              {data.statuses.map((status) => (
                <li key={status.name} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: status.color }} />
                    {status.name}
                  </span>
                  <span className="whitespace-nowrap tabular-nums">
                    <strong>{status.value.toLocaleString('vi-VN')}</strong>{' '}
                    <span className="text-slate-500">
                      ({(status.value / data.total).toLocaleString('vi-VN', {
                        style: 'percent',
                        maximumFractionDigits: 1,
                      })})
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#E5E9F2] bg-white px-5 py-4">
            <h2 className="text-[15px] font-bold text-[#1E293B]">Độ ưu tiên</h2>
            <ul className="mt-4 space-y-3 text-xs text-slate-700">
              {data.priorities.map((priority) => {
                const share = priority.value / data.total;
                const percentage = share.toLocaleString('vi-VN', {
                  style: 'percent',
                  maximumFractionDigits: 1,
                });

                return (
                  <li
                    key={priority.name}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5"
                  >
                    <span className="font-medium">{priority.name}</span>
                    <div
                      aria-hidden="true"
                      className="col-span-2 row-start-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${share * 100}%`, backgroundColor: priority.color }}
                      />
                    </div>
                    <span className="col-start-2 row-start-1 whitespace-nowrap text-right tabular-nums">
                      <strong>{priority.value.toLocaleString('vi-VN')}</strong>{' '}{ticketUnit(priority.value)}{' '}
                      <span className="text-slate-500">({percentage})</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Right Chart Card: Đơn vị: Ticket trong ngày */}
        <section className="min-w-0 rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-between lg:col-span-8 lg:col-start-5 lg:row-start-2">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#1E293B]">
                {data.chartTitle}
              </h2>
            </div>

            {/* Legend matching screenshot */}
            <div className="mt-2 mb-3 flex items-center gap-4 text-[12.5px] font-medium text-slate-700">
              <button
                type="button"
                onClick={() => setShowCountSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 transition-opacity ${
                  showCountSeries ? 'opacity-100' : 'opacity-40'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4C430]" />
                <span>Số ticket</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAvgSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 transition-opacity ${
                  showAvgSeries ? 'opacity-100' : 'opacity-40'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#E54D4D]" />
                <span>Trung bình</span>
              </button>
            </div>
          </div>

          <div className="relative w-full flex-1 min-h-[250px]">
            <ResponsiveContainer className="absolute inset-0" width="100%" height="100%">
              <ComposedChart
                data={data.series}
                margin={{ top: 20, right: 14, left: 6, bottom: 2 }}
              >
                <CartesianGrid
                  stroke="#EEF2F6"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  interval={0}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11.5, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: 'Tổng số',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 8,
                    style: {
                      textAnchor: 'middle',
                      fill: '#475569',
                      fontSize: 12,
                      fontWeight: 500,
                    },
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                  labelFormatter={(label) =>
                    period === 'day'
                      ? `${data.tooltipPrefix} ${label}:00`
                      : `${data.tooltipPrefix} ${label}`
                  }
                  formatter={(val, name) => [
                    formatTicketCount(Number(val ?? 0)),
                    name === 'count' ? 'Số ticket' : 'Trung bình',
                  ]}
                />
                {showCountSeries && (
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#F4C430"
                    strokeWidth={2.4}
                    dot={{
                      r: 3.5,
                      fill: '#FFFFFF',
                      stroke: '#F4C430',
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 5, fill: '#F4C430' }}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="count"
                      position="top"
                      offset={8}
                      fill="#1E293B"
                      fontSize={11}
                      fontWeight={600}
                    />
                  </Line>
                )}
                {showAvgSeries && (
                  <Line
                    type="monotone"
                    dataKey="avg"
                    stroke="#E54D4D"
                    strokeWidth={1.8}
                    strokeDasharray="6 4"
                    dot={{
                      r: 3,
                      fill: '#FFFFFF',
                      stroke: '#E54D4D',
                      strokeWidth: 1.8,
                    }}
                    activeDot={{ r: 4.5, fill: '#E54D4D' }}
                    isAnimationActive={false}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: Bottom-Left Workcode Horizontal Bar Chart + Bottom-Right Channel Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Bottom-Left: Đơn vị: Ticket theo loại yêu cầu */}
        <section className="lg:col-span-7 rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#1E293B]">
                Đơn vị: Ticket theo loại yêu cầu
              </h2>
            </div>

            <div className="mt-2 mb-3 flex items-center gap-2 text-[12.5px] font-medium text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#67C7D8]" />
              <span>Số lượng ticket theo Workcode</span>
            </div>
          </div>

          <div className="w-full flex-1 min-h-[290px]">
            <ResponsiveContainer width="100%" height={295}>
              <BarChart
                data={data.workcodes}
                layout="vertical"
                margin={{ top: 4, right: 36, left: 26, bottom: 20 }}
                barCategoryGap="24%"
              >
                <CartesianGrid
                  stroke="#EEF2F6"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11.5, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  label={{
                    value: 'Tổng số',
                    position: 'insideBottom',
                    offset: -12,
                    style: {
                      fill: '#475569',
                      fontSize: 12,
                      fontWeight: 500,
                    },
                  }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={158}
                  tick={{ fontSize: 12, fill: '#334155' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  label={{
                    value: 'Workcode',
                    angle: -90,
                    position: 'insideLeft',
                    offset: -16,
                    style: {
                      textAnchor: 'middle',
                      fill: '#475569',
                      fontSize: 12,
                      fontWeight: 500,
                    },
                  }}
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
                  formatter={(val) => [formatTicketCount(Number(val ?? 0)), 'Tổng số']}
                />
                <Bar
                  dataKey="count"
                  fill="#67C7D8"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={20}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey="count"
                    position="right"
                    offset={8}
                    fill="#334155"
                    fontSize={12}
                    fontWeight={600}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Bottom-Right: Đơn vị: Ticket theo Kênh */}
        <section className="lg:col-span-5 rounded-xl border border-[#E5E9F2] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[15px] font-bold text-[#1E293B]">
              Đơn vị: Ticket theo Kênh
            </h2>
          </div>

          <div className="flex-1 flex flex-col xl:flex-row items-center justify-center gap-6 py-2">
            {/* Donut Chart with Center Total */}
            <div className="relative w-[224px] h-[224px] shrink-0">
              <ResponsiveContainer width="100%" height={224}>
                <PieChart>
                  <Pie
                    data={data.channels}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={104}
                    paddingAngle={1.5}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {data.channels.map((entry) => (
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
                      const pct = formatChannelShare(num);
                      return [`${formatTicketCount(num)} (${pct}%)`, String(name ?? '')];
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[30px] leading-none font-bold text-[#1E293B] tabular-nums">
                  {channelTotal.toLocaleString('vi-VN')}
                </span>
                <span className="mt-1.5 text-[13px] font-medium text-slate-500">
                  Total
                </span>
              </div>
            </div>

            {/* Channel Legend */}
            <div className="w-full xl:w-auto xl:min-w-[168px] space-y-2.5">
              {data.channels.map((slice) => {
                const pct = formatChannelShare(slice.value);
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
                      <span className="text-slate-400 font-normal">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
