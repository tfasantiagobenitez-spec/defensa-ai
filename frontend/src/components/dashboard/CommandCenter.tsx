import { lazy, Suspense } from 'react';
import { useStore } from '../../store';
import { MetricCard } from '../common/MetricCard';
import { AgentsPanel } from './AgentsPanel';
import { AlertsFeed } from './AlertsFeed';
import { RecommendationsPanel } from './RecommendationsPanel';
import { Target, AlertTriangle, Bot, Brain } from 'lucide-react';

const OperationalMap = lazy(() => import('./OperationalMap'));

export default function CommandCenter() {
  const { missions, alerts, agents, recommendations } = useStore();

  const activeMissions = missions.filter(m => m.status === 'active').length;
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;
  const processingAgents = agents.filter(a => a.status === 'processing').length;
  const pendingRecs = recommendations.filter(r => r.status === 'pending').length;

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-auto">
      {/* Metrics row */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <MetricCard
          title="Misiones Activas"
          value={activeMissions}
          icon={Target}
          color="green"
        />
        <MetricCard
          title="Alertas Críticas"
          value={criticalAlerts}
          icon={AlertTriangle}
          color={criticalAlerts > 0 ? 'red' : 'green'}
        />
        <MetricCard
          title="Agentes en Proceso"
          value={processingAgents}
          icon={Bot}
          color="cyan"
        />
        <MetricCard
          title="Recomendaciones"
          value={pendingRecs}
          icon={Brain}
          color="amber"
        />
      </div>

      {/* Main grid */}
      <div className="flex-1 grid grid-cols-5 grid-rows-2 gap-3 min-h-0" style={{ minHeight: '500px' }}>
        {/* Map - top left, 3 cols */}
        <div className="col-span-3 row-span-1">
          <Suspense fallback={<div className="card-military h-full flex items-center justify-center"><p className="font-mono text-xs text-gray-600">Cargando mapa...</p></div>}>
            <OperationalMap />
          </Suspense>
        </div>

        {/* Agents - top right, 2 cols */}
        <div className="col-span-2 row-span-1">
          <AgentsPanel />
        </div>

        {/* Alerts - bottom left */}
        <div className="col-span-3 row-span-1">
          <AlertsFeed />
        </div>

        {/* Recommendations - bottom right */}
        <div className="col-span-2 row-span-1">
          <RecommendationsPanel />
        </div>
      </div>
    </div>
  );
}
