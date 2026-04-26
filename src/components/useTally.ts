// Tally hook — eases the displayed value toward `target` over `duration`ms.
// Used for the hero number on Home (700ms easeOutCubic) so a quick-add reads
// as "counting up" instead of snapping.

import { useEffect, useRef, useState } from 'react';

export function useTally(target: number, duration = 700): number {
  const [displayed, setDisplayed] = useState(target);
  const fromRef = useRef(target);
  const startRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (target === displayed) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    fromRef.current = displayed;
    startRef.current = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - startRef.current) / duration);
      const e = 1 - Math.pow(1 - t, 3); // easeOutCubic
      const v = fromRef.current + (target - fromRef.current) * e;
      setDisplayed(t === 1 ? target : v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return displayed;
}
