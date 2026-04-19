import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigationStore } from '@/store/useNavigationStore';
import { Button } from '@/components/ui/button';
import { Target, MapPin } from 'lucide-react';
// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});
const orangeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
function MapRecenter({ coords }: { coords: [number, number] }) {
  const map = useMap();
  React.useEffect(() => {
    map.setView(coords);
  }, [coords, map]);
  return null;
}
export function MapPage() {
  const lat = useNavigationStore((s) => s.currentLocation?.latitude);
  const lon = useNavigationStore((s) => s.currentLocation?.longitude);
  const destinations = useNavigationStore((s) => s.destinations);
  const activeId = useNavigationStore((s) => s.activeDestinationId);
  const activeDest = useMemo(() => 
    destinations.find(d => d.id === activeId),
    [destinations, activeId]
  );
  if (lat === undefined || lon === undefined) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <Target className="w-16 h-16 text-[#FF8C00] animate-pulse mb-4" />
        <h2 className="text-xl font-bold uppercase tracking-widest">Awaiting Location...</h2>
      </div>
    );
  }
  const center: [number, number] = [lat, lon];
  const targetPos: [number, number] | null = activeDest ? [activeDest.latitude, activeDest.longitude] : null;
  return (
    <div className="flex-1 relative flex flex-col h-full w-full">
      <MapContainer
        center={center}
        zoom={16}
        scrollWheelZoom={true}
        className="flex-1 w-full h-full z-0"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="grayscale invert brightness-[0.6]" // Dark mode trick for OSM
        />
        {/* Current Position */}
        <CircleMarker 
          center={center} 
          radius={12} 
          pathOptions={{ color: '#00FF00', fillColor: '#00FF00', fillOpacity: 0.3 }}
        >
          <CircleMarker center={center} radius={5} pathOptions={{ color: '#00FF00', fillColor: '#00FF00', fillOpacity: 1 }} />
        </CircleMarker>
        {/* Saved Destinations */}
        {destinations.map((d) => (
          <Marker 
            key={d.id} 
            position={[d.latitude, d.longitude]} 
            icon={orangeIcon}
          >
            <Popup className="bg-black text-white rounded-xl overflow-hidden">
              <div className="p-2">
                <p className="font-bold text-[#FF8C00]">{d.name}</p>
                <p className="text-xs text-black/60 font-mono">{d.latitude.toFixed(5)}, {d.longitude.toFixed(5)}</p>
              </div>
            </Popup>
          </Marker>
        ))}
        {/* Active Route */}
        {targetPos && (
          <Polyline 
            positions={[center, targetPos]} 
            pathOptions={{ color: '#FF8C00', weight: 4, dashArray: '10, 10' }} 
          />
        )}
        <MapRecenter coords={center} />
      </MapContainer>
      {/* Floating Controls */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-4 z-10">
        <Button 
          onClick={() => {}} // Leaflet handles centering via MapRecenter component update
          size="icon" 
          className="w-14 h-14 rounded-full bg-[#FF8C00] text-black shadow-glow"
        >
          <Target className="w-6 h-6" />
        </Button>
      </div>
      <div className="absolute top-6 left-6 right-6 z-10">
        <div className="bg-black/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-2xl">
          <div>
            <p className="text-[10px] font-black text-[#FF8C00] uppercase tracking-widest">Active Map Mode</p>
            <h3 className="text-sm font-bold text-white uppercase italic">{activeDest ? `Route to: ${activeDest.name}` : 'Scanning Territory'}</h3>
          </div>
          <MapPin className="text-[#FF8C00] w-5 h-5" />
        </div>
      </div>
    </div>
  );
}