import { useStore, ViewType } from '../../store';
import clsx from 'clsx';
import {
  LayoutDashboard, Target, Bot, FileText, ScrollText,
  Workflow, ChevronRight, Shield,
} from 'lucide-react';
import { useStore as useAlertStore } from '../../store';

const NAV_ITEMS: { id: ViewType; label: string; icon: typeof LayoutDashboard; badge?: string }[] = [
  { id: 'dashboard', label: 'Centro de Comando', icon: LayoutDashboard },
  { id: 'missions', label: 'Misiones', icon: Target },
  { id: 'agents', label: 'Agentes IA', icon: Bot },
  { id: 'reports', label: 'Informes', icon: FileText },
  { id: 'logs', label: 'Registro de Auditoría', icon: ScrollText },
  { id: 'workflow', label: 'Demo Workflow', icon: Workflow },
];

export function Sidebar() {
  const { currentView, setCurrentView, sidebarOpen } = useStore();
  const { alerts } = useAlertStore();
  const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  return (
    <aside className={clsx(
      'h-full bg-navy-800 border-r border-navy-500 flex flex-col transition-all duration-200 flex-shrink-0',
      sidebarOpen ? 'w-64' : 'w-16'
    )}>
      {/* Logo */}
      <div className={clsx('flex items-center gap-3 px-4 py-5 border-b border-navy-500', !sidebarOpen && 'justify-center px-0')}>
        <Shield className="w-8 h-8 text-cyber-500 flex-shrink-0" />
        {sidebarOpen && (
          <div>
            <div className="text-cyber-500 font-mono font-bold text-sm tracking-widest">DEFENSA AI</div>
            <div className="text-gray-600 font-mono text-[10px] tracking-wider">SISTEMA OPERATIVO</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {NAV_ITEMS.map(item => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={clsx(
                'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-150 group relative',
                isActive
                  ? 'bg-cyber-500/10 text-cyber-500 border border-cyber-500/30'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-navy-600 border border-transparent',
                !sidebarOpen && 'justify-center px-0'
              )}
            >
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-cyber-500 rounded-r" />}
              <Icon className={clsx('w-5 h-5 flex-shrink-0', isActive && 'text-cyber-500')} />
              {sidebarOpen && (
                <>
                  <span className="font-mono text-xs uppercase tracking-wide flex-1">{item.label}</span>
                  {item.id === 'dashboard' && criticalCount > 0 && (
                    <span className="bg-danger-500 text-white text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full">
                      {criticalCount}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3 h-3 text-cyber-500/60" />}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Version */}
      {sidebarOpen && (
        <div className="px-4 py-3 border-t border-navy-500">
          <p className="text-gray-700 font-mono text-[10px]">v1.0.0 // PRODUCCIÓN</p>
          <p className="text-gray-700 font-mono text-[10px]">© 2024 Defensa AI</p>
        </div>
      )}
    </aside>
  );
}
