import Anthropic from '@anthropic-ai/sdk';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../types';
import { logger } from '../middleware/logger';

export abstract class BaseAgent {
  protected abstract agentType: AgentType;
  protected abstract systemPrompt: string;
  private anthropic: Anthropic | null = null;

  constructor() {
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
  }

  async processTask(input: AgentTaskInput): Promise<AgentTaskOutput> {
    logger.info(`[${this.agentType}] Processing task ${input.task_id}`);
    try {
      let result: AgentTaskOutput;
      if (this.anthropic) {
        result = await this.runWithClaude(input);
      } else {
        result = await this.runMock(input);
      }
      logger.info(`[${this.agentType}] Task ${input.task_id} completed. Confidence: ${result.confidence}%`);
      return result;
    } catch (err) {
      logger.error(`[${this.agentType}] Task ${input.task_id} failed:`, err);
      return {
        task_id: input.task_id,
        agent_type: this.agentType,
        success: false,
        result: {},
        reasoning: 'Error interno del agente',
        confidence: 0,
        error: err instanceof Error ? err.message : 'Unknown error',
      };
    }
  }

  private async runWithClaude(input: AgentTaskInput): Promise<AgentTaskOutput> {
    if (!this.anthropic) throw new Error('Anthropic client not initialized');
    const userMessage = JSON.stringify({ context: input.context, data: input.data, priority: input.priority });
    const message = await this.anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: this.systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });
    const content = message.content[0].type === 'text' ? message.content[0].text : '';
    let parsed: Record<string, unknown>;
    try {
      const jsonMatch = content.match(/```json\n?([\s\S]+?)\n?```/) || content.match(/\{[\s\S]+\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[1] || jsonMatch[0]) : { summary: content };
    } catch {
      parsed = { summary: content };
    }
    return {
      task_id: input.task_id,
      agent_type: this.agentType,
      success: true,
      result: parsed,
      reasoning: (parsed.reasoning as string) || content.substring(0, 500),
      confidence: (parsed.confidence as number) || 85,
      recommendations: (parsed.recommendations as AgentTaskOutput['recommendations']) || [],
      actions: (parsed.actions as string[]) || [],
    };
  }

  protected abstract runMock(input: AgentTaskInput): Promise<AgentTaskOutput>;
}
