import React, { useState } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { LocateFixed, Locate, ShieldAlert, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
export function HomePage() {
  const latitude = useNavigationStore((s) => s.currentLocation?.latitude);
  const longitude = useNavigationStore((s) => s.currentLocation?.longitude);
  const accuracy = useNavigationStore((s) => s.currentLocation?.accuracy);
  const hasFix = useNavigationStore((s) => s.currentLocation !== null);
  const isPolicyBlocked = useNavigationStore((s) => s.isPolicyBlocked);
  const addDestination = useNavigationStore((s) => s.addDestination);
  const [saveSuccess, setSaveSuccess] = useState(false);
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
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
    toast.success("Location Securely Stored");
  };
  if (isPolicyBlocked) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-black">
        <ShieldAlert className="w-16 h-16 text-[#FF8C00] mb-4" />
        <h2 className="text-xl font-black mb-2 uppercase text-white">Browser Blocked GPS</h2>
        <p className="text-white/60 text-sm leading-relaxed mb-6 max-w-xs">
          Your browser's permissions policy is blocking location access. Please enable location services in your browser settings and refresh.
        </p>
        <Button
          variant="outline"
          className="border-[#FF8C00] text-[#FF8C00] hover:bg-[#FF8C00]/10 font-black"
          onClick={() => window.location.reload()}
        >
          REFRESH PAGE
        </Button>
      </div>
    );
  }
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 bg-black">
      <div className="w-full max-w-sm flex flex-col items-center gap-10">
        {/* Status Indicator */}
        <div className="flex flex-col items-center gap-2">
          <AnimatePresence mode="wait">
            {hasFix ? (
              <motion.div 
                key="fix"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 text-[#00FF00] font-black text-lg tracking-tight"
              >
                <LocateFixed className="w-5 h-5" />
                <span className="drop-shadow-[0_0_8px_rgba(0,255,0,0.5)]">GPS HAS FIX!</span>
              </motion.div>
            ) : (
              <motion.div 
                key="no-fix"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-destructive font-black text-lg tracking-tight animate-pulse"
              >
                <Locate className="w-5 h-5" />
                <span>ACQUIRING GPS...</span>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="text-white/40 text-xs font-mono uppercase tracking-widest">
            Accuracy: <span className="text-white/80">{accuracy !== undefined && accuracy !== null ? `${Math.round(accuracy)}m` : '--'}</span>
          </p>
        </div>
        {/* Coordinates Display */}
        <div className="w-full space-y-6">
          <p className="text-[#FF8C00] text-[10px] font-black uppercase tracking-[0.3em] text-center opacity-70">
            Current coordinates:
          </p>
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <motion.span 
                animate={hasFix ? { opacity: [1, 0.8, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-4xl md:text-5xl font-mono font-bold tracking-tighter tabular-nums text-white relative z-10"
              >
                {latitude ? `${latitude.toFixed(6)}°` : '0.000000°'}
              </motion.span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <motion.span 
                animate={hasFix ? { opacity: [1, 0.8, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-4xl md:text-5xl font-mono font-bold tracking-tighter tabular-nums text-white relative z-10"
              >
                {longitude ? `${longitude.toFixed(6)}°` : '0.000000°'}
              </motion.span>
            </div>
          </div>
        </div>
        {/* Save Button */}
        <Button
          onClick={handleSaveLocation}
          disabled={!hasFix}
          className="w-full h-32 rounded-4xl text-2xl font-black bg-gradient-to-br from-[#FF8C00] to-[#E55A1B] text-black hover:scale-[1.02] active:scale-95 transition-all shadow-[0_15px_40px_rgba(255,140,0,0.35)] flex flex-col items-center justify-center gap-2 border-none group relative overflow-hidden disabled:opacity-30"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <AnimatePresence mode="wait">
            {saveSuccess ? (
              <motion.div 
                key="success"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                className="flex flex-col items-center"
              >
                <CheckCircle2 className="w-12 h-12" />
                <span className="text-xl mt-1">تم الحفظ</span>
              </motion.div>
            ) : (
              <motion.div 
                key="save"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                className="flex flex-col items-center"
              >
                <Save className="w-10 h-10 mb-1" />
                <span dir="rtl" className="tracking-tight">حفظ الموقع الحالي</span>
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </div>
    </div>
  );
}