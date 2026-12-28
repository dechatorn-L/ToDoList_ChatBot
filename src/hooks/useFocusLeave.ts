import React, { useEffect, useRef } from 'react';

/**
 * An onBlur handler that reports when focus has left an element for good.
 *
 * Collapsing on blur moves the page between mouse down and mouse up, so the click
 * that caused the blur misses its target. This waits for that click to land first.
 */
export function useFocusLeave(onLeave: () => void) {
  const latest = useRef(onLeave);
  latest.current = onLeave;
  const isPointerDown = useRef(false);

  useEffect(() => {
    const press = () => (isPointerDown.current = true);
    const release = () => (isPointerDown.current = false);
    window.addEventListener('pointerdown', press, true);
    window.addEventListener('pointerup', release, true);
    window.addEventListener('pointercancel', release, true);
    return () => {
      window.removeEventListener('pointerdown', press, true);
      window.removeEventListener('pointerup', release, true);
      window.removeEventListener('pointercancel', release, true);
    };
  }, []);

  return (e: React.FocusEvent<HTMLElement>) => {
    const node = e.currentTarget;
    if (node.contains(e.relatedTarget)) return;

    // Switching windows blurs too, but leaves the element active: that isn't leaving.
    const settle = () =>
      setTimeout(() => {
        if (!node.contains(document.activeElement)) latest.current();
      });

    if (!isPointerDown.current) {
      settle();
      return;
    }
    // A touch that turns into a scroll ends in pointercancel, not pointerup.
    const waiting = new AbortController();
    const release = () => {
      waiting.abort();
      settle();
    };
    window.addEventListener('pointerup', release, { signal: waiting.signal });
    window.addEventListener('pointercancel', release, { signal: waiting.signal });
  };
}
