import React, { useEffect, useState } from 'react';
import { ROUTES, ROLES, HEALTH } from './data.js';
import { useApp } from './store.jsx';
import { Icon } from './ui.jsx';
import { useRoute } from './route.js';
import Overview from './screens/Overview.jsx';
import Segments from './screens/Segments.jsx';
import Assignments from './screens/Assignments.jsx';
import Lookup from './screens/Lookup.jsx';
import Content from './screens/Content.jsx';
import Pause from './screens/Pause.jsx';

const SCREENS = { overview: Overview, segments: Segments, assignments: Assignments, lookup: Lookup, content: Content, pause: Pause };

/* markup follows the V3 board header: .nav > .logo, nav.tabs > a, .sp, .skyc, .user */
function Nav({ route }) {
  const { health, role, chooseRole } = useApp();
  const [menu, setMenu] = useState(false);
  const h = HEALTH[health], r = ROLES[role];
  useEffect(() => {
    if (!menu) return undefined;
    const out = (e) => { if (!e.target.closest('.userwrap')) setMenu(false); };
    const esc = (e) => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('click', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }, [menu]);
  return (
    <header className="nav">
      <a className="logo" href="#overview"><span className="mk"><i /></span>The Glass</a>
      <nav className="tabs" aria-label="Sections">
        {ROUTES.map(([k, l]) => (
          <a key={k} href={'#' + k} className={route === k ? 'on' : ''} aria-current={route === k ? 'page' : undefined}>{l}</a>
        ))}
      </nav>
      <div className="sp" />
      <span className={'skyc ' + (h.tone === 'ok' ? 'ok' : h.tone)}>{h.chip}</span>
      <div className="userwrap">
        <button className="user" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <span className="av">{r.init}</span><div><b>{r.name}</b><small>{r.label}</small></div>
        </button>
        {menu && (
          <div className="pop" role="menu">
            <h4>Signed in as</h4>
            {Object.keys(ROLES).map((k) => (
              <button key={k} role="menuitemradio" aria-checked={role === k} onClick={() => { chooseRole(k); setMenu(false); }}>
                <span>{ROLES[k].name}<br /><small className="mut">{ROLES[k].label}</small></span>{role === k && <Icon n="check" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

function Toast() {
  const { toastMsg } = useApp();
  return <div className={'toast' + (toastMsg ? ' on' : '')} role="status" aria-live="polite">{toastMsg}</div>;
}

export default function App() {
  const route = useRoute(Object.keys(SCREENS));
  const { reset } = useApp();
  const Screen = SCREENS[route];
  useEffect(() => { document.title = 'The Glass: ' + ROUTES.find((x) => x[0] === route)[1]; }, [route]);
  return (
    <div className="app" data-sky="clear">
      <div className="scene" aria-hidden="true">
        <div className="photo" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}img/santorini.jpg)` }} />
        <div className="fog" /><div className="fog two" /><div className="haze" /><div className="film" />
      </div>
      <Nav route={route} />
      <Screen key={route} />
      <Toast />
      <button className="btn sm" type="button" style={{ position: 'fixed', right: 16, bottom: 20, zIndex: 20 }} onClick={reset}>Reset demo</button>
    </div>
  );
}
