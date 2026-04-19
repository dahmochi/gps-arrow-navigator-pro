import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  speed: number | null;
  heading: number | null;
  timestamp: number;
}
export interface Destination {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timestamp: number;
}
interface NavigationState {
  currentLocation: Location | null;
  deviceHeading: number | null;
  destinations: Destination[];
  activeDestinationId: string | null;
  // Actions
  updateLocation: (loc: Location) => void;
  updateHeading: (heading: number) => void;
  addDestination: (dest: Omit<Destination, 'id'>) => void;
  deleteDestination: (id: string) => void;
  setActiveDestination: (id: string | null) => void;
}
export const useNavigationStore = create<NavigationState>()(
  persist(
    (set) => ({
      currentLocation: null,
      deviceHeading: null,
      destinations: [],
      activeDestinationId: null,
      updateLocation: (currentLocation) => set({ currentLocation }),
      updateHeading: (deviceHeading) => set({ deviceHeading }),
      addDestination: (dest) => set((state) => {
        const newDest = { ...dest, id: crypto.randomUUID() };
        return { 
          destinations: [newDest, ...state.destinations],
          activeDestinationId: newDest.id 
        };
      }),
      deleteDestination: (id) => set((state) => ({
        destinations: state.destinations.filter((d) => d.id !== id),
        activeDestinationId: state.activeDestinationId === id ? null : state.activeDestinationId
      })),
      setActiveDestination: (activeDestinationId) => set({ activeDestinationId }),
    }),
    {
      name: 'gps-navigator-storage',
      partialize: (state) => ({ destinations: state.destinations }),
    }
  )
);