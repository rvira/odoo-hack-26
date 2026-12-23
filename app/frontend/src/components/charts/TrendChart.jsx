import { useState } from 'react';

/* Catmull-Rom → cubic bezier, ported from the wireframe's smoothD(). */
export function smoothD(vals, X, Y) {
  const p = vals.map((v, i) => [X(i), Y(v)]);
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} `
      + `${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} `
      + `${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/**
 * Multi-series smoothed Bezier spline chart with reliable left-to-right
 * clip-path reveal (no non-scaling-stroke + pathLength dash bugs),
 * crisp HTML circular pulsing beacon on the latest point, soft area fill,
 * coordinated highlightKey support, toggleable legend chips, and hover tooltips.
 */
export default function TrendChart({ months, series, target, height = 225, highlightKey = null }) {
  const [hidden, setHidden] = useState({});
  const [showTarget, setShowTarget] = useState(target != null);
  const toggle = (key) => setHidden((h) => ({ ...h, [key]: !h[key] }));

  const vis = series.filter((s) => !hidden[s.key] && s.values && s.values.length);
  const n = months.length;
  const X = (i) => (n > 1 ? i * (100 / (n - 1)) : 50);

  const legend = (
    <div className="lgd" style={{ marginTop: 12 }} role="group" aria-label="Toggle series">
      {series.map((s) => (
        <button key={s.key} type="button" className={hidden[s.key] ? 'off' : ''} onClick={() => toggle(s.key)}>
          <i style={{ background: s.color, borderRadius: '50%' }} /><span>{s.label}</span>
        </button>
      ))}
      {target != null && (
        <button type="button" className={showTarget ? '' : 'off'} onClick={() => setShowTarget(!showTarget)}>
          <i className="dash" /><span>Target {target}</span>
        </button>
      )}
    </div>
  );

  if (!vis.length) {
    return (
      <div>
        <p className="hint" style={{ padding: '40px 0', textAlign: 'center' }}>
          All series hidden — click a chip below to plot one.
        </p>
        {legend}
      </div>
    );
  }

  const flat = vis.flatMap((s) => s.values.map(Number));
  let lo = Math.min(...flat) - 4;
  let hi = Math.max(...flat) + 4;
  if (showTarget && target != null) { lo = Math.min(lo, target - 4); hi = Math.max(hi, target + 4); }
  const Y = (v) => 3 + (1 - (v - lo) / (hi - lo || 1)) * 40;
  const step = (hi - lo) > 26 ? 10 : 5;
  const ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);

  const hsW = n > 1 ? 100 / (n - 1) : 100;
  const primary = vis.find((s) => s.key === highlightKey) || vis.find((s) => s.bold) || vis[0];
  const gradId = `eco-area-${primary.key}`;
  const animKey = `${n}-${vis.map((s) => s.key).join('')}`;

  return (
    <div>
      <div className="tchart" style={{ height }}>
        <div className="ylbls">
          {ticks.map((v) => <span key={v} style={{ top: `${(Y(v) / 48 * 100).toFixed(1)}%` }}>{v}</span>)}
        </div>
        <div key={animKey} className="trend-wipe" style={{ width: '100%', height: '100%' }}>
          <svg className="chart" viewBox="0 0 100 48" preserveAspectRatio="none" role="img"
            aria-label="ESG score trend" style={{ height: '100%', width: '100%' }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={primary.color} stopOpacity="0.18" />
                <stop offset="100%" stopColor={primary.color} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {ticks.map((v) => (
              <line key={v} x1="0" y1={Y(v).toFixed(1)} x2="100" y2={Y(v).toFixed(1)}
                stroke="var(--line2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            {showTarget && target != null && (
              <line x1="0" y1={Y(target).toFixed(1)} x2="100" y2={Y(target).toFixed(1)}
                stroke="var(--overall)" strokeWidth="1.2" strokeDasharray="5 4" opacity=".45" vectorEffect="non-scaling-stroke" />
            )}
            {(() => {
              const pVals = primary.values.map(Number);
              const pathD = smoothD(pVals, X, Y);
              const areaD = `${pathD} L ${X(n - 1).toFixed(1)},45 L ${X(0).toFixed(1)},45 Z`;
              return <path d={areaD} fill={`url(#${gradId})`} />;
            })()}
            {vis.map((s) => {
              const isDim = highlightKey && highlightKey !== s.key;
              const isFocus = highlightKey === s.key;
              return (
                <path
                  key={s.key}
                  d={smoothD(s.values.map(Number), X, Y)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={isFocus ? 3.2 : s.bold ? 2.7 : 2}
                  opacity={isDim ? 0.18 : 1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  style={{ transition: 'opacity .2s ease, stroke-width .2s ease' }}
                />
              );
            })}
          </svg>
        </div>

        {/* Crisp HTML circular end dots (never distorted by preserveAspectRatio="none") */}
        <div className="trend-dots" aria-hidden="true">
          {vis.map((s) => {
            const isDim = highlightKey && highlightKey !== s.key;
            const isPrimary = s.key === primary.key;
            const leftPct = X(n - 1);
            const topPct = (Y(Number(s.values[n - 1])) / 48) * 100;
            return (
              <span
                key={`${s.key}-dot`}
                className={`trend-end-dot${isPrimary ? ' is-primary' : ''}`}
                style={{
                  left: `${leftPct.toFixed(2)}%`,
                  top: `${topPct.toFixed(2)}%`,
                  '--dcol': s.color,
                  opacity: isDim ? 0.18 : 1,
                }}
              />
            );
          })}
        </div>

        <div className="hotspots">
          {months.map((m, i) => {
            const left = Math.max(0, X(i) - hsW / 2);
            const width = Math.min(100 - left, hsW);
            const clamp = i < 2 ? { left: 0, transform: 'none' }
              : i > n - 3 ? { left: 'auto', right: 0, transform: 'none' } : {};
            return (
              <div className="hs" key={`${m}-${i}`} style={{ left: `${left}%`, width: `${width}%` }}>
                <div className="tip" style={clamp}>
                  <b>{m}</b>
                  {vis.map((s, j) => (
                    <span key={s.key}>
                      {j > 0 && <br />}
                      <i style={{ background: s.color, borderRadius: '50%' }} />{s.label} <b style={{ display: 'inline' }}>{s.values[i]}</b>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="xlbls" style={{ marginLeft: 30 }}>
        {months.map((m, i) => <span key={`${m}-${i}`}>{m}</span>)}
      </div>
      {legend}
    </div>
  );
}
