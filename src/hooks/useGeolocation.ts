import { useCallback, useEffect, useRef, useState } from 'react';

export type GpsStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error';

export interface GeoReading {
  latitude: number;
  longitude: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export interface GeolocationState {
  status: GpsStatus;
  reading: GeoReading | null;
  error: string | null;
  start: () => boolean;
  stop: () => void;
}

/**
 * Watches real outdoor GPS position using `navigator.geolocation.watchPosition`.
 * Never substitutes simulated coordinates silently when unavailable or denied.
 */
export function useGeolocation(): GeolocationState {
  const [status, setStatus] = useState<GpsStatus>('idle');
  const [reading, setReading] = useState<GeoReading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setStatus('idle');
    setError(null);
  }, []);

  const start = useCallback((): boolean => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unavailable');
      setError('Geolocation is not supported in this browser or requires a secure context (HTTPS/localhost).');
      return false;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setStatus('requesting');
    setError(null);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setReading({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
          timestamp: pos.timestamp,
        });
        setStatus('active');
        setError(null);
      },
      (geoErr) => {
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setStatus('denied');
          setError('Location permission denied. Switch to Simulation Mode or follow the 2D mini-map.');
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          setStatus('unavailable');
          setError('GPS signal unavailable right now. Move outdoors for stronger reception.');
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setStatus('error');
          setError('Timed out waiting for a GPS fix. Still trying in the background.');
        } else {
          setStatus('error');
          setError(geoErr.message || 'Unable to acquire GPS location.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 15000,
      },
    );

    return true;
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  return { status, reading, error, start, stop };
}
