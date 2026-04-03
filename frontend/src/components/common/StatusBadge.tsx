import clsx from 'clsx';
import { Priority, AlertSeverity, Classification, AgentStatus, MissionStatus } from '../../types';

interface Props {
  variant: 'priority' | 'severity' | 'classification' | 'agent' | 'mission' | 'task';
  value: string;
  size?: 'sm' | 'md';
}

const CONFIG = {
  priority: {
    critical: 'bg-danger-500/20 text-danger-500 border-danger-500/40',
    high: 'bg-caution-500/20 text-caution-500 border-caution-500/40',
    medium: 'bg-warning-500/20 text-warning-500 border-warning-500/40',
    low: 'bg-tactical-500/20 text-tactical-500 border-tactical-500/40',
  } as Record<Priority, string>,
  severity: {
    critical: 'bg-danger-500/20 text-danger-500 border-danger-500/40',
    high: 'bg-caution-500/20 text-caution-500 border-caution-500/40',
    medium: 'bg-warning-500/20 text-warning-500 border-warning-500/40',
    low: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    info: 'bg-gray-500/20 text-gray-400 border-gray-500/40',
  } as Record<AlertSeverity, string>,
  classification: {
    top_secret: 'bg-danger-500/20 text-danger-500 border-danger-500/50',
    secret: 'bg-caution-500/20 text-caution-500 border-caution-500/50',
    confidential: 'bg-warning-500/20 text-warning-500 border-warning-500/50',
    unclassified: 'bg-tactical-500/20 text-tactical-500 border-tactical-500/50',
  } as Record<Classification, string>,
  agent: {
    idle: 'bg-tactical-500/20 text-tactical-500 border-tactical-500/40',
    active: 'bg-cyber-500/20 text-cyber-500 border-cyber-500/40',
    processing: 'bg-cyber-500/20 text-cyber-500 border-cyber-500/40',
    error: 'bg-danger-500/20 text-danger-500 border-danger-500/40',
    offline: 'bg-gray-600/20 text-gray-500 border-gray-600/40',
  } as Record<AgentStatus, string>,
  mission: {
    planning: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    active: 'bg-tactical-500/20 text-tactical-500 border-tactical-500/40',
    completed: 'bg-gray-500/20 text-gray-400 border-gray-500/40',
    cancelled: 'bg-danger-500/20 text-danger-500 border-danger-500/40',
    suspended: 'bg-caution-500/20 text-caution-500 border-caution-500/40',
  } as Record<MissionStatus, string>,
  task: {
    pending: 'bg-gray-500/20 text-gray-400 border-gray-500/40',
    in_progress: 'bg-cyber-500/20 text-cyber-500 border-cyber-500/40',
    completed: 'bg-tactical-500/20 text-tactical-500 border-tactical-500/40',
    failed: 'bg-danger-500/20 text-danger-500 border-danger-500/40',
    cancelled: 'bg-gray-600/20 text-gray-500 border-gray-600/40',
  } as Record<string, string>,
};

const LABELS: Record<string, string> = {
  critical: 'CRÍTICO', high: 'ALTO', medium: 'MEDIO', low: 'BAJO', info: 'INFO',
  top_secret: 'TOP SECRET', secret: 'SECRETO', confidential: 'CONFIDENCIAL', unclassified: 'NO CLASIFICADO',
  idle: 'EN ESPERA', active: 'ACTIVO', processing: 'PROCESANDO', error: 'ERROR', offline: 'OFFLINE',
  planning: 'PLANIFICACIÓN', active_m: 'ACTIVA', completed: 'COMPLETADA', cancelled: 'CANCELADA', suspended: 'SUSPENDIDA',
  pending: 'PENDIENTE', in_progress: 'EN CURSO', failed: 'FALLIDA',
};

export function StatusBadge({ variant, value, size = 'sm' }: Props) {
  const colorMap = CONFIG[variant] as Record<string, string>;
  const colorClass = colorMap[value] || 'bg-gray-500/20 text-gray-400 border-gray-500/40';
  const label = LABELS[value] || value.toUpperCase().replace(/_/g, ' ');
  return (
    <span className={clsx(
      'label-classified border',
      colorClass,
      size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-1'
    )}>
      {label}
    </span>
  );
}
