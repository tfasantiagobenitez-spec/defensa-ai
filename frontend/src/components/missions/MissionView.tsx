import { useState } from 'react';
import { useStore } from '../../store';
import { Mission, MissionObjective } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { missionsApi } from '../../services/api';
import { formatDistanceToNow, format } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';
import { Target, ChevronRight, Play, CheckCircle, Circle, Clock, Plus, X, Loader2 } from 'lucide-react';

export function MissionView() {
  const { missions, setActiveMission, activeMission, setMissions, addNotification } = useStore();
  const [triggeringId, setTriggeringId] = useState<string | null>(null);

  const handleSelect = (m: Mission) => setActiveMission(activeMission?.id === m.id ? null : m);

  const handleTriggerWorkflow = async (id: string) => {
    setTriggeringId(id);
    try {
      await missionsApi.triggerWorkflow(id);
      addNotification({ type: 'success', title: 'Flujo iniciado', message: 'Orquestador activado para esta misión' });
    } catch {
      addNotification({ type: 'error', title: 'Error', message: 'No se pudo iniciar el flujo de trabajo' });
    } finally {
      setTriggeringId(null);
    }
  };

  return (
    <div className="h-full flex gap-0 overflow-hidden">
      {/* List */}
      <div className={clsx('flex flex-col border-r border-navy-500 transition-all', activeMission ? 'w-96 flex-shrink-0' : 'flex-1')}>
        <div className="px-4 py-4 border-b border-navy-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-cyber-500" />
            <h1 className="font-mono text-sm uppercase tracking-widest text-gray-300">Misiones</h1>
          </div>
          <span className="font-mono text-xs text-gray-600">{missions.length} total</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {missions.map(m => (
            <div
              key={m.id}
              onClick={() => handleSelect(m)}
              className={clsx(
                'p-3 rounded-lg border cursor-pointer transition-all',
                activeMission?.id === m.id
                  ? 'bg-cyber-500/10 border-cyber-500/40'
                  : 'bg-navy-700/50 border-navy-500/50 hover:border-navy-400'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs text-gray-200 truncate">{m.title}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <StatusBadge variant="mission" value={m.status} />
                    <StatusBadge variant="priority" value={m.priority} />
                    <StatusBadge variant="classification" value={m.classification} />
                  </div>
                </div>
                <ChevronRight className={clsx('w-4 h-4 flex-shrink-0 transition-transform', activeMission?.id === m.id && 'rotate-90 text-cyber-500')} />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[10px] text-gray-600">
                  {formatDistanceToNow(new Date(m.created_at), { locale: es, addSuffix: true })}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleTriggerWorkflow(m.id); }}
                  disabled={triggeringId === m.id}
                  className="flex items-center gap-1 font-mono text-[10px] text-cyber-500/70 hover:text-cyber-500 border border-cyber-500/20 hover:border-cyber-500/50 px-1.5 py-0.5 rounded transition-all"
                >
                  {triggeringId === m.id ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Play className="w-2.5 h-2.5" />}
                  Workflow
                </button>
              </div>
            </div>
          ))}
          {missions.length === 0 && (
            <div className="flex items-center justify-center h-32">
              <p className="font-mono text-xs text-gray-600">Sin misiones registradas</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail panel */}
      {activeMission && (
        <div className="flex-1 overflow-y-auto animate-slide-in-right">
          <MissionDetail mission={activeMission} onClose={() => setActiveMission(null)} />
        </div>
      )}
    </div>
  );
}

function MissionDetail({ mission, onClose }: { mission: Mission; onClose: () => void }) {
  const objectives: MissionObjective[] = Array.isArray(mission.objectives) ? mission.objectives : [];
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-mono text-base text-gray-200">{mission.title}</h2>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <StatusBadge variant="mission" value={mission.status} size="md" />
            <StatusBadge variant="priority" value={mission.priority} size="md" />
            <StatusBadge variant="classification" value={mission.classification} size="md" />
          </div>
        </div>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-400"><X className="w-5 h-5" /></button>
      </div>

      {mission.description && (
        <p className="font-mono text-xs text-gray-500 leading-relaxed border-l-2 border-cyber-500/30 pl-3">{mission.description}</p>
      )}

      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
        <div className="bg-navy-700/50 border border-navy-500 rounded p-3">
          <p className="text-gray-600 uppercase tracking-wider text-[10px]">Inicio</p>
          <p className="text-gray-300 mt-1">{mission.start_date ? format(new Date(mission.start_date), 'dd/MM/yyyy HH:mm', { locale: es }) : '—'}</p>
        </div>
        <div className="bg-navy-700/50 border border-navy-500 rounded p-3">
          <p className="text-gray-600 uppercase tracking-wider text-[10px]">Creada</p>
          <p className="text-gray-300 mt-1">{formatDistanceToNow(new Date(mission.created_at), { locale: es, addSuffix: true })}</p>
        </div>
      </div>

      {/* Objectives */}
      <div>
        <h3 className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-3">Objetivos</h3>
        <div className="space-y-2">
          {objectives.length === 0 && <p className="font-mono text-xs text-gray-600">Sin objetivos definidos</p>}
          {objectives.map(obj => (
            <div key={obj.id} className="flex items-start gap-2 p-2 bg-navy-700/30 rounded border border-navy-500/50">
              {obj.status === 'completed' ? (
                <CheckCircle className="w-4 h-4 text-tactical-500 flex-shrink-0 mt-0.5" />
              ) : obj.status === 'in_progress' ? (
                <Clock className="w-4 h-4 text-cyber-500 flex-shrink-0 mt-0.5 animate-pulse" />
              ) : (
                <Circle className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-mono text-xs text-gray-300">{obj.description}</p>
                <StatusBadge variant="task" value={obj.status === 'in_progress' ? 'in_progress' : obj.status === 'completed' ? 'completed' : obj.status === 'failed' ? 'failed' : 'pending'} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
