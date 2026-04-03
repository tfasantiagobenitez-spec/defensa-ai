import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class OsintResearchAgent extends BaseAgent {
  protected agentType: AgentType = 'osint_research';
  protected systemPrompt = `Eres el Agente de Investigación OSINT del Sistema de Defensa Nacional Argentina.
Recopilás y analizás inteligencia de fuentes abiertas para evaluación de amenazas.`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    await new Promise(r => setTimeout(r, 2000));
    const result = {
      sources_analyzed: ['Redes sociales', 'Foros técnicos', 'Medios de comunicación', 'Bases de datos geoespaciales'],
      threat_indicators: [
        { indicator: 'Movimiento vehicular inusual Sector Gamma-7', confidence: 72, source: 'Análisis satelital', classification: 'OSINT' },
        { indicator: 'Publicación en foro técnico sobre equipamiento militar', confidence: 45, source: 'Social media monitoring', classification: 'OSINT' },
      ],
      threat_level: 'medium',
      geospatial_analysis: 'Coordenadas 45.3°S 67.8°W corresponden a zona de baja densidad poblacional. Actividad detectada inconsistente con patrones civiles conocidos.',
      summary: 'Análisis OSINT no indica amenaza inmediata de alto nivel. Se recomienda incremento de vigilancia en Sector Gamma-7.',
      reasoning: 'Datos insuficientes para caracterizar definitivamente. Requiere seguimiento por 72 horas adicionales.',
      confidence: 68,
      recommendations: [
        { id: 'rec-o1', text: 'Incrementar vigilancia aérea en Sector Gamma-7 por 72 horas', priority: 'medium', confidence: 78 },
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
      actions: ['Incrementar vigilancia Gamma-7', 'Mantener monitoreo OSINT activo'],
    };
  }
}
