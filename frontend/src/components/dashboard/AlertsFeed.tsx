import { useState } from 'react';
import { useStore } from '../../store';
import { alertsApi } from '../../services/api';
import { Alert, AlertSeverity } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';
import { AlertTriangle, Zap, CheckCircle, Eye, Play, Loader2 } from 'lucide-react';

const SEVERITY_ORDER: AlertSeverity[] = ['critical', 'high', 'medium', 'low', 'info'];

const SEVERITY_ROW: Record<AlertSeverity, string> = {
  critical: 'border-l-danger-500 bg-danger-500/5',
  high: 'border-l-caution-500 bg-caution-500/5',
  medium: 'border-l-warning-500 bg-warning-500/5',
  low: 'border-l-blue-500 bg-blue-500/5',
  info: 'border-l-gray-500',
};

export function AlertsFeed() {
  const { alerts, updateAlert } = useStore();
  const [simulating, setSimulating] = useState(false);
  const [filter, setFilter] = useState<AlertSeverity | 'all'>('all');

  const filtered = alerts
    .filter(a => filter === 'all' || a.severity === filter)
    .sort((a, b) => {
      const si = SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity);
      if (si !== 0) return si;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  const handleAcknowledge = async (id: string) => {
    await alertsApi.acknowledge(id);
    updateAlert(id, { status: 'acknowledged' });
  };

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      await alertsApi.simulateLogistics();
    } finally {
      setTimeout(() => setSimulating(false), 3000);
    }
  };

  return (
    <div className="card-military h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-navy-500">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h2 className="font-mono text-xs uppercase tracking-widest text-gray-400">Feed de Alertas</h2>
            {criticalCount > 0 && (
              <span className="flex items-center gap-1 bg-danger-500/20 border border-danger-500/40 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 bg-danger-500 rounded-full animate-blink" />
                <span className="font-mono text-[10px] text-danger-500 font-bold">{criticalCount} CRÍTICA{criticalCount > 1 ? 'S' : ''}</span>
              </span>
            )}
          </div>
          <button
            onClick={handleSimulate}
            disabled={simulating}
            className={clsx(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono uppercase border transition-all',
              simulating
                ? 'border-cyber-500/30 text-cyber-500 bg-cyber-500/10 cursor-not-allowed'
                : 'border-caution-500/40 text-caution-500 bg-caution-500/10 hover:bg-caution-500/20'
            )}
          >
            {simulating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
            {simulating ? 'Simulando...' : 'Simular'}
          </button>
        </div>
        {/* Filters */}
        <div className="flex gap-1 flex-wrap">
          {(['all', 'critical', 'high', 'medium', 'low'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'font-mono text-[10px] uppercase px-1.5 py-0.5 rounded border transition-all',
                filter === f
                  ? 'border-cyber-500/50 bg-cyber-500/10 text-cyber-500'
                  : 'border-navy-500 text-gray-600 hover:text-gray-400'
              )}
            >
              {f === 'all' ? 'Todo' : f === 'critical' ? 'Crítico' : f === 'high' ? 'Alto' : f === 'medium' ? 'Medio' : 'Bajo'}
              {f !== 'all' && (
                <span className="ml-1 text-gray-700">
                  {alerts.filter(a => a.severity === f && a.status === 'active').length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 gap-2">
            <CheckCircle className="w-8 h-8 text-tactical-500/40" />
            <p className="font-mono text-xs text-gray-600">Sin alertas activas</p>
          </div>
        ) : filtered.map(alert => (
          <AlertRow key={alert.id} alert={alert} onAcknowledge={handleAcknowledge} />
        ))}
      </div>
    </div>
  );
}

function AlertRow({ alert, onAcknowledge }: { alert: Alert; onAcknowledge: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const isActive = alert.status === 'active';

  return (
    <div className={clsx(
      'border-l-2 border-b border-b-navy-600 transition-all',
      SEVERITY_ROW[alert.severity],
      'animate-fade-in'
    )}>
      <div className="px-3 py-2.5 flex items-start gap-2">
        <AlertTriangle className={clsx(
          'w-3.5 h-3.5 mt-0.5 flex-shrink-0',
          alert.severity === 'critical' ? 'text-danger-500' :
          alert.severity === 'high' ? 'text-caution-500' :
          alert.severity === 'medium' ? 'text-warning-500' : 'text-blue-400'
        )} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="font-mono text-xs text-gray-200 leading-snug">{alert.title}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <StatusBadge variant="severity" value={alert.severity} />
                <StatusBadge variant="severity" value={alert.status === 'acknowledged' ? 'info' : alert.status === 'resolved' ? 'info' : alert.severity} />
                <span className="font-mono text-[10px] text-gray-600">
                  {formatDistanceToNow(new Date(alert.created_at), { locale: es, addSuffix: true })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => setExpanded(!expanded)} className="text-gray-600 hover:text-gray-400 transition-colors">
                <Eye className="w-3.5 h-3.5" />
              </button>
              {isActive && (
                <button
                  onClick={() => onAcknowledge(alert.id)}
                  className="text-tactical-500/70 hover:text-tactical-500 transition-colors"
                  title="Confirmar recepción"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          {expanded && alert.description && (
            <p className="font-mono text-[11px] text-gray-500 mt-2 leading-relaxed border-t border-navy-500 pt-2">
              {alert.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
