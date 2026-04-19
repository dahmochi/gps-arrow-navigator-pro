import React, { useMemo } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useShallow } from 'zustand/react/shallow';
import { useSensors } from '@/hooks/useSensors';
import { calculateBearing, calculateDistance } from '@/lib/geoUtils';
import { NavigationArrow } from '@/components/NavigationArrow';
import { Button } from '@/components/ui/button';
import { Compass, Radio, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
export function NavigationPage() {
  const { requestOrientationPermission } = useSensors();
  // Zustand store pattern: one primitive per call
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
  const navData = useMemo(() => {
    if (curLat === undefined || curLon === undefined || !activeDestination) {
      return { distance: 0, rotation: 0, isAligned: false, headingDiff: 0, cardinal: 'N' };
    }
    const dist = calculateDistance(curLat, curLon, activeDestination.latitude, activeDestination.longitude);
    const brng = calculateBearing(curLat, curLon, activeDestination.latitude, activeDestination.longitude);
    const rotation = (brng - (deviceHeading ?? 0) + 360) % 360;
    const isAligned = Math.abs(rotation) < 12 || Math.abs(rotation - 360) < 12;
    const headingDiff = rotation > 180 ? rotation - 360 : rotation;
    const headings = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const cardinal = headings[Math.round((deviceHeading ?? 0) / 45) % 8];
    return { distance: dist, rotation, isAligned, headingDiff, cardinal };
  }, [curLat, curLon, activeDestination, deviceHeading]);
  if (!activeDestination) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black">
        <Radio className="w-20 h-20 text-white/10 mb-8 animate-pulse" />
        <h2 className="text-3xl font-black mb-3 uppercase italic tracking-tighter text-white">No Signal Lock</h2>
        <p className="text-white/40 text-sm mb-10 max-w-[220px] uppercase font-mono leading-relaxed">Engagement Required: Select mission target from database.</p>
        <Button asChild className="bg-[#FF8C00] text-black font-black hover:bg-[#FF8C00]/90 px-10 h-14 rounded-2xl shadow-glow">
          <Link to="/destinations">ACCESS DATABASE</Link>
        </Button>
      </div>
    );
  }
  if (permission === 'prompt') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black">
        <div className="relative mb-10">
          <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 3, repeat: Infinity }} className="absolute inset-0 bg-[#FF8C00] blur-3xl rounded-full" />
          <Compass className="w-28 h-28 text-[#FF8C00] relative z-10 drop-shadow-glow" />
        </div>
        <h2 className="text-3xl font-black mb-4 uppercase italic tracking-tighter text-white">Sync Sensors</h2>
        <p className="text-white/40 mb-12 text-sm max-w-[260px] uppercase font-mono">Calibrate orientation modules for precision guidance.</p>
        <Button onClick={requestOrientationPermission} className="w-full max-w-xs h-16 text-xl font-black bg-[#FF8C00] text-black rounded-3xl shadow-[0_15px_40px_rgba(255,140,0,0.4)] border-none hover:scale-105 active:scale-95 transition-all">
          CALIBRATE NOW
        </Button>
      </div>
    );
  }
  return (
    <div className="h-full w-full flex flex-col bg-black overflow-hidden select-none">
      <div className="flex-1 flex flex-col px-6 py-6 overflow-y-auto scrollbar-hide">
        <div className="flex items-center justify-between w-full mb-8 bg-white/[0.03] border border-white/10 rounded-2xl p-5 backdrop-blur-md">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 opacity-60">
               <Activity className="w-3 h-3 text-[#FF8C00]" />
               <p className="text-[#FF8C00] text-[10px] font-black uppercase tracking-[0.3em]">Target Locked</p>
            </div>
            <h2 className="text-2xl font-black truncate text-white uppercase italic tracking-tighter leading-none">
              {activeDestination.name}
            </h2>
          </div>
          <div className="text-right border-l border-white/10 pl-5 ml-4">
            <p className="text-white/30 text-[10px] font-black uppercase tracking-widest mb-1.5">Range</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-black text-[#FF8C00] tabular-nums leading-none">
                {navData.distance >= 1000 ? (navData.distance / 1000).toFixed(2) : Math.round(navData.distance)}
              </span>
              <span className="text-[10px] font-black text-white/40 uppercase tracking-tighter">{navData.distance >= 1000 ? 'km' : 'm'}</span>
            </div>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center relative min-h-[360px]">
          <div className="absolute top-2 z-10 w-full flex justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={navData.isAligned ? 'aligned' : 'searching'}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className={cn(
                  "px-4 py-1 rounded-full font-mono text-[10px] font-black tracking-[0.2em] transition-colors shadow-lg",
                  navData.isAligned ? "text-black bg-[#FF8C00] shadow-[0_0_15px_rgba(255,140,0,0.6)]" : "text-white/40 bg-white/5 border border-white/10"
                )}
              >
                {navData.isAligned ? "TARGET ACQUIRED" : `${Math.abs(Math.round(navData.headingDiff))}° OFF`}
              </motion.div>
            </AnimatePresence>
          </div>
          <NavigationArrow
            rotation={navData.rotation}
            isAligned={navData.isAligned}
            className="scale-110"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 mt-auto pt-6 pb-4">
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#FF8C00]/20" />
            <span className="text-white/30 text-[9px] font-black uppercase tracking-widest mb-2.5 block">Velocity</span>
            <div className="flex items-baseline gap-1.5">
              <span className={cn("text-4xl font-mono font-black tabular-nums leading-none", (curSpeed || 0) < 0.2 ? "text-white/20" : "text-white")}>
                {curSpeed !== null && curSpeed !== undefined ? (curSpeed < 0.2 ? '0.0' : (curSpeed * 3.6).toFixed(1)) : '0.0'}
              </span>
              <span className="text-[10px] font-black text-white/20 uppercase tracking-tighter">km/h</span>
            </div>
          </div>
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1 h-full bg-white/10" />
            <span className="text-white/30 text-[9px] font-black uppercase tracking-widest mb-2.5 block">Bearing</span>
            <div className="flex items-center justify-between">
              <span className="text-4xl font-mono font-black text-white leading-none italic">{navData.cardinal}</span>
              <span className="text-lg font-mono font-bold text-white/20 tabular-nums">{Math.round(deviceHeading ?? 0)}°</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-6 opacity-30 py-4">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", hasGPS ? "bg-[#00FF00] shadow-[0_0_8px_#00FF00]" : "bg-red-500 animate-pulse")} />
            <span className="text-[9px] font-black uppercase tracking-widest italic">GPS-INTEGRITY</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", permission === 'granted' ? "bg-[#00FF00] shadow-[0_0_8px_#00FF00]" : "bg-red-500")} />
            <span className="text-[9px] font-black uppercase tracking-widest italic">MAG-ALIGNED</span>
          </div>
        </div>
      </div>
    </div>
  );
}