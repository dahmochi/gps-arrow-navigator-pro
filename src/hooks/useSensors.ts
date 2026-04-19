import { useEffect, useCallback, useRef } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
export function useSensors() {
  const updateLocation = useNavigationStore((s) => s.updateLocation);
  const updateHeading = useNavigationStore((s) => s.updateHeading);
  const setPermission = useNavigationStore((s) => s.setOrientationPermission);
  // Use refs to avoid re-running the main effect when actions change
  const updateLocationRef = useRef(updateLocation);
  const updateHeadingRef = useRef(updateHeading);
  useEffect(() => {
    updateLocationRef.current = updateLocation;
    updateHeadingRef.current = updateHeading;
  }, [updateLocation, updateHeading]);
  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    let heading = (e as any).webkitCompassHeading;
    if (heading === undefined || heading === null) {
      if (e.alpha !== null) {
        heading = (360 - e.alpha) % 360;
      }
    }
    if (heading !== undefined && heading !== null) {
      updateHeadingRef.current(heading);
    }
  }, []);
  useEffect(() => {
    if (!navigator.geolocation) {
      console.warn('Geolocation not supported');
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        updateLocationRef.current({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          heading: pos.coords.heading,
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        const errors = {
          1: 'PERMISSION_DENIED',
          2: 'POSITION_UNAVAILABLE',
          3: 'TIMEOUT',
        };
        const msg = errors[err.code as keyof typeof errors] || 'UNKNOWN_ERROR';
        console.error(`GPS Error: ${msg} (${err.message})`);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
    };
  }, [handleOrientation]);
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
      setPermission('granted');
      return true;
    }
  };
  return { requestOrientationPermission };
}