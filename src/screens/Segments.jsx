import React, { useState } from 'react';
import css from '../css/segments.css?raw';
import extra from '../css/segments.extra.css?raw';
import { SEGS } from '../data.js';
import { useApp } from '../store.jsx';
import { Icon, fmt, CountUp } from '../ui.jsx';
import { go } from '../route.js';

const ALT = {
  tram: 'A yellow tram on a cobbled Lisbon street',
  santorini: 'White buildings above the sea in Santorini',
  ostuni: 'Whitewashed lane with cafe tables in Ostuni',
  newlyn: 'Fishing harbour at Newlyn in evening light',
};
const SW = { booked: 'var(--c-booked)', intent: 'var(--c-intent)', explorer: 'var(--c-explorer)', lapsed: 'var(--c-lapsed)', new: 'var(--c-new)' };
const DIR = { up: 'up', flat: 'fl', down: 'dn' };

function initialSel() {
  const q = location.hash.split('?')[1] || '';
  const m = /(?:^|&)seg=([^&]+)/.exec(q);
  return m && SEGS.some((s) => s.id === m[1]) ? m[1] : 'intent';
}
const onKey = (fn) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };

export default function Segments() {
  const { filters, setFilters, toast } = useApp();
  const [sel, setSel] = useState(initialSel);
  const [hover, setHover] = useState(null);
  const cur = SEGS.find((s) => s.id === sel);
  const tipId = hover || sel;
  const small = cur.n == null;
  const seeAssignments = () => { setFilters({ ...filters, seg: cur.name }); go('assignments'); };
  const [fresh, setFresh] = useState(false);
  const refresh = () => { setFresh(true); toast('Refreshed just now'); };

  return (
    <>
      <style>{css}</style>
      <style>{extra}</style>
      <section className="head">
        <div>
          <h1 className="d">Destination Explorer is the biggest group at 40%, and High Intent grew 12% this week.</h1>
          <p className="lede">12,480 travellers across four segments. Lapsed is too small to show.</p>
        </div>
        <div className="refr"><span key={fresh ? 'n' : 'o'} className="swap">{fresh ? 'Updated just now.' : 'Updated 12 seconds ago.'} Refreshes every 60 seconds.</span><span className="btn" role="button" tabIndex={0} onClick={refresh} onKeyDown={onKey(refresh)}>Refresh now</span></div>
      </section>

      <div className="pg">
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div><h2 className="d">Travellers by segment</h2><p className="sub">Based on the last 7 days of activity. Click a segment to see its assignments.</p></div>
            <span className="b neu"><Icon n="clock" />Rules last ran 6 minutes ago</span>
          </div>
          <div style={{ marginTop: 'var(--s5)' }} onMouseLeave={() => setHover(null)}>
            <div className="seg head2"><div>Segment</div><div>Share of travellers</div><div style={{ textAlign: 'right' }}>Travellers</div><div>Last 7 days</div><div>Rules last ran</div></div>
            {SEGS.map((s) => (
              <div key={s.id} className={'seg' + (s.id === sel ? ' sel' : '')} role="button" tabIndex={0} aria-pressed={s.id === sel}
                onClick={() => setSel(s.id)} onKeyDown={onKey(() => setSel(s.id))} onMouseEnter={() => setHover(s.id)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}>
                {s.id === tipId && <div className="tip">{s.def}</div>}
                <div className="sn"><span className="sw" style={{ background: SW[s.id] }}></span>{s.name}<Icon n="info" /></div>
                {s.n == null
                  ? <div className="bar"><i className="hatch" style={{ width: s.pct + '%' }}></i></div>
                  : <div className="bar"><i style={{ width: s.pct + '%', background: s.color }}></i></div>}
                {s.n == null
                  ? <div style={{ textAlign: 'right' }}><span className="b neu" style={{ fontSize: 'var(--t-md)' }}>under 20</span></div>
                  : <div className="num" style={{ textAlign: 'right', fontWeight: 600, fontSize: 'var(--t-lg)' }}><CountUp value={s.n} format={(n) => fmt(Math.round(n))} /></div>}
                {s.n == null
                  ? <div className="mut" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--t-sm)' }}><Icon n="lock" style={{ width: 15, height: 15 }} />Trend hidden</div>
                  : (
                    <div className="tr">
                      <svg width="80" height="30" viewBox="0 0 96 28">
                        <polyline pathLength="1" fill="none" stroke={s.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={s.trend.map((y, i) => `${i * 16},${y}`).join(' ')} />
                        <circle cx="96" cy={s.trend[6]} r="3" fill={s.color} />
                      </svg>
                      <span className={'num ' + DIR[s.dir]}>{s.delta}</span>
                    </div>
                  )}
                <div className="mut num">6 minutes ago</div>
              </div>
            ))}
          </div>
        </section>

        <div className="row">
          <section className="card" style={{ flex: 2 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><h2 className="d">Who is in {cur.name}</h2><p className="sub">Shares of the segment. No individual travellers are shown.</p></div>
              <span className="btn pri" role="button" tabIndex={0} onClick={seeAssignments} onKeyDown={onKey(seeAssignments)}>See its assignments</span>
            </div>
            <div className="row" style={{ gap: 'var(--s7)', marginTop: 'var(--s5)' }}>
              {small ? (
                <div className="grp noshow">
                  <Icon n="lock" style={{ color: 'var(--consent)', width: 24, height: 24, flex: 'none' }} />
                  <p className="mut">Fewer than 20 travellers. No breakdown, count or trend is shown.</p>
                </div>
              ) : (
                <>
                  <div className="grp" style={{ flex: 1 }}><h3>Loyalty tier</h3><div className="pills">{cur.tier.map(([k, v]) => <span className="pill" key={k}>{k} <b className="num">{v}%</b></span>)}</div></div>
                  <div className="grp" style={{ flex: 1 }}><h3>Trips in 12 months</h3><div className="pills">{cur.trips.map(([k, v]) => <span className="pill" key={k}>{k} <b className="num">{v}%</b></span>)}</div></div>
                  <div className="grp" style={{ flex: 1.8 }}><h3>Top destinations</h3><div className="dests">{cur.dests.map(([name, v, k]) => (
                    <figure className="dest" key={name}><img src={`${import.meta.env.BASE_URL}img/${k}.jpg`} alt={ALT[k]} /><figcaption><span>{name}</span><b className="num">{v}%</b></figcaption></figure>
                  ))}</div></div>
                </>
              )}
            </div>
          </section>
          <section className="card" style={{ flex: 1 }}>
            <h2 className="d" style={{ display: 'flex', alignItems: 'center', gap: 'var(--s3)' }}><Icon n="lock" style={{ color: 'var(--consent)', width: 24, height: 24 }} />Small groups stay private</h2>
            <p className="mut" style={{ marginTop: 'var(--s3)' }}>A segment with fewer than 20 travellers shows as a hatched bar and "under 20". It has no count, no trend line and no hover figure, for every role.</p>
          </section>
        </div>
      </div>
    </>
  );
}
