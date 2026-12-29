import React, { useMemo, useState } from 'react';
import { INITIAL_FANPAGE_POSTS } from '../../data/mockDashboardData';
import {
  TIMEFRAME_RANGES,
  DashboardFilterBar,
  type DashboardUpdateProps,
  getHalfHourWeight,
  getHalfHourOverlap,
} from './HalfHourFilterBar';

const fanpagePeriods = [
  { value: '1h', label: '1 giờ' },
  { value: '3h', label: '3 giờ' },
  { value: 'today', label: 'Hôm nay' },
] as const;

type FanpagePeriod = typeof fanpagePeriods[number]['value'];

interface FanpageCommentTabProps extends Omit<DashboardUpdateProps, 'timeframe' | 'onChangeTimeframe'> {
  updatedAt: number;
  onOpenWorkspace?: () => void;
}

export const FanpageCommentTab: React.FC<FanpageCommentTabProps> = ({
  updatedAt,
  clockText,
  isRefreshing,
  onRefresh,
  onOpenWorkspace,
}) => {
  const [timeframe, setTimeframe] = useState<FanpagePeriod>('1h');
  const hourRange = useMemo(() => {
    const vietnamMinute = Math.floor(updatedAt / 60_000 + 7 * 60) % (24 * 60);
    const duration = timeframe === '1h' ? 60 : 180;
    return { startSlot: (timeframe === 'today' ? 0 : vietnamMinute - duration) / 30, endSlot: vietnamMinute / 30 };
  }, [timeframe, updatedAt]);
  const periodPosts = useMemo(() => {
    const referenceRange = TIMEFRAME_RANGES.today;
    let referenceWeight = 0;
    for (let slot = referenceRange.startSlot; slot < referenceRange.endSlot; slot++) {
      referenceWeight += getHalfHourWeight(slot);
    }

    // Apply the same mock traffic curve to each post over the selected interval.
    let periodWeight = 0;
    for (let slot = Math.floor(hourRange.startSlot); slot < Math.ceil(hourRange.endSlot); slot++) {
      periodWeight += getHalfHourWeight((slot + 48) % 48) * getHalfHourOverlap(slot, hourRange);
    }
    const share = periodWeight / referenceWeight;
    return INITIAL_FANPAGE_POSTS.map(post => {
      const replied = Math.round(post.replied * share);
      const unreplied = Math.round(post.unreplied * share);
      const spam = Math.round(post.spam * share);
      return { ...post, replied, unreplied, spam, total: replied + unreplied + spam };
    });
  }, [hourRange]);

  const totals = useMemo(() => periodPosts.reduce((sum, post) => ({
    replied: sum.replied + post.replied,
    unreplied: sum.unreplied + post.unreplied,
    spam: sum.spam + post.spam,
    total: sum.total + post.total,
  }), { replied: 0, unreplied: 0, spam: 0, total: 0 }), [periodPosts]);

  const kpiCards = [
    {
      id: 'fp-kpi-total',
      title: 'Tổng Comment',
      value: totals.total,
      valueColor: 'text-[#1E293B]',
    },
    {
      id: 'fp-kpi-replied',
      title: 'Comment đã trả lời',
      value: totals.replied,
      valueColor: 'text-black',
    },
    {
      id: 'fp-kpi-unreplied',
      title: 'Comment chưa trả lời',
      value: totals.unreplied,
      valueColor: 'text-black',
    },
    {
      id: 'fp-kpi-spam',
      title: 'Comment Spam',
      value: totals.spam,
      valueColor: 'text-[#475569]',
    },
  ];

  return (
    <div className="space-y-4">
      <DashboardFilterBar
        timeframe={timeframe}
        onChangeTimeframe={setTimeframe}
        options={fanpagePeriods}
        clockText={clockText}
        isRefreshing={isRefreshing}
        onRefresh={onRefresh}
        channelName="Fanpage Comment"
      />

      {/* Row 1: 4 Equal KPI Cards matching EmailTab visual language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
      </div>

      <section className="rounded-xl border border-[#E5E9F2] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-bold text-[#1E293B]">
              Báo cáo chi tiết bình luận theo bài viết Fanpage
            </h2>
          </div>
          {onOpenWorkspace && (
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="text-[12.5px] font-semibold text-[#D45B27] hover:underline whitespace-nowrap"
            >
              Đi tới danh sách bình luận chưa phản hồi →
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFD] text-[11.5px] font-semibold text-slate-500">
                <th className="py-3 px-5">Mã bài viết</th>
                <th className="py-3 px-4">Fanpage</th>
                <th className="py-3 px-4">Nội dung bài viết</th>
                <th className="py-3 px-4 text-right">Đã trả lời</th>
                <th className="py-3 px-4 text-right">Chưa trả lời</th>
                <th className="py-3 px-4 text-right">Spam / Đã ẩn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {INITIAL_FANPAGE_POSTS.map((post) => (
                <tr key={post.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-5 font-mono font-semibold text-slate-900">
                    {post.postCode}
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-medium">
                    {post.fanpageName}
                  </td>
                  <td className="py-3 px-4 text-slate-800 max-w-[300px] truncate">
                    {post.title}...
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#16A34A]">
                    {post.replied}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#EA580C]">
                    {post.unreplied}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                    {post.spam}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
