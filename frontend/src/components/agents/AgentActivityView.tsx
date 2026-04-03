import { useState } from 'react';
import { useStore } from '../../store';
import { Agent, AgentType } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { agentsApi } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';
import {
  TrendingUp, Target, Mic, ClipboardList, ShoppingCart,
  Globe, Users, Truck, Loader2, Send, Bot, X,
} from 'lucide-react';

const AGENT_ICONS: Record<AgentType, typeof Bot> = {
  budget_planner: TrendingUp, strategic_analyst: Target,
  meeting_documentation: Mic, after_action_report: ClipboardList,
  procurement_assistant: ShoppingCart, osint_research: Globe,
  human_resources: Users, logistics_analyst: Truck,
};

const AGENT_LABELS: Record<AgentType, string> = {
  budget_planner: 'Planificador Presupuestal',
  strategic_analyst: 'Analista Estratégico',
  meeting_documentation: 'Documentación de Reuniones',
  after_action_report: 'Informes AAR',
  procurement_assistant: 'Asistente de Adquisiciones',
  osint_research: 'Investigación OSINT',
  human_resources: 'Recursos Humanos',
  logistics_analyst: 'Analista Logístico',
};

export function AgentActivityView() {
  const { agents, tasks, addNotification } = useStore();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [taskInput, setTaskInput] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendTask = async () => {
    if (!selectedAgent || !taskInput.trim()) return;
    setSending(true);
    try {
      await agentsApi.submitTask(selectedAgent.id, {
        title: taskInput,
        data: { instruction: taskInput },
        priority: 'medium',
      });
      addNotification({ type: 'success', title: 'Tarea enviada', message: `${AGENT_LABELS[selectedAgent.type]} recibió la tarea` });
      setTaskInput('');
    } catch {
      addNotification({ type: 'error', title: 'Error', message: 'No se pudo enviar la tarea' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-auto">
      <div className="flex items-center gap-2 flex-shrink-0">
        <Bot className="w-5 h-5 text-cyber-500" />
        <h1 className="font-mono text-sm uppercase tracking-widest text-gray-300">Actividad de Agentes IA</h1>
        <span className="font-mono text-xs text-gray-600 ml-2">{agents.filter(a => a.status !== 'offline').length} operacionales</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {agents.map(agent => {
          const Icon = AGENT_ICONS[agent.type as AgentType] || Bot;
          const agentTasks = tasks.filter(t => t.assigned_agent_id === agent.id).slice(0, 5);
          const isSelected = selectedAgent?.id === agent.id;

          return (
            <div
              key={agent.id}
              className={clsx(
                'card-military p-4 cursor-pointer transition-all',
                isSelected ? 'border-cyber-500/50 bg-cyber-500/5' : 'hover:border-navy-400'
              )}
              onClick={() => setSelectedAgent(isSelected ? null : agent)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={clsx('p-2 rounded-lg border',
                  agent.status === 'processing' ? 'bg-cyber-500/10 border-cyber-500/30' :
                  agent.status === 'error' ? 'bg-danger-500/10 border-danger-500/30' :
                  'bg-navy-600 border-navy-500'
                )}>
                  {agent.status === 'processing'
                    ? <Loader2 className="w-5 h-5 text-cyber-500 animate-spin" />
                    : <Icon className={clsx('w-5 h-5', agent.status === 'idle' ? 'text-tactical-500' : 'text-gray-500')} />
                  }
                </div>
                <StatusBadge variant="agent" value={agent.status} />
              </div>

              <h3 className="font-mono text-xs text-gray-200 leading-snug mb-2">
                {AGENT_LABELS[agent.type as AgentType]}
              </h3>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-gray-600">Tareas completadas</span>
                  <span className="text-cyber-500">{agent.tasks_completed}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 bg-navy-600 rounded-full overflow-hidden">
                    <div className="h-full bg-tactical-500 rounded-full" style={{ width: `${agent.success_rate}%` }} />
                  </div>
                  <span className="font-mono text-[10px] text-gray-600">{Number(agent.success_rate).toFixed(0)}%</span>
                </div>
                {agent.last_active && (
                  <p className="font-mono text-[10px] text-gray-700">
                    Activo {formatDistanceToNow(new Date(agent.last_active), { locale: es, addSuffix: true })}
                  </p>
                )}
              </div>

              {/* Recent tasks */}
              {isSelected && agentTasks.length > 0 && (
                <div className="mt-3 pt-3 border-t border-navy-500 space-y-1">
                  <p className="font-mono text-[10px] text-gray-600 uppercase">Últimas tareas</p>
                  {agentTasks.map(t => (
                    <div key={t.id} className="flex items-center gap-1.5">
                      <StatusBadge variant="task" value={t.status} />
                      <span className="font-mono text-[10px] text-gray-500 truncate">{t.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Task submission modal */}
      {selectedAgent && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedAgent(null)}>
          <div className="bg-navy-700 border border-navy-500 rounded-lg p-6 w-full max-w-md animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-sm text-gray-300">
                Enviar Tarea → {AGENT_LABELS[selectedAgent.type as AgentType]}
              </h3>
              <button onClick={() => setSelectedAgent(null)} className="text-gray-600 hover:text-gray-400"><X className="w-4 h-4" /></button>
            </div>
            <textarea
              value={taskInput}
              onChange={e => setTaskInput(e.target.value)}
              placeholder="Describe la tarea para el agente..."
              className="w-full h-28 bg-navy-800 border border-navy-500 rounded p-3 text-sm font-mono text-gray-300 placeholder-gray-700 focus:outline-none focus:border-cyber-500 resize-none"
            />
            <div className="flex gap-2 mt-3">
              <button onClick={() => setSelectedAgent(null)} className="btn-ghost flex-1">Cancelar</button>
              <button onClick={handleSendTask} disabled={sending || !taskInput.trim()} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
