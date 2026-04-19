import { useEffect } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
export function useSensors() {
  const updateLocation = useNavigationStore((s) => s.updateLocation);
  const updateHeading = useNavigationStore((s) => s.updateHeading);
  useEffect(() => {
    if (!navigator.geolocation) {
      console.error('Geolocation not supported');
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        updateLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          heading: pos.coords.heading,
          timestamp: pos.timestamp,
        });
      },
      (err) => console.error('GPS Error:', err),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
    );
    const handleOrientation = (e: DeviceOrientationEvent) => {
      // Use webkitCompassHeading for iOS, alpha for others
      const heading = (e as any).webkitCompassHeading || e.alpha;
      if (heading !== null && heading !== undefined) {
        // alpha is 0-360 but counter-clockwise; we usually want clockwise for compass
        const correctedHeading = (e as any).webkitCompassHeading ? heading : (360 - heading);
        updateHeading(correctedHeading);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    // absolute version for better accuracy on some androids
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
    };
  }, [updateLocation, updateHeading]);
}