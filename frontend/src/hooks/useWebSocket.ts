import { useEffect } from 'react';
import { wsService } from '../services/websocket';
import { useStore } from '../store';
import { Alert, Agent, Task, Recommendation } from '../types';

export function useWebSocket() {
  const {
    token, setWsConnected, addAlert, updateAlert, addTask, updateTask,
    addRecommendation, addNotification, updateAgentStatus,
    setActiveWorkflow, updateWorkflowStep, completeWorkflow, setCurrentView,
  } = useStore();

  useEffect(() => {
    if (!token) return;
    wsService.connect(token);

    const unsubs = [
      wsService.on('connected', () => {
        setWsConnected(true);
        addNotification({ type: 'success', title: 'Sistema conectado', message: 'Enlace WebSocket establecido' });
      }),
      wsService.on('disconnected', () => setWsConnected(false)),

      wsService.on('alert:new', (payload) => {
        const alert = payload as Alert;
        addAlert(alert);
        addNotification({
          type: alert.severity === 'critical' ? 'error' : alert.severity === 'high' ? 'warning' : 'info',
          title: `ALERTA: ${alert.title}`,
          message: alert.description?.substring(0, 100),
        });
      }),

      wsService.on('alert:updated', (payload) => {
        const alert = payload as Alert;
        updateAlert(alert.id, alert);
      }),

      wsService.on('task:created', (payload) => {
        const p = payload as { taskId: string; title: string; agentType: string; missionId: string; priority: string };
        addTask({ id: p.taskId, title: p.title, type: p.agentType, status: 'pending', priority: p.priority as Task['priority'], mission_id: p.missionId, created_at: new Date().toISOString() });
      }),

      wsService.on('task:updated', (payload) => {
        const p = payload as { taskId: string; status: string };
        updateTask(p.taskId, { status: p.status as Task['status'] });
      }),

      wsService.on('task:completed', (payload) => {
        const p = payload as { taskId: string; agentType: string; success: boolean; confidence: number };
        updateTask(p.taskId, { status: p.success ? 'completed' : 'failed' });
      }),

      wsService.on('agent:status', (payload) => {
        const p = payload as { agentId: string; status: string };
        updateAgentStatus(p.agentId, p.status as Agent['status']);
      }),

      wsService.on('recommendation:new', (payload) => {
        addRecommendation(payload as Recommendation);
        addNotification({ type: 'info', title: 'Nueva recomendación de IA', message: (payload as Recommendation).title });
      }),

      wsService.on('workflow:started', (payload) => {
        const p = payload as { workflowId: string; title: string; steps: Array<{ index: number; title: string; agentType: string; status: 'pending' | 'running' | 'completed' | 'failed' }>; missionId: string; alertId: string };
        setActiveWorkflow({
          id: p.workflowId,
          title: p.title,
          steps: p.steps,
          startedAt: new Date(),
          missionId: p.missionId,
          alertId: p.alertId,
        });
        setCurrentView('workflow');
        addNotification({ type: 'warning', title: 'Orquestador activado', message: 'Flujo de emergencia iniciado' });
      }),

      wsService.on('workflow:step', (payload) => {
        const p = payload as { stepIndex: number; status: 'pending' | 'running' | 'completed' | 'failed'; result?: { summary: string; confidence: number } };
        updateWorkflowStep(p.stepIndex, p.status, p.result);
      }),

      wsService.on('workflow:completed', (payload) => {
        const p = payload as { success: boolean; summary: string };
        completeWorkflow();
        addNotification({
          type: p.success ? 'success' : 'error',
          title: p.success ? 'Flujo completado' : 'Error en flujo',
          message: p.success ? p.summary : 'El orquestador encontró un error',
        });
      }),
    ];

    return () => {
      unsubs.forEach(fn => fn());
      wsService.disconnect();
    };
  }, [token]);
}
