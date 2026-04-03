import { useState } from 'react';
import { useStore } from '../../store';
import { recommendationsApi } from '../../services/api';
import { Recommendation } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';
import { Brain, ChevronDown, ChevronUp, Check, X, Zap } from 'lucide-react';

function ConfidenceArc({ value }: { value: number }) {
  const color = value >= 80 ? '#00ff88' : value >= 60 ? '#ffa500' : '#ff3b30';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-12 h-7 overflow-hidden">
        <svg viewBox="0 0 48 28" className="w-12 h-7">
          <path d="M4 24 A20 20 0 0 1 44 24" fill="none" stroke="#1a2540" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M4 24 A20 20 0 0 1 44 24"
            fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
            strokeDasharray={`${(value / 100) * 62.8} 62.8`}
          />
        </svg>
      </div>
      <span className="font-mono text-[10px] font-bold" style={{ color }}>{value}%</span>
    </div>
  );
}

export function RecommendationsPanel() {
  const { recommendations, setRecommendations } = useStore();
  const pending = recommendations.filter(r => r.status === 'pending');

  const handleApprove = async (id: string) => {
    await recommendationsApi.approve(id);
    setRecommendations(recommendations.map(r => r.id === id ? { ...r, status: 'approved' } : r));
  };
  const handleReject = async (id: string) => {
    await recommendationsApi.reject(id);
    setRecommendations(recommendations.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
  };

  return (
    <div className="card-military h-full flex flex-col">
      <div className="px-4 py-3 border-b border-navy-500 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-cyber-500" />
          <h2 className="font-mono text-xs uppercase tracking-widest text-gray-400">Recomendaciones IA</h2>
        </div>
        {pending.length > 0 && (
          <span className="bg-cyber-500/20 border border-cyber-500/40 text-cyber-500 font-mono text-[10px] px-1.5 py-0.5 rounded">
            {pending.length} PENDIENTE{pending.length > 1 ? 'S' : ''}
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {recommendations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 gap-2">
            <Brain className="w-8 h-8 text-cyber-500/20" />
            <p className="font-mono text-xs text-gray-600">Sin recomendaciones pendientes</p>
          </div>
        ) : recommendations.map(rec => (
          <RecCard key={rec.id} rec={rec} onApprove={handleApprove} onReject={handleReject} />
        ))}
      </div>
    </div>
  );
}

function RecCard({ rec, onApprove, onReject }: {
  rec: Recommendation;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isPending = rec.status === 'pending';

  return (
    <div className={clsx(
      'rounded-lg border p-3 transition-all',
      isPending ? 'bg-navy-700/50 border-cyber-500/20' : 'bg-navy-700/30 border-navy-500/50 opacity-70'
    )}>
      <div className="flex items-start gap-3">
        <ConfidenceArc value={Math.round(Number(rec.confidence))} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <p className="font-mono text-xs text-gray-200 leading-snug flex-1">{rec.title}</p>
            <StatusBadge variant="priority" value={rec.priority} />
          </div>
          <div className="flex items-center gap-2 mt-1">
            {rec.agent_name && (
              <span className="flex items-center gap-1 font-mono text-[10px] text-gray-600">
                <Zap className="w-2.5 h-2.5 text-cyber-500" />
                {rec.agent_name}
              </span>
            )}
            <span className="font-mono text-[10px] text-gray-700">
              {formatDistanceToNow(new Date(rec.created_at), { locale: es, addSuffix: true })}
            </span>
          </div>
        </div>
      </div>

      {/* Expand reasoning */}
      {rec.reasoning && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 mt-2 text-gray-600 hover:text-gray-400 transition-colors w-full"
        >
          <span className="font-mono text-[10px] uppercase tracking-wide">Razonamiento IA</span>
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      )}
      {expanded && rec.reasoning && (
        <div className="mt-2 p-2 bg-navy-800 rounded border border-navy-600 border-l-2 border-l-cyber-500/50">
          <p className="font-mono text-[11px] text-gray-500 leading-relaxed">{rec.reasoning}</p>
        </div>
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => onApprove(rec.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-tactical-500/10 border border-tactical-500/30 text-tactical-500 rounded text-xs font-mono uppercase hover:bg-tactical-500/20 transition-colors"
          >
            <Check className="w-3 h-3" /> Aprobar
          </button>
          <button
            onClick={() => onReject(rec.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-danger-500/10 border border-danger-500/30 text-danger-500 rounded text-xs font-mono uppercase hover:bg-danger-500/20 transition-colors"
          >
            <X className="w-3 h-3" /> Rechazar
          </button>
        </div>
      )}
      {!isPending && (
        <div className="mt-2">
          <StatusBadge variant="task" value={rec.status === 'approved' ? 'completed' : rec.status === 'rejected' ? 'failed' : 'in_progress'} />
        </div>
      )}
    </div>
  );
}
