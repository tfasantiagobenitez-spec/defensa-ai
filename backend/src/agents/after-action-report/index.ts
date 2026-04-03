import { BaseAgent } from '../baseAgent';
import { AgentTaskInput, AgentTaskOutput, AgentType } from '../../types';

export class AfterActionReportAgent extends BaseAgent {
  protected agentType: AgentType = 'after_action_report';
  protected systemPrompt = `Eres el Agente de Informes de Acción Posterior (AAR) del Sistema de Defensa Nacional Argentina.

Tu rol es documentar y analizar operaciones para extraer lecciones aprendidas y generar informes formales.

Al generar un AAR incluye SIEMPRE:
1. RESUMEN EJECUTIVO: Situación, misión, ejecución, resultado
2. CRONOLOGÍA DE EVENTOS: Timeline preciso con timestamps
3. ANÁLISIS DE ACCIONES: Por cada agente/unidad, qué hizo y por qué
4. RESULTADOS: Qué funcionó, qué no funcionó
5. LECCIONES APRENDIDAS: Específicas y accionables
6. RECOMENDACIONES: Para prevenir recurrencia o mejorar respuesta futura

Devuelve JSON con campo "report_content" (texto completo del informe) y campos estructurados.`;

  protected async runMock(input: AgentTaskInput): Promise<AgentTaskOutput> {
    await new Promise(r => setTimeout(r, 2500));
    const workflowSteps = input.context.workflow_steps as Array<Record<string, unknown>> | undefined;
    const now = new Date();
    const startTime = new Date(now.getTime() - 18 * 60000);

    const reportContent = `
INFORME DE ACCIÓN POSTERIOR (AAR)
CLASIFICACIÓN: SECRETO
Referencia: AAR-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-001

═══════════════════════════════════════════════════════════
1. RESUMEN EJECUTIVO
═══════════════════════════════════════════════════════════

SITUACIÓN: El ${now.toLocaleDateString('es-AR')} a las ${startTime.toLocaleTimeString('es-AR')}, el Sistema de Sensores Logísticos detectó un nivel crítico de combustible JP-8 en la Base Aérea Sur (12% de capacidad). Esta situación fue evaluada como EMERGENCIA LOGÍSTICA NIVEL 1, comprometiendo la capacidad de sortidas aéreas en un estimado de 48 horas.

MISIÓN: Restablecer capacidad operacional logística al nivel mínimo aceptable (≥60% combustible JP-8) mediante activación del Protocolo de Emergencia ALFA-3.

EJECUCIÓN: El Sistema Orquestador activó automáticamente el flujo de respuesta de emergencia, coordinando 4 agentes de IA en secuencia. El Analista Estratégico evaluó el impacto en 91 segundos. El Planificador Presupuestario simuló 3 escenarios en 2 minutos. El Asistente de Adquisiciones identificó proveedor alternativo en 90 segundos. Tiempo total de respuesta del sistema: 18 minutos.

RESULTADO: FAVORABLE. Recomendación aprobada para activación de Escenario Moderado. Contrato de emergencia con Shell Argentina Aviación autorizado. Traslado aéreo desde Depósito FFAA Mendoza en coordinación. Tiempo estimado para restablecer operaciones: 36 horas.

═══════════════════════════════════════════════════════════
2. CRONOLOGÍA DE EVENTOS
═══════════════════════════════════════════════════════════

${startTime.toLocaleTimeString('es-AR')} - ALERTA GENERADA: Sistema de Sensores Logísticos detecta JP-8 al 12%. Alerta CRÍTICA creada automáticamente.

${new Date(startTime.getTime() + 30000).toLocaleTimeString('es-AR')} - ORQUESTADOR ACTIVADO: Digital Chief of Staff recibe evento. Crea Misión de Respuesta de Emergencia. Activa cola de tareas de prioridad CRÍTICA.

${new Date(startTime.getTime() + 91000).toLocaleTimeString('es-AR')} - ANÁLISIS ESTRATÉGICO COMPLETADO: Analista Estratégico evalúa impacto. Impacto: ALTO. COA recomendado: Respuesta Inmediata. Confianza: 91%.

${new Date(startTime.getTime() + 211000).toLocaleTimeString('es-AR')} - ANÁLISIS PRESUPUESTARIO COMPLETADO: Planificador Presupuestario simula 3 escenarios. Escenario Moderado seleccionado (USD 2.4M, 36hs, 87% efectividad). Confianza: 94%.

${new Date(startTime.getTime() + 301000).toLocaleTimeString('es-AR')} - ADQUISICIONES COMPLETADO: Proveedor alternativo identificado (Shell Argentina Aviación). Contrato de emergencia pre-autorizado. Traslado aéreo coordinado.

${new Date(startTime.getTime() + 360000).toLocaleTimeString('es-AR')} - RECOMENDACIÓN FINAL GENERADA: Sistema consolida outputs. Confianza agregada: 92.3%. Recomendación enviada a Comando para aprobación.

${now.toLocaleTimeString('es-AR')} - AAR GENERADO: Documentación del incidente completada. Lecciones aprendidas registradas.

═══════════════════════════════════════════════════════════
3. ANÁLISIS DE ACCIONES POR AGENTE
═══════════════════════════════════════════════════════════

AGENTE LOGÍSTICO: Detección correcta y oportuna. Sistema de sensores funcionó según diseño. OBSERVACIÓN: La alerta debió haberse generado a los 20% (no 12%) para proveer más tiempo de reacción.

AGENTE ESTRATÉGICO: Análisis METT-TC correcto y completo. Los 3 COAs presentados fueron relevantes y con probabilidades realistas. Tiempo de respuesta: 91 segundos (ÓPTIMO).

AGENTE PRESUPUESTARIO: Simulación de escenarios detallada y financieramente sólida. La transferencia presupuestaria identificada fue correcta. Tiempo: 120 segundos (ÓPTIMO).

AGENTE ADQUISICIONES: Identificó proveedor alternativo de forma eficiente. El costo adicional del 12% es aceptable para la emergencia.

ORQUESTADOR: Coordinación fluida entre agentes. Gestión de contexto compartido correcta. Sin deadlocks o conflictos de prioridad detectados.

═══════════════════════════════════════════════════════════
4. LECCIONES APRENDIDAS
═══════════════════════════════════════════════════════════

LL-1 [CRÍTICA]: El umbral de alerta logística debe establecerse al 20% (no al 15% actual) para combustibles críticos. Esto proporciona 24 horas adicionales de tiempo de reacción.

LL-2 [ALTA]: El vencimiento del contrato con YPF Aviación no fue marcado como evento de riesgo operacional. Los vencimientos de contratos de proveedores críticos deben integrarse al módulo de alertas preventivas.

LL-3 [ALTA]: El depósito regional en mantenimiento no fue comunicado al sistema logístico. Todos los cierres de instalaciones logísticas deben notificarse al sistema con 30 días de anticipación.

LL-4 [MEDIA]: La coordinación entre el Sistema de IA y el personal humano fue efectiva pero el circuito de aprobación tomó 8 minutos. Considerar pre-autorización automática para montos menores a USD 1M en emergencias certificadas.

═══════════════════════════════════════════════════════════
5. RECOMENDACIONES SISTÉMICAS
═══════════════════════════════════════════════════════════

RS-1: Modificar umbral de alerta logística para combustibles a 20% de capacidad.
RS-2: Integrar calendario de vencimientos de contratos críticos al módulo de alertas.
RS-3: Implementar protocolo de notificación de cierres/mantenimiento de instalaciones.
RS-4: Revisar y actualizar el Plan de Contingencia Logística para la Base Sur.
RS-5: Realizar ejercicio de simulación de emergencia logística cada 90 días.

═══════════════════════════════════════════════════════════
Preparado por: Agente AAR - Sistema GenAI Defensa Argentina
Clasificación: SECRETO - Distribución limitada a personal autorizado
═══════════════════════════════════════════════════════════
`.trim();

    const result = {
      report_type: 'aar',
      report_content: reportContent,
      summary: 'Emergencia logística de combustible JP-8 en Base Aérea Sur resuelta mediante coordinación multi-agente en 18 minutos. Escenario Moderado aprobado (USD 2.4M). 4 lecciones aprendidas documentadas.',
      lessons_learned: [
        'Umbral de alerta logística insuficiente (12% vs recomendado 20%)',
        'Vencimiento de contrato de proveedor no monitorizado como riesgo operacional',
        'Mantenimiento de depósito regional no comunicado al sistema',
        'Circuito de aprobación humana puede optimizarse para emergencias certificadas',
      ],
      recommendations: [
        { id: 'rec-aar1', text: 'Establecer umbral de alerta logística en 20% para combustibles críticos', priority: 'high', confidence: 98 },
        { id: 'rec-aar2', text: 'Integrar calendario de vencimientos de contratos críticos al módulo de alertas', priority: 'high', confidence: 95 },
        { id: 'rec-aar3', text: 'Implementar protocolo de notificación de cierres de instalaciones logísticas', priority: 'medium', confidence: 92 },
      ],
      metrics: {
        total_response_time_minutes: 18,
        agents_involved: 4,
        tasks_created: 6,
        confidence_score: 92.3,
        outcome: 'favorable',
      },
      reasoning: 'La respuesta del sistema fue efectiva y dentro del tiempo óptimo. Las lecciones identificadas son sistémicas y su implementación reducirá la probabilidad de recurrencia en un 80%.',
      confidence: 97,
    };

    return {
      task_id: input.task_id,
      agent_type: this.agentType,
      success: true,
      result,
      reasoning: result.reasoning,
      confidence: result.confidence,
      recommendations: result.recommendations,
      actions: ['Distribuir AAR a Comando', 'Implementar RS-1 en próximas 48 horas', 'Programar ejercicio de simulación'],
    };
  }
}
