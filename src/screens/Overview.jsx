import React, { useEffect } from 'react';
import css from '../css/overview.css?raw';
import lateCss from '../css/overview-late.css?raw';
import extra from '../css/overview.extra.css?raw';
import { useApp } from '../store.jsx';
import { HEALTH, CAMPS } from '../data.js';
import { go } from '../route.js';
import { CountUp } from '../ui.jsx';

const Svg = ({ children, style }) => <svg className="i" viewBox="0 0 24 24" style={style}>{children}</svg>;
const ICON = {
  check: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  warn: <><path d="M12 4 2.5 20h19L12 4z" /><path d="M12 10v4M12 17.2v.1" /></>,
  shield: <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3z" />,
};
const FEED_ICON = { ok: 'check', warn: 'clock', bad: 'clock' };
const ALT_CARD = {
  summer: 'Santorini', fruh: 'Painted beach huts against green pines', lisbon: 'Lisbon tram', loyal: 'Clouds seen from an aeroplane window',
};
const ALT_ROW = {
  summer: 'White buildings above the sea in Santorini', fruh: 'Painted beach huts against green pines',
  lisbon: 'A yellow tram on a cobbled Lisbon street', loyal: 'Clouds seen from an aeroplane window',
};

const onKey = (fn) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };

export default function Overview() {
  const { health, setHealth, paused, setFilters } = useApp();

  // testing hook: #/overview?health=late|delayed|ok
  useEffect(() => {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const h = q.get('health');
    if (h && HEALTH[h] && h !== health) setHealth(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const H = HEALTH[health] || HEALTH.ok;
  const ok = health === 'ok';
  const camps = CAMPS.filter((c) => !c.hidden);
  const open = (c) => { setFilters({ camp: c.id, seg: '', surface: '', status: '' }); go('assignments'); };
  const pauseBtn = (cls) => <button type="button" className={cls} onClick={() => go('pause')}>Pause a campaign</button>;
  const meterColors = ['var(--accent)', ok ? 'var(--rule-2)' : health === 'late' ? 'var(--bad)' : 'var(--warn)', 'var(--consent)', 'var(--warn)'];
  const labels = ['Personalised', 'Fallback content', 'Blocked by consent', 'Held by frequency cap'];

  const campRow = (c, i) => {
    const p = paused[c.id], fb = H.fb[i];
    const tone = fb >= 12 ? 'bad' : 'warn';
    return (
      <div key={c.id} className={'fr crow' + (p ? ' paused' : '')} role="button" tabIndex={0}
        aria-label={'Open ' + c.name + ' in Assignments'}
        style={{ gridTemplateColumns: '1.4fr 1.4fr 1fr 130px' }} onClick={() => open(c)} onKeyDown={onKey(() => open(c))}>
        <div className="t wt"><img className="thumb" src={import.meta.env.BASE_URL + 'img/' + c.img + '.jpg'} alt={ALT_ROW[c.id]} />{c.name}</div>
        <div className="mut">{c.market}</div>
        {p ? <div className="mut">By {p.by}</div>
          : c.live ? <div className="num" style={{ color: tone === 'bad' ? 'var(--bad)' : 'var(--warn)', fontWeight: 600 }}>{fb.toFixed(1)}% fallback</div>
            : <div className="mut">{c.starts}</div>}
        <div>{p ? <span className="b neu">Paused</span>
          : c.live ? <span className={'b ' + tone}>{tone === 'bad' ? 'Needs attention' : 'Watch'}</span>
            : <span className="b neu">Scheduled</span>}</div>
      </div>
    );
  };

  const card = (c) => {
    const p = paused[c.id];
    const sm = { fontSize: 'var(--t-sm)' };
    return (
      <article key={c.id} className={'cc' + (p ? ' paused' : '')} role="button" tabIndex={0}
        aria-label={'Open ' + c.name + ' in Assignments'} onClick={() => open(c)} onKeyDown={onKey(() => open(c))}>
        <div className="im"><img src={import.meta.env.BASE_URL + 'img/' + c.img + '.jpg'} alt={ALT_CARD[c.id] || c.name} /></div>
        <div className="bd">
          <h3>{c.name}</h3>
          <div className="m">{c.live ? `${c.market}, ${c.variants} variants` : c.market}</div>
          <div className="tl">
            {p ? <><span className="b neu">Paused</span><span className="mut" style={sm}>By {p.by}</span></>
              : c.live ? <><span className="b ok">Live</span><span className="mut num" style={sm}>Updated 4 min ago</span></>
                : <><span className="b neu">Scheduled</span><span className="mut" style={sm}>{c.starts}</span></>}
          </div>
        </div>
      </article>
    );
  };

  const feedRows = H.feeds.map(([name, lim, last, tone, label]) => (
    <div className="fr" key={name}>
      <div><div className="t">{name}</div>
        {!ok && tone === 'bad' ? <div className="s over">{lim}</div>
          : !ok && tone === 'warn' ? <div className="s" style={{ color: 'var(--warn)', fontWeight: 600 }}>{lim}</div>
            : <div className="s">{lim}</div>}</div>
      <div className="num">{last}</div>
      <div><span className={'b ' + tone}><Svg>{ICON[FEED_ICON[tone]]}</Svg>{label}</span></div>
    </div>
  ));
  const tally = H.cov.map((v, i) => (
    <div className="ty" key={i}><span>{labels[i]}</span><b style={!ok && i === 1 ? { color: health === 'late' ? 'var(--bad)' : 'var(--warn)' } : undefined}><CountUp value={v} decimals={1} />%</b></div>
  ));
  const meter = (
    <div className="meter">{H.cov.map((v, i) => <i key={i} style={{ width: v + '%', background: meterColors[i] }} />)}</div>
  );
  const head = <div className="fr h"><div>Feed</div><div>Last update</div><div>Status</div></div>;

  return (
    <>
      <style>{css}</style>
      {!ok && <style>{lateCss}</style>}
      <style>{extra}</style>

      {ok ? (
        <section className="hero">
          <img src={import.meta.env.BASE_URL + 'img/santorini.jpg'} alt="White buildings with blue domes above the sea in Santorini" />
          <div className="ov">
            <span className="st"><Svg>{ICON.check}</Svg>{H.status}</span>
            <h1 className="d">{H.h}</h1>
            <p>{H.l}</p>
          </div>
        </section>
      ) : (
        <section className={'alert' + (H.tone === 'warn' ? ' warn' : '')}>
          <div>
            <span className="st"><Svg>{ICON.warn}</Svg>{H.status}</span>
            <h1 className="d">{H.h}</h1>
            <p>{H.l}</p>
          </div>
          {pauseBtn('btn pri')}
        </section>
      )}

      <div className="pg">
        <div className="row">
          <section className="card" style={{ flex: 1.25, minWidth: 0 }}>
            <h2 className="d">Data freshness</h2>
            <p className="sub">{ok ? 'Each feed has a limit. Past it, the status turns amber, then red.' : `As of ${H.asOf}. Each feed has a limit. Past it, the status turns amber, then red.`}</p>
            {ok
              ? <div className="board">{head}{feedRows}</div>
              : <div style={{ marginTop: 'var(--s3)' }}>{head}{feedRows}</div>}
          </section>

          <section className="card" style={{ flex: 1, minWidth: 0 }}>
            <h2 className="d">Who saw what</h2>
            <p className="sub">{H.n} travellers in the last 24 hours</p>
            {meter}
            {ok ? <div className="tally">{tally}</div> : <div style={{ marginTop: 'var(--s3)' }}>{tally}</div>}
          </section>

          {ok ? (
            <section className="card" style={{ flex: 0.8, minWidth: 0 }}>
              <h2 className="d" style={{ display: 'flex', alignItems: 'center', gap: 'var(--s3)' }}>
                <Svg style={{ color: 'var(--consent)', width: 24, height: 24 }}>{ICON.shield}</Svg>Consent
              </h2>
              <p className="sub" style={{ fontSize: 15, marginTop: 'var(--s3)' }}>412 decisions were blocked today because consent was missing. That is the system working as designed.</p>
              <span className="b con" style={{ marginTop: 'var(--s4)' }}>Consent feed on time</span>
            </section>
          ) : (
            <section className="card" style={{ flex: 0.9, minWidth: 0 }}>
              <h2 className="d">What to do</h2>
              <div style={{ marginTop: 'var(--s3)' }}>
                <div className="ln"><Svg style={{ color: health === 'late' ? 'var(--bad)' : 'var(--warn)' }}>{ICON.clock}</Svg><span>{H.todo}</span></div>
                <div className="ln"><Svg style={{ color: 'var(--warn)' }}><rect x="5" y="4" width="14" height="16" rx="2" /><path d="M9 9h6M9 13h6" /></Svg><span>Check the Assignments page for campaigns with high fallback.</span></div>
                <div className="ln"><Svg style={{ color: 'var(--ink-2)' }}><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></Svg><span>If it gets worse, pause the affected campaign.</span></div>
              </div>
            </section>
          )}
        </div>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <h2 className="d">Live campaigns</h2>
              <p className="sub">{ok ? 'Open one to see its segments and variants.' : 'Fallback rate is the share of travellers who saw safe default content instead.'}</p>
            </div>
            {ok ? pauseBtn('btn')
              : <span className="b con"><Svg>{ICON.shield}</Svg>Consent feed on time, 412 blocked</span>}
          </div>
          {ok
            ? <div className="cg" style={{ marginTop: 'var(--s5)' }}>{camps.map(card)}</div>
            : <div style={{ marginTop: 'var(--s3)' }}>{camps.map((c, i) => campRow(c, i))}</div>}
        </section>
      </div>
    </>
  );
}
