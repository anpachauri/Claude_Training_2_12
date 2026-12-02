import React, { useEffect, useRef, useState } from 'react';
import { CAMPS, ROLES } from '../data.js';
import { useApp } from '../store.jsx';
import { Icon, fmt, img } from '../ui.jsx';
import formCss from '../css/pause.css?raw';
import loggedCss from '../css/pause-logged.css?raw';
import extraCss from '../css/pause.extra.css?raw';

const SAMPLE = 'Consent feed has stopped updating. Pausing until it is fixed.';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const p2 = (n) => String(n).padStart(2, '0');
const fullNow = () => {
  const d = new Date();
  return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())} UTC`;
};
/* testing hooks: #/pause?demo=filled|confirm|logged&health=delayed|late */
const query = () => new URLSearchParams(location.hash.split('?')[1] || '');

const Person = ({ w }) => { const [role, name] = String(w).split(', '); return <>{role}<div className="mut">{name || ''}</div></>; };
const Fx = ({ n, color, title, style, children }) => (
  <div className="fx" style={style}><h3><Icon n={n} style={{ color }} />{title}</h3><ul>{children}</ul></div>
);

function Modal({ camp, reason, onCancel, onConfirm, initialTyped }) {
  const [typed, setTyped] = useState(initialTyped || '');
  const input = useRef();
  const ok = typed === camp.name;
  useEffect(() => {
    input.current && input.current.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const k = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onCancel]);
  return (
    <div className="live-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
        <span className="step">Step 2 of 2</span>
        <h2 className="d" id="mt" style={{ fontSize: 32, lineHeight: 1.15, marginTop: 'var(--s1)' }}>Pause {camp.name}?</h2>
        <div className="mph"><img src={img(camp.img)} alt="" /></div>
        <Fx n="check" color="var(--ok)" title="This happens straight away" style={{ marginTop: 'var(--s5)' }}>
          <li>Personalised content stops for {camp.market}. Travellers see the evergreen fallback.</li>
          <li>Other campaigns keep running.</li>
        </Fx>
        <Fx n="warn" color="var(--bad)" title="This cannot be recalled">
          <li>About {fmt(camp.queued || 0)} emails already queued at the email vendor may still go out.</li>
        </Fx>
        <div className="fx"><span className="flab">Your reason</span><p className="quote">{reason}</p></div>
        <div className="fx" style={{ marginTop: 'var(--s5)' }}>
          <label className="flab" htmlFor="nm">Type the campaign name to confirm</label>
          <div className="inp">
            <input id="nm" ref={input} value={typed} autoComplete="off" spellCheck={false} placeholder="Type the name exactly as shown"
              onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && ok) onConfirm(); }} />
            {ok && <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 600, color: 'var(--ok)' }}><Icon n="check" />Name matches</span>}
          </div>
        </div>
        <p className="mut" style={{ fontSize: 'var(--t-sm)', marginTop: 'var(--s4)' }}>This is logged with your name, the time and your reason. It cannot be edited or deleted.</p>
        <div style={{ display: 'flex', gap: 'var(--s3)', justifyContent: 'flex-end', marginTop: 'var(--s5)' }}>
          <button type="button" className="btn" onClick={onCancel}>Cancel and keep running</button>
          <button type="button" className="btn dng" disabled={!ok} onClick={onConfirm}>Pause {camp.name}</button>
        </div>
      </div>
    </div>
  );
}

function Audit({ stage, highlight, rowsOverride }) {
  const { log, lookups, toast } = useApp();
  const [tab, setTab] = useState('pause');
  const logged = stage === 'logged';
  const rows = rowsOverride || log;
  const exportCsv = () => {
    const data = tab === 'pause'
      ? [['When (UTC)', 'Action', 'Campaign', 'Who', 'Reason'], ...rows.map((e) => [e.when, e.action, e.campaign, e.who, e.reason])]
      : [['When (UTC)', 'Who', 'Traveller ID', 'Result'], ...lookups.map((e) => [e.when, e.who, e.id, e.found ? 'Found' : 'Not found'])];
    const csv = data.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    const fallback = () => {
      try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = tab === 'pause' ? 'pause-and-resume-log.csv' : 'traveller-lookups-log.csv';
        document.body.appendChild(a); a.click(); a.remove(); toast('CSV downloaded');
      } catch (e) { toast('Could not export the CSV here'); }
    };
    try { navigator.clipboard.writeText(csv).then(() => toast('CSV copied to the clipboard'), fallback); } catch (e) { fallback(); }
  };
  const onTabKey = (e, k) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTab(k); } };
  const hiIdx = highlight ? rows.findIndex((e) => e.when === highlight.when && e.campaign === highlight.campaign && e.action === 'Paused') : -1;
  return (
    <section className="card" style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s4)' }}>
        <div className="tab2" role="tablist" aria-label="Audit log">
          {[['pause', 'Pause and resume'], ['look', 'Traveller lookups']].map(([k, l]) => (
            <span key={k} role="tab" tabIndex={0} aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} onKeyDown={(e) => onTabKey(e, k)}>{l}</span>
          ))}
        </div>
        <div className="sp" />
        {!logged && (
          <span className="mut" style={{ fontSize: 'var(--t-sm)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icon n="lock" style={{ width: 15, height: 15 }} />Entries cannot be edited or deleted
          </span>
        )}
        <button type="button" className="btn sm" onClick={exportCsv}><Icon n="dl" style={{ width: 16, height: 16 }} />Export CSV</button>
      </div>
      {tab === 'pause' ? (
        <table>
          <thead><tr><th>When (UTC)</th><th>Action</th><th>Campaign</th><th>Who</th><th>Reason</th></tr></thead>
          <tbody>
            {rows.map((e, i) => {
              const hi = i === hiIdx;
              return (
                <tr key={i + e.when + e.campaign} className={hi ? 'new' : undefined}>
                  <td className="num">{hi ? <b>{e.when}</b> : e.when}</td>
                  <td><span className={'b ' + (e.action === 'Paused' ? 'warn' : 'ok')}>{e.action}</span></td>
                  <td><b>{e.campaign}</b></td>
                  <td><Person w={e.who} /></td>
                  <td>{e.reason}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <table>
          <thead><tr><th>When (UTC)</th><th>Who</th><th>Traveller ID</th><th>Result</th></tr></thead>
          <tbody>
            {lookups.map((e, i) => (
              <tr key={i + e.id + e.when}>
                <td className="num">{e.when}</td>
                <td><Person w={e.who} /></td>
                <td className="num"><b>{e.id}</b></td>
                <td><span className={'b ' + (e.found ? 'ok' : 'warn')}>{e.found ? 'Found' : 'Not found'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mut" style={{ fontSize: 'var(--t-sm)', marginTop: 'var(--s5)' }}>
        {logged ? 'Entries cannot be edited or deleted. Kept for the pilot plus 90 days.' : 'Kept for the pilot plus 90 days. Names show role and display name only, never email addresses.'}
      </p>
    </section>
  );
}

export default function Pause() {
  const { pauseable, paused, can, role, log, pause, resume, setHealth } = useApp();
  const [qs] = useState(query);
  const demo = qs.get('demo');
  const [sel, setSel] = useState('summer');
  const [reason, setReason] = useState(demo ? SAMPLE : '');
  const [modal, setModal] = useState(demo === 'confirm');
  const [logged, setLogged] = useState(demo === 'logged' ? {
    id: 'summer', campaign: 'Summer Escapes 2027', img: 'santorini', queued: 1240, who: 'Marketing Manager, Priya Nair',
    when: '2 Dec, 10:12', full: '2 Dec 2026, 10:12:36 UTC', time: '10:12', reason: SAMPLE, demo: true,
  } : null);
  const cont = useRef();

  useEffect(() => { const h = qs.get('health'); if (h) setHealth(h); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const camp = pauseable.find((c) => c.id === sel) || pauseable[0];
  const text = reason.trim();
  const canContinue = can.pause && !!camp && text.length >= 10;
  const pausedCamps = CAMPS.filter((c) => paused[c.id]);

  const closeModal = () => { setModal(false); setTimeout(() => cont.current && cont.current.focus(), 0); };
  const confirm = () => {
    const r = pause(camp.id, text);
    setModal(false);
    setLogged({ ...r, full: fullNow() });
    window.scrollTo(0, 0);
  };
  const another = () => { setLogged(null); setReason(''); setSel('summer'); };
  const onOptKey = (e, c) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(c.id); }
    const i = pauseable.findIndex((x) => x.id === c.id);
    const n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
    if (n !== null && pauseable[n]) { e.preventDefault(); setSel(pauseable[n].id); e.currentTarget.parentElement.children[n].focus(); }
  };

  if (logged) {
    const name = logged.who.split(', ')[1] || ROLES[role].name;
    const rows = logged.demo && !log.some((e) => e.when === logged.when && e.campaign === logged.campaign && e.action === 'Paused')
      ? [{ when: logged.when, action: 'Paused', campaign: logged.campaign, who: logged.who, reason: logged.reason }, ...log] : log;
    return (
      <>
        <style>{loggedCss}</style><style>{extraCss}</style>
        <section className="head">
          <div>
            <h1 className="d">{logged.campaign} is paused, and the pause is logged.</h1>
            <p className="lede">It took effect at {logged.time} UTC. The overview banner updates within a minute.</p>
          </div>
          <div className="refr"><span>Updated 3 seconds ago. Refreshes every 60 seconds.</span></div>
        </section>
        <div className="pg">
          <div style={{ width: 560, flex: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--s5)' }}>
            <section className="card">
              <h2 className="d">The log entry you just created</h2>
              <div style={{ marginTop: 'var(--s4)' }}>
                <div className="kv"><span>Action</span><span className="b warn pop-in">Paused</span></div>
                <div className="kv"><span>Campaign</span><span className="cellv"><img className="thumb" src={img(logged.img)} alt="" /><b>{logged.campaign}</b></span></div>
                <div className="kv"><span>By</span><b>{logged.who}</b></div>
                <div className="kv"><span>When</span><b className="num">{logged.full}</b></div>
                <div className="kv"><span>Reason</span><b style={{ textAlign: 'right', maxWidth: 300 }}>{logged.reason}</b></div>
              </div>
              <div className="callout"><Icon n="warn" /><span>About {fmt(logged.queued || 0)} emails already queued at the email vendor may still go out.</span></div>
            </section>
            <section className="card">
              <h2 className="d">What the overview will show</h2>
              <div className="pb">
                <Icon n="pause" /><img className="thumb off" src={img(logged.img)} alt="" />
                <div style={{ flex: 1, color: 'var(--ink)' }}><b>{logged.campaign} is paused</b><div style={{ fontSize: 'var(--t-sm)', color: 'var(--ink-2)' }}>By {name} at {logged.time} UTC. {logged.reason.split(/(?<=[.!?])\s/)[0]}</div></div>
                <button type="button" className="btn sm" disabled={!can.pause} onClick={() => { resume(logged.id); another(); }}>Resume</button>
              </div>
              <p className="mut" style={{ fontSize: 'var(--t-sm)', marginTop: 'var(--s3)' }}>Only Marketing Managers see the Resume button.</p>
              <div style={{ marginTop: 'var(--s4)' }}><button type="button" className="btn" onClick={another}>Pause another campaign</button></div>
            </section>
          </div>
          <Audit stage="logged" highlight={logged} rowsOverride={rows} />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{formCss}</style><style>{extraCss}</style>
      <section className="head">
        <div>
          <h1 className="d">Pick a campaign, say why, then confirm. Nothing pauses until the second step.</h1>
          <p className="lede">Every pause and resume is written to a log nobody can edit.</p>
        </div>
        <div className="refr"><span>Updated 12 seconds ago. Refreshes every 60 seconds.</span></div>
      </section>

      <div className="pg">
        <section className="card" style={{ width: 560, flex: 'none' }}>
          <span className="step">Step 1 of 2</span>
          <h2 className="d" style={{ marginTop: 'var(--s1)' }}>Choose a campaign</h2>
          <div style={{ marginTop: 'var(--s4)' }} role="radiogroup" aria-label="Campaign">
            {pauseable.map((c) => (
              <div key={c.id} className={'opt' + (camp && camp.id === c.id ? ' on' : '')} role="radio" aria-checked={!!camp && camp.id === c.id}
                tabIndex={camp && camp.id === c.id ? 0 : -1} onClick={() => setSel(c.id)} onKeyDown={(e) => onOptKey(e, c)}>
                <span className="rd" /><img className="thumb" src={img(c.img)} alt="" />
                <div style={{ flex: 1 }}><b>{c.name}</b><div className="mut" style={{ fontSize: 'var(--t-sm)' }}>{c.market}</div></div>
                <span className="b ok pop-in">Active</span>
              </div>
            ))}
            {pausedCamps.map((c) => (
              <div key={c.id} className="opt">
                <img className="thumb off" src={img(c.img)} alt="" />
                <div style={{ flex: 1 }}><b>{c.name}</b><div className="mut" style={{ fontSize: 'var(--t-sm)' }}>Paused {paused[c.id].at} by {paused[c.id].by}</div></div>
                <button type="button" className="btn sm" disabled={!can.pause} onClick={() => resume(c.id)}>Resume</button>
              </div>
            ))}
          </div>

          {camp ? (
            <>
              <Fx n="check" color="var(--ok)" title={`What pausing ${camp.name} does`}>
                <li>Stops choosing and sending personalised content for this campaign.</li>
                <li>Travellers see the evergreen fallback on the website.</li>
                <li>Other campaigns keep running.</li>
              </Fx>
              <Fx n="warn" color="var(--bad)" title="What it cannot do">
                <li>Recall about {fmt(camp.queued || 0)} emails already queued at the email vendor. Some may still go out.</li>
              </Fx>
            </>
          ) : <p className="mut" style={{ marginTop: 'var(--s5)' }}>Every live campaign is paused.</p>}

          <div className="fx">
            <label className="flab" htmlFor="why">Why are you pausing it? (required)</label>
            <textarea id="why" className="field" value={reason} disabled={!can.pause || !camp} onChange={(e) => setReason(e.target.value)}
              placeholder="For example: Consent feed has stopped updating. Pausing until it is fixed." />
          </div>
          {!can.pause && (
            <p className="nopause"><Icon n="lock" /><span>Your role is {ROLES[role].label}. Only Marketing Managers can pause or resume campaigns. Switch role from the menu at the top right.</span></p>
          )}
          <div style={{ marginTop: 'var(--s5)', display: 'flex', alignItems: 'center', gap: 'var(--s4)' }}>
            <button type="button" ref={cont} className="btn dng" disabled={!canContinue} onClick={() => setModal(true)}>Continue to confirm</button>
            {can.pause && camp && text.length < 10 && <span className="mut" style={{ fontSize: 'var(--t-sm)' }}>Add a reason of at least 10 characters to continue.</span>}
          </div>
        </section>

        <Audit stage="form" />
      </div>
      {modal && camp && <Modal camp={camp} reason={text} initialTyped={demo === 'confirm' ? camp.name : ''} onCancel={closeModal} onConfirm={confirm} />}
    </>
  );
}
