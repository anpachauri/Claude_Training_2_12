import React, { useState, useEffect } from 'react';
import css from '../css/assignments.css?raw';
import extra from '../css/assignments.extra.css?raw';
import { CAMPS, CAMP, SEGS } from '../data.js';
import { useApp } from '../store.jsx';
import { Icon, fmt } from '../ui.jsx';
import { go } from '../route.js';

const ALT = {
  tram: 'A yellow tram on a cobbled Lisbon street',
  ostuni: 'Whitewashed lane with cafe tables in Ostuni',
  wing: 'Aeroplane wing at sunset',
  santorini: 'White buildings above the sea in Santorini',
  berck: 'Pastel beach cabins on sand',
  newlyn: 'Fishing harbour at Newlyn in evening light',
  clouds: 'Clouds seen from an aeroplane window',
};

/* hourly bars exactly as drawn on the board (px heights at the Summer Escapes scale) */
const SA = [65.3, 52.2, 43.5, 39.2, 37, 43.5, 67.4, 100.1, 128.4, 143.6, 152.3, 158.8, 150.1, 120.1, 114.5, 118.2, 145.8, 154.5, 150.1, 130.5, 113.1, 100.1, 87, 74];
const SF = [3, 2, 2, 2, 2, 2, 3, 4, 5, 6, 6, 7, 6, 25, 24, 25, 6, 6, 6, 6, 5, 4, 4, 3];
const LAG = (h) => h >= 13 && h <= 15;

/* share of all opportunities per campaign / segment / surface, relative to the board's Summer Escapes view */
const CAMP_SHARE = { summer: 0.46, fruh: 0.27, lisbon: 0.19, loyal: 0.08, autumn: 0.05, '': 1 };
const SEG_SHARE = { 'High Intent': 0.309, Booked: 0.171, 'Destination Explorer': 0.399, Lapsed: 0.05, 'New or Unknown': 0.121 };
const SURF_SHARE = { 'Homepage hero': 0.5, Email: 0.3, 'Post-booking banner': 0.2 };
const BASE = { consent: [121, 52, 17], cap: [84, 32], fb: [411, 328, 243] };

/* the Assignments board lists these variants under Summer Escapes 2027, with these segments and surfaces */
const BOARD = { v1: { camp: 'summer' }, v6: { camp: 'summer', seg: 'Destination Explorer', surface: 'Email' } };
const asBoard = (v) => ({ ...v, ...BOARD[v.id] });

const SURFACES = ['Homepage hero', 'Email', 'Post-booking banner'];
const STATUS_LABEL = { approved: 'Active', expiring: 'Expires in 31 hours', expired: 'Expired 2 Oct', draft: 'Draft', pending: 'Pending review', fallback: 'Fallback', scheduled: 'Scheduled' };
const BADGE = { approved: ['ok', 'check'], expiring: ['warn', 'clock'], expired: ['bad', 'warn'], draft: ['neu', null], pending: ['warn', 'clock'], fallback: ['neu', null], scheduled: ['neu', null] };
const STATUS_ORDER = ['approved', 'expiring', 'expired', 'draft', 'pending', 'fallback', 'scheduled'];

const Chev = () => <svg className="i" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>;

function Select({ label, value, options, open, setOpen, onPick }) {
  const toggle = () => setOpen(open ? null : label);
  return (
    <span className={'sel' + (open ? ' on' : '')} role="button" tabIndex={0} aria-haspopup="listbox" aria-expanded={open}
      onClick={toggle} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'Escape') setOpen(null); }}>
      {label}<Chev />
      {open && (
        <div className="menu" role="listbox" aria-label={label} onClick={(e) => e.stopPropagation()}>
          {options.map(([k, l]) => (
            <button key={k} type="button" role="option" aria-checked={value === k} onClick={() => { onPick(k); setOpen(null); }}>
              <span>{l}</span>{value === k && <Icon n="check" />}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

export default function Assignments() {
  const { filters, setFilters, variants, setSelVariant, toast } = useApp();
  const [open, setOpen] = useState(null);
  const [win24, setWin24] = useState(true);
  const [fresh, setFresh] = useState(false);
  const refresh = () => { setFresh(true); toast('Refreshed just now'); };

  /* testing hook: #/assignments?camp=&seg=High%20Intent&surface=Email&status=draft */
  useEffect(() => {
    const q = location.hash.split('?')[1];
    if (!q) return;
    const p = new URLSearchParams(q), f = {};
    ['camp', 'seg', 'surface', 'status'].forEach((k) => { if (p.has(k)) f[k] = p.get(k); });
    if (Object.keys(f).length) setFilters((o) => ({ ...o, ...f }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => { if (!e.target.closest('.sel')) setOpen(null); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('click', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }, [open]);

  const { camp, seg, surface, status } = filters;
  const setF = (k, v) => setFilters((o) => ({ ...o, [k]: v }));
  const campName = camp ? (CAMP(camp) || {}).name : '';

  /* variants table */
  const rows = variants.map(asBoard).filter((v) =>
    (!camp || v.camp === camp) && (!seg || v.seg === seg) && (!surface || v.surface === surface) && (!status || v.status === status));

  /* tally scales with the filters; the default view reproduces the board exactly */
  let f = (CAMP_SHARE[camp] ?? 1) / CAMP_SHARE.summer;
  if (seg) f *= SEG_SHARE[seg] ?? 1;
  if (surface) f *= SURF_SHARE[surface] ?? 1;
  if (!win24) f *= 7;
  const sc = (a) => a.map((n) => Math.round(n * f));
  const consent = sc(BASE.consent), cap = sc(BASE.cap), fb = sc(BASE.fb);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const total = Math.round(21340 * f);
  const held = [sum(fb), sum(consent), sum(cap)];
  const pers = Math.max(0, total - held[0] - held[1] - held[2]);
  const pct = (n) => (total ? Math.round((n / total) * 1000) / 10 : 0);
  const tally = [
    ['var(--c-assigned)', 'Personalised variant', pers],
    ['var(--c-fallback)', 'Fallback content', held[0]],
    ['var(--c-consent)', 'Held back, consent', held[1]],
    ['var(--c-cap)', 'Held back, frequency cap', held[2]],
    ['var(--rule)', 'No eligible content', 0],
  ];
  const cs = f > 1 ? 1 : f;
  const px = (n) => Math.max(2, Math.round(n * cs * 10) / 10);

  const chips = [];
  if (camp) chips.push([campName, () => setF('camp', '')]);
  if (seg) chips.push([seg, () => setF('seg', '')]);
  if (surface) chips.push([surface, () => setF('surface', '')]);
  if (status) chips.push([STATUS_LABEL[status], () => setF('status', '')]);
  if (win24) chips.push(['Last 24 hours', () => setWin24(false)]);
  else chips.push(['Last 7 days', () => setWin24(true)]);

  const openVariant = (id) => { setSelVariant(id); go('content'); };
  const fmtFb = (v) => {
    if (v.assign === 0 && v.fb == null) return <td className="r mut">Not served</td>;
    if (v.fb == null) return <td className="r mut">Not applicable</td>;
    return <td className="r num" style={v.fb >= 9 ? { color: 'var(--warn)', fontWeight: 600 } : undefined}>{v.fb.toFixed(1)}%</td>;
  };

  return (
    <>
      <style>{css}</style>
      <style>{extra}</style>
      <section className="head">
        <div>
          <h1 className="d">94% of opportunities got a personalised variant. Two variants cannot be served.</h1>
          <p className="lede">One expired on 2 October and one was never approved. Neither was assigned in the last 24 hours.</p>
        </div>
        <div className="refr"><span key={fresh ? 'n' : 'o'} className="swap">{fresh ? 'Updated just now.' : 'Updated 12 seconds ago.'} Refreshes every 60 seconds.</span><span className="btn" role="button" tabIndex={0} onClick={refresh} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); refresh(); } }}>Refresh now</span></div>
      </section>

      <div className="pg">
        <div className="filters">
          <Select label="Campaign" value={camp} open={open === 'Campaign'} setOpen={setOpen} onPick={(k) => setF('camp', k)}
            options={[['', 'All campaigns'], ...CAMPS.map((c) => [c.id, c.name])]} />
          <Select label="Segment" value={seg} open={open === 'Segment'} setOpen={setOpen} onPick={(k) => setF('seg', k)}
            options={[['', 'All segments'], ...SEGS.map((s) => [s.name, s.name])]} />
          <Select label="Surface" value={surface} open={open === 'Surface'} setOpen={setOpen} onPick={(k) => setF('surface', k)}
            options={[['', 'All surfaces'], ...SURFACES.map((s) => [s, s])]} />
          <Select label="Outcome" value={status} open={open === 'Outcome'} setOpen={setOpen} onPick={(k) => setF('status', k)}
            options={[['', 'All outcomes'], ...STATUS_ORDER.map((s) => [s, STATUS_LABEL[s]])]} />
          {chips.map(([l, rm]) => (
            <span className="chip" key={l} role="button" tabIndex={0} aria-label={'Remove filter ' + l} onClick={rm}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rm(); } }}>{l}<Icon n="x" /></span>
          ))}
        </div>

        <div className="row">
          <section className="card" style={{ flex: 1.7 }}>
            <h2 className="d">What happened to each opportunity</h2>
            <p className="sub">{fmt(total)} eligible opportunities in the last {win24 ? '24 hours' : '7 days'}</p>
            <div className="tally">
              {tally.map(([c, k, n]) => (
                <div className="tr" key={k}>
                  <div className="k"><span className="sw" style={{ background: c }}></span>{k}</div>
                  <div className="n num">{fmt(n)}</div>
                  <div className="p num">{pct(n).toFixed(1)}%</div>
                  {n ? <div className="bar"><i style={{ width: pct(n) + '%', background: c }}></i></div> : <div className="bar"></div>}
                </div>
              ))}
            </div>
          </section>
          <section className="card" style={{ flex: 1 }}>
            <h2 className="d">Why they were held back</h2>
            <div className="grp" style={{ marginTop: 'var(--s4)' }}><h3><span className="b con">Consent</span><span className="num">{fmt(held[1])}</span></h3>
              {['Withdrawn for email', 'Never given for email', 'Withdrawn for web personalisation'].map((t, i) => <div className="rk" key={t}><span>{t}</span><b className="num">{fmt(consent[i])}</b></div>)}</div>
            <div className="grp"><h3><span className="b warn">Frequency cap</span><span className="num">{fmt(held[2])}</span></h3>
              {['Already sent 3 messages in 7 days', 'Same variant shown in last 24 hours'].map((t, i) => <div className="rk" key={t}><span>{t}</span><b className="num">{fmt(cap[i])}</b></div>)}</div>
            <div className="grp"><h3><span className="b neu">Fallback used</span><span className="num">{fmt(held[0])}</span></h3>
              {['Traveller not in a segment yet', 'Matching variant expired', 'Segment result older than 15 minutes'].map((t, i) => <div className="rk" key={t}><span>{t}</span><b className="num">{fmt(fb[i])}</b></div>)}</div>
          </section>
        </div>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div><h2 className="d">Assignments per hour</h2><p className="sub">Last 24 hours in UTC</p></div>
            <span className="b warn"><Icon n="clock" />Processing lag from 13:00 to 16:00</span>
          </div>
          <div className="chart">
            {SA.map((a, h) => (
              <div className={'hb' + (LAG(h) ? ' lag' : '')} key={h}>
                <div className="st"><i className="sc" style={{ height: '2px' }}></i><i className="sk" style={{ height: '2px' }}></i><i className="sf" style={{ height: px(SF[h]) + 'px' }}></i><i className="sa" style={{ height: px(a) + 'px' }}></i></div>
                {h % 3 === 0 && <span>{String(h).padStart(2, '0')}</span>}
              </div>
            ))}
          </div>
          <div className="leg">
            <div><s style={{ background: 'var(--c-assigned)' }}></s>Personalised variant</div><div><s style={{ background: 'var(--c-fallback)' }}></s>Fallback</div><div><s style={{ background: 'var(--c-consent)' }}></s>Held back, consent</div><div><s style={{ background: 'var(--c-cap)' }}></s>Held back, frequency cap</div><div><s style={{ background: 'repeating-linear-gradient(135deg,var(--warn-line) 0 3px,var(--surface) 3px 6px)' }}></s>Degraded period</div>
          </div>
        </section>

        <section className="card">
          <h2 className="d">Variants in {campName || 'all campaigns'}</h2>
          <p className="sub">Assignments in the last 24 hours</p>
          <table>
            <thead><tr><th>Variant</th><th>Segment</th><th>Surface</th><th className="r">Assignments</th><th className="r">Fallback rate</th><th>Last approved</th><th>Status</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td className="empty" colSpan={7}>No variants match these filters.</td></tr>}
              {rows.map((v) => {
                const off = v.status === 'expired' || v.status === 'draft';
                const [tone, ic] = BADGE[v.status];
                return (
                  <tr key={v.id} className={'click' + (v.status === 'expired' ? ' exp' : v.status === 'draft' ? ' dra' : '')} tabIndex={0}
                    onClick={() => openVariant(v.id)} onKeyDown={(e) => { if (e.key === 'Enter') openVariant(v.id); }}>
                    <td><div className="cellv"><img className={'thumb' + (off ? ' off' : '')} src={`${import.meta.env.BASE_URL}img/${v.img}.jpg`} alt={ALT[v.img]} />
                      {v.status === 'expired' ? <b style={{ color: 'var(--bad)', textDecoration: 'line-through' }}>{v.name}</b>
                        : v.status === 'draft' ? <b className="mut">{v.name}</b> : <b>{v.name}</b>}</div></td>
                    <td>{v.seg}</td>
                    <td>{v.surface}</td>
                    <td className="r num">{fmt(v.assign)}</td>
                    {fmtFb(v)}
                    <td className={/^\d/.test(v.last) ? 'num' : 'mut'}>{v.last}</td>
                    <td><span className={'b ' + tone}>{ic && <Icon n={ic} />}{STATUS_LABEL[v.status]}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
