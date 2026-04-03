import { useStore } from '../../store';
import clsx from 'clsx';

// Simplified Argentina SVG path
const ARGENTINA_PATH = "M280,40 L320,38 L340,55 L355,80 L360,110 L350,140 L340,165 L360,190 L370,220 L365,250 L350,280 L330,310 L310,340 L290,370 L270,400 L250,430 L230,460 L210,490 L195,520 L185,550 L175,575 L165,595 L155,610 L150,625 L145,640 L140,655 L135,665 L130,670 L125,665 L115,650 L105,630 L100,610 L98,590 L100,570 L105,548 L110,525 L115,500 L118,475 L115,450 L108,425 L100,400 L95,375 L92,350 L90,325 L92,300 L96,275 L100,250 L104,225 L108,200 L112,175 L116,150 L120,125 L125,100 L132,75 L140,55 L155,42 L175,36 L200,34 L230,35 L255,37 L280,40Z";

interface MissionPin { id: string; x: number; y: number; title: string; status: string; priority: string; }

const DEMO_PINS: MissionPin[] = [
  { id: '1', x: 200, y: 350, title: 'Op. Escudo Sur', status: 'active', priority: 'high' },
  { id: '2', x: 240, y: 200, title: 'Base Córdoba', status: 'active', priority: 'medium' },
  { id: '3', x: 180, y: 480, title: 'Base Aérea Sur', status: 'active', priority: 'critical' },
  { id: '4', x: 260, y: 120, title: 'Zona Norte', status: 'planning', priority: 'low' },
];

export function MapPanel() {
  const { missions, alerts } = useStore();
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  return (
    <div className="card-military h-full flex flex-col relative overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-navy-500 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-2">
          <h2 className="font-mono text-xs uppercase tracking-widest text-gray-400">Vista Táctica – República Argentina</h2>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-tactical-500" /> Activa</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400" /> Planificación</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-danger-500" /> Crítica</span>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative bg-navy-950 overflow-hidden">
        {/* Grid lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00d4ff" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Main SVG map */}
        <svg viewBox="0 0 460 720" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
          {/* Ocean background */}
          <rect width="460" height="720" fill="#070b15" />

          {/* Country fill */}
          <path
            d={ARGENTINA_PATH}
            fill="#0f1629"
            stroke="#1e2d4a"
            strokeWidth="1.5"
            className="drop-shadow-lg"
          />
          {/* Subtle interior detail */}
          <path d={ARGENTINA_PATH} fill="none" stroke="#00d4ff" strokeWidth="0.5" opacity="0.15" />

          {/* Mission/alert pins */}
          {DEMO_PINS.map((pin) => {
            const isAlert = pin.id === '3' && criticalAlerts > 0;
            const color = isAlert ? '#ff3b30' : pin.status === 'active' ? '#00ff88' : pin.status === 'planning' ? '#60a5fa' : '#ffa500';
            return (
              <g key={pin.id}>
                {/* Pulse ring */}
                <circle cx={pin.x} cy={pin.y} r="12" fill="none" stroke={color} strokeWidth="1" opacity="0.3">
                  <animate attributeName="r" values="8;16;8" dur="3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.4;0;0.4" dur="3s" repeatCount="indefinite" />
                </circle>
                {/* Main dot */}
                <circle cx={pin.x} cy={pin.y} r="5" fill={color} opacity="0.9" />
                <circle cx={pin.x} cy={pin.y} r="2.5" fill="white" opacity="0.6" />
                {/* Label */}
                <text x={pin.x + 8} y={pin.y - 8} fill={color} fontSize="8" fontFamily="JetBrains Mono, monospace" opacity="0.8">
                  {pin.title}
                </text>
              </g>
            );
          })}

          {/* Sector Gamma-7 marker */}
          <g>
            <circle cx="310" cy="420" r="20" fill="none" stroke="#ffa500" strokeWidth="1" strokeDasharray="3,3" opacity="0.5" />
            <text x="335" y="415" fill="#ffa500" fontSize="7" fontFamily="JetBrains Mono, monospace" opacity="0.7">Sector Γ-7</text>
          </g>
        </svg>

        {/* Overlay stats */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div className="bg-navy-900/80 border border-navy-500/50 rounded px-2 py-1">
            <p className="font-mono text-[10px] text-gray-600">ZOOM: 1:2,500,000</p>
            <p className="font-mono text-[10px] text-cyber-500">
              Misiones activas: {missions.filter(m => m.status === 'active').length} | Alertas: {alerts.filter(a => a.status === 'active').length}
            </p>
          </div>
          <div className="bg-navy-900/80 border border-navy-500/50 rounded px-2 py-1">
            <p className="font-mono text-[10px] text-gray-600">34°S 64°O // ARG</p>
          </div>
        </div>

        {/* Scanline overlay */}
        <div className="absolute inset-0 scanline pointer-events-none opacity-30" />
      </div>
    </div>
  );
}
