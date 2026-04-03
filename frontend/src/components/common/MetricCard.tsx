import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  title: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  icon: LucideIcon;
  color?: 'cyan' | 'green' | 'red' | 'amber';
}

const colorMap = {
  cyan: { icon: 'text-cyber-500', value: 'text-cyber-500', border: 'border-cyber-500/30', bg: 'bg-cyber-500/5' },
  green: { icon: 'text-tactical-500', value: 'text-tactical-500', border: 'border-tactical-500/30', bg: 'bg-tactical-500/5' },
  red: { icon: 'text-danger-500', value: 'text-danger-500', border: 'border-danger-500/30', bg: 'bg-danger-500/5' },
  amber: { icon: 'text-caution-500', value: 'text-caution-500', border: 'border-caution-500/30', bg: 'bg-caution-500/5' },
};

export function MetricCard({ title, value, delta, deltaLabel, icon: Icon, color = 'cyan' }: Props) {
  const c = colorMap[color];
  return (
    <div className={clsx('card-military p-4 border', c.border, c.bg)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">{title}</p>
          <p className={clsx('text-3xl font-mono font-bold mt-1', c.value)}>{value}</p>
          {delta !== undefined && (
            <p className={clsx('text-xs mt-1 font-mono', delta > 0 ? 'text-danger-500' : delta < 0 ? 'text-tactical-500' : 'text-gray-500')}>
              {delta > 0 ? '↑' : delta < 0 ? '↓' : '–'} {Math.abs(delta)} {deltaLabel || ''}
            </p>
          )}
        </div>
        <div className={clsx('p-2 rounded-lg', c.bg, 'border', c.border)}>
          <Icon className={clsx('w-6 h-6', c.icon)} />
        </div>
      </div>
    </div>
  );
}
