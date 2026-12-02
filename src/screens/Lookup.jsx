import React, { useState } from 'react';
import { TRAV, ROLES } from '../data.js';
import { useApp } from '../store.jsx';
import { Icon } from '../ui.jsx';
import css from '../css/lookup.css?raw';
import extra from '../css/lookup.extra.css?raw';

const ID_RE = /^TRV-[0-9A-F]{4}-[0-9A-F]{4}$/;
const SAMPLES = ['TRV-7F3A-4471', 'TRV-2B9C-1180', 'TRV-0000-0000'];
const ALT = {
  tram: 'A yellow vintage tram climbing a cobbled street in Lisbon', santorini: 'White buildings above the sea in Santorini',
  newlyn: 'Fishing harbour at Newlyn in evening light', ostuni: 'Whitewashed lane with cafe tables in Ostuni',
  wing: 'Aeroplane wing at sunset', berck: 'Pastel beach cabins on sand',
};
const src = (k) => `${import.meta.env.BASE_URL}img/${k}.jpg`;
const utc = () => { const d = new Date(); return [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()].map((n) => String(n).padStart(2, '0')).join(':') + ' UTC'; };

function Surface({ s, first }) {
  const sel = s.state === 'selected';
  const badge = sel
    ? <span className="b ok"><Icon n="check" />Variant selected</span>
    : s.state === 'held' ? <span className="b con"><Icon n="shield" />Held back, consent</span> : <span className="b neu">Fallback</span>;
  return (
    <div className="surf" style={first ? { marginTop: 'var(--s4)' } : undefined}>
      {sel && first && (
        <div className="ph"><img src={src(s.img)} alt={ALT[s.img]} /><div className="cap"><div className="d" style={{ fontSize: 'var(--t-xl)' }}>{s.variant}</div><div style={{ fontSize: 'var(--t-sm)', color: 'var(--band-mut)' }}>{s.note}</div></div></div>
      )}
      <div className="sh" style={sel && first ? { marginTop: 'var(--s4)' } : undefined}><h3>{s.name}</h3>{badge}</div>
      {s.state === 'held' && <p className="mut">{s.note}</p>}
      {!(sel && first) && s.variant && (
        <div className="cellv" style={{ alignItems: 'flex-start' }}><img className="thumb" src={src(s.img)} alt={ALT[s.img]} /><div><p><b>{s.variant}</b></p><p className="mut">{s.note}</p></div></div>
      )}
      {s.rej.map((x) => (
        <div className="rej" key={x[0]}><img className="thumb off" src={src(x[1])} alt={ALT[x[1]]} /><div><b>{x[0]}</b> {x[2]}</div></div>
      ))}
    </div>
  );
}

export default function Lookup() {
  const { can, role, addLookup } = useApp();
  const q = new URLSearchParams(location.hash.split('?')[1] || '').get('id');
  const start = q && ID_RE.test(q.toUpperCase()) ? q.toUpperCase() : 'TRV-7F3A-4471';
  const [input, setInput] = useState(start);
  const [res, setRes] = useState({ id: start, missing: !TRAV[start], at: TRAV[start] ? TRAV[start].logged : utc() });
  const [err, setErr] = useState('');
  const [all, setAll] = useState(false);

  const run = (raw) => {
    if (!can.lookup) return;
    const id = String(raw).trim().toUpperCase();
    if (!ID_RE.test(id)) { setErr('That is not a traveller ID. Use the pseudonymous format TRV-XXXX-XXXX, for example TRV-7F3A-4471. Names and email addresses are not accepted.'); return; }
    setErr(''); setInput(id); setAll(false);
    setRes({ id, missing: !addLookup(id), at: utc() });
  };

  const T = res.missing ? null : TRAV[res.id];
  let h1, lede;
  if (T) {
    const hero = T.surfaces[0], em = T.surfaces[1];
    h1 = `${res.id} is ${T.seg} and saw "${hero.variant}" on the homepage hero.${em.state === 'held' ? ' Email was held back.' : ''}`;
    lede = (em.state === 'held' ? 'No email consent is on file for this traveller. ' : 'Consent is present on every channel. ') + `The decision was made ${T.ago}.`;
  } else {
    h1 = `${res.id} was not found.`;
    lede = 'The ID may be mistyped, or the traveller may have been removed. Nothing is shown, and the lookup was still logged.';
  }
  const events = T ? (all ? T.events : T.events.slice(0, 5)) : [];
  const dis = !can.lookup;

  return (
    <>
      <style>{css}</style><style>{extra}</style>
      <div className="notice"><Icon n="lock" />Lookups are logged. Use only for campaign QA.<span>This notice stays on screen</span></div>

      <section className="head">
        <div>
          <h1 className="d">{h1}</h1>
          <p className="lede">{lede}</p>
        </div>
      </section>

      <div className="pg">
        <section className="card">
          <h2 className="d">Look up a traveller</h2>
          <form className="row" style={{ alignItems: 'center', marginTop: 'var(--s4)' }} onSubmit={(e) => { e.preventDefault(); run(input); }} noValidate>
            <div className={'inp' + (err ? ' err' : '') + (dis ? ' off' : '')}>
              <Icon n="search" style={{ color: 'var(--muted)' }} />
              <input aria-label="Traveller ID" value={input} disabled={dis} spellCheck={false} autoComplete="off" placeholder="TRV-7F3A-4471"
                onChange={(e) => { setInput(e.target.value); if (err) setErr(''); }} />
            </div>
            <button type="submit" className="btn pri" disabled={dis}>Look up</button>
          </form>
          <p className="sub" style={{ fontSize: 15, marginTop: 'var(--s3)' }}>Pseudonymous IDs only. Names and email addresses are not accepted and are never shown.</p>
          {err && <p className="errmsg" role="alert">{err}</p>}
          {dis && <p className="errmsg" role="status">Your role is {ROLES[role].label}. Only Marketing Managers and Analysts can look up travellers. Switch role from the menu at the top right.</p>}
          <div className="chips"><span className="mut">Sample IDs:</span>{SAMPLES.map((id) => <button key={id} type="button" disabled={dis} onClick={() => run(id)}>{id}</button>)}</div>
        </section>

        {!T && (
          <section className="card">
            <h2 className="d">No traveller with that ID</h2>
            <p className="why">Check the ID and try again. Try TRV-7F3A-4471 or TRV-2B9C-1180.</p>
          </section>
        )}

        {T && (
          <div className="row">
            <div className="col" style={{ flex: 1, minWidth: 0 }}>
              <section className="card">
                <h2 className="d">Segment</h2>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--s4)', marginTop: 'var(--s3)' }}><span className="d" style={{ fontSize: 34, color: 'var(--c-intent-ink)' }}>{T.seg}</span><span className="mut num" style={{ fontSize: 'var(--t-sm)' }}>Evaluated {T.evalAgo}, {T.evalAt}</span></div>
                <p className="why"><b>Why:</b> {T.why}</p>
              </section>
              <section className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}><div><h2 className="d">Evidence</h2><p className="sub">{all ? `All ${T.events.length} events` : `The ${Math.min(5, T.events.length)} most recent events`}, newest first</p></div><span className="mut" style={{ fontSize: 'var(--t-sm)', display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon n="info" style={{ width: 15, height: 15 }} />What do these names mean?</span></div>
                <div style={{ marginTop: 'var(--s3)' }}>
                  {events.map((e, i) => (
                    <div className="ev" key={res.id + i}>
                      <div className={'dot' + (e[3] ? '' : ' m')}>{e[3] ? <svg className="i" viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9" /></svg> : <Icon n="minus" />}</div>
                      <div style={{ flex: 1 }}><b>{e[0]}</b><div className="mut">{e[1]}</div></div><span className="mut num">{e[2]}</span>
                    </div>
                  ))}
                </div>
                {T.events.length > 5 && (
                  <p style={{ marginTop: 'var(--s3)' }}><button type="button" className="lnk" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer events' : `Show all ${T.events.length} events`}</button></p>
                )}
              </section>
            </div>

            <div className="col" style={{ flex: 1.2, minWidth: 0 }}>
              <section className="card">
                <h2 className="d">What this traveller saw</h2>
                {T.surfaces.map((s, i) => <Surface key={res.id + s.name} s={s} first={i === 0} />)}
              </section>
              <section className="card">
                <h2 className="d">Consent by channel</h2>
                <div style={{ marginTop: 'var(--s3)' }}>
                  {T.consent.map((c) => (
                    <div className="chan" key={c[0]}>
                      <Icon n={c[1] ? 'check' : 'shield'} style={{ color: c[1] ? 'var(--ok)' : 'var(--consent)' }} />
                      <b style={{ flex: 1 }}>{c[0]}</b>
                      <span className={'b ' + (c[1] ? 'ok' : 'con')}>{c[1] ? 'Consent present' : 'No consent, blocked'}</span>
                    </div>
                  ))}
                </div>
                <p className="ver">{T.ver} Lookup logged at {res.at}.</p>
              </section>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
