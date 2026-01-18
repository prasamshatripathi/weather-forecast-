import { useEffect, useState } from 'react';

export default function useMediaQuery(query: string) {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    try {
      mq.addEventListener('change', handler);
    } catch {
      // Safari fallback
      // @ts-ignore
      mq.addListener(handler);
    }
    setMatches(mq.matches);
    return () => {
      try {
        mq.removeEventListener('change', handler);
      } catch {
        // @ts-ignore
        mq.removeListener(handler);
      }
    };
  }, [query]);

  return matches;
}
