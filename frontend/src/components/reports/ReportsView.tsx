import { useState } from 'react';
import { useStore } from '../../store';
import { Report } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { reportsApi } from '../../services/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';
import { FileText, X, CheckCircle, Clock, Bot } from 'lucide-react';

const TYPE_LABELS: Record<string, string> = {
  aar: 'INFORME AAR', intelligence: 'INTELIGENCIA', budget: 'PRESUPUESTO',
  logistics: 'LOGÍSTICA', personnel: 'PERSONAL',
};

export function ReportsView() {
  const storeReports = useStore(s => s.reports);
  const [reports, setReports] = useState<Report[]>(storeReports);
  const [selected, setSelected] = useState<Report | null>(null);

  // Load on mount if empty
  useState(() => {
    if (storeReports.length === 0) {
      reportsApi.getAll().then(r => setReports(r.data.data)).catch(() => {});
    } else {
      setReports(storeReports);
    }
  });

  const handleApprove = async (id: string) => {
    await reportsApi.approve(id);
    setReports(prev => prev.map(r => r.id === id ? { ...r, approved_at: new Date().toISOString() } : r));
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* List */}
      <div className={clsx('flex flex-col border-r border-navy-500 transition-all', selected ? 'w-96 flex-shrink-0' : 'flex-1')}>
        <div className="px-4 py-4 border-b border-navy-500 flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyber-500" />
          <h1 className="font-mono text-sm uppercase tracking-widest text-gray-300">Biblioteca de Informes</h1>
          <span className="ml-auto font-mono text-xs text-gray-600">{reports.length} informes</span>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {reports.length === 0 && (
            <div className="flex items-center justify-center h-32">
              <p className="font-mono text-xs text-gray-600">Sin informes generados aún</p>
            </div>
          )}
          {reports.map(r => (
            <div
              key={r.id}
              onClick={() => setSelected(selected?.id === r.id ? null : r)}
              className={clsx(
                'p-3 rounded-lg border cursor-pointer transition-all',
                selected?.id === r.id ? 'bg-cyber-500/10 border-cyber-500/40' : 'bg-navy-700/50 border-navy-500/50 hover:border-navy-400'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="font-mono text-[10px] text-cyber-500 bg-cyber-500/10 border border-cyber-500/20 px-1.5 py-0.5 rounded">
                      {TYPE_LABELS[r.type] || r.type.toUpperCase()}
                    </span>
                    <StatusBadge variant="classification" value={r.classification} />
                    {r.approved_at ? (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-tactical-500">
                        <CheckCircle className="w-2.5 h-2.5" /> APROBADO
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-caution-500">
                        <Clock className="w-2.5 h-2.5" /> PENDIENTE
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-xs text-gray-200 line-clamp-2">{r.title}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    {r.agent_name && (
                      <span className="flex items-center gap-1 font-mono text-[10px] text-gray-600">
                        <Bot className="w-2.5 h-2.5" /> {r.agent_name}
                      </span>
                    )}
                    <span className="font-mono text-[10px] text-gray-700">
                      {format(new Date(r.created_at), 'dd/MM/yyyy HH:mm', { locale: es })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail */}
      {selected && (
        <div className="flex-1 flex flex-col overflow-hidden animate-slide-in-right">
          <div className="px-6 py-4 border-b border-navy-500 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <StatusBadge variant="classification" value={selected.classification} size="md" />
                <span className="font-mono text-xs text-cyber-500 uppercase">{TYPE_LABELS[selected.type]}</span>
              </div>
              <h2 className="font-mono text-sm text-gray-200">{selected.title}</h2>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {!selected.approved_at && (
                <button onClick={() => handleApprove(selected.id)} className="btn-primary text-xs">
                  Aprobar
                </button>
              )}
              <button onClick={() => setSelected(null)} className="text-gray-600 hover:text-gray-400"><X className="w-5 h-5" /></button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {selected.summary && (
              <div className="mb-4 p-3 bg-cyber-500/5 border border-cyber-500/20 rounded">
                <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">Resumen</p>
                <p className="font-mono text-xs text-gray-300">{selected.summary}</p>
              </div>
            )}
            <pre className="font-mono text-xs text-gray-400 whitespace-pre-wrap leading-relaxed">{selected.content}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
