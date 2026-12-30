import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported' | 'error';

export interface CameraStreamState {
  status: CameraStatus;
  error: string | null;
  stream: MediaStream | null;
  start: () => Promise<boolean>;
  stop: () => void;
  attachVideo: (el: HTMLVideoElement | null) => void;
}

/**
 * Manages rear-facing mobile camera access via `navigator.mediaDevices.getUserMedia`.
 * Guarantees clean track shutdown on stop/unmount so camera LED/battery never leak.
 */
export function useCameraStream(): CameraStreamState {
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStream(null);
    setStatus('idle');
    setError(null);
  }, []);

  const attachVideo = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current) {
      el.srcObject = streamRef.current;
      el.play().catch(() => {
        /* Autoplay may wait for user interaction on strict mobile browsers */
      });
    }
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported');
      setError('Camera API is unavailable in this browser or requires HTTPS / localhost.');
      return false;
    }

    setStatus('requesting');
    setError(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      // Stop any previous stream before replacing
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setStatus('active');

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch(() => undefined);
      }
      return true;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setStatus('denied');
        setError('Camera permission was denied. You can continue using map-based or simulation guidance.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setStatus('unsupported');
        setError('No rear camera detected on this device. Switching to visual guidance backdrop.');
      } else {
        setStatus('error');
        setError(
          err instanceof Error
            ? `Camera could not start: ${err.message}`
            : 'Unable to access camera feed.',
        );
      }
      return false;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return { status, error, stream, start, stop, attachVideo };
}
