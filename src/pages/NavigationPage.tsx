import React, { useMemo } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useShallow } from 'zustand/react/shallow';
import { useSensors } from '@/hooks/useSensors';
import { calculateBearing, calculateDistance } from '@/lib/geoUtils';
import { NavigationArrow } from '@/components/NavigationArrow';
import { Button } from '@/components/ui/button';
import { Compass, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
export function NavigationPage() {
  const { requestOrientationPermission } = useSensors();
  const curLat = useNavigationStore((s) => s.currentLocation?.latitude);
  const curLon = useNavigationStore((s) => s.currentLocation?.longitude);
  const curSpeed = useNavigationStore((s) => s.currentLocation?.speed);
  const hasGPS = useNavigationStore((s) => s.currentLocation !== null);
  const deviceHeading = useNavigationStore((s) => s.deviceHeading);
  const destinations = useNavigationStore(useShallow((s) => s.destinations));
  const activeDestinationId = useNavigationStore((s) => s.activeDestinationId);
  const permission = useNavigationStore((s) => s.orientationPermission);
  const activeDestination = useMemo(() =>
    destinations.find(d => d.id === activeDestinationId),
    [destinations, activeDestinationId]
  );
  const { distance, arrowRotation, isAligned, cardinalDir, headingDiff } = useMemo(() => {
    const defaultData = { distance: 0, arrowRotation: 0, isAligned: false, cardinalDir: 'N', headingDiff: 0 };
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
    let diff = rotation > 180 ? rotation - 360 : rotation;
    return {
      distance: dist,
      arrowRotation: rotation,
      isAligned,
      cardinalDir: dir,
      headingDiff: diff
    };
  }, [curLat, curLon, activeDestination, deviceHeading]);
  if (!activeDestination) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black">
        <Compass className="w-20 h-20 text-muted-foreground/30 mb-6" />
        <h2 className="text-2xl font-black mb-2 uppercase text-white tracking-tighter italic">No Target Locked</h2>
        <p className="text-white/40 text-sm mb-8 max-w-[200px]">Select a stored coordinate from the mission list to engage guidance.</p>
        <Button asChild className="bg-[#FF8C00] text-black font-black hover:bg-[#FF8C00]/90 px-8 h-12 rounded-xl shadow-glow">
          <Link to="/destinations">OPEN DESTINATIONS</Link>
        </Button>
      </div>
    );
  }
  if (permission === 'prompt') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black">
        <div className="relative">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-[#FF8C00] blur-3xl rounded-full"
          />
          <Compass className="w-24 h-24 text-[#FF8C00] mb-8 relative z-10" />
        </div>
        <h2 className="text-3xl font-black mb-4 uppercase italic tracking-tighter text-white">Sensor Sync</h2>
        <p className="text-white/60 mb-10 text-sm max-w-[240px]">Aligning internal motion modules for precise spatial orientation tracking.</p>
        <Button onClick={requestOrientationPermission} className="w-full max-w-xs h-16 text-lg font-black bg-[#FF8C00] text-black rounded-2xl shadow-[0_0_25px_rgba(255,140,0,0.5)] border-none">
          CALIBRATE
        </Button>
      </div>
    );
  }
  return (
    <div className="h-full w-full overflow-y-auto bg-black scrollbar-hide">
      <div className="flex flex-col bg-black px-6 py-6 animate-fade-in relative pb-24">
        {/* Target Info Bar */}
        <div className="flex items-center justify-between w-full mb-6 bg-white/5 border border-white/10 rounded-2xl p-4 shadow-xl">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-1.5 mb-1">
               <MapPin className="w-3 h-3 text-[#FF8C00]" />
               <p className="text-[#FF8C00] text-[9px] font-black uppercase tracking-[0.2em] opacity-80">Mission Target</p>
            </div>
            <h2 className="text-xl font-black truncate text-white uppercase italic tracking-tighter">
              {activeDestination.name}
            </h2>
          </div>
          <div className="text-right flex flex-col items-end border-l border-white/10 pl-4">
            <p className="text-[#FF8C00] text-[9px] font-black uppercase tracking-[0.2em] mb-1 opacity-80">Distance</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-mono font-black text-white tabular-nums">
                {distance >= 1000 ? (distance / 1000).toFixed(2) : Math.round(distance)}
              </span>
              <span className="text-[10px] font-bold text-white/40 uppercase">{distance >= 1000 ? 'km' : 'm'}</span>
            </div>
          </div>
        </div>
        {/* Primary Arrow Visualizer */}
        <div className="flex flex-col items-center justify-center w-full py-4 relative min-h-[320px]">
          <div className="absolute top-0 text-[#FF8C00] font-mono text-xs font-black tracking-widest opacity-60">
             {Math.abs(headingDiff) < 5 ? "LOCKED ON" : `${Math.round(headingDiff)}°`}
          </div>
          <NavigationArrow
            rotation={arrowRotation}
            isAligned={isAligned}
          />
        </div>
        {/* Metrics Dash */}
        <div className="grid grid-cols-2 gap-4 pb-4">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl shadow-2xl">
            <span className="text-[#FF8C00] text-[9px] font-black uppercase tracking-widest mb-2 block opacity-70">Velocity</span>
            <div className="flex items-baseline gap-1">
              <span className={cn("text-3xl font-mono font-bold tabular-nums", (curSpeed || 0) < 0.5 ? "text-white/40" : "text-white")}>
                {curSpeed !== null && curSpeed !== undefined
                  ? (curSpeed < 0.2 ? '0.0' : (curSpeed * 3.6).toFixed(1))
                  : '0.0'}
              </span>
              <span className="text-[10px] font-bold text-white/30 uppercase tracking-tighter">km/h</span>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl shadow-2xl">
            <span className="text-[#FF8C00] text-[9px] font-black uppercase tracking-widest mb-2 block opacity-70">Bearing</span>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-mono font-bold text-white uppercase">{cardinalDir}</span>
              <span className="text-xl font-mono font-bold text-white/40 tabular-nums">{Math.round(deviceHeading ?? 0)}°</span>
            </div>
          </div>
        </div>
        {/* Telemetry Status */}
        <div className="flex items-center justify-center gap-3 opacity-40">
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1.5 h-1.5 rounded-full", hasGPS ? "bg-green-500" : "bg-red-500 animate-pulse")} />
            <span className="text-[9px] font-black uppercase tracking-widest">GPS-{hasGPS ? "LINK" : "LOST"}</span>
          </div>
          <div className="w-1 h-1 bg-white/20 rounded-full" />
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1.5 h-1.5 rounded-full", permission === 'granted' ? "bg-green-500" : "bg-red-500")} />
            <span className="text-[9px] font-black uppercase tracking-widest">MAG-{permission === 'granted' ? "CAL" : "ERR"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}