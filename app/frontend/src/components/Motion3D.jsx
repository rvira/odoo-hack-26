import { useEffect, useState } from 'react';

/**
 * Pure CSS 3D orbital ESG sphere — 4 tilted spinning rings representing
 * Overall (Ocean Blue), Environmental (Emerald), Social (Coral), and Governance (Indigo).
 */
export function EcoOrb3D({ size = 64 }) {
  return (
    <div
      className="eco-orb-stage"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div className="eco-orb-3d">
        <span className="orb-ring r-overall" />
        <span className="orb-ring r-env" />
        <span className="orb-ring r-soc" />
        <span className="orb-ring r-gov" />
        <span className="orb-core" />
      </div>
    </div>
  );
}

/**
 * Smooth eased numeric counter (requestAnimationFrame).
 */
export function CountUp({ value, duration = 850 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return <>{display}</>;
}

/**
 * Compact animated SVG scoring-spine strip illustrating live data flow:
 * ERP Operations -> E / S / G Pillars -> Overall ESG Score.
 */
export function ScoringSpineFlow({ scores, weights, focusPillar, onFocus }) {
  const overall = Math.round(Number(scores?.overall) || 0);
  const items = [
    { key: 'E', label: 'Env', val: Math.round(Number(scores?.E) || 0), wt: weights?.E ?? 40, color: '#15803D', y: 20 },
    { key: 'S', label: 'Social', val: Math.round(Number(scores?.S) || 0), wt: weights?.S ?? 30, color: '#D9544D', y: 48 },
    { key: 'G', label: 'Gov', val: Math.round(Number(scores?.G) || 0), wt: weights?.G ?? 30, color: '#4F46E5', y: 76 },
  ];

  return (
    <div className="spine-card anim-in d1" aria-label="Live ESG scoring data flow">
      <div className="spine-meta">
        <span className="spine-eyebrow">Live Scoring Spine</span>
        <span className="spine-sub">Real-time SQL roll-up from operational records</span>
      </div>
      <div className="spine-flow">
        <div className="spine-col">
          <div className="spine-node src">Purchase · Fleet</div>
          <div className="spine-node src">CSR · Challenges</div>
          <div className="spine-node src">Policies · Audits</div>
        </div>

        <svg className="spine-wires" viewBox="0 0 110 96" preserveAspectRatio="none" aria-hidden="true">
          {items.map((it) => {
            const dim = focusPillar && focusPillar !== it.key;
            return (
              <g key={it.key} style={{ opacity: dim ? 0.2 : 1, transition: 'opacity .18s ease' }}>
                <path d={`M 0 ${it.y} C 45 ${it.y}, 65 ${it.y}, 110 ${it.y}`} fill="none" stroke="var(--line)" strokeWidth="2" />
                <path
                  className="spine-pulse"
                  d={`M 0 ${it.y} C 45 ${it.y}, 65 ${it.y}, 110 ${it.y}`}
                  fill="none"
                  stroke={it.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  pathLength="100"
                />
              </g>
            );
          })}
        </svg>

        <div className="spine-col">
          {items.map((it) => {
            const dim = focusPillar && focusPillar !== it.key;
            return (
              <button
                key={it.key}
                type="button"
                className={`spine-node pillar${focusPillar === it.key ? ' active' : ''}`}
                style={{ '--pcol': it.color, opacity: dim ? 0.38 : 1 }}
                onMouseEnter={() => onFocus && onFocus(it.key)}
                onMouseLeave={() => onFocus && onFocus(null)}
              >
                <i style={{ background: it.color }} />
                <span>{it.label}</span>
                <b>{it.val}</b>
                <small>{it.wt}%</small>
              </button>
            );
          })}
        </div>

        <svg className="spine-wires" viewBox="0 0 110 96" preserveAspectRatio="none" aria-hidden="true">
          {items.map((it) => {
            const dim = focusPillar && focusPillar !== it.key;
            return (
              <g key={it.key} style={{ opacity: dim ? 0.2 : 1, transition: 'opacity .18s ease' }}>
                <path d={`M 0 ${it.y} C 55 ${it.y}, 55 48, 110 48`} fill="none" stroke="var(--line)" strokeWidth="2" />
                <path
                  className="spine-pulse"
                  d={`M 0 ${it.y} C 55 ${it.y}, 55 48, 110 48`}
                  fill="none"
                  stroke={it.color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  pathLength="100"
                />
              </g>
            );
          })}
        </svg>

        <div className="spine-total">
          <small>Overall ESG</small>
          <b className="num"><CountUp value={overall} /></b>
        </div>
      </div>
    </div>
  );
}
