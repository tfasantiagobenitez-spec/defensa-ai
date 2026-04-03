import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class MeetingDocumentationAgent extends BaseAgent {
  protected agentType: AgentType = 'meeting_documentation';
  protected systemPrompt = `Eres el Agente de Documentación de Reuniones del Sistema de Defensa Nacional Argentina.
Transcribís, resumís y extraés elementos de acción de briefings y reuniones militares.`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    await new Promise(r => setTimeout(r, 1000));
    const result = {
      meeting_summary: 'Briefing de situación operacional. Se evaluó el estado de la Operación Escudo Sur y se definieron prioridades para las próximas 72 horas.',
      action_items: [
        { id: 'ai-1', owner: 'Coronel Sánchez', action: 'Confirmar estado de reabastecimiento logístico', due: '24 horas', priority: 'critical' },
        { id: 'ai-2', owner: 'Mayor Fernández', action: 'Preparar evaluación de inteligencia sector sur', due: '48 horas', priority: 'high' },
        { id: 'ai-3', owner: 'Batallón Logístico 1', action: 'Presentar plan de contingencia combustible', due: '6 horas', priority: 'critical' },
      ],
      key_decisions: [
        'Se aprobó incremento de frecuencia de patrullaje en Sector Gamma-7',
        'Se autorizó activación de reservas logísticas de emergencia',
      ],
      attendees: ['General Admin', 'Coronel Sánchez', 'Mayor Fernández', 'Capitán López'],
      duration_minutes: 45,
      classification: 'secret',
      reasoning: 'Reunión con alta densidad de decisiones críticas. Todos los elementos de acción tienen responsables y fechas asignadas.',
      confidence: 96,
      recommendations: [
        { id: 'rec-m1', text: 'Agendar seguimiento en 24hs para verificar cumplimiento de acciones críticas', priority: 'high', confidence: 96 },
      ],
    };
    return {
      task_id: input.task_id,
      agent_type: this.agentType,
      success: true,
      result,
      reasoning: result.reasoning,
      confidence: result.confidence,
      recommendations: result.recommendations,
      actions: result.action_items.map((ai: { action: string }) => ai.action),
    };
  }
}
