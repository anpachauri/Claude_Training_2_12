import React, { useEffect, useState } from 'react';

const PATHS = {
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  warn: '<path d="M12 4 2.5 20h19L12 4z"/><path d="M12 10v4M12 17.2v.1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3z"/>',
  minus: '<path d="M5 12h14"/>',
};

export const Icon = ({ n, style }) => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true" style={style} dangerouslySetInnerHTML={{ __html: PATHS[n] }} />
);
export const BigIcon = ({ n, color }) => <Icon n={n} style={{ color, width: 24, height: 24 }} />;

export const Badge = ({ tone, icon, children }) => (
  <span className={'b ' + tone}>{icon && <Icon n={icon} />}{children}</span>
);

export const img = (k) => `${import.meta.env.BASE_URL}img/${k}.jpg`;
export const Thumb = ({ k, off, sm }) => (
  <img className={'thumb' + (off ? ' off' : '') + (sm ? ' sm' : '')} src={img(k)} alt="" />
);

export function Head({ h1, lede, right }) {
  return (
    <section className="head">
      <div className="head-panel">
        <h1 className="d">{h1}</h1>
        {lede && <p className="lede">{lede}</p>}
      </div>
      {right}
    </section>
  );
}

export const Refresh = ({ onRefresh, button = true }) => (
  <div className="refr">
    <span>Updated 12 seconds ago. Refreshes every 60 seconds.</span>
    {button && <button className="btn sm" onClick={onRefresh}>Refresh now</button>}
  </div>
);

export function Spark({ data, color }) {
  const mx = Math.max(...data), mn = Math.min(...data), w = 80, h = 28;
  const pts = data.map((v, i) => [(i * w / (data.length - 1)).toFixed(1), (h - 4 - (mx === mn ? 0.5 : (v - mn) / (mx - mn)) * (h - 8)).toFixed(1)]);
  const last = pts[pts.length - 1];
  return (
    <svg width="84" height="28" viewBox="-2 0 88 28" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={pts.map((p) => p.join(',')).join(' ')} />
      <circle cx={last[0]} cy={last[1]} r="3" fill={color} />
    </svg>
  );
}

export const fmt = (n) => Number(n).toLocaleString('en-GB');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function nowStr() {
  const d = new Date();
  return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}, ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

/* motion helpers: no matchMedia (tests) or reduced-motion means no animation at all */
export const motionOK = () => typeof window !== 'undefined' && !!window.matchMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function CountUp({ value, decimals = 0, ms = 600, format }) {
  const [v, setV] = useState(() => (motionOK() ? 0 : value));
  useEffect(() => {
    if (!motionOK()) { setV(value); return undefined; }
    let raf, t0;
    const step = () => {
      const now = performance.now();
      if (t0 == null) t0 = now;
      const p = Math.min(1, (now - t0) / ms);
      setV(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format ? format(v) : v.toFixed(decimals)}</>;
}
