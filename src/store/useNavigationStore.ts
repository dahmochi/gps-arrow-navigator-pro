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
export type PermissionState = 'prompt' | 'granted' | 'denied';
interface NavigationState {
  currentLocation: Location | null;
  deviceHeading: number | null;
  destinations: Destination[];
  activeDestinationId: string | null;
  orientationPermission: PermissionState;
  isPolicyBlocked: boolean;
  // Actions
  updateLocation: (loc: Location | null) => void;
  updateHeading: (heading: number | null) => void;
  addDestination: (dest: Omit<Destination, 'id'>) => void;
  deleteDestination: (id: string) => void;
  setActiveDestination: (id: string | null) => void;
  setOrientationPermission: (permission: PermissionState) => void;
  setPolicyBlocked: (blocked: boolean) => void;
}
export const useNavigationStore = create<NavigationState>()(
  persist(
    (set) => ({
      currentLocation: null,
      deviceHeading: null,
      destinations: [],
      activeDestinationId: null,
      orientationPermission: 'prompt',
      isPolicyBlocked: false,
      updateLocation: (currentLocation) => set({ currentLocation }),
      updateHeading: (deviceHeading) => set({ deviceHeading }),
      addDestination: (dest) => set((state) => {
        const id = crypto.randomUUID();
        const newDest = { ...dest, id };
        return {
          destinations: [newDest, ...state.destinations],
          activeDestinationId: id
        };
      }),
      deleteDestination: (id) => set((state) => ({
        destinations: state.destinations.filter((d) => d.id !== id),
        activeDestinationId: state.activeDestinationId === id ? null : state.activeDestinationId
      })),
      setActiveDestination: (activeDestinationId) => set({ activeDestinationId }),
      setOrientationPermission: (orientationPermission) => set({ orientationPermission }),
      setPolicyBlocked: (isPolicyBlocked) => set({ isPolicyBlocked }),
    }),
    {
      name: 'gps-navigator-storage-v3',
      partialize: (state) => ({
        destinations: state.destinations,
        orientationPermission: state.orientationPermission
      }),
    }
  )
);