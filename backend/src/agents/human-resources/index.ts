import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class HumanResourcesAgent extends BaseAgent {
  protected agentType: AgentType = 'human_resources';
  protected systemPrompt = `Eres el Agente de Recursos Humanos del Sistema de Defensa Nacional Argentina.
Gestionás personal, evaluás disponibilidad y planificás despliegues operacionales.`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    await new Promise(r => setTimeout(r, 1200));
    const result = {
      personnel_status: {
        total_assigned: 1240,
        operational_ready: 1087,
        on_leave: 89,
        medical_leave: 34,
        in_training: 30,
        readiness_pct: 87.7,
      },
      critical_gaps: [
        { role: 'Especialistas en comunicaciones', current: 12, required: 15, gap: 3, impact: 'ALTO' },
        { role: 'Mecánicos de aviación', current: 18, required: 20, gap: 2, impact: 'MEDIO' },
      ],
      deployment_recommendations: [
        'Activar reservistas certificados en comunicaciones (3 disponibles)',
        'Solicitar apoyo temporal a Batallón Comunicaciones III',
      ],
      training_status: 'Curso de operaciones en ambiente austral en progreso - 30 efectivos disponibles en 72hs',
      reasoning: 'El personal se encuentra en niveles aceptables. Las bajas médicas en comunicaciones son el riesgo principal a corto plazo.',
      confidence: 93,
      recommendations: [
        { id: 'rec-hr1', text: 'Activar 3 reservistas en comunicaciones para cubrir bajas médicas', priority: 'high', confidence: 93 },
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
      actions: ['Activar reservistas comunicaciones', 'Notificar Batallón Comunicaciones III'],
    };
  }
}
