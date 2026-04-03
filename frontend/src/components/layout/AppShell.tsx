import { useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useStore, ViewType } from '../../store';
import { agentsApi, alertsApi, missionsApi, recommendationsApi, logsApi } from '../../services/api';
import CommandCenter from '../dashboard/CommandCenter';
import { MissionView } from '../missions/MissionView';
import { AgentActivityView } from '../agents/AgentActivityView';
import { ReportsView } from '../reports/ReportsView';
import { LogsView } from '../reports/LogsView';
import WorkflowDemo from '../common/WorkflowDemo';

const VIEW_COMPONENTS: Record<ViewType, React.ComponentType> = {
  dashboard: CommandCenter,
  missions: MissionView,
  agents: AgentActivityView,
  reports: ReportsView,
  logs: LogsView,
  workflow: WorkflowDemo,
};

export function AppShell() {
  useWebSocket();
  const { setAgents, setAlerts, setMissions, setRecommendations, setLogs } = useStore();
  const { currentView } = useStore();

  useEffect(() => {
    Promise.all([
      agentsApi.getAll(),
      alertsApi.getAll(),
      missionsApi.getAll(),
      recommendationsApi.getAll(),
      logsApi.getAll(),
    ]).then(([agents, alerts, missions, recs, logs]) => {
      setAgents(agents.data.data);
      setAlerts(alerts.data.data);
      setMissions(missions.data.data);
      setRecommendations(recs.data.data);
      setLogs(logs.data.data);
    }).catch(console.error);
  }, []);

  const ViewComponent = VIEW_COMPONENTS[currentView];

  return (
    <div className="h-screen flex flex-col bg-navy-950 military-grid overflow-hidden">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <ViewComponent />
        </main>
      </div>
    </div>
  );
}
