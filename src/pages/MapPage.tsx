import React, { useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigationStore } from '@/store/useNavigationStore';
import { Button } from '@/components/ui/button';
import { Target, MapPin, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
// Leaflet Icon Polyfill
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
const orangeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
function MapControls({ center }: { center: [number, number] }) {
  const map = useMap();
  const handleRecenter = useCallback(() => {
    map.flyTo(center, 18, { duration: 1.2, easeLinearity: 0.1 });
  }, [map, center]);
  return (
    <div className="absolute bottom-8 right-6 flex flex-col gap-4 z-[1000]">
      <motion.div whileTap={{ scale: 0.9 }}>
        <Button
          onClick={handleRecenter}
          className="w-16 h-16 rounded-3xl bg-[#FF8C00] text-black shadow-[0_15px_30px_rgba(255,140,0,0.4)] hover:bg-[#FF8C00]/90 border-none group"
        >
          <Target className="w-8 h-8 group-hover:rotate-45 transition-transform" />
        </Button>
      </motion.div>
    </div>
  );
}
export function MapPage() {
  const lat = useNavigationStore((s) => s.currentLocation?.latitude);
  const lon = useNavigationStore((s) => s.currentLocation?.longitude);
  const destinations = useNavigationStore((s) => s.destinations);
  const activeId = useNavigationStore((s) => s.activeDestinationId);
  const activeDest = useMemo(() => destinations.find(d => d.id === activeId), [destinations, activeId]);
  if (lat === undefined || lon === undefined) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        >
          <Layers className="w-16 h-16 text-[#FF8C00]/40" />
        </motion.div>
        <h2 className="text-xl font-black uppercase tracking-widest text-white/30 mt-6 italic">Awaiting Satellite...</h2>
      </div>
    );
  }
  const center: [number, number] = [lat, lon];
  const targetPos: [number, number] | null = activeDest ? [activeDest.latitude, activeDest.longitude] : null;
  return (
    <div className="flex-1 relative flex flex-col h-full w-full bg-[#050505]">
      <MapContainer
        center={center}
        zoom={17}
        scrollWheelZoom={true}
        className="flex-1 w-full h-full z-0 grayscale invert brightness-[0.5] contrast-[1.1]"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; OSM'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* Current User Marker (Glow Pulse) */}
        <CircleMarker
          center={center}
          radius={14}
          pathOptions={{ color: '#00FF00', fillColor: '#00FF00', fillOpacity: 0.1, weight: 1, className: 'animate-pulse' }}
        />
        <CircleMarker
          center={center}
          radius={6}
          pathOptions={{ color: '#00FF00', fillColor: '#00FF00', fillOpacity: 1, weight: 2 }}
        />
        {destinations.map((d) => (
          <Marker key={d.id} position={[d.latitude, d.longitude]} icon={orangeIcon}>
            <Popup className="dark-popup">
              <div className="p-1 text-center bg-black/90 text-white rounded">
                <p className="font-black text-[#FF8C00] uppercase tracking-tighter m-0 italic">{d.name}</p>
                <p className="text-[10px] text-gray-400 font-mono mt-1">{d.latitude.toFixed(5)}, {d.longitude.toFixed(5)}</p>
              </div>
            </Popup>
          </Marker>
        ))}
        {targetPos && (
          <Polyline
            positions={[center, targetPos]}
            pathOptions={{ 
              color: '#FF8C00', 
              weight: 3, 
              dashArray: '8, 12', 
              lineCap: 'round', 
              opacity: 0.6 
            }}
          />
        )}
        <MapControls center={center} />
      </MapContainer>
      {/* Persistent Status Overlay */}
      <div className="absolute top-6 left-5 right-5 z-[1000] pointer-events-none">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
        >
          <div className="flex-1 min-w-0">
            <p className="text-[9px] font-black text-[#FF8C00] uppercase tracking-[0.3em] mb-1 italic">Tactical Guidance</p>
            <h3 className="text-sm font-black text-white uppercase italic truncate">
              {activeDest ? `Engaging: ${activeDest.name}` : 'Scanning Environment'}
            </h3>
          </div>
          <div className="bg-white/5 p-2.5 rounded-xl ml-4 pointer-events-auto cursor-pointer active:scale-95 transition-transform">
            <MapPin className="text-[#FF8C00] w-5 h-5 drop-shadow-[0_0_8px_rgba(255,140,0,0.5)]" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}