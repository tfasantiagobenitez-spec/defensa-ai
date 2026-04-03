import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class BudgetPlannerAgent extends BaseAgent {
  protected agentType: AgentType = 'budget_planner';
  protected systemPrompt = `Eres el Agente Planificador de Presupuesto del Sistema de Defensa Nacional Argentina.

Tu rol es analizar el impacto financiero de situaciones operacionales y generar escenarios presupuestarios.

Capacidades:
- Análisis de costos operacionales en tiempo real
- Simulación de 3 escenarios: Conservador, Moderado, Agresivo
- Optimización de asignación de recursos presupuestarios
- Proyección de gastos por unidad/operación
- Identificación y mitigación de riesgos financieros

Al recibir una situación devuelve JSON:
{
  "budget_impact": "descripción del impacto",
  "available_funds": number,
  "scenarios": [
    {
      "name": "Conservador|Moderado|Agresivo",
      "cost": number,
      "description": "detalle",
      "funding_source": "fuente",
      "risk_level": "low|medium|high",
      "effectiveness": 0-100,
      "timeline": "X días/semanas"
    }
  ],
  "recommended_scenario": "nombre",
  "financial_risks": ["riesgo 1"],
  "budget_transfer_required": boolean,
  "reasoning": "justificación financiera",
  "confidence": 0-100
}

Usa terminología financiera y militar argentina. Cifras en pesos argentinos (ARS) o dólares (USD) según corresponda.`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    const strategicContext = input.context.strategic_analysis as Record<string, unknown> | undefined;
    const recommendedCoa = (strategicContext?.recommended_coa as string) || 'COA-1';
    await new Promise(r => setTimeout(r, 2000));

    const result = {
      budget_impact: `La emergencia logística requiere asignación extraordinaria de recursos. Basado en el análisis estratégico (${recommendedCoa}), se proyectan 3 escenarios de respuesta financiera.`,
      available_funds: {
        rubro_operaciones: 8500000,
        rubro_logistica: 3200000,
        rubro_emergencias: 1500000,
        reserva_estrategica: 5000000,
        total_disponible: 18200000,
      },
      scenarios: [
        {
          name: 'Escenario Conservador',
          cost_usd: 890000,
          cost_ars: 890000000,
          description: 'Adquisición mínima de combustible JP-8 para restablecer operaciones básicas al 40% de capacidad. Uso exclusivo de proveedores contratados existentes.',
          funding_source: 'Rubro Logística + Fondo de Emergencias',
          risk_level: 'high',
          effectiveness: 55,
          timeline: '72 horas',
          pros: ['Menor impacto presupuestario', 'Dentro de partidas existentes'],
          cons: ['Capacidad operacional reducida al 40%', 'No resuelve problema estructural'],
        },
        {
          name: 'Escenario Moderado',
          cost_usd: 2400000,
          cost_ars: 2400000000,
          description: 'Adquisición estándar de emergencia mediante Protocolo ALFA-3. Restablece capacidad operacional al 85% en 36 horas. Incluye stock de seguridad para 30 días.',
          funding_source: 'Rubro Operaciones + Rubro Logística + transferencia de Rubro Equipamiento',
          risk_level: 'medium',
          effectiveness: 87,
          timeline: '36 horas',
          pros: ['Restablece capacidad operacional crítica', 'Incluye stock buffer', 'Costo-efectivo'],
          cons: ['Requiere reasignación presupuestaria de $850K', 'Impacto en rubro equipamiento Q4'],
        },
        {
          name: 'Escenario Agresivo',
          cost_usd: 4800000,
          cost_ars: 4800000000,
          description: 'Adquisición total más modernización del sistema de almacenamiento. Capacidad 120% en 24 horas. Incluye infraestructura adicional para prevenir recurrencia.',
          funding_source: 'Reserva Estratégica Nacional + Crédito Presupuestario Extraordinario',
          risk_level: 'low',
          effectiveness: 98,
          timeline: '24 horas',
          pros: ['Solución definitiva', 'Previene recurrencia', 'Mejora capacidad total'],
          cons: ['Requiere autorización Ministerio de Defensa', 'Impacto en presupuesto 2025', 'Proceso de aprobación 48-72 horas'],
        },
      ],
      recommended_scenario: 'Escenario Moderado',
      financial_risks: [
        'Reasignación de Rubro Equipamiento puede retrasar mantenimiento preventivo Q4',
        'Variación del tipo de cambio puede incrementar costo final hasta 15%',
        'Proveedor principal con capacidad limitada en zona sur - posible costo adicional por logística alternativa',
      ],
      budget_transfer_required: true,
      transfer_details: {
        from: 'Rubro Equipamiento No Crítico',
        to: 'Rubro Logística Operacional',
        amount_usd: 850000,
        requires_approval: 'Jefe de Estado Mayor',
        estimated_processing: '4-6 horas',
      },
      reasoning: 'El Escenario Moderado representa el punto óptimo en la curva costo-efectividad. Logra el 87% de efectividad operacional al 50% del costo del Escenario Agresivo. La transferencia presupuestaria de $850K del rubro equipamiento es viable sin comprometer el mantenimiento crítico planificado para el Q4.',
      confidence: 94,
      recommendations: [
        { id: 'rec-b1', text: 'Aprobar transferencia presupuestaria de $850K de Equipamiento a Logística', priority: 'critical', confidence: 94 },
        { id: 'rec-b2', text: 'Solicitar autorización Escenario Moderado al Jefe de Estado Mayor en las próximas 2 horas', priority: 'high', confidence: 91 },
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
      actions: ['Aprobar transferencia presupuestaria', 'Activar Protocolo ALFA-3', 'Notificar Jefe Estado Mayor'],
    };
  }
}
