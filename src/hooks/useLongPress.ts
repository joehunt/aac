import { useRef, type PointerEvent as ReactPointerEvent } from 'react';

// Press-and-hold detector with touch-friendly cancellation: small finger
// jitter (<10px movement) does NOT cancel, and we use pointer capture to keep
// receiving events even if the finger drifts off the button surface. The
// onClick handler should call `consumeIfFired()` first; if it returns true,
// the long-press already fired and the click action should be skipped.
const MOVE_THRESHOLD_PX = 10;

export function useLongPress<T extends HTMLElement>(onLongPress: () => void, delay = 500) {
  const timerRef = useRef<number | null>(null);
  const firedRef = useRef(false);
  const startXY = useRef<{ x: number; y: number } | null>(null);
  const captureTargetRef = useRef<{ el: T; pointerId: number } | null>(null);

  const cancel = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (captureTargetRef.current) {
      try {
        captureTargetRef.current.el.releasePointerCapture(captureTargetRef.current.pointerId);
      } catch {
        // ignore
      }
      captureTargetRef.current = null;
    }
    startXY.current = null;
  };

  const onPointerDown = (e: ReactPointerEvent<T>) => {
    firedRef.current = false;
    cancel();
    startXY.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
      captureTargetRef.current = { el: e.currentTarget, pointerId: e.pointerId };
    } catch {
      // setPointerCapture isn't always available; degrade gracefully
    }
    timerRef.current = window.setTimeout(() => {
      firedRef.current = true;
      onLongPress();
    }, delay);
  };

  const onPointerMove = (e: ReactPointerEvent<T>) => {
    if (!startXY.current) return;
    const dx = e.clientX - startXY.current.x;
    const dy = e.clientY - startXY.current.y;
    if (dx * dx + dy * dy > MOVE_THRESHOLD_PX * MOVE_THRESHOLD_PX) {
      cancel();
    }
  };

  const consumeIfFired = (): boolean => {
    const v = firedRef.current;
    firedRef.current = false;
    cancel();
    return v;
  };

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: cancel,
      onPointerCancel: cancel,
      // Note: we intentionally do NOT cancel on pointer-leave any more — pointer
      // capture keeps events flowing to this element and small jitter that
      // would have leaked across the boundary is now tolerated.
    },
    consumeIfFired,
  };
}
