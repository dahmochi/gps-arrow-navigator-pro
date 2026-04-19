import React, { useMemo } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useShallow } from 'zustand/react/shallow';
import { calculateDistance } from '@/lib/geoUtils';
import { Button } from '@/components/ui/button';
import { Trash2, Navigation, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
interface DestinationCardProps {
  id: string;
}
export function DestinationCard({ id }: DestinationCardProps) {
  const destinations = useNavigationStore(useShallow((s) => s.destinations));
  const activeDestinationId = useNavigationStore((s) => s.activeDestinationId);
  const curLat = useNavigationStore((s) => s.currentLocation?.latitude);
  const curLon = useNavigationStore((s) => s.currentLocation?.longitude);
  const setActiveDestination = useNavigationStore((s) => s.setActiveDestination);
  const deleteDestination = useNavigationStore((s) => s.deleteDestination);
  const destination = useMemo(() =>
    destinations.find(d => d.id === id),
    [destinations, id]
  );
  const distance = useMemo(() => {
    if (!destination || curLat === undefined || curLon === undefined) return null;
    return calculateDistance(curLat, curLon, destination.latitude, destination.longitude);
  }, [destination, curLat, curLon]);
  if (!destination) return null;
  const isActive = activeDestinationId === id;
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete "${destination.name}"?`)) {
      deleteDestination(id);
      toast.success("Destination deleted");
    }
  };
  return (
    <div
      className={cn(
        "relative bg-white/5 border rounded-2xl p-4 transition-all duration-300",
        isActive ? "border-[#FF8C00] shadow-[0_0_15px_rgba(255,140,0,0.15)] bg-white/[0.08]" : "border-white/10"
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-1">
          <h3 className={cn("font-bold text-lg leading-tight truncate max-w-[180px]", isActive ? "text-[#FF8C00]" : "text-white")}>
            {destination.name}
          </h3>
          <p className="text-muted-foreground text-xs font-mono tabular-nums">
            {destination.latitude.toFixed(5)}, {destination.longitude.toFixed(5)}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          className="text-muted-foreground hover:text-destructive transition-colors h-8 w-8"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex items-center justify-between mt-6">
        <div className="flex items-baseline gap-1">
          <MapPin className="w-3 h-3 text-[#FF8C00] mr-1" />
          <span className="text-xl font-mono font-bold tabular-nums text-white">
            {distance !== null
              ? (distance >= 1000 ? (distance / 1000).toFixed(2) : Math.round(distance))
              : '--'}
          </span>
          <span className="text-[10px] font-bold text-muted-foreground uppercase">
            {distance !== null && distance >= 1000 ? 'km' : 'm'}
          </span>
        </div>
        <Button
          onClick={() => setActiveDestination(id)}
          disabled={isActive}
          className={cn(
            "rounded-xl font-bold transition-all px-6",
            isActive
              ? "bg-white/10 text-muted-foreground cursor-default border border-white/5"
              : "bg-[#FF8C00] text-black hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,140,0,0.3)]"
          )}
        >
          {isActive ? 'ACTIVE' : 'SELECT'}
          {!isActive && <Navigation className="w-3 h-3 ml-2" />}
        </Button>
      </div>
    </div>
  );
}