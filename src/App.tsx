import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ChatSessionsWorkspace } from './components/ChatSessionsWorkspace';
import type { ChatRole } from './data/chatSessionsData';
import type { AgentPresence } from './data/mockDashboardData';

const chatSessionsLabel = 'Quản lý phiên chat';

export default function App() {
  const [role, setRole] = useState<ChatRole>('sup');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [agentStatus, setAgentStatus] = useState<AgentPresence>('not-ready');
  const [agentReason, setAgentReason] = useState('Chưa sẵn sàng · Giám sát ca trực');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#EFF3F6] text-[#152836]">
      <Sidebar
        label={chatSessionsLabel}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />

      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          title={chatSessionsLabel}
          role={role}
          onRoleChange={setRole}
          agentStatus={agentStatus}
          agentReason={agentReason}
          onChangeAgentStatus={(status, reason) => {
            setAgentStatus(status);
            setAgentReason(reason);
            showToast(
              `Trạng thái ba.tuann đã chuyển sang ${
                status === 'ready'
                  ? 'Ready (Sẵn sàng)'
                  : status === 'wrap-up'
                  ? 'Wrap-up'
                  : 'Not ready'
              }.`
            );
          }}
        />

        <main id="chat-sessions" className="flex min-h-0 flex-1 flex-col overflow-hidden p-3">
          <ChatSessionsWorkspace role={role} agentStatus={agentStatus} onNotify={showToast} />
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 inline-flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-lg bg-[#16313E] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
        >
          <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
