import { AgentType, AgentTaskInput, AgentTaskOutput } from '../types';
import { query } from '../database/db';
import { broadcast } from '../websocket/wsServer';
import { logAgentAction } from '../middleware/logger';
import { BudgetPlannerAgent } from '../agents/budget-planner';
import { StrategicAnalystAgent } from '../agents/strategic-analyst';
import { LogisticsAnalystAgent } from '../agents/logistics-analyst';
import { AfterActionReportAgent } from '../agents/after-action-report';
import { ProcurementAssistantAgent } from '../agents/procurement-assistant';
import { OsintResearchAgent } from '../agents/osint-research';
import { HumanResourcesAgent } from '../agents/human-resources';
import { MeetingDocumentationAgent } from '../agents/meeting-documentation';

type AgentInstance = { processTask(input: AgentTaskInput): Promise<AgentTaskOutput> };

const registry: Record<AgentType, AgentInstance> = {
  budget_planner: new BudgetPlannerAgent(),
  strategic_analyst: new StrategicAnalystAgent(),
  logistics_analyst: new LogisticsAnalystAgent(),
  after_action_report: new AfterActionReportAgent(),
  procurement_assistant: new ProcurementAssistantAgent(),
  osint_research: new OsintResearchAgent(),
  human_resources: new HumanResourcesAgent(),
  meeting_documentation: new MeetingDocumentationAgent(),
};

export async function runAgent(
  agentType: AgentType,
  input: AgentTaskInput
): Promise<AgentTaskOutput> {
  const agent = registry[agentType];
  if (!agent) throw new Error(`Agent type not found: ${agentType}`);

  // Get agent from DB
  const agentRes = await query<{ id: string }>('SELECT id FROM agents WHERE type = $1', [agentType]);
  const agentId = agentRes.rows[0]?.id;

  // Set processing status
  if (agentId) {
    await query(
      `UPDATE agents SET status = 'processing', last_active = NOW() WHERE id = $1`,
      [agentId]
    );
    broadcast({
      type: 'agent:status',
      payload: { agentId, agentType, status: 'processing', taskId: input.task_id },
      timestamp: new Date().toISOString(),
    });
  }

  // Update task started_at
  await query(
    `UPDATE tasks SET status = 'in_progress', started_at = NOW() WHERE id = $1`,
    [input.task_id]
  );
  broadcast({
    type: 'task:updated',
    payload: { taskId: input.task_id, status: 'in_progress' },
    timestamp: new Date().toISOString(),
  });

  let output: AgentTaskOutput;
  try {
    output = await agent.processTask(input);

    // Save output to task
    await query(
      `UPDATE tasks SET status = $1, output_data = $2, completed_at = NOW() WHERE id = $3`,
      [output.success ? 'completed' : 'failed', JSON.stringify(output.result), input.task_id]
    );

    // Update agent stats
    if (agentId) {
      await query(
        `UPDATE agents
         SET status = 'idle',
             tasks_completed = tasks_completed + 1,
             last_active = NOW()
         WHERE id = $1`,
        [agentId]
      );
      broadcast({
        type: 'agent:status',
        payload: { agentId, agentType, status: 'idle' },
        timestamp: new Date().toISOString(),
      });
    }

    // Log action
    if (agentId) {
      await logAgentAction(
        agentId,
        `TASK_COMPLETED:${agentType.toUpperCase()}`,
        output.reasoning,
        { confidence: output.confidence, actions: output.actions },
        input.mission_id,
        input.task_id
      );
    }

    broadcast({
      type: 'task:completed',
      payload: {
        taskId: input.task_id,
        agentType,
        success: output.success,
        confidence: output.confidence,
        summary: output.reasoning.substring(0, 200),
      },
      timestamp: new Date().toISOString(),
    });

    return output;
  } catch (err) {
    if (agentId) {
      await query(`UPDATE agents SET status = 'error' WHERE id = $1`, [agentId]);
      broadcast({
        type: 'agent:status',
        payload: { agentId, agentType, status: 'error' },
        timestamp: new Date().toISOString(),
      });
    }
    await query(`UPDATE tasks SET status = 'failed' WHERE id = $1`, [input.task_id]);
    throw err;
  }
}

export { registry };
