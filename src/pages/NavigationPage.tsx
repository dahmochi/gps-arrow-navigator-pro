import React, { useMemo } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useSensors } from '@/hooks/useSensors';
import { calculateBearing, calculateDistance } from '@/lib/geoUtils';
import { NavigationArrow } from '@/components/NavigationArrow';
import { Button } from '@/components/ui/button';
import { Compass, Navigation2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
export function NavigationPage() {
  const { requestOrientationPermission } = useSensors();
  const currentLocation = useNavigationStore((s) => s.currentLocation);
  const deviceHeading = useNavigationStore((s) => s.deviceHeading);
  const destinations = useNavigationStore((s) => s.destinations);
  const activeDestinationId = useNavigationStore((s) => s.activeDestinationId);
  const permission = useNavigationStore((s) => s.orientationPermission);
  const activeDestination = useMemo(() => 
    destinations.find(d => d.id === activeDestinationId),
    [destinations, activeDestinationId]
  );
  // Engine: Real-time math
  const { distance, bearing, arrowRotation, isAligned } = useMemo(() => {
    if (!currentLocation || !activeDestination) {
      return { distance: 0, bearing: 0, arrowRotation: 0, isAligned: false };
    }
    const dist = calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      activeDestination.latitude,
      activeDestination.longitude
    );
    const brng = calculateBearing(
      currentLocation.latitude,
      currentLocation.longitude,
      activeDestination.latitude,
      activeDestination.longitude
    );
    // Arrow needs to point to the target relative to device heading
    // If bearing is 90 (East) and device is facing 0 (North), arrow should be +90
    // If device is facing 90 (East), arrow should be 0.
    const rotation = brng - (deviceHeading ?? 0);
    const normalizedRotation = (rotation + 360) % 360;
    // Aligned if pointing roughly forward (+/- 10 degrees)
    const isAligned = Math.abs(normalizedRotation) < 10 || Math.abs(normalizedRotation - 360) < 10;
    return { 
      distance: dist, 
      bearing: brng, 
      arrowRotation: normalizedRotation,
      isAligned
    };
  }, [currentLocation, activeDestination, deviceHeading]);
  if (!activeDestination) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black animate-fade-in">
        <div className="space-y-6 max-w-md">
          <div className="w-24 h-24 mx-auto rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
            <Compass className="w-12 h-12 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">No Target Selected</h2>
            <p className="text-muted-foreground text-sm">
              You need to select a saved destination to begin navigation.
            </p>
          </div>
          <Button asChild className="bg-[#FF8C00] text-black font-bold hover:bg-[#FF8C00]/90">
            <Link to="/destinations">Go to Destinations</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (permission === 'prompt') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black animate-fade-in">
        <div className="space-y-8 max-w-md">
          <div className="space-y-4">
            <Compass className="w-20 h-20 text-[#FF8C00] mx-auto animate-pulse" />
            <h2 className="text-3xl font-bold">Compass Calibration</h2>
            <p className="text-muted-foreground leading-relaxed">
              To accurately point you toward your destination, we need access to your device's compass sensors.
            </p>
          </div>
          <Button 
            onClick={requestOrientationPermission}
            className="w-full h-16 text-lg font-bold bg-[#FF8C00] text-black hover:scale-105 active:scale-95 transition-all"
          >
            Calibrate Compass
          </Button>
        </div>
      </div>
    );
  }
  if (permission === 'denied') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black animate-fade-in">
        <ShieldAlert className="w-16 h-16 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Sensor Access Denied</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Navigation cannot function without motion sensor permissions. Please reset site settings and try again.
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
      <div className="py-8 md:py-10 lg:py-12 flex flex-col items-center justify-between h-full min-h-[600px]">
        {/* Header: Target Name */}
        <div className="w-full text-center space-y-1">
          <p className="text-[#FF8C00] text-xs font-bold uppercase tracking-widest">Navigating To</p>
          <h1 className="text-3xl font-bold truncate px-4">{activeDestination.name}</h1>
          <div className="flex items-center justify-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", currentLocation ? "bg-green-500" : "bg-red-500 animate-pulse")} />
            <span className="text-2xs text-muted-foreground uppercase font-mono tracking-tighter">
              {currentLocation ? "GPS Active" : "Searching GPS..."}
            </span>
          </div>
        </div>
        {/* Center: The Arrow */}
        <div className="flex-1 flex items-center justify-center w-full">
          <NavigationArrow 
            rotation={arrowRotation} 
            isAligned={isAligned} 
          />
        </div>
        {/* Footer: Metrics */}
        <div className="w-full grid grid-cols-2 gap-4 pb-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center backdrop-blur-sm">
            <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1">Distance</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-mono font-bold tabular-nums">
                {distance >= 1000 ? (distance / 1000).toFixed(2) : Math.round(distance)}
              </span>
              <span className="text-sm font-bold text-muted-foreground">
                {distance >= 1000 ? 'km' : 'm'}
              </span>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center backdrop-blur-sm">
            <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mb-1">Speed</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-mono font-bold tabular-nums">
                {currentLocation?.speed ? (currentLocation.speed * 3.6).toFixed(1) : '0.0'}
              </span>
              <span className="text-sm font-bold text-muted-foreground">km/h</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}