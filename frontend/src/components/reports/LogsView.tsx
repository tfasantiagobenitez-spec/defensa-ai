import { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { Log } from '../../types';
import { logsApi } from '../../services/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';
import { ScrollText, Bot, User, Server, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

export function LogsView() {
  const { logs, setLogs } = useStore();
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadLogs = async (p = 1) => {
    setLoading(true);
    try {
      const res = await logsApi.getAll({ page: p, limit: 50 });
      setLogs(res.data.data);
      setTotal(res.data.total || 0);
      setPage(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLogs(); }, []);

  const getActorIcon = (log: Log) => {
    if (log.agent_id) return <Bot className="w-3.5 h-3.5 text-cyber-500" />;
    if (log.user_id) return <User className="w-3.5 h-3.5 text-tactical-500" />;
    return <Server className="w-3.5 h-3.5 text-gray-500" />;
  };

  const getActorLabel = (log: Log) => {
    if (log.agent_name) return log.agent_name;
    if (log.user_name) return `${log.user_rank ? log.user_rank + ' ' : ''}${log.user_name}`;
    return 'Sistema';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-4 border-b border-navy-500 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-cyber-500" />
          <h1 className="font-mono text-sm uppercase tracking-widest text-gray-300">Registro de Auditoría</h1>
          <span className="font-mono text-xs text-gray-600 ml-1">{total} entradas</span>
        </div>
        <button onClick={() => loadLogs()} disabled={loading} className="btn-ghost flex items-center gap-1.5 text-xs">
          <RefreshCw className={clsx('w-3.5 h-3.5', loading && 'animate-spin')} />
          Actualizar
        </button>
      </div>

      {/* Classification notice */}
      <div className="px-4 py-2 bg-caution-500/5 border-b border-caution-500/20 flex-shrink-0">
        <p className="font-mono text-[10px] text-caution-500 uppercase tracking-widest">
          ⚠ REGISTRO INMUTABLE – SOLO LECTURA – CLASIFICADO SECRETO
        </p>
      </div>

      {/* Logs */}
      <div className="flex-1 overflow-y-auto font-mono text-xs">
        {/* Header */}
        <div className="grid grid-cols-12 gap-2 px-4 py-2 text-[10px] text-gray-600 uppercase tracking-wider border-b border-navy-600 bg-navy-800/50 sticky top-0">
          <div className="col-span-2">Timestamp</div>
          <div className="col-span-1">Tipo</div>
          <div className="col-span-2">Actor</div>
          <div className="col-span-4">Acción</div>
          <div className="col-span-3">Entidad</div>
        </div>

        {logs.length === 0 && !loading && (
          <div className="flex items-center justify-center h-32">
            <p className="text-gray-600">Sin registros de auditoría</p>
          </div>
        )}

        {logs.map(log => (
          <div key={log.id} className="border-b border-navy-700/50 hover:bg-navy-700/20 transition-colors">
            <div
              className="grid grid-cols-12 gap-2 px-4 py-2 cursor-pointer items-center"
              onClick={() => setExpanded(expanded === log.id ? null : log.id)}
            >
              <div className="col-span-2 text-gray-600 text-[10px]">
                {format(new Date(log.created_at), 'dd/MM HH:mm:ss', { locale: es })}
              </div>
              <div className="col-span-1">
                {getActorIcon(log)}
              </div>
              <div className={clsx('col-span-2 text-[11px] truncate',
                log.agent_id ? 'text-cyber-500' : log.user_id ? 'text-tactical-500' : 'text-gray-500'
              )}>
                {getActorLabel(log)}
              </div>
              <div className="col-span-4 text-gray-300 text-[11px] truncate">
                {log.action}
              </div>
              <div className="col-span-2 text-gray-600 text-[10px] truncate">
                {log.entity_type || '—'}
              </div>
              <div className="col-span-1 flex justify-end">
                {(log.reasoning || log.details) && (
                  expanded === log.id
                    ? <ChevronUp className="w-3 h-3 text-gray-600" />
                    : <ChevronDown className="w-3 h-3 text-gray-600" />
                )}
              </div>
            </div>

            {/* Expanded: reasoning + details */}
            {expanded === log.id && (log.reasoning || log.details) && (
              <div className="px-4 pb-3 space-y-2 animate-fade-in">
                {log.reasoning && (
                  <div className="p-3 bg-navy-800 border-l-2 border-l-cyber-500/40 rounded-r">
                    <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-1">Razonamiento IA</p>
                    <p className="text-[11px] text-gray-400 leading-relaxed">{log.reasoning}</p>
                  </div>
                )}
                {log.details && Object.keys(log.details).length > 0 && (
                  <div className="p-3 bg-navy-800 rounded">
                    <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-1">Detalles</p>
                    <pre className="text-[10px] text-gray-500 overflow-x-auto">
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 border-t border-navy-500 flex items-center justify-between flex-shrink-0">
        <span className="font-mono text-xs text-gray-600">
          Mostrando {Math.min((page - 1) * 50 + 1, total)}–{Math.min(page * 50, total)} de {total}
        </span>
        <div className="flex gap-2">
          <button onClick={() => loadLogs(page - 1)} disabled={page <= 1 || loading} className="btn-ghost px-3 py-1 text-xs">
            ← Anterior
          </button>
          <button onClick={() => loadLogs(page + 1)} disabled={page * 50 >= total || loading} className="btn-ghost px-3 py-1 text-xs">
            Siguiente →
          </button>
        </div>
      </div>
    </div>
  );
}
