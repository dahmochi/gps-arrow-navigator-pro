import { useEffect, useCallback } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
export function useSensors() {
  const updateLocation = useNavigationStore((s) => s.updateLocation);
  const updateHeading = useNavigationStore((s) => s.updateHeading);
  const setPermission = useNavigationStore((s) => s.setOrientationPermission);
  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    // webkitCompassHeading is the most accurate on iOS (True North)
    let heading = (e as any).webkitCompassHeading;
    if (heading === undefined || heading === null) {
      // Fallback for Android/others using 'alpha'
      if (e.alpha !== null) {
        // e.alpha is 0-360 counter-clockwise, compass is clockwise
        heading = (360 - e.alpha) % 360;
      }
    }
    if (heading !== undefined && heading !== null) {
      updateHeading(heading);
    }
  }, [updateHeading]);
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
    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
    };
  }, [updateLocation, handleOrientation]);
  const requestOrientationPermission = async () => {
    const DeviceOrientationEventAny = DeviceOrientationEvent as any;
    if (typeof DeviceOrientationEventAny.requestPermission === 'function') {
      try {
        const response = await DeviceOrientationEventAny.requestPermission();
        if (response === 'granted') {
          setPermission('granted');
          return true;
        } else {
          setPermission('denied');
          return false;
        }
      } catch (error) {
        console.error('Orientation Permission Error:', error);
        setPermission('denied');
        return false;
      }
    } else {
      // Non-iOS devices usually don't need explicit requestPermission calls
      setPermission('granted');
      return true;
    }
  };
  return { requestOrientationPermission };
}