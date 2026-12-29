import { useCallback, useEffect, useRef, useState } from 'react';
import type { DashboardTabId } from '../data/menuConfig';
import {
  ActiveChatRow,
  AgentPresence,
  AgentRow,
  CHAT_DEMAND_TREND,
  ChatQueueCapacity,
  INITIAL_ACTIVE_CHATS,
  INITIAL_AGENTS,
  INITIAL_CHAT_QUEUES,
  INITIAL_EMAILS,
  INITIAL_LIVE_CALLS,
  INITIAL_MONITOR_AGENTS,
  INITIAL_QUEUES,
  INITIAL_ROUTING_RULES,
  INITIAL_VOICE_QUEUES,
  INITIAL_WAITING_CALLS,
  MonitorAgentRow,
  PriorityEmailRow,
  RoutingRule,
  TIMEFRAME_DATA,
  TimeframeKey,
  VOICE_HOURLY_24H,
  VoiceQueueCardData,
  WaitingCallRow,
} from '../data/mockDashboardData';
import { OmniDashboard, type RefreshIntervalKey } from './OmniDashboard';
import { GeneralDashboard } from './GeneralDashboard';
import { QualityAssuranceDashboard } from './QualityAssuranceDashboard';
import { WorkforceManagementDashboard } from './WorkforceManagementDashboard';
import type { DashboardWorkspaceId } from './Sidebar';

const refreshIntervals = { '15s': 15_000, '30s': 30_000, '1m': 60_000, '5m': 300_000 };
const dashboardClock = (timestamp: number) => new Date(timestamp).toLocaleTimeString('vi-VN', { hour12: false, timeZone: 'Asia/Ho_Chi_Minh' });

export function DashboardWorkspace({ workspace, agentStatus, onNotify: showToast }: {
  workspace: DashboardWorkspaceId;
  agentStatus: AgentPresence;
  onNotify: (message: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<DashboardTabId>('voice');
  const [timeframe, setTimeframe] = useState<TimeframeKey>('15m');
  const [isLive, setIsLive] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<RefreshIntervalKey>('1m');
  const [updatedAt, setUpdatedAt] = useState(Date.now);
  const clockText = dashboardClock(updatedAt);

  const [voiceQueues, setVoiceQueues] = useState<VoiceQueueCardData[]>(INITIAL_VOICE_QUEUES);
  const [waitingCalls, setWaitingCalls] = useState<WaitingCallRow[]>(INITIAL_WAITING_CALLS);
  const [chatQueues, setChatQueues] = useState<ChatQueueCapacity[]>(INITIAL_CHAT_QUEUES);
  const [chats, setChats] = useState<ActiveChatRow[]>(INITIAL_ACTIVE_CHATS);
  const [emails, setEmails] = useState<PriorityEmailRow[]>(INITIAL_EMAILS);
  const [agents, setAgents] = useState<AgentRow[]>(INITIAL_AGENTS);
  const [monitorAgents, setMonitorAgents] = useState<MonitorAgentRow[]>(
    INITIAL_MONITOR_AGENTS
  );
  const [routingRules, setRoutingRules] = useState<RoutingRule[]>(INITIAL_ROUTING_RULES);

  const refreshTimer = useRef<number | undefined>(undefined);
  const refresh = useCallback((notify: boolean) => {
    window.clearTimeout(refreshTimer.current);
    setIsRefreshing(true);
    setUpdatedAt(Date.now());
    refreshTimer.current = window.setTimeout(() => {
      setIsRefreshing(false);
      if (notify) showToast('Đã đồng bộ dữ liệu thời gian thực mới nhất.');
    }, 450);
  }, [showToast]);

  useEffect(() => () => window.clearTimeout(refreshTimer.current), []);
  const activeRefreshInterval = workspace === 'inbound-omni-dashboard' && activeTab === 'fanpage' ? '1m' : refreshInterval;
  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => refresh(false), refreshIntervals[activeRefreshInterval]);
    return () => window.clearInterval(timer);
  }, [isLive, activeRefreshInterval, refresh]);

  const handleRefresh = () => refresh(true);
  const handleGoToOmni = (tab: DashboardTabId) => {
    if (tab === 'overview') return;
    setActiveTab(tab);
    window.location.hash = 'inbound-omni-dashboard';
  };

  const baseData = TIMEFRAME_DATA[timeframe];
  const readyDelta = agentStatus === 'ready' ? 1 : 0;
  const computedSystem = {
    ...baseData.system,
    totalNotReady: Math.max(0, baseData.system.totalNotReady - (agentStatus === 'not-ready' ? 0 : 1)),
    availVoice: Math.max(1, baseData.system.availVoice + readyDelta),
    availChat: Math.max(1, baseData.system.availChat + readyDelta),
  };

  const handleExportCsv = () => {
    const rows: string[][] = [
      ['Chi so', 'Gia tri', 'Khung thoi gian', 'Thoi diem xuat'],
      ['Tong dang nhap', String(computedSystem.totalLoggedIn), timeframe, clockText],
      ['Tong chua san sang', String(computedSystem.totalNotReady), timeframe, clockText],
      ['Avail Thoai', String(computedSystem.availVoice), timeframe, clockText],
      ['Chat san sang', String(computedSystem.availChat), timeframe, clockText],
      ['Email san sang', String(computedSystem.availEmail), timeframe, clockText],
      ['Tong tuong tac', String(baseData.summary.totalInteractions), timeframe, clockText],
      ['Ty le SLA (%)', baseData.summary.slaRate.toFixed(1), timeframe, clockText],
    ];
    const csvContent =
      '\uFEFF' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UniSpace-CX_OmniDashboard_${timeframe}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất báo cáo CSV (${timeframe === '15m' ? '15 phút' : timeframe === '1h' ? '1 giờ' : 'Hôm nay'}).`);
  };

  const handleWhisperToChat = (chatId: string, text: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  sender: 'bot',
                  time: timeStr,
                  text: `[Hướng dẫn từ Supervisor ba.tuann]: ${text}`,
                },
              ],
            }
          : c
      )
    );
    showToast('Đã gửi ghi chú hướng dẫn nội bộ cho Agent.');
  };

  const handleAssignEmail = (emailId: string, agentName: string) => {
    setEmails((prev) =>
      prev.map((em) =>
        em.id === emailId ? { ...em, assignedAgent: agentName } : em
      )
    );
    showToast(`Đã phân công email cho ${agentName}.`);
  };

  const handleChangeAgentState = (agentId: string, nextStatus: AgentPresence) => {
    const target = agents.find((a) => a.id === agentId);
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId
          ? {
              ...a,
              status: nextStatus,
              stateDurationSec: 0,
              reason:
                nextStatus === 'not-ready'
                  ? 'Điều chỉnh bởi Supervisor'
                  : nextStatus === 'wrap-up'
                  ? 'Hoàn thiện ticket'
                  : undefined,
            }
          : a
      )
    );
    if (target) {
      showToast(`Đã cập nhật trạng thái của ${target.name}.`);
    }
  };

  const handleToggleRuleFlag = (
    ruleId: string,
    field: 'vipPriority' | 'overflowEnabled'
  ) => {
    setRoutingRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, [field]: !r[field] } : r))
    );
    showToast(
      field === 'vipPriority'
        ? 'Đã cập nhật quy tắc ưu tiên khách hàng VIP.'
        : 'Đã cập nhật cấu hình tự động tràn tuyến ACD.'
    );
  };

  const handleChangeStrategy = (
    ruleId: string,
    strategy: RoutingRule['strategy']
  ) => {
    setRoutingRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, strategy } : r))
    );
    showToast(`Đã chuyển thuật toán phân phối sang ${strategy}.`);
  };

  const handleToggleQueueAgent = (queueId: string, agentId: string) => {
    const ag = agents.find((a) => a.id === agentId);
    setVoiceQueues((prev) =>
      prev.map((q) => {
        if (q.id !== queueId) return q;
        const exists = q.assignedAgentIds.includes(agentId);
        const nextIds = exists
          ? q.assignedAgentIds.filter((id) => id !== agentId)
          : [...q.assignedAgentIds, agentId];
        return {
          ...q,
          assignedAgentIds: nextIds,
          ready: Math.max(0, q.ready + (exists ? -1 : 1)),
        };
      })
    );
    if (ag) {
      showToast(`Đã cập nhật điều phối Agent ${ag.name} cho hàng đợi.`);
    }
  };

  const handlePickupWaitingCall = (callId: string) => {
    const call = waitingCalls.find((c) => c.id === callId);
    setWaitingCalls((prev) => prev.filter((c) => c.id !== callId));
    if (call) {
      setVoiceQueues((prev) =>
        prev.map((q) =>
          q.name === call.queueName
            ? { ...q, inCall: q.inCall + 1, ready: Math.max(0, q.ready - 1) }
            : q
        )
      );
      showToast(`Đã ưu tiên kết nối cuộc gọi ${call.callerPhone} (${call.queueName}) tới Agent sẵn sàng.`);
    }
  };

  const handleAdjustChatSlot = (queueId: string, delta: number) => {
    const target = chatQueues.find((q) => q.id === queueId);
    setChatQueues((prev) =>
      prev.map((q) =>
        q.id === queueId
          ? { ...q, availableSlots: Math.max(0, q.availableSlots + delta) }
          : q
      )
    );
    if (target) {
      showToast(
        delta > 0
          ? `Đã bổ sung +1 slot cho ${target.name}.`
          : `Đã giảm 1 slot tại ${target.name}.`
      );
    }
  };

  const handleChangeMonitorStatus = (
    agentId: string,
    status: 'Ready' | 'Not ready'
  ) => {
    const target = monitorAgents.find((a) => a.id === agentId);
    setMonitorAgents((prev) =>
      prev.map((a) =>
        a.id === agentId
          ? {
              ...a,
              status,
              stateDurationSec: 0,
              voiceState:
                status === 'Not ready'
                  ? 'Not avail'
                  : a.voiceEnabled
                  ? a.voiceState === 'In call'
                    ? 'In call'
                    : 'Avail'
                  : 'Not avail',
            }
          : a
      )
    );
    if (target) {
      showToast(`Đã chuyển trạng thái ${target.username} sang ${status}.`);
    }
  };

  const handleToggleMonitorChannel = (
    agentId: string,
    channel: 'voice' | 'chat' | 'email'
  ) => {
    const target = monitorAgents.find((a) => a.id === agentId);
    setMonitorAgents((prev) =>
      prev.map((a) => {
        if (a.id !== agentId) return a;
        if (channel === 'voice') {
          const next = !a.voiceEnabled;
          return {
            ...a,
            voiceEnabled: next,
            voiceState: next ? 'Avail' : 'Not avail',
            voiceCallDurationSec: next ? a.voiceCallDurationSec : null,
          };
        }
        if (channel === 'chat') {
          return { ...a, chatEnabled: !a.chatEnabled };
        }
        return { ...a, emailEnabled: !a.emailEnabled };
      })
    );
    if (target) {
      const label =
        channel === 'voice' ? 'Voice' : channel === 'chat' ? 'Chat' : 'Email';
      showToast(`Đã cập nhật trạng thái kênh ${label} của ${target.username}.`);
    }
  };

  const dashboardControls = {
    timeframe,
    onChangeTimeframe: setTimeframe,
    clockText,
    isLive,
    onToggleLive: () => {
      setIsLive(!isLive);
      showToast(isLive ? 'Đã tạm dừng cập nhật dữ liệu mô phỏng.' : 'Đã bật cập nhật dữ liệu mô phỏng.');
    },
    isRefreshing,
    onRefresh: handleRefresh,
    refreshInterval,
    onChangeRefreshInterval: (interval: RefreshIntervalKey) => {
      setRefreshInterval(interval);
      showToast(`Đã đặt chu kỳ tự động làm mới mỗi ${interval}.`);
    },
  };

  return (
    <main id={workspace} className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
      <div className="mx-auto w-full max-w-[1440px]">
        {workspace === 'common-general-dashboard' ? (
          <GeneralDashboard
            {...dashboardControls}
            system={computedSystem}
            onNavigateToOmniTab={handleGoToOmni}
          />
        ) : workspace === 'common-qa-dashboard' ? (
          <QualityAssuranceDashboard
            timeframe={timeframe}
            onChangeTimeframe={setTimeframe}
            clockText={clockText}
            isRefreshing={isRefreshing}
            onRefresh={handleRefresh}
            onNotify={showToast}
          />
        ) : workspace === 'common-wfm-dashboard' ? (
          <WorkforceManagementDashboard />
        ) : workspace === 'inbound-omni-dashboard' ? (
          <OmniDashboard
            updatedAt={updatedAt}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            {...dashboardControls}
            onExportCsv={handleExportCsv}
            system={computedSystem}
            summary={baseData.summary}
            traffic={baseData.traffic}
            queues={INITIAL_QUEUES}
            voiceStats={baseData.voiceStats}
            voiceQueues={voiceQueues}
            waitingCalls={waitingCalls}
            hourly24h={VOICE_HOURLY_24H}
            onToggleQueueAgent={handleToggleQueueAgent}
            onPickupWaitingCall={handlePickupWaitingCall}
            liveCalls={INITIAL_LIVE_CALLS}
            chatStats={baseData.chatStats}
            chatQueues={chatQueues}
            chatDemandTrend={CHAT_DEMAND_TREND}
            onAdjustChatSlot={handleAdjustChatSlot}
            chats={chats}
            emailStats={baseData.emailStats}
            emails={emails}
            agents={agents}
            monitorAgents={monitorAgents}
            onChangeMonitorStatus={handleChangeMonitorStatus}
            onToggleMonitorChannel={handleToggleMonitorChannel}
            routingRules={routingRules}
            onWhisperToChat={handleWhisperToChat}
            onAssignEmail={handleAssignEmail}
            onChangeAgentState={handleChangeAgentState}
            onPingAgent={(ag) =>
              showToast(`Đã gửi tín hiệu nhắc ca tới ${ag.name} (Ext ${ag.ext}).`)
            }
            onToggleRuleFlag={handleToggleRuleFlag}
            onChangeStrategy={handleChangeStrategy}
            onNotify={showToast}
          />
          ) : null}
      </div>
    </main>
  );
}
