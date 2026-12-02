import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { ROLES, CAMP, CAMPS, LOG_SEED, LOOK_SEED, VARIANTS_SEED, TRAV } from './data.js';
import { nowStr } from './ui.jsx';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const KEY = 'glass-react-v3';

function loadSaved() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }

export function AppProvider({ children }) {
  const saved = useRef(loadSaved()).current;
  const health = 'ok'; // demo system-state switcher removed: the app always shows the on-time state
  const setHealth = () => {};
  const [role, setRole] = useState(saved.role || 'manager');
  const [paused, setPaused] = useState(saved.paused || { autumn: { by: 'Priya Nair', at: '28 November' } });
  const [log, setLog] = useState(saved.log || LOG_SEED);
  const [lookups, setLookups] = useState(saved.lookups || LOOK_SEED);
  const [variants, setVariants] = useState(saved.variants || VARIANTS_SEED);
  const [filters, setFilters] = useState({ camp: 'summer', seg: '', surface: '', status: '' });
  const [selVariant, setSelVariant] = useState('v1');
  const [toastMsg, setToastMsg] = useState('');
  const timer = useRef();

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ health, role, paused, log, lookups, variants })); } catch (e) { /* storage unavailable */ }
  }, [health, role, paused, log, lookups, variants]);

  const toast = useCallback((m) => {
    setToastMsg(m); clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(''), 2800);
  }, []);

  const can = {
    pause: role === 'manager',
    approve: role === 'manager',
    lookup: role === 'manager' || role === 'analyst',
  };
  const who = `${ROLES[role].label}, ${ROLES[role].name}`;
  const pauseable = CAMPS.filter((c) => c.live && !paused[c.id]);

  const api = {
    health, setHealth, role, paused, log, lookups, variants, filters, setFilters, selVariant, setSelVariant,
    toast, toastMsg, can, who, pauseable,
    chooseRole(r) { setRole(r); toast(`Signed in as ${ROLES[r].name}, ${ROLES[r].label}`); },
    setVariantStatus(id, status, by) {
      setVariants((vs) => vs.map((v) => (v.id === id ? { ...v, status, by, last: status === 'approved' ? 'Just now' : v.last } : v)));
    },
    addLookup(id) {
      const found = !!TRAV[id];
      setLookups((l) => [{ when: nowStr(), who, id, found }, ...l]);
      return found;
    },
    pause(campId, reason) {
      const c = CAMP(campId), when = nowStr();
      const entry = { when, action: 'Paused', campaign: c.name, who, reason };
      setLog((l) => [entry, ...l]);
      setPaused((p) => ({ ...p, [c.id]: { by: ROLES[role].name, at: when } }));
      toast(`${c.name} paused and logged`);
      return { id: c.id, campaign: c.name, img: c.img, queued: c.queued, who, when, time: when.split(', ')[1], reason };
    },
    resume(campId) {
      const c = CAMP(campId);
      setLog((l) => [{ when: nowStr(), action: 'Resumed', campaign: c.name, who, reason: 'Resumed from the pause page.' }, ...l]);
      setPaused((p) => { const n = { ...p }; delete n[c.id]; return n; });
      toast(`${c.name} resumed and logged`);
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } location.hash = '#overview'; location.reload(); },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
