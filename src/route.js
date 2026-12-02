import { useEffect, useState } from 'react';

export const go = (r) => { location.hash = '#' + r; };

export function useRoute(valid) {
  const read = () => {
    const r = (location.hash.replace(/^#\/?/, '') || 'overview').split('?')[0];
    return valid.includes(r) ? r : 'overview';
  };
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
