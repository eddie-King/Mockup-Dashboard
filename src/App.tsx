import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { ChatSessionsWorkspace } from './components/ChatSessionsWorkspace';
import { EmailManagement } from './components/EmailManagement';
import { ChannelSettings } from './components/ChannelSettings';
import { KnowledgeBaseWorkspace } from './components/KnowledgeBaseWorkspace';
import { AdminWorkspace } from './components/AdminWorkspace';
import { QaWorkspace } from './components/QaWorkspace';
import { ReceivingLimits } from './components/ReceivingLimits';
import { ADMIN_LINKS, DASHBOARD_LINKS, OUTBOUND_LINKS, QA_LINKS, UCX_LINKS, WORKSPACE_LINKS, type WorkspaceId } from './components/Sidebar';
import type { ChatRole } from './data/chatSessionsData';
import type { AgentPresence } from './data/mockDashboardData';

const DashboardWorkspace = lazy(() => import('./components/DashboardWorkspace')
  .then(({ DashboardWorkspace }) => ({ default: DashboardWorkspace })));

function getWorkspace(): WorkspaceId {
  return WORKSPACE_LINKS.find(({ id }) => window.location.hash === `#${id}`)?.id ?? 'chat-sessions';
}

export default function App() {
  const [role, setRole] = useState<ChatRole>('sup');
  const [agentStatus, setAgentStatus] = useState<AgentPresence>('not-ready');
  const [agentReason, setAgentReason] = useState('Chưa sẵn sàng · Giám sát ca trực');
  const [toast, setToast] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState(getWorkspace);
  const workspaceLink = WORKSPACE_LINKS.find(({ id }) => id === workspace);
  const workspaceTitle =
    workspaceLink && 'title' in workspaceLink ? workspaceLink.title : workspaceLink?.label;
  const outboundRoute = OUTBOUND_LINKS.find(({ id }) => id === workspace);
  const qaRoute = QA_LINKS.find(({ id }) => id === workspace);
  const adminRoute = ADMIN_LINKS.find(({ id }) => id === workspace);
  const ucxRoute = UCX_LINKS.find(({ id }) => id === workspace);
  const dashboard = DASHBOARD_LINKS.find(({ id }) => id === workspace);

  const showToast = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    const updateWorkspace = () => setWorkspace(getWorkspace());
    window.addEventListener('hashchange', updateWorkspace);
    return () => window.removeEventListener('hashchange', updateWorkspace);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#EFF3F6] text-[#152836]">
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          title={workspaceTitle ?? WORKSPACE_LINKS[0].label}
          activeWorkspace={workspace}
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

        <main id="chat-sessions" className={workspace === 'chat-sessions' ? 'flex min-h-0 flex-1 flex-col overflow-hidden p-3' : 'hidden'}>
          <ChatSessionsWorkspace role={role} agentStatus={agentStatus} onNotify={showToast} />
        </main>
        <main id="email-management" className={workspace === 'email-management' ? 'flex min-h-0 flex-1 overflow-hidden p-3' : 'hidden'}>
          <EmailManagement role={role} onNotify={showToast} />
        </main>
        {workspace === 'fanpage-comment' && (
          <main id="fanpage-comment" className="flex min-h-0 flex-1 overflow-hidden">
            <iframe
              src="/fanpage-comment-v2.html"
              title="Quản lý Fanpage Comment"
              className="h-full w-full border-0"
            />
          </main>
        )}
        {workspace === 'knowledge-base' && (
          <main id="knowledge-base" className="flex min-h-0 flex-1 overflow-hidden p-3">
            <KnowledgeBaseWorkspace onNotify={showToast} />
          </main>
        )}
        {outboundRoute && (
          <main id="outbound-workspace" className="flex min-h-0 flex-1 overflow-hidden">
            <iframe
              key={outboundRoute.hash}
              src={`/outbound.html#${outboundRoute.hash}`}
              title={outboundRoute.title}
              className="h-full w-full border-0"
            />
          </main>
        )}
        {qaRoute && (
          <main id="qa-workspace" className="flex min-h-0 flex-1 overflow-hidden p-3">
            <QaWorkspace section={qaRoute.section} role={role} onNotify={showToast} />
          </main>
        )}

        {adminRoute && (
          <main id="admin-workspace" className="flex min-h-0 flex-1 flex-col overflow-hidden p-3">
            <AdminWorkspace section={adminRoute.section} onNotify={showToast} />
          </main>
        )}

        {ucxRoute && (
          <main id="ucx-workspace" className="flex min-h-0 flex-1 overflow-hidden">
            <iframe
              key={ucxRoute.screen}
              src={`/ucx-inbound.html#screen=${ucxRoute.screen}`}
              title={ucxRoute.title}
              className="h-full w-full border-0"
            />
          </main>
        )}
        {workspace === 'channel-settings' && <ChannelSettings onNotify={showToast} />}
        {workspace === 'receiving-limits' && <ReceivingLimits onNotify={showToast} />}
        {dashboard && (
          <Suspense fallback={<p role="status" className="p-5 text-sm text-slate-600">Đang tải dashboard…</p>}>
            <DashboardWorkspace workspace={dashboard.id} agentStatus={agentStatus} onNotify={showToast} />
          </Suspense>
        )}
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
