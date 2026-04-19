import { useEffect, useCallback, useRef } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
// Module-level guard to prevent multiple active instances of heavy sensors
let activeWatchId: number | null = null;
let activeInstanceCount = 0;
export function useSensors() {
  const lastHeadingTime = useRef(0);
  const lastLocationTime = useRef(0);
  const updateHeading = useNavigationStore((s) => s.updateHeading);
  const updateLocation = useNavigationStore((s) => s.updateLocation);
  const setPolicyBlocked = useNavigationStore((s) => s.setPolicyBlocked);
  const setOrientationPermission = useNavigationStore((s) => s.setOrientationPermission);
  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    const now = Date.now();
    // Strictly maintain ~30Hz (approx 33ms) to save CPU/Battery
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
    // Clear existing watch if this specific hook instance is re-triggering
    if (activeWatchId !== null) {
      navigator.geolocation.clearWatch(activeWatchId);
    }
    activeWatchId = navigator.geolocation.watchPosition(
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
        // Error codes: 1: Denied, 2: Unavailable, 3: Timeout
        if (err.code === 1) {
          console.error("GPS Permission Denied");
        } else if (err.code === 3) {
          console.warn("GPS Signal Timeout - maintaining last known position");
          // Don't nullify location on transient timeout to avoid UI flicker
        } else {
          // Terminal error or genuinely unavailable
          updateLocation(null);
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000 // Increased timeout for better stability in poor conditions
      }
    );
  }, [updateLocation, setPolicyBlocked]);
  useEffect(() => {
    activeInstanceCount++;
    // Initial start if this is the first instance or if it was cleared
    if (activeInstanceCount === 1) {
      startTracking();
    }
    // Heartbeat check: restart watch if no updates for 20s
    const heartbeat = setInterval(() => {
      const now = Date.now();
      if (lastLocationTime.current !== 0 && now - lastLocationTime.current > 20000) {
        console.warn("GPS Heartbeat lost - restarting sensor engine");
        startTracking();
      }
    }, 10000);
    const orientationHandler = (e: DeviceOrientationEvent) => handleOrientation(e);
    window.addEventListener('deviceorientation', orientationHandler, true);
    window.addEventListener('deviceorientationabsolute', orientationHandler, true);
    return () => {
      activeInstanceCount--;
      clearInterval(heartbeat);
      // Only completely clear the watch if no other components are using it
      if (activeInstanceCount <= 0 && activeWatchId !== null) {
        navigator.geolocation.clearWatch(activeWatchId);
        activeWatchId = null;
      }
      window.removeEventListener('deviceorientation', orientationHandler, true);
      window.removeEventListener('deviceorientationabsolute', orientationHandler, true);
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
        console.error("Orientation permission error:", error);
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