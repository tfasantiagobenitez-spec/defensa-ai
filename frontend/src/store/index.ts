import { create } from 'zustand';
import {
  User, Agent, Mission, Alert, Task, Recommendation, Log, Report,
  AgentStatus, WorkflowState, WorkflowStepStatus,
} from '../types';

export type ViewType = 'dashboard' | 'missions' | 'agents' | 'reports' | 'logs' | 'workflow';

export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  timestamp: Date;
}

interface AppState {
  // Auth
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;

  // Agents
  agents: Agent[];
  setAgents: (agents: Agent[]) => void;
  updateAgentStatus: (agentId: string, status: AgentStatus) => void;

  // Missions
  missions: Mission[];
  activeMission: Mission | null;
  setMissions: (missions: Mission[]) => void;
  setActiveMission: (m: Mission | null) => void;

  // Alerts
  alerts: Alert[];
  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  updateAlert: (id: string, update: Partial<Alert>) => void;

  // Tasks
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, update: Partial<Task>) => void;

  // Recommendations
  recommendations: Recommendation[];
  setRecommendations: (recs: Recommendation[]) => void;
  addRecommendation: (rec: Recommendation) => void;

  // Reports
  reports: Report[];
  setReports: (reports: Report[]) => void;

  // Logs
  logs: Log[];
  setLogs: (logs: Log[]) => void;
  addLog: (log: Log) => void;

  // Workflow demo
  activeWorkflow: WorkflowState | null;
  setActiveWorkflow: (wf: WorkflowState | null) => void;
  updateWorkflowStep: (stepIndex: number, status: WorkflowStepStatus, result?: WorkflowState['steps'][0]['result']) => void;
  completeWorkflow: () => void;

  // UI
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  notifications: AppNotification[];
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  dismissNotification: (id: string) => void;
  wsConnected: boolean;
  setWsConnected: (v: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  // Auth
  user: null,
  token: localStorage.getItem('defensa_token'),
  setAuth: (user, token) => {
    localStorage.setItem('defensa_token', token);
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem('defensa_token');
    set({ user: null, token: null });
  },

  // Agents
  agents: [],
  setAgents: (agents) => set({ agents }),
  updateAgentStatus: (agentId, status) =>
    set((s) => ({ agents: s.agents.map(a => a.id === agentId ? { ...a, status } : a) })),

  // Missions
  missions: [],
  activeMission: null,
  setMissions: (missions) => set({ missions }),
  setActiveMission: (m) => set({ activeMission: m }),

  // Alerts
  alerts: [],
  setAlerts: (alerts) => set({ alerts }),
  addAlert: (alert) => set((s) => ({ alerts: [alert, ...s.alerts] })),
  updateAlert: (id, update) =>
    set((s) => ({ alerts: s.alerts.map(a => a.id === id ? { ...a, ...update } : a) })),

  // Tasks
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((s) => ({ tasks: [task, ...s.tasks] })),
  updateTask: (id, update) =>
    set((s) => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...update } : t) })),

  // Recommendations
  recommendations: [],
  setRecommendations: (recs) => set({ recommendations: recs }),
  addRecommendation: (rec) => set((s) => ({ recommendations: [rec, ...s.recommendations] })),

  // Reports
  reports: [],
  setReports: (reports) => set({ reports }),

  // Logs
  logs: [],
  setLogs: (logs) => set({ logs }),
  addLog: (log) => set((s) => ({ logs: [log, ...s.logs.slice(0, 499)] })),

  // Workflow
  activeWorkflow: null,
  setActiveWorkflow: (wf) => set({ activeWorkflow: wf }),
  updateWorkflowStep: (stepIndex, status, result) =>
    set((s) => {
      if (!s.activeWorkflow) return {};
      const steps = s.activeWorkflow.steps.map(st =>
        st.index === stepIndex
          ? { ...st, status, result: result ?? st.result, startedAt: status === 'running' ? new Date() : st.startedAt, completedAt: status === 'completed' || status === 'failed' ? new Date() : st.completedAt }
          : st
      );
      return { activeWorkflow: { ...s.activeWorkflow, steps } };
    }),
  completeWorkflow: () =>
    set((s) => s.activeWorkflow ? { activeWorkflow: { ...s.activeWorkflow, completedAt: new Date() } } : {}),

  // UI
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  notifications: [],
  addNotification: (n) =>
    set((s) => ({
      notifications: [{ ...n, id: Math.random().toString(36).slice(2) + Date.now().toString(36), timestamp: new Date() }, ...s.notifications.slice(0, 9)],
    })),
  dismissNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter(n => n.id !== id) })),
  wsConnected: false,
  setWsConnected: (v) => set({ wsConnected: v }),
}));
