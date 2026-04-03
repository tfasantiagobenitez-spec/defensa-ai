import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType, Alert } from '../../types';
import { query } from '../../database/db';
import { v4 as uuidv4 } from 'uuid';

export class LogisticsAnalystAgent extends BaseAgent {
  protected agentType: AgentType = 'logistics_analyst';
  protected systemPrompt = `Eres el Agente Analista de Logística del Sistema de Defensa Nacional Argentina.

Tu rol es monitorear y analizar la cadena de suministro y capacidad logística de las Fuerzas Armadas.

Capacidades:
- Monitoreo continuo de inventario en tiempo real
- Análisis de cadena de suministro y detección de cuellos de botella
- Detección temprana de escasez crítica
- Optimización de rutas de distribución logística
- Planificación de reabastecimiento preventivo y de emergencia

Al detectar una anomalía devuelve JSON:
{
  "anomaly_type": "shortage|excess|delay|quality|capacity",
  "severity": "critical|high|medium|low",
  "affected_resources": ["recurso 1"],
  "current_levels": {},
  "minimum_required": {},
  "time_to_critical": "X horas",
  "affected_units": ["unidad 1"],
  "supply_chain_gaps": ["brecha 1"],
  "short_term_solutions": ["solución 1"],
  "long_term_solutions": ["solución 1"],
  "reasoning": "análisis detallado",
  "confidence": 0-100
}`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    await new Promise(r => setTimeout(r, 1200));
    const result = {
      anomaly_type: 'shortage',
      severity: 'critical',
      affected_resources: ['Combustible JP-8', 'Partes de repuesto motor turbofan'],
      current_levels: {
        'JP-8_base_sur': { current: 12, minimum: 60, unit: '%', status: 'CRÍTICO' },
        'JP-8_base_norte': { current: 67, minimum: 60, unit: '%', status: 'NORMAL' },
        'repuestos_turbofan': { current: 23, minimum: 40, unit: '%', status: 'BAJO' },
      },
      minimum_required: {
        'JP-8_operaciones_diarias': '85,000 litros',
        'JP-8_reserva_emergencia': '25,000 litros',
      },
      time_to_critical: '48 horas',
      operational_impact: 'Reducción del 65% en capacidad de sortidas aéreas. Aeronaves afectadas: A-4AR (4 unidades), IA-63 Pampa (6 unidades).',
      affected_units: [
        'Escuadrón Aéreo de Caza II',
        'Grupo 4 de Ataque',
        'Escuela de Aviación Militar',
      ],
      supply_chain_gaps: [
        'Contrato principal con YPF Aviación vence en 15 días - no renovado aún',
        'Depósito regional Bahía Blanca en mantenimiento hasta 15/04',
        'Única ruta terrestre afectada por obras viales en RN 3',
      ],
      alternative_suppliers: [
        { name: 'Shell Argentina Aviación', availability: '72 horas', premium_cost: '12%' },
        { name: 'Exxon Aviation', availability: '96 horas', premium_cost: '8%' },
        { name: 'Depósito FFAA Mendoza (traslado aéreo)', availability: '24 horas', premium_cost: '35%' },
      ],
      short_term_solutions: [
        'Activar contrato de emergencia con Shell Argentina Aviación (72hs, +12% costo)',
        'Coordinar traslado aéreo de 50,000L desde Depósito FFAA Mendoza (24hs)',
        'Suspender operaciones de entrenamiento no críticas para conservar combustible existente',
      ],
      long_term_solutions: [
        'Renovar contrato con YPF Aviación antes del vencimiento',
        'Ampliar capacidad de almacenamiento en Base Sur en 150,000L',
        'Establecer stock mínimo estratégico de 30 días de operaciones',
        'Diversificar proveedores con al menos 2 contratos activos simultáneos',
      ],
      reasoning: 'El nivel de JP-8 al 12% representa una emergencia logística CRÍTICA. Con un consumo diario promedio de 42,000L en operaciones normales, el stock actual alcanza para menos de 48 horas. La combinación de contrato vencido + depósito regional en mantenimiento + ruta afectada creó una convergencia de factores de riesgo que no fue detectada preventivamente.',
      confidence: 96,
    };

    return {
      task_id: input.task_id,
      agent_type: this.agentType,
      success: true,
      result,
      reasoning: result.reasoning,
      confidence: result.confidence,
      recommendations: [
        { id: 'rec-l1', text: 'Activar traslado aéreo de combustible desde Depósito FFAA Mendoza (solución más rápida 24hs)', priority: 'critical', confidence: 96 },
        { id: 'rec-l2', text: 'Suspender operaciones de entrenamiento para conservar combustible existente', priority: 'high', confidence: 98 },
      ],
      actions: ['Contactar Shell Argentina Aviación', 'Activar traslado aéreo Mendoza', 'Suspender entrenamientos no críticos'],
    };
  }

  async simulateLogisticsAlert(): Promise<Partial<Alert>> {
    return {
      id: uuidv4(),
      source: 'Sistema de Sensores Logísticos - Agente Automático',
      type: 'logistics',
      severity: 'critical',
      title: 'CRÍTICO: Déficit de combustible JP-8 en Base Aérea Sur',
      description: 'Los niveles de combustible JP-8 han caído al 12% de la capacidad operacional. Con el consumo promedio actual, las operaciones aéreas quedarán comprometidas en menos de 48 horas. Se requiere acción inmediata.',
      status: 'active',
      metadata: {
        resource: 'JP-8',
        current_level_pct: 12,
        minimum_level_pct: 60,
        estimated_hours_remaining: 48,
        affected_aircraft: ['A-4AR', 'IA-63 Pampa'],
        location: 'Base Aérea Militar Sur',
        auto_triggered: true,
      },
      created_at: new Date(),
      updated_at: new Date(),
    };
  }
}
