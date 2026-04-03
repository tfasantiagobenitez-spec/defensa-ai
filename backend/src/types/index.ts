export interface User {
  id: string;
  email: string;
  password_hash?: string;
  full_name: string;
  rank?: string;
  unit?: string;
  clearance_level: number;
  role: 'admin' | 'commander' | 'analyst' | 'operator';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
}

export type AgentType =
  | 'budget_planner'
  | 'strategic_analyst'
  | 'meeting_documentation'
  | 'after_action_report'
  | 'procurement_assistant'
  | 'osint_research'
  | 'human_resources'
  | 'logistics_analyst';

export type AgentStatus = 'idle' | 'active' | 'processing' | 'error' | 'offline';

export interface Agent {
  id: string;
  name: string;
  type: AgentType;
  status: AgentStatus;
  description: string;
  capabilities: string[];
  last_active?: Date;
  tasks_completed: number;
  success_rate: number;
  created_at: Date;
  updated_at: Date;
}

export type MissionStatus = 'planning' | 'active' | 'completed' | 'cancelled' | 'suspended';
export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Classification = 'top_secret' | 'secret' | 'confidential' | 'unclassified';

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
  start_date?: Date;
  end_date?: Date;
  objectives: MissionObjective[];
  metadata?: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';

export interface Task {
  id: string;
  mission_id?: string;
  assigned_agent_id?: string;
  assigned_user_id?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  type: string;
  input_data?: Record<string, unknown>;
  output_data?: Record<string, unknown>;
  parent_task_id?: string;
  due_date?: Date;
  started_at?: Date;
  completed_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export type AlertType = 'logistics' | 'security' | 'personnel' | 'equipment' | 'budget' | 'intelligence';
export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved' | 'dismissed';

export interface Alert {
  id: string;
  mission_id?: string;
  source: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description?: string;
  status: AlertStatus;
  acknowledged_by?: string;
  acknowledged_at?: Date;
  resolved_at?: Date;
  metadata?: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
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
  created_at: Date;
}

export type ReportType = 'aar' | 'intelligence' | 'budget' | 'logistics' | 'personnel';

export interface ReportRecommendation {
  id: string;
  text: string;
  priority: Priority;
  confidence: number;
}

export interface Report {
  id: string;
  mission_id?: string;
  generated_by_agent_id?: string;
  title: string;
  type: ReportType;
  content: string;
  summary?: string;
  recommendations?: ReportRecommendation[];
  classification: Classification;
  approved_by?: string;
  approved_at?: Date;
  created_at: Date;
  updated_at: Date;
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
  approved_at?: Date;
  created_at: Date;
}

export interface AgentTaskInput {
  task_id: string;
  mission_id?: string;
  context: Record<string, unknown>;
  data: Record<string, unknown>;
  priority: Priority;
}

export interface AgentTaskOutput {
  task_id: string;
  agent_type: AgentType;
  success: boolean;
  result: Record<string, unknown>;
  reasoning: string;
  confidence: number;
  recommendations?: ReportRecommendation[];
  actions?: string[];
  error?: string;
}

export type WSMessageType =
  | 'alert:new'
  | 'alert:updated'
  | 'task:created'
  | 'task:updated'
  | 'task:completed'
  | 'mission:created'
  | 'mission:updated'
  | 'agent:status'
  | 'recommendation:new'
  | 'workflow:started'
  | 'workflow:step'
  | 'workflow:completed'
  | 'log:new';

export interface WebSocketMessage {
  type: WSMessageType;
  payload: unknown;
  timestamp: string;
}

export interface WorkflowStep {
  index: number;
  title: string;
  agentType: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: Record<string, unknown>;
  startedAt?: Date;
  completedAt?: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  clearance_level: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}
