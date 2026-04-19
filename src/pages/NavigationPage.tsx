import React, { useMemo } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useSensors } from '@/hooks/useSensors';
import { calculateBearing, calculateDistance } from '@/lib/geoUtils';
import { NavigationArrow } from '@/components/NavigationArrow';
import { Button } from '@/components/ui/button';
import { Compass, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
export function NavigationPage() {
  const { requestOrientationPermission } = useSensors();
  const curLat = useNavigationStore((s) => s.currentLocation?.latitude);
  const curLon = useNavigationStore((s) => s.currentLocation?.longitude);
  const curSpeed = useNavigationStore((s) => s.currentLocation?.speed);
  const hasGPS = useNavigationStore((s) => s.currentLocation !== null);
  const deviceHeading = useNavigationStore((s) => s.deviceHeading);
  const destinations = useNavigationStore((s) => s.destinations);
  const activeDestinationId = useNavigationStore((s) => s.activeDestinationId);
  const permission = useNavigationStore((s) => s.orientationPermission);
  const activeDestination = useMemo(() =>
    destinations.find(d => d.id === activeDestinationId),
    [destinations, activeDestinationId]
  );
  const { distance, arrowRotation, isAligned, cardinalDir } = useMemo(() => {
    const defaultData = { distance: 0, arrowRotation: 0, isAligned: false, cardinalDir: 'N' };
    // Cardinal Direction calculation
    const headings = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const dirIndex = Math.round((deviceHeading ?? 0) / 45) % 8;
    const dir = headings[dirIndex] || 'N';
    if (curLat === undefined || curLon === undefined || !activeDestination) {
      return { ...defaultData, cardinalDir: dir };
    }
    const dist = calculateDistance(curLat, curLon, activeDestination.latitude, activeDestination.longitude);
    const brng = calculateBearing(curLat, curLon, activeDestination.latitude, activeDestination.longitude);
    const rotation = (brng - (deviceHeading ?? 0) + 360) % 360;
    const isAligned = Math.abs(rotation) < 15 || Math.abs(rotation - 360) < 15;
    return {
      distance: dist,
      arrowRotation: rotation,
      isAligned,
      cardinalDir: dir
    };
  }, [curLat, curLon, activeDestination, deviceHeading]);
  if (!activeDestination) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <Compass className="w-20 h-20 text-muted-foreground mb-6" />
        <h2 className="text-2xl font-black mb-2 uppercase">No Target Set</h2>
        <p className="text-muted-foreground text-sm mb-8">Select a destination from the list to begin navigation.</p>
        <Button asChild className="bg-[#FF8C00] text-black font-black hover:bg-[#FF8C00]/90 px-8 h-12 rounded-xl">
          <Link to="/destinations">GO TO LIST</Link>
        </Button>
      </div>
    );
  }
  if (permission === 'prompt') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <Compass className="w-24 h-24 text-[#FF8C00] mb-8 animate-pulse" />
        <h2 className="text-3xl font-black mb-4 uppercase italic tracking-tighter">Compass Sync</h2>
        <p className="text-muted-foreground mb-10 text-sm max-w-[240px]">Syncing your device motion sensors for accurate direction tracking.</p>
        <Button onClick={requestOrientationPermission} className="w-full max-w-xs h-16 text-lg font-black bg-[#FF8C00] text-black rounded-2xl shadow-glow">
          START SYNC
        </Button>
      </div>
    );
  }
  if (permission === 'denied') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <ShieldAlert className="w-16 h-16 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-4 uppercase">Sensor Access Denied</h2>
        <Button variant="outline" className="border-white/10" onClick={() => window.location.reload()}>RETRY</Button>
      </div>
    );
  }
  return (
    <div className="flex-1 flex flex-col bg-black px-6 py-6 animate-fade-in relative">
      {/* Top Header Section */}
      <div className="flex items-start justify-between w-full mb-4">
        <div className="flex-1 min-w-0 pr-4">
          <p className="text-[#FF8C00] text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">Destination</p>
          <h2 className="text-2xl font-black truncate text-white uppercase italic tracking-tighter">
            {activeDestination.name}
          </h2>
        </div>
        <div className="text-right flex flex-col items-end">
          <p className="text-[#FF8C00] text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">Distance</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-mono font-black text-white tabular-nums">
              {distance >= 1000 ? (distance / 1000).toFixed(3) : Math.round(distance)}
            </span>
            <span className="text-xs font-bold text-muted-foreground uppercase">{distance >= 1000 ? 'km' : 'm'}</span>
          </div>
        </div>
      </div>
      {/* Center Arrow Section */}
      <div className="flex-1 flex items-center justify-center w-full py-4 relative">
        <NavigationArrow 
          rotation={arrowRotation} 
          isAligned={isAligned}
        />
      </div>
      {/* Bottom Metrics Section */}
      <div className="grid grid-cols-2 gap-4 pb-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl shadow-2xl flex flex-col">
          <span className="text-[#FF8C00] text-[10px] font-black uppercase tracking-widest mb-2">Speed</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-mono font-bold text-white tabular-nums">
              {curSpeed !== null && curSpeed !== undefined 
                ? (curSpeed < 1.38 ? '<5' : (curSpeed * 3.6).toFixed(1)) 
                : '0.0'}
            </span>
            <span className="text-xs font-bold text-muted-foreground uppercase">km/h</span>
          </div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl shadow-2xl flex flex-col">
          <span className="text-[#FF8C00] text-[10px] font-black uppercase tracking-widest mb-2">Direction</span>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-mono font-bold text-white uppercase">{cardinalDir}</span>
            <span className="text-xs font-bold text-muted-foreground uppercase">{Math.round(deviceHeading ?? 0)}°</span>
          </div>
        </div>
      </div>
      {/* GPS Integrity Indicator */}
      <div className="flex items-center justify-center gap-2 opacity-60">
        <div className={cn("w-1.5 h-1.5 rounded-full", hasGPS ? "bg-green-500 shadow-[0_0_8px_#22c55e]" : "bg-red-500 animate-pulse")} />
        <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">
          {hasGPS ? "GPS Uplink Stable" : "Lost GPS signal"}
        </span>
      </div>
    </div>
  );
}