import { useCallback, useEffect, useRef, useState } from 'react';
import { compensateScreenOrientation, normalizeBearing } from '../utils/geo';

export type OrientationStatus = 'idle' | 'active' | 'denied' | 'unsupported';

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface IOSDeviceOrientationConstructor {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export interface DeviceOrientationState {
  status: OrientationStatus;
  headingDegrees: number | null;
  isAbsolute: boolean;
  needsPermissionPrompt: boolean;
  start: () => Promise<boolean>;
  stop: () => void;
}

function getScreenRotationAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (window.screen?.orientation?.angle !== undefined) {
    return window.screen.orientation.angle;
  }
  const legacy = (window as Window & { orientation?: number }).orientation;
  return typeof legacy === 'number' ? legacy : 0;
}

/**
 * Tracks device compass heading with iOS Safari `requestPermission()` support
 * and screen-rotation compensation (portrait / landscape).
 */
export function useDeviceOrientation(): DeviceOrientationState {
  const [status, setStatus] = useState<OrientationStatus>('idle');
  const [headingDegrees, setHeadingDegrees] = useState<number | null>(null);
  const [isAbsolute, setIsAbsolute] = useState(false);
  const listenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  const needsPermissionPrompt =
    typeof window !== 'undefined' &&
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof (DeviceOrientationEvent as unknown as IOSDeviceOrientationConstructor)
      .requestPermission === 'function';

  const stop = useCallback(() => {
    if (listenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('deviceorientationabsolute', listenerRef.current);
      window.removeEventListener('deviceorientation', listenerRef.current);
      listenerRef.current = null;
    }
    setStatus('idle');
    setHeadingDegrees(null);
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
      setStatus('unsupported');
      return false;
    }

    const ctor = DeviceOrientationEvent as unknown as IOSDeviceOrientationConstructor;
    if (typeof ctor.requestPermission === 'function') {
      try {
        const perm = await ctor.requestPermission();
        if (perm !== 'granted') {
          setStatus('denied');
          return false;
        }
      } catch {
        setStatus('denied');
        return false;
      }
    }

    const handleEvent = (rawEvent: DeviceOrientationEvent) => {
      const event = rawEvent as IOSDeviceOrientationEvent;
      let heading: number | null = null;
      let absolute = false;

      if (typeof event.webkitCompassHeading === 'number' && Number.isFinite(event.webkitCompassHeading)) {
        heading = event.webkitCompassHeading;
        absolute = true;
      } else if (typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
        heading = normalizeBearing(360 - event.alpha);
        absolute = Boolean(event.absolute);
      }

      if (heading !== null) {
        const adjusted = compensateScreenOrientation(heading, getScreenRotationAngle());
        setHeadingDegrees(Math.round(adjusted));
        setIsAbsolute(absolute);
        setStatus('active');
      }
    };

    if (listenerRef.current) {
      window.removeEventListener('deviceorientationabsolute', listenerRef.current);
      window.removeEventListener('deviceorientation', listenerRef.current);
    }

    listenerRef.current = handleEvent;
    window.addEventListener('deviceorientationabsolute', handleEvent, true);
    window.addEventListener('deviceorientation', handleEvent, true);
    setStatus('active');
    return true;
  }, []);

  useEffect(() => {
    return () => {
      if (listenerRef.current && typeof window !== 'undefined') {
        window.removeEventListener('deviceorientationabsolute', listenerRef.current);
        window.removeEventListener('deviceorientation', listenerRef.current);
      }
    };
  }, []);

  return {
    status,
    headingDegrees,
    isAbsolute,
    needsPermissionPrompt,
    start,
    stop,
  };
}
