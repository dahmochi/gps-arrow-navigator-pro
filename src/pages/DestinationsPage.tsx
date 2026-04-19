import React, { useMemo } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { useShallow } from 'zustand/react/shallow';
import { DestinationCard } from '@/components/DestinationCard';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MapPinOff, Plus } from 'lucide-react';
export function DestinationsPage() {
  const destinations = useNavigationStore(useShallow((s) => s.destinations));
  // Get stable list of IDs for mapping
  const destinationIds = useMemo(() =>
    destinations.map(d => d.id),
    [destinations]
  );
  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12 pb-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Saved Destinations</h2>
            <Button asChild variant="outline" size="sm" className="border-white/10 bg-white/5">
              <Link to="/"><Plus className="w-4 h-4 mr-2" /> New</Link>
            </Button>
          </div>
          {destinationIds.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {destinationIds.map((id) => (
                <DestinationCard key={id} id={id} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white/5 border border-dashed border-white/10 rounded-3xl animate-fade-in">
              <MapPinOff className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">No Destinations Saved</h3>
              <p className="text-muted-foreground text-center max-w-xs mb-8">
                Head over to the home screen to save your current location as a navigation target.
              </p>
              <Button asChild className="bg-[#FF8C00] text-black font-bold hover:scale-105 active:scale-95 transition-all">
                <Link to="/">Go Home</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}