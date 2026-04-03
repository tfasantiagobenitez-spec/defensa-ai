import { useStore } from '../../store';
import { AgentType } from '../../types';
import clsx from 'clsx';
import {
  TrendingUp, Target, Mic, ClipboardList,
  ShoppingCart, Globe, Users, Truck, Loader2,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

const AGENT_ICONS: Record<AgentType, typeof TrendingUp> = {
  budget_planner: TrendingUp,
  strategic_analyst: Target,
  meeting_documentation: Mic,
  after_action_report: ClipboardList,
  procurement_assistant: ShoppingCart,
  osint_research: Globe,
  human_resources: Users,
  logistics_analyst: Truck,
};

const AGENT_LABELS: Record<AgentType, string> = {
  budget_planner: 'Planificador Presupuestal',
  strategic_analyst: 'Analista Estratégico',
  meeting_documentation: 'Doc. Reuniones',
  after_action_report: 'Informes AAR',
  procurement_assistant: 'Adquisiciones',
  osint_research: 'Investigación OSINT',
  human_resources: 'Recursos Humanos',
  logistics_analyst: 'Analista Logístico',
};

export function AgentsPanel() {
  const { agents } = useStore();

  return (
    <div className="card-military h-full flex flex-col">
      <div className="px-4 py-3 border-b border-navy-500 flex items-center justify-between">
        <h2 className="font-mono text-xs uppercase tracking-widest text-gray-400">Agentes IA</h2>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-tactical-500 animate-pulse" />
          <span className="font-mono text-[10px] text-tactical-500">
            {agents.filter(a => a.status === 'idle' || a.status === 'active').length}/{agents.length} OPERACIONALES
          </span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {agents.map(agent => {
          const Icon = AGENT_ICONS[agent.type as AgentType] || Target;
          const isProcessing = agent.status === 'processing';
          const isError = agent.status === 'error';
          const isIdle = agent.status === 'idle';
          return (
            <div key={agent.id} className={clsx(
              'flex items-center gap-3 p-2.5 rounded-lg border transition-all duration-300',
              isProcessing ? 'bg-cyber-500/5 border-cyber-500/30' :
              isError ? 'bg-danger-500/5 border-danger-500/30' :
              'bg-navy-700/50 border-navy-500/50 hover:border-navy-400'
            )}>
              {/* Icon */}
              <div className={clsx(
                'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border',
                isProcessing ? 'bg-cyber-500/10 border-cyber-500/30' :
                isError ? 'bg-danger-500/10 border-danger-500/30' :
                'bg-navy-600 border-navy-500'
              )}>
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 text-cyber-500 animate-spin" />
                ) : (
                  <Icon className={clsx(
                    'w-4 h-4',
                    isIdle ? 'text-tactical-500' : isError ? 'text-danger-500' : 'text-gray-500'
                  )} />
                )}
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={clsx(
                    'font-mono text-xs truncate',
                    isProcessing ? 'text-cyber-500' : isError ? 'text-danger-500' : 'text-gray-300'
                  )}>
                    {AGENT_LABELS[agent.type as AgentType]}
                  </span>
                  <div className={clsx(
                    'w-2 h-2 rounded-full flex-shrink-0',
                    isProcessing ? 'bg-cyber-500 animate-pulse' :
                    isError ? 'bg-danger-500' :
                    isIdle ? 'bg-tactical-500' : 'bg-gray-600'
                  )} />
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="flex-1 h-1 bg-navy-600 rounded-full overflow-hidden">
                    <div
                      className={clsx('h-full rounded-full transition-all', isError ? 'bg-danger-500' : 'bg-tactical-500')}
                      style={{ width: `${agent.success_rate}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-gray-600">{Number(agent.success_rate).toFixed(0)}%</span>
                </div>
                {agent.last_active && (
                  <p className="font-mono text-[10px] text-gray-600 mt-0.5">
                    {isProcessing ? '⟳ procesando...' : formatDistanceToNow(new Date(agent.last_active), { locale: es, addSuffix: true })}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {agents.length === 0 && (
          <div className="flex items-center justify-center h-32">
            <p className="font-mono text-xs text-gray-600">Sin agentes disponibles</p>
          </div>
        )}
      </div>
    </div>
  );
}
