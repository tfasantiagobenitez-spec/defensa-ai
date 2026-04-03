import { useStore } from '../../store';
import { alertsApi } from '../../services/api';
import { WorkflowStep } from '../../types';
import clsx from 'clsx';
import {
  Play, CheckCircle, XCircle, Loader2, AlertTriangle,
  Target, TrendingUp, ShoppingCart, Brain, ClipboardList,
  Workflow, Zap, ArrowDown,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';

const STEP_ICONS = [Target, TrendingUp, ShoppingCart, Brain, ClipboardList];
const STEP_COLORS = ['text-cyber-500', 'text-tactical-500', 'text-caution-500', 'text-purple-400', 'text-blue-400'];
const STEP_BG = ['bg-cyber-500/10 border-cyber-500/30', 'bg-tactical-500/10 border-tactical-500/30', 'bg-caution-500/10 border-caution-500/30', 'bg-purple-500/10 border-purple-500/30', 'bg-blue-500/10 border-blue-500/30'];

function StepCard({ step, index }: { step: WorkflowStep; index: number }) {
  const Icon = STEP_ICONS[index] || Brain;
  const color = STEP_COLORS[index];
  const bg = STEP_BG[index];

  const isRunning = step.status === 'running';
  const isDone = step.status === 'completed';
  const isFailed = step.status === 'failed';
  const isPending = step.status === 'pending';

  return (
    <div className={clsx(
      'rounded-xl border p-4 transition-all duration-500',
      isDone ? 'bg-tactical-500/5 border-tactical-500/30' :
      isRunning ? `${bg} animate-pulse` :
      isFailed ? 'bg-danger-500/5 border-danger-500/30' :
      'bg-navy-700/30 border-navy-500/40 opacity-60'
    )}>
      <div className="flex items-center gap-3 mb-3">
        {/* Status icon */}
        <div className={clsx(
          'w-10 h-10 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all',
          isDone ? 'bg-tactical-500/20 border-tactical-500' :
          isRunning ? `${bg} border-current` :
          isFailed ? 'bg-danger-500/20 border-danger-500' :
          'bg-navy-700 border-navy-500'
        )}>
          {isRunning ? <Loader2 className={clsx('w-5 h-5 animate-spin', color)} /> :
           isDone ? <CheckCircle className="w-5 h-5 text-tactical-500" /> :
           isFailed ? <XCircle className="w-5 h-5 text-danger-500" /> :
           <Icon className={clsx('w-5 h-5', isPending ? 'text-gray-600' : color)} />}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={clsx(
              'font-mono text-xs font-bold uppercase tracking-wider',
              isDone ? 'text-tactical-500' :
              isRunning ? color :
              isFailed ? 'text-danger-500' : 'text-gray-500'
            )}>
              {step.title}
            </span>
            {isRunning && (
              <span className="flex items-center gap-1 bg-cyber-500/10 border border-cyber-500/30 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 bg-cyber-500 rounded-full animate-blink" />
                <span className="font-mono text-[10px] text-cyber-500">PROCESANDO</span>
              </span>
            )}
            {isDone && <span className="font-mono text-[10px] text-tactical-500">✓ COMPLETADO</span>}
          </div>
          <p className="font-mono text-[10px] text-gray-600 mt-0.5 uppercase">{step.agentType.replace(/_/g, ' ')}</p>
        </div>

        {/* Timing */}
        {step.completedAt && step.startedAt && (
          <span className="font-mono text-[10px] text-gray-700 flex-shrink-0">
            {((new Date(step.completedAt).getTime() - new Date(step.startedAt).getTime()) / 1000).toFixed(0)}s
          </span>
        )}
      </div>

      {/* Result */}
      {step.result && isDone && (
        <div className="mt-2 p-2.5 bg-navy-800/60 rounded-lg border border-navy-600">
          <p className="font-mono text-[11px] text-gray-400 leading-relaxed">{step.result.summary}</p>
          {step.result.confidence && (
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 h-1 bg-navy-600 rounded-full overflow-hidden">
                <div
                  className="h-full bg-tactical-500 rounded-full transition-all duration-1000"
                  style={{ width: `${step.result.confidence}%` }}
                />
              </div>
              <span className="font-mono text-[10px] text-tactical-500 font-bold">{step.result.confidence}%</span>
            </div>
          )}
        </div>
      )}

      {/* Running animation bar */}
      {isRunning && (
        <div className="mt-2 h-0.5 bg-navy-600 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-transparent via-cyber-500 to-transparent animate-[scan_1.5s_linear_infinite] w-1/3" />
        </div>
      )}
    </div>
  );
}

export default function WorkflowDemo() {
  const { activeWorkflow, setActiveWorkflow, addNotification } = useStore();
  const [starting, setStarting] = useState(false);

  const handleStart = async () => {
    setStarting(true);
    setActiveWorkflow(null);
    try {
      await alertsApi.simulateLogistics();
      addNotification({ type: 'warning', title: 'Simulación iniciada', message: 'Alerta logística generada. Orquestador activado.' });
    } catch {
      addNotification({ type: 'error', title: 'Error', message: 'No se pudo iniciar la simulación' });
    } finally {
      setStarting(false);
    }
  };

  const isComplete = activeWorkflow?.completedAt != null;
  const allDone = activeWorkflow?.steps.every(s => s.status === 'completed') ?? false;

  return (
    <div className="h-full overflow-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-caution-500/10 border border-caution-500/30 rounded-lg">
            <Workflow className="w-6 h-6 text-caution-500" />
          </div>
          <div>
            <h1 className="font-mono text-sm uppercase tracking-widest text-gray-200">Demo – Orquestador de Emergencia</h1>
            <p className="font-mono text-xs text-gray-600 mt-0.5">Flujo de respuesta a emergencia logística en tiempo real</p>
          </div>
        </div>
        <button
          onClick={handleStart}
          disabled={starting || (activeWorkflow != null && !isComplete)}
          className={clsx(
            'flex items-center gap-2 px-6 py-3 rounded-lg font-mono text-sm uppercase tracking-wide border-2 font-bold transition-all',
            starting || (activeWorkflow && !isComplete)
              ? 'border-cyber-500/30 text-cyber-500 bg-cyber-500/10 cursor-not-allowed'
              : 'border-caution-500 text-caution-500 bg-caution-500/10 hover:bg-caution-500/20 shadow-glow-red'
          )}
        >
          {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
          {starting ? 'Iniciando...' : activeWorkflow && !isComplete ? 'Ejecutando...' : 'INICIAR SIMULACIÓN'}
        </button>
      </div>

      {/* Scenario description */}
      <div className="card-military p-4 mb-6 border-l-4 border-l-caution-500">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-caution-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-xs text-caution-500 uppercase tracking-widest mb-1">Escenario de Simulación</p>
            <p className="font-mono text-xs text-gray-300 leading-relaxed">
              El sistema detecta un <strong className="text-danger-500">déficit crítico de combustible JP-8</strong> en la Base Aérea Sur (nivel: 12%).
              El Orquestador "Digital Chief of Staff" activa automáticamente el flujo de respuesta coordinando 4 agentes de IA en secuencia.
            </p>
          </div>
        </div>
      </div>

      {/* No workflow yet */}
      {!activeWorkflow && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="p-6 bg-navy-700/30 border-2 border-dashed border-navy-500 rounded-2xl">
            <Zap className="w-12 h-12 text-gray-600 mx-auto" />
          </div>
          <p className="font-mono text-sm text-gray-600">Presiona "INICIAR SIMULACIÓN" para ejecutar el flujo</p>
        </div>
      )}

      {/* Active workflow */}
      {activeWorkflow && (
        <div className="space-y-4 max-w-2xl mx-auto">
          {/* Workflow header */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="font-mono text-xs text-gray-500 uppercase tracking-wider">{activeWorkflow.title}</p>
              <p className="font-mono text-[10px] text-gray-700 mt-0.5">
                Iniciado: {format(activeWorkflow.startedAt, 'HH:mm:ss', { locale: es })}
                {activeWorkflow.completedAt && (
                  <span className="text-tactical-500 ml-2">
                    · Completado en {((activeWorkflow.completedAt.getTime() - activeWorkflow.startedAt.getTime()) / 1000).toFixed(0)}s
                  </span>
                )}
              </p>
            </div>
            {isComplete && allDone && (
              <div className="flex items-center gap-1.5 bg-tactical-500/10 border border-tactical-500/30 px-3 py-1.5 rounded-lg">
                <CheckCircle className="w-4 h-4 text-tactical-500" />
                <span className="font-mono text-xs text-tactical-500 font-bold">MISIÓN CUMPLIDA</span>
              </div>
            )}
          </div>

          {/* Steps */}
          {activeWorkflow.steps.map((step, i) => (
            <div key={step.index}>
              <StepCard step={step} index={i} />
              {i < activeWorkflow.steps.length - 1 && (
                <div className="flex justify-center my-1">
                  <ArrowDown className={clsx(
                    'w-4 h-4 transition-colors',
                    step.status === 'completed' ? 'text-tactical-500' : 'text-navy-500'
                  )} />
                </div>
              )}
            </div>
          ))}

          {/* Summary */}
          {isComplete && allDone && (
            <div className="mt-6 p-4 bg-tactical-500/5 border border-tactical-500/30 rounded-xl animate-fade-in">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5 text-tactical-500" />
                <h3 className="font-mono text-xs text-tactical-500 uppercase tracking-widest">Resumen del Orquestador</h3>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="font-mono text-2xl text-tactical-500 font-bold">{activeWorkflow.steps.filter(s => s.status === 'completed').length}</p>
                  <p className="font-mono text-[10px] text-gray-600 uppercase">Agentes Coordinados</p>
                </div>
                <div>
                  <p className="font-mono text-2xl text-cyber-500 font-bold">
                    {activeWorkflow.completedAt
                      ? Math.round((activeWorkflow.completedAt.getTime() - activeWorkflow.startedAt.getTime()) / 1000)
                      : '—'}s
                  </p>
                  <p className="font-mono text-[10px] text-gray-600 uppercase">Tiempo Total</p>
                </div>
                <div>
                  <p className="font-mono text-2xl text-caution-500 font-bold">
                    {Math.round(
                      activeWorkflow.steps.filter(s => s.result?.confidence).reduce((a, s) => a + (s.result?.confidence || 0), 0) /
                      Math.max(1, activeWorkflow.steps.filter(s => s.result?.confidence).length)
                    )}%
                  </p>
                  <p className="font-mono text-[10px] text-gray-600 uppercase">Confianza Promedio</p>
                </div>
              </div>
              <p className="font-mono text-xs text-gray-500 mt-3 text-center leading-relaxed">
                Protocolo de emergencia activado · Recomendación aprobada · AAR archivado
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
