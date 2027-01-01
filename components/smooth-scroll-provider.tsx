'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useRef } from 'react';

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      lenisRef.current?.destroy();
      lenisRef.current = reduced.matches
        ? null
        : new Lenis({
            autoRaf: true,
            lerp: 0.1,
            smoothWheel: true,
            syncTouch: false,
            anchors: true,
            stopInertiaOnNavigate: true,
            respectReducedMotion: true,
          });
    };

    sync();
    reduced.addEventListener('change', sync);

    return () => {
      reduced.removeEventListener('change', sync);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
      lenisRef.current.resize();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return <>{children}</>;
}
