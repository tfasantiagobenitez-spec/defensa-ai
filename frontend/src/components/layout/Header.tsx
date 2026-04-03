import { useState, useEffect } from 'react';
import { Menu, Bell, Wifi, WifiOff, Shield, ChevronDown, LogOut } from 'lucide-react';
import { useStore } from '../../store';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';

export function Header() {
  const { user, toggleSidebar, notifications, dismissNotification, wsConnected, logout, alerts } = useStore();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [time, setTime] = useState(new Date());

  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;
  const unread = notifications.length;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="h-14 bg-navy-800 border-b border-navy-500 flex items-center px-4 gap-4 flex-shrink-0 relative z-50">
      {/* Sidebar toggle */}
      <button onClick={toggleSidebar} className="text-gray-500 hover:text-cyber-500 transition-colors">
        <Menu className="w-5 h-5" />
      </button>

      {/* System title */}
      <div className="flex items-center gap-2">
        <Shield className="w-4 h-4 text-cyber-500" />
        <span className="font-mono text-xs text-cyber-500 tracking-widest hidden md:block">
          GENAI DEFENSA ARGENTINA
        </span>
        <span className="text-navy-500">|</span>
        <span className={clsx(
          'font-mono text-xs tracking-wider',
          criticalAlerts > 0 ? 'text-danger-500 animate-pulse' : 'text-tactical-500'
        )}>
          {criticalAlerts > 0 ? `⚠ ${criticalAlerts} ALERTAS CRÍTICAS` : '● OPERACIONAL'}
        </span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Clock */}
      <div className="font-mono text-xs text-gray-400 hidden md:block text-right">
        <div className="text-cyber-500 font-bold">{format(time, 'HH:mm:ss')}</div>
        <div className="text-gray-600">{format(time, 'dd MMM yyyy', { locale: es }).toUpperCase()}</div>
      </div>

      {/* WS status */}
      <div className={clsx('flex items-center gap-1', wsConnected ? 'text-tactical-500' : 'text-danger-500')}>
        {wsConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
        <span className="font-mono text-[10px] hidden md:block">{wsConnected ? 'ENLACE OK' : 'SIN ENLACE'}</span>
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => { setShowNotifs(!showNotifs); setShowUser(false); }}
          className="relative text-gray-500 hover:text-cyber-500 transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 bg-danger-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
        {showNotifs && (
          <div className="absolute right-0 top-8 w-80 bg-navy-700 border border-navy-500 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto animate-fade-in">
            <div className="p-3 border-b border-navy-500 flex justify-between items-center">
              <span className="font-mono text-xs text-gray-400 uppercase tracking-wide">Notificaciones</span>
              <button onClick={() => notifications.forEach(n => dismissNotification(n.id))} className="text-[10px] text-gray-600 hover:text-gray-400 font-mono">LIMPIAR</button>
            </div>
            {notifications.length === 0 ? (
              <p className="p-4 text-gray-600 font-mono text-xs text-center">Sin notificaciones</p>
            ) : notifications.map(n => (
              <div key={n.id} className={clsx(
                'p-3 border-b border-navy-600 flex gap-3 hover:bg-navy-600 cursor-pointer',
                n.type === 'error' && 'border-l-2 border-l-danger-500',
                n.type === 'warning' && 'border-l-2 border-l-caution-500',
                n.type === 'success' && 'border-l-2 border-l-tactical-500',
              )} onClick={() => dismissNotification(n.id)}>
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs text-gray-300 truncate">{n.title}</p>
                  {n.message && <p className="font-mono text-[10px] text-gray-600 mt-0.5 line-clamp-2">{n.message}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User */}
      <div className="relative">
        <button
          onClick={() => { setShowUser(!showUser); setShowNotifs(false); }}
          className="flex items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors"
        >
          <div className="w-7 h-7 bg-cyber-500/20 border border-cyber-500/40 rounded flex items-center justify-center">
            <span className="font-mono text-xs text-cyber-500 font-bold">
              {user?.full_name?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="hidden md:block text-left">
            <div className="font-mono text-xs text-gray-300 leading-none">{user?.rank}</div>
            <div className="font-mono text-[10px] text-cyber-500 leading-none">NHC-{user?.clearance_level}</div>
          </div>
          <ChevronDown className="w-3 h-3" />
        </button>
        {showUser && (
          <div className="absolute right-0 top-9 w-56 bg-navy-700 border border-navy-500 rounded-lg shadow-xl z-50 animate-fade-in">
            <div className="p-3 border-b border-navy-500">
              <p className="font-mono text-xs text-gray-300">{user?.full_name}</p>
              <p className="font-mono text-[10px] text-gray-600">{user?.email}</p>
              <p className="font-mono text-[10px] text-cyber-500 mt-1">{user?.unit}</p>
            </div>
            <button
              onClick={() => { logout(); setShowUser(false); }}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-danger-500 hover:bg-danger-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-mono text-xs uppercase">Cerrar Sesión</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
