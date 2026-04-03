export type AgentType =
  | 'budget_planner' | 'strategic_analyst' | 'meeting_documentation'
  | 'after_action_report' | 'procurement_assistant' | 'osint_research'
  | 'human_resources' | 'logistics_analyst';

export type AgentStatus = 'idle' | 'active' | 'processing' | 'error' | 'offline';
export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Classification = 'top_secret' | 'secret' | 'confidential' | 'unclassified';
export type MissionStatus = 'planning' | 'active' | 'completed' | 'cancelled' | 'suspended';
export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved' | 'dismissed';
export type AlertType = 'logistics' | 'security' | 'personnel' | 'equipment' | 'budget' | 'intelligence';

export interface User {
  id: string;
  email: string;
  full_name: string;
  rank?: string;
  unit?: string;
  clearance_level: number;
  role: 'admin' | 'commander' | 'analyst' | 'operator';
  created_at: string;
  last_login?: string;
}

export interface Agent {
  id: string;
  name: string;
  type: AgentType;
  status: AgentStatus;
  description: string;
  capabilities: string[];
  last_active?: string;
  tasks_completed: number;
  success_rate: number;
  created_at: string;
}

export interface MissionObjective {
  id: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
}

export interface Mission {
  id: string;
  title: string;
  description?: string;
  status: MissionStatus;
  priority: Priority;
  classification: Classification;
  commander_id?: string;
  start_date?: string;
  end_date?: string;
  objectives: MissionObjective[];
  created_at: string;
  updated_at: string;
  tasks?: Task[];
  alerts?: Alert[];
  recommendations?: Recommendation[];
}

export interface Task {
  id: string;
  mission_id?: string;
  assigned_agent_id?: string;
  assigned_user_id?: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  priority: Priority;
  type: string;
  input_data?: Record<string, unknown>;
  output_data?: Record<string, unknown>;
  agent_name?: string;
  mission_title?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface Alert {
  id: string;
  mission_id?: string;
  mission_title?: string;
  source: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description?: string;
  status: AlertStatus;
  acknowledged_by?: string;
  acknowledged_at?: string;
  resolved_at?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Log {
  id: string;
  user_id?: string;
  agent_id?: string;
  mission_id?: string;
  task_id?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  reasoning?: string;
  ip_address?: string;
  created_at: string;
  agent_name?: string;
  agent_type?: string;
  user_name?: string;
  user_rank?: string;
}

export interface Report {
  id: string;
  mission_id?: string;
  generated_by_agent_id?: string;
  title: string;
  type: 'aar' | 'intelligence' | 'budget' | 'logistics' | 'personnel';
  content: string;
  summary?: string;
  classification: Classification;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  agent_name?: string;
  mission_title?: string;
}

export interface Recommendation {
  id: string;
  mission_id?: string;
  generated_by_agent_id?: string;
  title: string;
  content: string;
  reasoning?: string;
  confidence: number;
  priority: Priority;
  status: 'pending' | 'approved' | 'rejected' | 'implemented';
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  agent_name?: string;
  mission_title?: string;
}

export type WorkflowStepStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface WorkflowStep {
  index: number;
  title: string;
  agentType: string;
  status: WorkflowStepStatus;
  result?: { summary: string; confidence: number };
  startedAt?: Date;
  completedAt?: Date;
}

export interface WorkflowState {
  id: string;
  title: string;
  steps: WorkflowStep[];
  startedAt: Date;
  completedAt?: Date;
  missionId?: string;
  alertId?: string;
}

export type WSMessageType =
  | 'alert:new' | 'alert:updated'
  | 'task:created' | 'task:updated' | 'task:completed'
  | 'mission:created' | 'mission:updated'
  | 'agent:status' | 'recommendation:new'
  | 'workflow:started' | 'workflow:step' | 'workflow:completed'
  | 'log:new';

export interface WSMessage {
  type: WSMessageType;
  payload: unknown;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  total?: number;
  page?: number;
}
