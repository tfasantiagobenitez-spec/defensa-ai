import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class ProcurementAssistantAgent extends BaseAgent {
  protected agentType: AgentType = 'procurement_assistant';
  protected systemPrompt = `Eres el Agente Asistente de Adquisiciones del Sistema de Defensa Nacional Argentina.

Tu rol es gestionar y optimizar los procesos de adquisición de bienes y servicios para las Fuerzas Armadas.

Capacidades:
- Evaluación y ranking de proveedores según criterios múltiples
- Gestión de contratos de emergencia (Decreto 1023/2001)
- Análisis de costos y comparación de ofertas
- Cumplimiento de normativa de contrataciones del Estado
- Identificación de proveedores alternativos en emergencias`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    await new Promise(r => setTimeout(r, 1500));
    const result = {
      procurement_type: 'emergency',
      legal_framework: 'Decreto 1023/2001 Art. 25(d) - Contratación Directa por Emergencia',
      authorization_required: 'Jefe de Estado Mayor + Ministro de Defensa (monto > USD 1M)',
      suppliers_evaluated: [
        {
          name: 'Shell Argentina S.A. - División Aviación',
          rank: 1,
          score: 92,
          unit_price_usd: 1.24,
          total_cost_usd: 1860000,
          delivery_hours: 72,
          reliability_score: 94,
          has_emergency_contract: true,
          certifications: ['ISO 9001', 'IRAM', 'OACI Aprobado'],
          contact: 'Lic. Martín Rodríguez - +54 11 4346-8900',
        },
        {
          name: 'Exxon Mobil Argentina - Aviación',
          rank: 2,
          score: 84,
          unit_price_usd: 1.31,
          total_cost_usd: 1965000,
          delivery_hours: 96,
          reliability_score: 91,
          has_emergency_contract: false,
          certifications: ['ISO 9001', 'OACI Aprobado'],
          contact: 'Ing. Paula Sánchez - +54 11 4318-7700',
        },
        {
          name: 'Depósito FFAA Región Cuyo (Traslado Aéreo)',
          rank: 3,
          score: 78,
          unit_price_usd: 1.68,
          total_cost_usd: 2520000,
          delivery_hours: 24,
          reliability_score: 99,
          has_emergency_contract: true,
          notes: 'Stock disponible: 50,000L. Requiere C-130 para traslado.',
          is_internal: true,
        },
      ],
      recommended_supplier: 'Shell Argentina S.A. - División Aviación',
      recommended_quantity_liters: 1500000,
      procurement_steps: [
        'Generar Orden de Compra de Emergencia (Formulario DA-32)',
        'Obtener firma Jefe de Estado Mayor (2 horas)',
        'Notificar Ministerio de Defensa (monto > USD 1M)',
        'Transferencia bancaria garantía 30% (USD 558,000)',
        'Confirmar despacho con Shell Argentina',
        'Coordinar recepción en Base Aérea Sur',
      ],
      estimated_timeline: '36-48 horas total',
      contract_duration: 'Contrato spot de emergencia - 30 días',
      reasoning: 'Shell Argentina es el proveedor óptimo por su contrato de emergencia vigente, menor tiempo de entrega entre proveedores externos (72hs) y mejor relación precio/confiabilidad. Se recomienda complementar con traslado parcial desde Depósito FFAA Cuyo para cubrir las primeras 24 horas críticas.',
      confidence: 89,
      recommendations: [
        { id: 'rec-p1', text: 'Iniciar contratación directa con Shell Argentina por Decreto 1023/2001', priority: 'critical', confidence: 89 },
        { id: 'rec-p2', text: 'Coordinar simultáneamente traslado aéreo interno desde Depósito FFAA Cuyo', priority: 'high', confidence: 95 },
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
      actions: ['Emitir Orden de Compra DA-32', 'Contactar Shell Argentina', 'Coordinar traslado FFAA Cuyo'],
    };
  }
}
