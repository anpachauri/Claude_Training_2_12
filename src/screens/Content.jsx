import React, { useState, useRef } from 'react';
import { CAMP } from '../data.js';
import { useApp } from '../store.jsx';
import { Icon } from '../ui.jsx';
import css from '../css/content.css?raw';
import extra from '../css/content.extra.css?raw';

const ALT = {
  tram: 'Lisbon tram', santorini: 'Santorini', ostuni: 'Whitewashed lane with cafe tables in Ostuni',
  berck: 'Pastel beach cabins on sand', wing: 'Aeroplane wing at sunset', newlyn: 'Fishing harbour at Newlyn in evening light',
  clouds: 'Clouds seen from above',
};
const PREVIEW_ALT = { tram: 'A yellow vintage tram climbing a cobbled street in Lisbon' };
const src = (k) => `${import.meta.env.BASE_URL}img/${k}.jpg`;
/* the board lists these six first; the rest follow behind "Show all" */
const ORDER = ['v1', 'v4', 'v2', 'v8', 'v10', 'v6', 'v3', 'v9', 'v5', 'v7', 'v11'];
const SHOWN = 6;
const BAD = <svg className="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.1" /></svg>;
const OK = <svg className="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></svg>;
const CLOCK = <svg className="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
const STATUS = {
  approved: ['ok', 'Approved', OK], expiring: ['warn', 'Expires in 31 hours', CLOCK], expired: ['bad', 'Expired', BAD],
  pending: ['warn', 'Pending review', CLOCK], draft: ['neu', 'Draft'], fallback: ['neu', 'Fallback'], scheduled: ['neu', 'Scheduled'],
};
const FILTERS = [['', 'All'], ['approved', 'Approved'], ['pending', 'Pending'], ['expiring', 'Expiring'], ['fallback', 'Fallback'], ['expired', 'Expired'], ['draft', 'Draft'], ['scheduled', 'Scheduled']];
const campName = (id) => (id === 'all' ? 'Evergreen' : CAMP(id).name);

export default function Content() {
  const { variants, selVariant, setSelVariant, can, setVariantStatus, toast, who } = useApp();
  const [status, setStatus] = useState('');
  const [all, setAll] = useState(false);
  const prev = useRef(null);

  const sorted = ORDER.map((id) => variants.find((v) => v.id === id)).filter(Boolean)
    .concat(variants.filter((v) => !ORDER.includes(v.id)));
  const matching = sorted.filter((v) => !status || v.status === status);
  const rows = all || status ? matching : matching.slice(0, SHOWN);
  const sel = variants.find((v) => v.id === selVariant) || sorted[0];

  const live = variants.filter((v) => !['draft', 'expired', 'scheduled'].includes(v.status));
  const camps = new Set(live.filter((v) => v.camp !== 'all').map((v) => v.camp));
  const approved = variants.filter((v) => v.status === 'approved' || v.status === 'expiring').length;
  const pending = variants.filter((v) => v.status === 'pending');
  const countOf = (k) => (k ? variants.filter((v) => v.status === k).length : variants.length);

  const review = () => {
    if (!pending.length) return;
    setSelVariant(pending[0].id);
    if (status && status !== 'pending') setStatus('');
    setTimeout(() => prev.current && prev.current.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0);
  };
  const decide = (v, st) => {
    if (!can.approve) return;
    const first = who.split(', ')[1] || who;
    setVariantStatus(v.id, st, st === 'approved' ? `${first}, ${new Date().getUTCDate()} ${new Date().toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })}` : 'Sent back for changes');
    toast(st === 'approved' ? `${v.name} approved` : `${v.name} sent back for changes`);
  };
  const pick = (id) => setSelVariant(id);

  return (
    <>
      <style>{css}</style><style>{extra}</style>
      <section className="head">
        <div>
          <h1 className="d">Frühlingssonne has a gap: Lapsed travellers get no email content and no fallback.</h1>
          <p className="lede">{live.length} variants are live across {camps.size} campaigns. {approved} {approved === 1 ? 'is' : 'are'} approved. {pending.length} {pending.length === 1 ? 'is' : 'are'} waiting for review.</p>
        </div>
        <button type="button" className="btn pri" disabled={!pending.length} onClick={review}>Review the pending variant</button>
      </section>

      <div className="pg">
        <div className="gap">
          <svg className="i" viewBox="0 0 24 24"><path d="M12 4 2.5 20h19L12 4z" /><path d="M12 10v4M12 17.2v.1" /></svg>
          <div><b>Content gap in Frühlingssonne</b><p style={{ marginTop: 'var(--s1)', color: 'var(--ink-2)' }}>The Lapsed segment has no approved variant for the Email surface, and no email fallback is set. Lapsed travellers with consent will receive nothing from this campaign. Add a variant or set a fallback.</p></div>
        </div>

        <div className="row">
          <section className="card" style={{ flex: 1.7, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div><h2 className="d">Variants</h2><p className="sub">Every variant, grouped by status. Content set v32.</p></div>
              <div style={{ display: 'flex', gap: 'var(--s2)' }}><span className="b neu">All campaigns</span><span className="b neu">All surfaces</span><span className="b neu">All segments</span></div>
            </div>
            <div className="fl" role="group" aria-label="Filter by status">
              {FILTERS.map(([k, l]) => (
                <button key={k} type="button" className={'b ' + (status === k ? 'acc' : 'neu')} aria-pressed={status === k} disabled={k !== '' && countOf(k) === 0}
                  onClick={() => { setStatus(k); setAll(false); }}>{l}</button>
              ))}
            </div>
            <table className="tbl">
              <thead><tr><th></th><th>Variant</th><th>Campaign</th><th>Surface</th><th>Segment</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((v) => {
                  const st = STATUS[v.status];
                  return (
                    <tr key={v.id} className={'click' + (v.id === sel.id ? ' sel' : '')} tabIndex={0} aria-selected={v.id === sel.id}
                      onClick={() => pick(v.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(v.id); } }}>
                      <td><img className={'thumb' + (v.status === 'expired' ? ' off' : '')} src={src(v.img)} alt={ALT[v.img]} /></td>
                      <td><b>{v.name}</b></td><td>{campName(v.camp)}</td><td>{v.surface}</td><td>{v.seg}</td>
                      <td><span key={v.status} className={'b pop-in ' + st[0]}>{st[2]}{st[1]}</span></td>
                    </tr>
                  );
                })}
                {!rows.length && <tr><td colSpan="6" className="mut">No variants with this status.</td></tr>}
              </tbody>
            </table>
            <p className="mut" style={{ fontSize: 'var(--t-sm)', marginTop: 'var(--s3)' }}>
              Showing {rows.length} of {variants.length} variants.{' '}
              {!status && variants.length > SHOWN && <button type="button" className="lnk" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${variants.length}`}</button>}
            </p>
          </section>

          <section className="card" style={{ flex: 1, minWidth: 0 }} ref={prev}>
            <h2 className="d">Preview</h2>
            <p className="sub">{sel.name} on the {sel.surface.toLowerCase()}</p>
            <div className="ph"><img src={src(sel.img)} alt={PREVIEW_ALT[sel.img] || ALT[sel.img]} /><div className="cap"><div className="d" style={{ fontSize: 'var(--t-xl)' }}>{sel.name}</div><div style={{ fontSize: 15, color: 'var(--band-mut)' }}>{sel.blurb}</div></div></div>
            <div style={{ marginTop: 'var(--s4)' }}>
              <div className="kv"><span>Segment</span><span>{sel.seg}</span></div>
              <div className="kv"><span>Active</span><span>{sel.active || sel.until}</span></div>
              <div className="kv"><span>Consent needed</span><span>{sel.consent}</span></div>
              <div className="kv"><span>Approved by</span><span>{sel.by}</span></div>
            </div>
            {sel.status === 'pending' && (
              <>
                <div className="acts">
                  <button type="button" className="btn pri" disabled={!can.approve} onClick={() => decide(sel, 'approved')}>Approve</button>
                  <button type="button" className="btn" disabled={!can.approve} onClick={() => decide(sel, 'draft')}>Send back</button>
                </div>
                {!can.approve && <p className="mut acts-note" style={{ fontSize: 'var(--t-sm)' }}>Only Marketing Managers can approve or send back a variant.</p>}
              </>
            )}
            <p className="mut" style={{ fontSize: 'var(--t-sm)', marginTop: 'var(--s3)' }}>The preview is read only. Editing content happens in the CMS.</p>
          </section>
        </div>
      </div>
    </>
  );
}
