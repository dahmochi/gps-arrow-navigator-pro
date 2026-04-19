import React from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useSensors } from '@/hooks/useSensors';
import { MapPin, GpsFixed, GpsNotFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export function HomePage() {
  useSensors();
  const currentLocation = useNavigationStore((s) => s.currentLocation);
  const addDestination = useNavigationStore((s) => s.addDestination);
  const handleSaveLocation = () => {
    if (!currentLocation) {
      toast.error("Waiting for GPS signal...");
      return;
    }
    const now = new Date();
    const name = `Spot ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
    addDestination({
      name,
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      timestamp: Date.now(),
    });
    toast.success("Location Saved!");
  };
  const hasFix = currentLocation !== null;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 flex flex-col items-center gap-8 animate-fade-in">
        {/* Status indicator */}
        <div className="flex flex-col items-center gap-2">
          {hasFix ? (
            <div className="flex items-center gap-2 text-[#00FF00] font-bold">
              <GpsFixed className="w-6 h-6" />
              <span>GPS FIX ACTIVE</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-destructive font-bold animate-pulse">
              <GpsNotFixed className="w-6 h-6" />
              <span>ACQUIRING GPS...</span>
            </div>
          )}
          <p className="text-muted-foreground text-sm">
            Accuracy: {currentLocation?.accuracy ? `${currentLocation.accuracy.toFixed(1)}m` : '--'}
          </p>
        </div>
        {/* Coordinates Display */}
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-1">
            <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">Latitude</span>
            <span className="text-3xl font-mono tabular-nums">
              {currentLocation?.latitude.toFixed(6) ?? '0.000000'}
            </span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-1">
            <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">Longitude</span>
            <span className="text-3xl font-mono tabular-nums">
              {currentLocation?.longitude.toFixed(6) ?? '0.000000'}
            </span>
          </div>
        </div>
        {/* Big Action Button */}
        <div className="w-full max-w-sm mt-4">
          <Button
            onClick={handleSaveLocation}
            disabled={!hasFix}
            className="w-full h-24 rounded-4xl text-2xl font-bold bg-gradient-to-br from-[#FF8C00] to-[#E55A1B] text-black hover:scale-105 active:scale-95 transition-all shadow-glow flex flex-col gap-1 disabled:opacity-50"
          >
            <MapPin className="w-8 h-8" />
            <span dir="rtl">حفظ الموقع الحالي</span>
          </Button>
        </div>
        <p className="text-muted-foreground text-xs text-center max-w-[250px]">
          Make sure your browser's location services are enabled for maximum accuracy.
        </p>
      </div>
    </div>
  );
}