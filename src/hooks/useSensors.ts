import { useEffect, useCallback, useRef } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
export function useSensors() {
  const updateLocation = useNavigationStore((s) => s.updateLocation);
  const updateHeading = useNavigationStore((s) => s.updateHeading);
  const setPermission = useNavigationStore((s) => s.setOrientationPermission);
  const setPolicyBlocked = useNavigationStore((s) => s.setPolicyBlocked);
  const updateLocationRef = useRef(updateLocation);
  const updateHeadingRef = useRef(updateHeading);
  const setPolicyBlockedRef = useRef(setPolicyBlocked);
  useEffect(() => {
    updateLocationRef.current = updateLocation;
    updateHeadingRef.current = updateHeading;
    setPolicyBlockedRef.current = setPolicyBlocked;
  }, [updateLocation, updateHeading, setPolicyBlocked]);
  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    let heading: number | null = null;
    // iOS detection
    if ((e as any).webkitCompassHeading !== undefined) {
      heading = (e as any).webkitCompassHeading;
    } 
    // Android / Absolute fallback
    else if (e.alpha !== null) {
      heading = (360 - e.alpha) % 360;
    }
    if (heading !== null) {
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
        setPolicyBlockedRef.current(false);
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
        const msg = err.message.toLowerCase();
        if (msg.includes('permissions policy') || msg.includes('disabled in this document')) {
          setPolicyBlockedRef.current(true);
        }
        console.error(`GPS Error: ${err.code} (${err.message})`);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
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