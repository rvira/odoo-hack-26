import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const TABBG = {
  pri: ['var(--overall-soft)', 'var(--overall)'],
  env: ['var(--env-soft)', 'var(--env)'],
  soc: ['var(--soc-soft)', 'var(--soc)'],
  gov: ['var(--gov-soft)', 'var(--gov)'],
  game: ['var(--game-soft)', 'var(--game)'],
};

/**
 * Module tab bar with a smooth spring-gliding active pill indicator.
 */
export default function Tabs({ base, tabs, accent = 'pri', label }) {
  const [bg, ink] = TABBG[accent] || TABBG.pri;
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });

  const updatePill = () => {
    const nav = navRef.current;
    if (!nav) return;
    const activeEl = nav.querySelector('a[aria-current="page"]');
    if (!activeEl) {
      setPill((p) => (p.visible ? { ...p, visible: false } : p));
      return;
    }
    setPill({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    });
  };

  useLayoutEffect(updatePill, [pathname, tabs.length]);
  useEffect(() => {
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, []);

  return (
    <nav ref={navRef} className="tabs tabs-glide" style={{ '--tab-bg': bg, '--tab-ink': ink }} aria-label={label}>
      {pill.visible && (
        <span
          className="tab-glider"
          aria-hidden="true"
          style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
        />
      )}
      {tabs.map(([slug, name]) => (
        <NavLink key={slug} to={`${base}/${slug}`} className={() => ''}>{name}</NavLink>
      ))}
    </nav>
  );
}
