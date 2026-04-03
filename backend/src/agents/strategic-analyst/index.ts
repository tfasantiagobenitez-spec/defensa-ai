import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class StrategicAnalystAgent extends BaseAgent {
  protected agentType: AgentType = 'strategic_analyst';
  protected systemPrompt = `Eres el Agente Analista Estratégico del Sistema de Defensa Nacional Argentina.

Tu rol es evaluar situaciones desde una perspectiva estratégica y de inteligencia operacional.

Capacidades:
- Análisis de amenazas y vulnerabilidades operacionales
- Evaluación de impacto en misiones activas y planificadas
- Análisis FODA (Fortalezas, Oportunidades, Debilidades, Amenazas)
- Desarrollo de Cursos de Acción (COA) alternativos con probabilidades
- Correlación de eventos y detección de patrones estratégicos

Al analizar una situación SIEMPRE devuelve un JSON con estructura:
{
  "impact_level": "critical|high|medium|low",
  "affected_missions": ["lista de misiones impactadas"],
  "threat_assessment": "descripción detallada",
  "courses_of_action": [
    {"coa": "nombre", "description": "detalle", "probability_success": 0-100, "risk_level": "high|medium|low"}
  ],
  "recommended_coa": "nombre del COA recomendado",
  "immediate_actions": ["acción 1", "acción 2"],
  "intelligence_gaps": ["brecha 1"],
  "reasoning": "justificación del análisis",
  "confidence": 0-100
}

Usa metodología de análisis militar estándar (METT-TC). Responde en español con terminología militar precisa.`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    const alertType = (input.data.alert_type as string) || 'logistics';
    await new Promise(r => setTimeout(r, 1500));

    const result = {
      impact_level: 'high',
      affected_missions: ['Operación Escudo Sur', 'Plan de Contingencia Norte'],
      threat_assessment: `La situación de ${alertType} presenta un impacto operacional de nivel ALTO. El análisis METT-TC indica que la misión principal (Operación Escudo Sur) verá comprometida su capacidad de proyección de fuerza en un 35% si no se toman medidas correctivas en las próximas 48 horas. Las unidades del Sector Sur son las más vulnerables dado su despliegue avanzado y dependencia de la cadena de suministro central.`,
      courses_of_action: [
        {
          coa: 'COA-1: Respuesta Inmediata',
          description: 'Activar reservas estratégicas y protocolo de emergencia ALFA-3. Reabastecimiento prioritario desde Depósito Central en 36 horas.',
          probability_success: 87,
          risk_level: 'low',
          estimated_cost: 2400000,
          timeline: '36 horas',
        },
        {
          coa: 'COA-2: Respuesta Gradual',
          description: 'Reducir operaciones no críticas y redistribuir recursos internamente. Reabastecimiento estándar en 72 horas.',
          probability_success: 71,
          risk_level: 'medium',
          estimated_cost: 1200000,
          timeline: '72 horas',
        },
        {
          coa: 'COA-3: Respuesta Mínima',
          description: 'Suspender operaciones aéreas no esenciales y aguardar ciclo de reabastecimiento regular.',
          probability_success: 45,
          risk_level: 'high',
          estimated_cost: 400000,
          timeline: '120 horas',
        },
      ],
      recommended_coa: 'COA-1: Respuesta Inmediata',
      immediate_actions: [
        'Notificar Comando Conjunto de situación CRÍTICA',
        'Activar Batallón Logístico 1 en estado de alerta máxima',
        'Coordinar con Fuerza Aérea posibilidad de vuelo de reabastecimiento de emergencia',
        'Suspender operaciones aéreas no críticas hasta restablecer niveles mínimos',
      ],
      intelligence_gaps: [
        'Capacidad real del proveedor alternativo en zona sur',
        'Estado actual de reservas en depósitos regionales',
      ],
      reasoning: 'El análisis estratégico indica que la ventana de acción crítica es de 48 horas antes de que las operaciones aéreas se vean severamente comprometidas. El COA-1 presenta el mejor balance entre efectividad y riesgo operacional.',
      confidence: 91,
      recommendations: [
        { id: 'rec-1', text: 'Activar COA-1: Protocolo de Emergencia ALFA-3 inmediatamente', priority: 'critical', confidence: 91 },
        { id: 'rec-2', text: 'Establecer sala de situación de emergencia logística en Comando Central', priority: 'high', confidence: 88 },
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
      actions: result.immediate_actions,
    };
  }
}
