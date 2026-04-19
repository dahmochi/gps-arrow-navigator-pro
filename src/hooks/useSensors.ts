import { useEffect, useCallback, useRef } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
export function useSensors() {
  const lastHeadingTime = useRef(0);
  const lastLocationTime = useRef(0);
  const watchIdRef = useRef<number | null>(null);
  const updateHeading = useNavigationStore((s) => s.updateHeading);
  const updateLocation = useNavigationStore((s) => s.updateLocation);
  const setPolicyBlocked = useNavigationStore((s) => s.setPolicyBlocked);
  const setOrientationPermission = useNavigationStore((s) => s.setOrientationPermission);
  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    const now = Date.now();
    // Strictly maintain 30Hz (approx 33ms) to save CPU/Battery
    if (now - lastHeadingTime.current < 33) return;
    let heading: number | null = null;
    if ((e as any).webkitCompassHeading !== undefined) {
      heading = (e as any).webkitCompassHeading;
    } else if ((e as any).absolute === true && e.alpha !== null) {
      heading = (360 - e.alpha) % 360;
    } else if (e.alpha !== null) {
      heading = (360 - e.alpha) % 360;
    }
    if (heading !== null) {
      updateHeading(heading);
      lastHeadingTime.current = now;
    }
  }, [updateHeading]);
  const startTracking = useCallback(() => {
    if (!navigator.geolocation) return;
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setPolicyBlocked(false);
        lastLocationTime.current = Date.now();
        updateLocation({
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
          setPolicyBlocked(true);
        }
        if (err.code === 3) { // Timeout
          console.warn("GPS Signal Timeout - attempting recovery...");
          updateLocation(null); 
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
      }
    );
  }, [updateLocation, setPolicyBlocked]);
  useEffect(() => {
    startTracking();
    // Heartbeat check: restart watch if no updates for 15s
    const heartbeat = setInterval(() => {
      const now = Date.now();
      if (lastLocationTime.current !== 0 && now - lastLocationTime.current > 15000) {
        console.warn("GPS Heartbeat lost - restarting sensor engine");
        startTracking();
      }
    }, 5000);
    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    return () => {
      clearInterval(heartbeat);
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
    };
  }, [handleOrientation, startTracking]);
  const requestOrientationPermission = async () => {
    const DeviceOrientationEventAny = DeviceOrientationEvent as any;
    if (typeof DeviceOrientationEventAny.requestPermission === 'function') {
      try {
        const response = await DeviceOrientationEventAny.requestPermission();
        setOrientationPermission(response === 'granted' ? 'granted' : 'denied');
        return response === 'granted';
      } catch (error) {
        setOrientationPermission('denied');
        return false;
      }
    } else {
      setOrientationPermission('granted');
      return true;
    }
  };
  return { requestOrientationPermission };
}