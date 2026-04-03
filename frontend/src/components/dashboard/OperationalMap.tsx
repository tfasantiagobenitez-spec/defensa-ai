import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useStore } from '../../store';

// Mapbox token - replace with your own
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || 'pk.eyJ1IjoiZGVmZW5zYS1haSIsImEiOiJjbHMwMDAwMDAwMDAwMDAwMDAwMDAwMDAifQ.placeholder';

// ── MILITARY BASES DATABASE ─────────────────────────────────────────────────

interface MilitaryBase {
  id: string;
  name: string;
  branch: 'ejercito' | 'armada' | 'fuerza_aerea';
  type: string;
  lat: number;
  lng: number;
  description: string;
  status: 'operational' | 'alert' | 'critical';
}

const MILITARY_BASES: MilitaryBase[] = [
  // ── EJÉRCITO ARGENTINO ──────────────────────────────────────
  { id: 'ea-01', name: 'Edificio Libertador (Cmd. Ejército)', branch: 'ejercito', type: 'Comando', lat: -34.5998, lng: -58.3836, description: 'Comando del Ejército Argentino', status: 'operational' },
  { id: 'ea-02', name: 'Campo de Mayo', branch: 'ejercito', type: 'Guarnición', lat: -34.5308, lng: -58.6856, description: 'Guarnición Militar principal. Escuela de Suboficiales, Regimientos y Escuelas de Armas', status: 'operational' },
  { id: 'ea-03', name: 'Brigada Mecanizada II - Paraná', branch: 'ejercito', type: 'Brigada', lat: -31.7319, lng: -60.5237, description: 'Brigada Mecanizada II del Ejército', status: 'operational' },
  { id: 'ea-04', name: 'Brigada Mecanizada III - Curuzú Cuatiá', branch: 'ejercito', type: 'Brigada', lat: -29.7859, lng: -58.0488, description: 'Brigada Mecanizada III', status: 'operational' },
  { id: 'ea-05', name: 'Brigada de Monte V - Corrientes', branch: 'ejercito', type: 'Brigada', lat: -27.4709, lng: -58.8394, description: 'Brigada de Monte V', status: 'operational' },
  { id: 'ea-06', name: 'Brigada de Montaña VIII - Mendoza', branch: 'ejercito', type: 'Brigada', lat: -32.8844, lng: -68.8475, description: 'Brigada de Montaña VIII', status: 'operational' },
  { id: 'ea-07', name: 'Brigada Mecanizada IX - Comodoro Rivadavia', branch: 'ejercito', type: 'Brigada', lat: -45.8600, lng: -67.4800, description: 'Brigada Mecanizada IX Patagónica', status: 'operational' },
  { id: 'ea-08', name: 'Brigada de Montaña VI - Neuquén', branch: 'ejercito', type: 'Brigada', lat: -38.9516, lng: -68.0591, description: 'Brigada de Montaña VI', status: 'operational' },
  { id: 'ea-09', name: 'Brigada Blindada I - Tandil', branch: 'ejercito', type: 'Brigada', lat: -37.3217, lng: -59.1332, description: 'Brigada Blindada I - Tandil', status: 'operational' },
  { id: 'ea-10', name: 'Brigada Aerotransportada IV - Córdoba', branch: 'ejercito', type: 'Brigada', lat: -31.4045, lng: -64.1910, description: 'Brigada Aerotransportada IV y Escuela de Paracaidistas', status: 'operational' },
  { id: 'ea-11', name: 'Brigada de Montaña XI - Ushuaia', branch: 'ejercito', type: 'Brigada', lat: -54.8019, lng: -68.3030, description: 'Brigada de Montaña XI - Territorio Antártico', status: 'operational' },
  { id: 'ea-12', name: 'Batallón de Ingenieros 601 - Batán', branch: 'ejercito', type: 'Batallón', lat: -38.0083, lng: -57.5708, description: 'Batallón de Ingenieros de Combate 601', status: 'operational' },
  { id: 'ea-13', name: 'Arsenal San Lorenzo', branch: 'ejercito', type: 'Arsenal', lat: -32.7470, lng: -60.7341, description: 'Arsenal de guerra y mantenimiento pesado', status: 'operational' },
  { id: 'ea-14', name: 'Regimiento de Infantería 25 - Sarmiento', branch: 'ejercito', type: 'Regimiento', lat: -45.5936, lng: -69.0778, description: 'Regimiento de Infantería 25', status: 'operational' },
  { id: 'ea-15', name: 'Colegio Militar de la Nación - El Palomar', branch: 'ejercito', type: 'Escuela', lat: -34.6089, lng: -58.6072, description: 'Instituto de formación de oficiales del Ejército', status: 'operational' },

  // ── ARMADA ARGENTINA ────────────────────────────────────────
  { id: 'ar-01', name: 'Base Naval Puerto Belgrano', branch: 'armada', type: 'Base Naval', lat: -38.8843, lng: -62.0827, description: 'Principal base naval de la Armada Argentina. Puerto militar más grande del país', status: 'operational' },
  { id: 'ar-02', name: 'Base Naval Mar del Plata', branch: 'armada', type: 'Base Naval', lat: -38.0350, lng: -57.5313, description: 'Base de submarinos y patrulleras. Fuerza de Submarinos', status: 'operational' },
  { id: 'ar-03', name: 'Base Naval Ushuaia', branch: 'armada', type: 'Base Naval', lat: -54.8120, lng: -68.2627, description: 'Base más austral. Apoyo a operaciones antárticas', status: 'operational' },
  { id: 'ar-04', name: 'Edificio Libertad (Cmd. Armada)', branch: 'armada', type: 'Comando', lat: -34.6042, lng: -58.3724, description: 'Comando de la Armada Argentina - Edificio Libertad', status: 'operational' },
  { id: 'ar-05', name: 'Base Aeronaval Cdte. Espora (Bahía Blanca)', branch: 'armada', type: 'Base Aeronaval', lat: -38.7326, lng: -62.1690, description: 'Principal base de la Aviación Naval. Aviones Super Étendard', status: 'critical' },
  { id: 'ar-06', name: 'Base Aeronaval Punta Indio', branch: 'armada', type: 'Base Aeronaval', lat: -35.3583, lng: -57.2875, description: 'Base de Aviación Naval - Helicópteros y patrullaje', status: 'operational' },
  { id: 'ar-07', name: 'Escuela Naval Militar - Río Santiago', branch: 'armada', type: 'Escuela', lat: -34.8514, lng: -57.8900, description: 'Instituto de formación de oficiales navales', status: 'operational' },
  { id: 'ar-08', name: 'Base Naval Zárate', branch: 'armada', type: 'Base Naval', lat: -34.0936, lng: -59.0278, description: 'Prefectura y base fluvial del Río Paraná', status: 'operational' },
  { id: 'ar-09', name: 'Apostadero Naval Buenos Aires', branch: 'armada', type: 'Apostadero', lat: -34.6118, lng: -58.3625, description: 'Apostadero y base logística en Dársena Norte', status: 'operational' },
  { id: 'ar-10', name: 'Base Naval Almirante Zar - Trelew', branch: 'armada', type: 'Base Aeronaval', lat: -43.2100, lng: -65.2700, description: 'Base Aeronaval Almirante Zar - Patagonia', status: 'operational' },

  // ── FUERZA AÉREA ARGENTINA ──────────────────────────────────
  { id: 'fa-01', name: 'Edificio Cóndor (Cmd. Fuerza Aérea)', branch: 'fuerza_aerea', type: 'Comando', lat: -34.6077, lng: -58.3955, description: 'Comando de la Fuerza Aérea Argentina', status: 'operational' },
  { id: 'fa-02', name: 'Base Aérea Militar El Palomar (BAM I)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -34.6098, lng: -58.6126, description: 'BAM I - Grupo Aéreo 1 de Transporte', status: 'operational' },
  { id: 'fa-03', name: 'Base Aérea Militar Paraná (BAM II)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -31.7948, lng: -60.4802, description: 'BAM II Paraná - Escuela de Aviación Militar', status: 'operational' },
  { id: 'fa-04', name: 'Base Aérea Militar Reconquista (BAM III)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -29.2100, lng: -59.6867, description: 'BAM III Reconquista', status: 'operational' },
  { id: 'fa-05', name: 'Base Aérea Militar Mendoza (BAM IV)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -32.8317, lng: -68.7928, description: 'BAM IV - Grupo Aéreo 4 de Caza', status: 'alert' },
  { id: 'fa-06', name: 'Base Aérea Militar Villa Reynolds (BAM V)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -33.7299, lng: -65.3875, description: 'BAM V - Grupo Aéreo 5 de Caza. A-4AR Fightinghawk', status: 'alert' },
  { id: 'fa-07', name: 'Base Aérea Militar Tandil (BAM VII)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -37.2339, lng: -59.2278, description: 'BAM VII - Grupo Aéreo 7 de Caza. Mirage/Pampa', status: 'operational' },
  { id: 'fa-08', name: 'Base Aérea Militar Moreno (BAM Moreno)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -34.6433, lng: -58.7917, description: 'Centro de ensayos y evaluación técnica', status: 'operational' },
  { id: 'fa-09', name: 'Base Aérea Militar Río Gallegos (BAM)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -51.6093, lng: -69.2816, description: 'BAM Río Gallegos - Base más austral continental FAA', status: 'operational' },
  { id: 'fa-10', name: 'Base Aérea Militar Morón (BAM Morón)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -34.6763, lng: -58.6428, description: 'BAM Morón - KC-130 Hercules. Reabastecimiento aéreo', status: 'operational' },
  { id: 'fa-11', name: 'Base Aérea Militar Córdoba (Escuela Aviación)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -31.3169, lng: -64.2082, description: 'Escuela de Aviación Militar y IA-63 Pampa', status: 'operational' },
  { id: 'fa-12', name: 'Base Aérea Militar Resistencia (BAM)', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -27.4498, lng: -59.0560, description: 'BAM Resistencia - Grupo Aéreo 3', status: 'operational' },
  { id: 'fa-13', name: 'Base Aérea Militar Comodoro Rivadavia', branch: 'fuerza_aerea', type: 'Base Aérea', lat: -45.7856, lng: -67.4656, description: 'BAM Comodoro Rivadavia - Patagonia central', status: 'operational' },
  { id: 'fa-14', name: 'Base Marambio (Antártida)', branch: 'fuerza_aerea', type: 'Base Antártica', lat: -64.2382, lng: -56.6307, description: 'Base Antártica Marambio - FAA. Operaciones antárticas todo el año', status: 'operational' },
];

const BRANCH_COLORS: Record<string, string> = {
  ejercito: '#22c55e',
  armada: '#3b82f6',
  fuerza_aerea: '#00d4ff',
};

const BRANCH_LABELS: Record<string, string> = {
  ejercito: 'Ejército Argentino',
  armada: 'Armada Argentina',
  fuerza_aerea: 'Fuerza Aérea Argentina',
};

const STATUS_COLORS: Record<string, string> = {
  operational: '#22c55e',
  alert: '#ffa500',
  critical: '#ff3b30',
};

interface Props {
  onBaseSelect?: (base: MilitaryBase) => void;
}

export default function OperationalMap({ onBaseSelect }: Props) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedBase, setSelectedBase] = useState<MilitaryBase | null>(null);
  const [branchFilter, setBranchFilter] = useState<string[]>(['ejercito', 'armada', 'fuerza_aerea']);
  const { alerts } = useStore();

  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [-64.0, -38.5],
      zoom: 4.2,
      projection: 'mercator',
      attributionControl: false,
    });

    map.current.addControl(new mapboxgl.NavigationControl({ showCompass: true }), 'top-right');
    map.current.addControl(new mapboxgl.ScaleControl({ unit: 'nautical' }), 'bottom-left');

    map.current.on('load', () => {
      setMapLoaded(true);
      addBaseSources();
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  function addBaseSources() {
    if (!map.current) return;
    const m = map.current;

    // GeoJSON source for bases
    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: MILITARY_BASES.map(base => ({
        type: 'Feature',
        properties: {
          id: base.id,
          name: base.name,
          branch: base.branch,
          type: base.type,
          description: base.description,
          status: base.status,
          color: BRANCH_COLORS[base.branch],
          statusColor: STATUS_COLORS[base.status],
        },
        geometry: { type: 'Point', coordinates: [base.lng, base.lat] },
      })),
    };

    m.addSource('military-bases', { type: 'geojson', data: geojson });

    // Glow layer
    m.addLayer({
      id: 'bases-glow',
      type: 'circle',
      source: 'military-bases',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 12, 6, 18, 10, 25],
        'circle-color': ['get', 'statusColor'],
        'circle-opacity': 0.15,
        'circle-blur': 1,
      },
    });

    // Pulse for critical/alert
    m.addLayer({
      id: 'bases-pulse',
      type: 'circle',
      source: 'military-bases',
      filter: ['in', ['get', 'status'], ['literal', ['critical', 'alert']]],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 16, 6, 24, 10, 35],
        'circle-color': ['get', 'statusColor'],
        'circle-opacity': 0.08,
        'circle-blur': 1,
      },
    });

    // Main markers
    m.addLayer({
      id: 'bases-markers',
      type: 'circle',
      source: 'military-bases',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 4, 6, 6, 10, 10],
        'circle-color': ['get', 'color'],
        'circle-stroke-width': 2,
        'circle-stroke-color': ['case',
          ['==', ['get', 'status'], 'critical'], '#ff3b30',
          ['==', ['get', 'status'], 'alert'], '#ffa500',
          'rgba(255,255,255,0.6)'
        ],
      },
    });

    // Labels
    m.addLayer({
      id: 'bases-labels',
      type: 'symbol',
      source: 'military-bases',
      minzoom: 5,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['DIN Pro Medium', 'Arial Unicode MS Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 5, 9, 8, 11, 12, 13],
        'text-offset': [0, 1.5],
        'text-anchor': 'top',
        'text-max-width': 12,
      },
      paint: {
        'text-color': ['get', 'color'],
        'text-halo-color': 'rgba(0,0,0,0.8)',
        'text-halo-width': 1.5,
      },
    });

    // Branch icon labels at low zoom
    m.addLayer({
      id: 'bases-type-labels',
      type: 'symbol',
      source: 'military-bases',
      minzoom: 6,
      layout: {
        'text-field': ['get', 'type'],
        'text-font': ['DIN Pro Regular', 'Arial Unicode MS Regular'],
        'text-size': 8,
        'text-offset': [0, 2.8],
        'text-anchor': 'top',
      },
      paint: {
        'text-color': 'rgba(255,255,255,0.4)',
        'text-halo-color': 'rgba(0,0,0,0.6)',
        'text-halo-width': 1,
      },
    });

    // Click interaction
    m.on('click', 'bases-markers', (e) => {
      if (!e.features?.[0]) return;
      const props = e.features[0].properties;
      if (!props) return;
      const base = MILITARY_BASES.find(b => b.id === props.id);
      if (base) {
        setSelectedBase(base);
        onBaseSelect?.(base);
        m.flyTo({ center: [base.lng, base.lat], zoom: 10, duration: 1500 });
      }
    });

    m.on('mouseenter', 'bases-markers', () => { m.getCanvas().style.cursor = 'pointer'; });
    m.on('mouseleave', 'bases-markers', () => { m.getCanvas().style.cursor = ''; });
  }

  // Filter by branch
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    const filter: mapboxgl.Expression = ['in', ['get', 'branch'], ['literal', branchFilter]];
    ['bases-glow', 'bases-pulse', 'bases-markers', 'bases-labels', 'bases-type-labels'].forEach(id => {
      if (map.current!.getLayer(id)) map.current!.setFilter(id, filter);
    });
  }, [branchFilter, mapLoaded]);

  const toggleBranch = (branch: string) => {
    setBranchFilter(prev =>
      prev.includes(branch) ? prev.filter(b => b !== branch) : [...prev, branch]
    );
  };

  const baseCounts = {
    ejercito: MILITARY_BASES.filter(b => b.branch === 'ejercito').length,
    armada: MILITARY_BASES.filter(b => b.branch === 'armada').length,
    fuerza_aerea: MILITARY_BASES.filter(b => b.branch === 'fuerza_aerea').length,
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden rounded-lg border border-navy-500 bg-navy-800">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-navy-500 flex items-center justify-between z-10 bg-navy-800/95 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-tactical-500 animate-pulse" />
          <h2 className="font-mono text-xs uppercase tracking-widest text-gray-400">
            Vista Táctica Satelital — FFAA Argentina
          </h2>
        </div>
        <div className="flex items-center gap-1">
          {(['ejercito', 'armada', 'fuerza_aerea'] as const).map(branch => (
            <button
              key={branch}
              onClick={() => toggleBranch(branch)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono uppercase border transition-all ${
                branchFilter.includes(branch)
                  ? 'border-current opacity-100'
                  : 'border-gray-700 opacity-40 hover:opacity-60'
              }`}
              style={{ color: BRANCH_COLORS[branch], borderColor: branchFilter.includes(branch) ? BRANCH_COLORS[branch] + '60' : undefined }}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: BRANCH_COLORS[branch] }} />
              {branch === 'ejercito' ? 'Ejército' : branch === 'armada' ? 'Armada' : 'F. Aérea'}
              <span className="text-gray-600">({baseCounts[branch]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div ref={mapContainer} className="flex-1" />

      {/* Overlay stats */}
      <div className="absolute bottom-3 left-3 z-10 bg-navy-900/85 border border-navy-500/50 rounded px-2.5 py-1.5 backdrop-blur">
        <p className="font-mono text-[10px] text-gray-500">
          Bases: {MILITARY_BASES.filter(b => branchFilter.includes(b.branch)).length} / {MILITARY_BASES.length}
        </p>
        <p className="font-mono text-[10px] text-cyber-500">
          {criticalAlerts > 0 ? `⚠ ${criticalAlerts} alertas críticas` : '● Situación normal'}
        </p>
      </div>

      {/* Selected base panel */}
      {selectedBase && (
        <div className="absolute top-14 right-3 z-10 w-72 bg-navy-800/95 border border-navy-500 rounded-lg shadow-xl backdrop-blur animate-slide-in-right">
          <div className="p-3 border-b border-navy-500 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: BRANCH_COLORS[selectedBase.branch] }} />
                <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: BRANCH_COLORS[selectedBase.branch] }}>
                  {BRANCH_LABELS[selectedBase.branch]}
                </span>
              </div>
              <p className="font-mono text-xs text-gray-200 leading-snug">{selectedBase.name}</p>
            </div>
            <button onClick={() => setSelectedBase(null)} className="text-gray-600 hover:text-gray-400 text-lg leading-none">&times;</button>
          </div>
          <div className="p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-gray-600 uppercase w-12">Tipo</span>
              <span className="font-mono text-[11px] text-gray-300">{selectedBase.type}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-gray-600 uppercase w-12">Estado</span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[selectedBase.status] }} />
                <span className="font-mono text-[11px] uppercase tracking-wide" style={{ color: STATUS_COLORS[selectedBase.status] }}>
                  {selectedBase.status === 'operational' ? 'Operacional' : selectedBase.status === 'alert' ? 'Alerta' : 'Crítico'}
                </span>
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono text-[10px] text-gray-600 uppercase w-12 mt-0.5">Info</span>
              <span className="font-mono text-[11px] text-gray-400 leading-relaxed">{selectedBase.description}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-gray-600 uppercase w-12">Coord</span>
              <span className="font-mono text-[10px] text-gray-500">{selectedBase.lat.toFixed(4)}°S {Math.abs(selectedBase.lng).toFixed(4)}°W</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
