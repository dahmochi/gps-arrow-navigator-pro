import React from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { MapPin, LocateFixed, Locate, ShieldAlert, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export function HomePage() {
  const latitude = useNavigationStore((s) => s.currentLocation?.latitude);
  const longitude = useNavigationStore((s) => s.currentLocation?.longitude);
  const accuracy = useNavigationStore((s) => s.currentLocation?.accuracy);
  const hasFix = useNavigationStore((s) => s.currentLocation !== null);
  const isPolicyBlocked = useNavigationStore((s) => s.isPolicyBlocked);
  const addDestination = useNavigationStore((s) => s.addDestination);
  const handleSaveLocation = () => {
    if (!hasFix || latitude === undefined || longitude === undefined) {
      toast.error("Waiting for GPS signal...");
      return;
    }
    const now = new Date();
    const name = `Spot ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    addDestination({
      name,
      latitude,
      longitude,
      timestamp: Date.now(),
    });
    toast.success("Location Saved!");
  };
  if (isPolicyBlocked) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <ShieldAlert className="w-16 h-16 text-[#FF8C00] mb-4" />
        <h2 className="text-xl font-bold mb-2 uppercase">Browser Blocked GPS</h2>
        <p className="text-muted-foreground text-sm leading-relaxed mb-6">
          Your browser's permissions policy is blocking location access. Please enable location services in your browser settings and refresh.
        </p>
        <Button 
          variant="outline" 
          className="border-[#FF8C00] text-[#FF8C00]"
          onClick={() => window.location.reload()}
        >
          REFRESH PAGE
        </Button>
      </div>
    );
  }
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 animate-fade-in bg-black">
      <div className="w-full max-w-sm flex flex-col items-center gap-10">
        {/* Status Indicator */}
        <div className="flex flex-col items-center gap-2">
          {hasFix ? (
            <div className="flex items-center gap-2 text-[#00FF00] font-black text-lg tracking-tight">
              <LocateFixed className="w-5 h-5" />
              <span>GPS HAS FIX!</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-destructive font-black text-lg tracking-tight animate-pulse">
              <Locate className="w-5 h-5" />
              <span>ACQUIRING GPS...</span>
            </div>
          )}
          <p className="text-muted-foreground text-xs font-mono">
            Accuracy: {accuracy !== undefined && accuracy !== null ? `${Math.round(accuracy)} m` : '--'}
          </p>
        </div>
        {/* Coordinates Display */}
        <div className="w-full space-y-6">
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] text-center">
            Current location:
          </p>
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center shadow-lg">
              <span className="text-4xl md:text-5xl font-mono font-bold tracking-tighter tabular-nums text-white">
                {latitude ? `${latitude.toFixed(6)}°` : '0.000000°'}
              </span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center shadow-lg">
              <span className="text-4xl md:text-5xl font-mono font-bold tracking-tighter tabular-nums text-white">
                {longitude ? `${longitude.toFixed(6)}°` : '0.000000°'}
              </span>
            </div>
          </div>
        </div>
        {/* Save Button */}
        <Button
          onClick={handleSaveLocation}
          disabled={!hasFix}
          className="w-full h-32 rounded-4xl text-2xl font-black bg-gradient-to-br from-[#FF8C00] to-[#E55A1B] text-black hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(255,140,0,0.3)] flex flex-col items-center justify-center gap-2 border-none group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Save className="w-10 h-10 mb-1" />
          <span dir="rtl" className="tracking-tight">حفظ الموقع الحالي</span>
        </Button>
      </div>
    </div>
  );
}