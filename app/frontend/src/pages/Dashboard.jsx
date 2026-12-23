import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../hooks.js';
import KpiCard from '../components/KpiCard.jsx';
import DataTable from '../components/DataTable.jsx';
import Pill, { Chip, StatusPill, SeverityPill } from '../components/Pill.jsx';
import { MeterRow } from '../components/Meter.jsx';
import Toggle from '../components/Toggle.jsx';
import TrendChart from '../components/charts/TrendChart.jsx';
import Donut from '../components/charts/Donut.jsx';
import { CountUp, EcoOrb3D, ScoringSpineFlow } from '../components/Motion3D.jsx';
import { useToast } from '../components/Toast.jsx';

const PILLAR_COLOR = { E: '#15803D', S: '#D9544D', G: '#4F46E5' };
const PILLAR_TRACK = { E: '#EBF5EE', S: '#FCEEEF', G: '#F0EFFD' };
const PILLAR_LABEL = { E: 'Environmental', S: 'Social', G: 'Governance' };
const PILLAR_ROUTE = {
  E: '/environmental/transactions',
  S: '/social/csr',
  G: '/governance/policies',
};
const OVERALL_COLOR = '#0284C7'; // Ocean blue (distinct from emerald, coral & indigo — no black)

function MonoIcon({ name }) {
  const paths = {
    plus: 'M12 5v14M5 12h14',
    download: 'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
    alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    leaf: 'M5 21c0-8 6-14 14-14 0 8-6 14-14 14zM5 21c4-4 7-7 10-9',
    check: 'M20 6L9 17l-5-5',
    trophy: 'M8 4h8v4a4 4 0 0 1-8 0zM9 15h6M12 15v5M8 20h8',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85"
      strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
      <path d={paths[name] || paths.check} />
    </svg>
  );
}

function heatClass(v) {
  if (v >= 88) return 'great';
  if (v >= 75) return 'ok';
  if (v >= 65) return 'warn';
  return 'risk';
}

function deltaFromTrend(arr) {
  if (!Array.isArray(arr) || arr.length < 2) return 0;
  return Math.round(Number(arr[arr.length - 1]) - Number(arr[arr.length - 2]));
}

function OverallGauge({ score, target, prev }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const animatedScore = mounted ? clamped : 0;
  const cx = 110;
  const cy = 108;
  const r = 80;
  const polar = (deg) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
  };
  const [sx, sy] = polar(180);
  const [ex, ey] = polar(0);
  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - animatedScore / 100);
  const needleRot = -90 + (animatedScore / 100) * 180;
  const tang = 180 - (Math.max(0, Math.min(100, Number(target) || 85)) / 100) * 180;
  const radT = (tang * Math.PI) / 180;
  const tx1 = cx + 69 * Math.cos(radT);
  const ty1 = cy - 69 * Math.sin(radT);
  const tx2 = cx + 91 * Math.cos(radT);
  const ty2 = cy - 91 * Math.sin(radT);
  const gap = Math.round(clamped - Number(target || 0));

  return (
    <div className="gauge-wrap">
      <svg width="220" height="126" viewBox="0 0 220 126" aria-label={`Overall ESG score ${Math.round(clamped)}`}>
        <defs>
          <linearGradient id="ecoGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D9544D" />
            <stop offset="48%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
        </defs>
        <path d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke="#E9EFEA" strokeWidth="16" strokeLinecap="round" />
        <path
          d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`}
          fill="none"
          stroke="url(#ecoGaugeGrad)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={arcLen.toFixed(1)}
          strokeDashoffset={dashOffset.toFixed(1)}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }}
        />
        <line x1={tx1.toFixed(1)} y1={ty1.toFixed(1)} x2={tx2.toFixed(1)} y2={ty2.toFixed(1)} stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
        <g style={{ transform: `rotate(${needleRot.toFixed(1)}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'transform 1s cubic-bezier(.22,1,.36,1)' }}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 52} stroke="#0F1716" strokeWidth="3.8" strokeLinecap="round" />
        </g>
        <circle cx={cx} cy={cy} r="5.5" fill="#0F1716" />
        <text x={tx2.toFixed(1)} y={(ty2 - 6).toFixed(1)} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284C7">{target}</text>
      </svg>
      <div className="gauge-stat">
        <div className="big"><CountUp value={Math.round(clamped)} /></div>
        <div className="lbl">{gap >= 0 ? `+${gap} above` : `${gap} below`} {target} target</div>
      </div>
      <div className="gauge-foot">
        <span className="mut">Prev: <b className="num">{prev}</b></span>
        <span style={{ color: gap >= 0 ? 'var(--ok)' : 'var(--warn-ink)', fontWeight: 600 }}>
          {gap >= 0 ? 'On track' : 'Needs lift'}
        </span>
      </div>
    </div>
  );
}

function PillarRing({ label, value, delta, note, color, track, active, dimmed, onHover, onClick }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const r = 50;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const offset = mounted ? c * (1 - clamped / 100) : c;
  return (
    <button
      type="button"
      className={`ring-tile${active ? ' ring-active' : ''}`}
      style={{ opacity: dimmed ? 0.42 : 1 }}
      onMouseEnter={() => onHover && onHover()}
      onClick={onClick}
    >
      <div className="ring-svg-wrap">
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={r} fill="none" stroke={track} strokeWidth="10" />
          <circle className="ring-progress" cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={c.toFixed(1)} strokeDashoffset={offset.toFixed(1)} />
        </svg>
        <div className="ring-center">
          <b><CountUp value={Math.round(clamped)} /></b>
          <span>out of 100</span>
        </div>
      </div>
      <div className="ring-title">{label}</div>
      <div className="ring-note">{note}</div>
      <div className="mini-track"><i style={{ width: `${mounted ? clamped : 0}%`, background: color }} /></div>
      <div className="ring-delta">
        <span style={{ color: delta >= 0 ? color : 'var(--danger)', fontWeight: 700 }}>
          {delta >= 0 ? `↑ +${delta}` : `↓ ${delta}`} pts
        </span>
        <span>vs prev</span>
      </div>
    </button>
  );
}

function AdminDashboard({ data }) {
  const navigate = useNavigate();
  const { scores, weights, target, trend, dept_scores: deptScores, activity } = data;
  const [range, setRange] = useState(12);
  const [deptMode, setDeptMode] = useState('capsules');
  const [activeMix, setActiveMix] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);

  const sortedDepts = [...deptScores].sort((a, b) => b.total - a.total);
  const overallDelta = deltaFromTrend(trend.overall);
  const prevOverall = trend.overall && trend.overall.length >= 2 ? Math.round(trend.overall[trend.overall.length - 2]) : Math.round(scores.overall);
  const gap = Math.round(scores.overall - target);

  const weakestByPillar = ['E', 'S', 'G'].reduce((acc, k) => {
    const worst = [...deptScores].sort((a, b) => a[k] - b[k])[0];
    acc[k] = worst;
    return acc;
  }, {});

  const parts = ['E', 'S', 'G'].map((k) => ({
    k,
    score: scores[k],
    weight: weights[k],
    pts: +((scores[k] * weights[k]) / 100).toFixed(1),
  }));

  // Build automatic "Needs attention now" items directly from live API data
  const attentionItems = [];
  const overdueAct = activity.find((a) => a.kind === 'danger');
  if (overdueAct) {
    attentionItems.push({
      tone: 'dgr',
      title: overdueAct.text.replace(/^Compliance issue overdue:\s*/i, ''),
      sub: `Governance · ${overdueAct.when}`,
      cta: 'Resolve',
      onClick: () => navigate('/governance/issues'),
    });
  }
  deptScores.forEach((d) => {
    ['E', 'S', 'G'].forEach((k) => {
      if (d[k] < 70 && attentionItems.length < 3) {
        attentionItems.push({
          tone: 'warn',
          title: `${d.department} ${PILLAR_LABEL[k]} score is ${Math.round(d[k])}`,
          sub: `Hidden behind total ${Math.round(d.total)} · Below 70 threshold`,
          cta: 'Inspect',
          onClick: () => setSelectedDept(d),
        });
      }
    });
  });

  const dipCount = deptScores.reduce(
    (n, d) => n + (d.E < 70 ? 1 : 0) + (d.S < 70 ? 1 : 0) + (d.G < 70 ? 1 : 0),
    0,
  );

  const start = Math.max(0, trend.months.length - range);
  const slicedMonths = trend.months.slice(start);

  const activityMeta = (kind) => {
    if (kind === 'danger' || kind === 'compliance') return { bg: 'var(--danger-soft)', fg: 'var(--danger)', icon: 'alert', cta: 'Resolve', path: '/governance/issues' };
    if (kind === 'env') return { bg: 'var(--env-soft)', fg: 'var(--env)', icon: 'leaf', cta: 'Review', path: '/environmental/transactions' };
    if (kind === 'soc') return { bg: 'var(--soc-soft)', fg: 'var(--soc)', icon: 'check', cta: 'View', path: '/social/csr' };
    return { bg: 'var(--game-soft)', fg: 'var(--game)', icon: 'trophy', cta: 'View', path: '/gamification/challenges' };
  };

  const deptCapsuleColor = (d) => {
    if (d.S < 60) return 'linear-gradient(180deg, #E66B64, #D9544D)';
    if (d.E < 70) return 'linear-gradient(180deg, #F0A030, #D97706)';
    if (d.total >= 90) return 'linear-gradient(180deg, #22A05B, #15803D)';
    return 'linear-gradient(180deg, #38BDF8, #0284C7)';
  };

  const deptFlag = (d) => {
    if (d.S < 70) return `Soc ${Math.round(d.S)} ↓`;
    if (d.E < 70) return `Env ${Math.round(d.E)} ↓`;
    if (d.G < 70) return `Gov ${Math.round(d.G)} ↓`;
    return 'On track';
  };

  const activePart = parts.find((p) => p.k === activeMix);

  return (
    <>
      <div className="pagehead anim-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <EcoOrb3D size={62} />
          <div>
            <div className="eyebrow"><span className="ld" />Live ESG posture · {trend.months[trend.months.length - 1]}</div>
            <h1>Organization Dashboard</h1>
            <p style={{ marginTop: 2 }}>
              Overall ESG is <b>{Math.round(scores.overall)}</b> ({gap >= 0 ? `+${gap} above` : `${gap} below`} target {target})
              {dipCount > 0 ? ` — ${dipCount} department pillar ${dipCount === 1 ? 'dip' : 'dips'} surfaced below.` : ' — every department pillar is on track.'}
            </p>
          </div>
        </div>
        <div className="act">
          <button type="button" className="btn out" onClick={() => navigate('/reports/summary')}>
            <MonoIcon name="download" />Export
          </button>
          <button type="button" className="btn out" onClick={() => navigate('/environmental/goals')}>
            <MonoIcon name="plus" />New goal
          </button>
          <button type="button" className="btn pri" onClick={() => navigate('/environmental/transactions')}>
            <MonoIcon name="plus" />Log carbon
          </button>
        </div>
      </div>

      {/* Row 1: Semi-circular Overall ESG Gauge + 3 Pillar Progress Rings */}
      <section className="top-esg-grid anim-in d1">
        <div className="dash-card">
          <div className="dash-card-top">
            <div>
              <div className="dash-card-title">Overall ESG</div>
              <div className="dash-card-sub">Live vs {target} target</div>
            </div>
            <span className={`delta-badge ${overallDelta >= 0 ? '' : 'dgr'}`}>
              {overallDelta >= 0 ? `↑ +${overallDelta}` : `↓ ${overallDelta}`}
            </span>
          </div>
          <OverallGauge score={scores.overall} target={target} prev={prevOverall} />
        </div>

        <div className="dash-card" onMouseLeave={() => setActiveMix(null)}>
          <div className="dash-card-top">
            <div>
              <div className="dash-card-title">Pillar Statistics</div>
              <div className="dash-card-sub">Hover to cross highlight charts · click to open module</div>
            </div>
            {dipCount > 0 && <span className="count-pill">{dipCount} {dipCount === 1 ? 'dip' : 'dips'}</span>}
          </div>
          <div className="rings-grid">
            {['E', 'S', 'G'].map((k) => {
              const worst = weakestByPillar[k];
              const note = worst && worst[k] < 70
                ? `${weights[k]}% wt · ${worst.department} ${Math.round(worst[k])}`
                : `${weights[k]}% weight`;
              return (
                <PillarRing
                  key={k}
                  label={PILLAR_LABEL[k]}
                  value={scores[k]}
                  delta={deltaFromTrend(trend[k])}
                  note={note}
                  color={PILLAR_COLOR[k]}
                  track={PILLAR_TRACK[k]}
                  active={activeMix === k}
                  dimmed={activeMix && activeMix !== k}
                  onHover={() => setActiveMix(k)}
                  onClick={() => navigate(PILLAR_ROUTE[k])}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Animated Scoring Spine Flow */}
      <ScoringSpineFlow
        scores={scores}
        weights={weights}
        focusPillar={activeMix}
        onFocus={setActiveMix}
      />

      {/* Needs attention now strip (3 clicks -> 1 click) */}
      {attentionItems.length > 0 && (
        <section className="att-grid" aria-label="Items needing attention">
          {attentionItems.map((item, idx) => (
            <div key={idx} className={`att-item ${item.tone}`}>
              <div style={{ minWidth: 0 }}>
                <b style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</b>
                <span>{item.sub}</span>
              </div>
              <button type="button" className={item.tone === 'dgr' ? 'btn dangr sm' : 'btn out sm'} onClick={item.onClick}>
                {item.cta}
              </button>
            </div>
          ))}
        </section>
      )}

      {/* Row 2: Smooth Area Spline Chart + Department Capsules/Matrix Toggle */}
      <section className="mid-esg-grid anim-in d2">
        <div className="dash-card">
          <div className="dash-card-top">
            <div>
              <div className="dash-card-title">
                ESG Score Trend
                <span className={`delta-badge ${overallDelta >= 0 ? '' : 'dgr'}`}>
                  {overallDelta >= 0 ? `↑ +${overallDelta}` : `↓ ${overallDelta}`} vs prev
                </span>
              </div>
              <div className="dash-card-sub">Smooth Bezier curves — hover any month for exact pillar values</div>
            </div>
            <div className="seg" role="group" aria-label="Trend range">
              {[3, 6, 12].map((n) => (
                <button key={n} type="button" className={range === n ? 'active' : ''} onClick={() => setRange(n)}>
                  {n}M
                </button>
              ))}
            </div>
          </div>
          <TrendChart
            months={slicedMonths}
            target={target}
            highlightKey={activeMix}
            series={[
              { key: 'overall', label: 'Overall ESG', color: OVERALL_COLOR, values: trend.overall.slice(start), bold: true },
              { key: 'E', label: 'Environmental', color: PILLAR_COLOR.E, values: trend.E.slice(start) },
              { key: 'S', label: 'Social', color: PILLAR_COLOR.S, values: trend.S.slice(start) },
              { key: 'G', label: 'Governance', color: PILLAR_COLOR.G, values: trend.G.slice(start) },
            ]}
          />
        </div>

        <div className="dash-card">
          <div className="dash-card-top">
            <div>
              <div className="dash-card-title">Department Scores</div>
              <div className="dash-card-sub">Click any department to inspect breakdown</div>
            </div>
            <div className="seg" role="group" aria-label="Department view mode">
              <button type="button" className={deptMode === 'capsules' ? 'active' : ''} onClick={() => setDeptMode('capsules')}>
                Capsules
              </button>
              <button type="button" className={deptMode === 'matrix' ? 'active' : ''} onClick={() => setDeptMode('matrix')}>
                Matrix
              </button>
            </div>
          </div>

          <div key={deptMode} className="view-morph">
          {deptMode === 'capsules' ? (
            <div className="capsule-chart">
              {sortedDepts.map((d) => {
                const flag = deptFlag(d);
                const hasDip = flag !== 'On track';
                return (
                  <button key={d.department} type="button" className="cap-col" onClick={() => setSelectedDept(d)}>
                    <span className="cap-val">{Math.round(d.total)}</span>
                    <div className="cap-track">
                      <div className="cap-fill" style={{ height: `${Math.min(100, d.total)}%`, background: deptCapsuleColor(d) }} />
                    </div>
                    <span className="cap-name">{d.department}</span>
                    <span className="cap-sub" style={{ color: hasDip ? 'var(--warn-ink)' : 'var(--muted)' }}>{flag}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <table className="matrix-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th className="c">Env</th>
                  <th className="c">Soc</th>
                  <th className="c">Gov</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {sortedDepts.map((d) => (
                  <tr key={d.department} className="matrix-row" onClick={() => setSelectedDept(d)}>
                    <td><b style={{ color: 'var(--ink)' }}>{d.department}</b></td>
                    <td style={{ textAlign: 'center' }}><span className={`heat ${heatClass(d.E)}`}>{Math.round(d.E)}</span></td>
                    <td style={{ textAlign: 'center' }}><span className={`heat ${heatClass(d.S)}`}>{Math.round(d.S)}</span></td>
                    <td style={{ textAlign: 'center' }}><span className={`heat ${heatClass(d.G)}`}>{Math.round(d.G)}</span></td>
                    <td className="num">{Math.round(d.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          </div>
        </div>
      </section>

      {/* Row 3: Weighted Score Mix Ring + Monoline Activity Feed */}
      <section className="mid-esg-grid anim-in d3">
        <div className="dash-card">
          <div className="dash-card-top">
            <div>
              <div className="dash-card-title">Weighted Score Mix</div>
              <div className="dash-card-sub">Hover a pillar to isolate its contribution to Overall {Math.round(scores.overall)}</div>
            </div>
          </div>
          <div className="donutwrap">
            <Donut
              size={152}
              stroke={18}
              activeKey={activeMix}
              onHover={setActiveMix}
              center={activePart ? `+${activePart.pts}\n${PILLAR_LABEL[activePart.k]}` : `${Math.round(scores.overall)}\nWeighted ESG`}
              parts={parts.map((p) => ({ key: p.k, value: p.pts, color: PILLAR_COLOR[p.k] }))}
            />
            <div style={{ flex: 1, minWidth: 190, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {parts.map((p) => (
                <div
                  key={p.k}
                  className="mix-row"
                  onMouseEnter={() => setActiveMix(p.k)}
                  onMouseLeave={() => setActiveMix(null)}
                  onClick={() => navigate(PILLAR_ROUTE[p.k])}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: PILLAR_COLOR[p.k], flex: 'none' }} />
                    <div>
                      <b style={{ display: 'block', fontSize: 13 }}>{PILLAR_LABEL[p.k]}</b>
                      <span className="mut" style={{ fontSize: 11.5 }}>{Math.round(p.score)} × {p.weight}% weight</span>
                    </div>
                  </div>
                  <span className="mix-pill" style={{ background: PILLAR_COLOR[p.k] }}>+{p.pts}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-top">
            <div>
              <div className="dash-card-title">Recent Activity</div>
              <div className="dash-card-sub">Latest ESG events with direct jump links</div>
            </div>
          </div>
          <ul className="alist">
            {activity.length === 0 && <li className="mut">No recent activity.</li>}
            {activity.map((a, i) => {
              const meta = activityMeta(a.kind);
              return (
                <li key={i} style={{ alignItems: 'center' }}>
                  <span className="act-svg-ico" style={{ background: meta.bg, color: meta.fg }}>
                    <MonoIcon name={meta.icon} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: 'var(--ink)', lineHeight: 1.35 }}>{a.text}</div>
                    <time style={{ display: 'block', marginLeft: 0, fontSize: 11, color: 'var(--faint)' }}>{a.when}</time>
                  </div>
                  <button type="button" className="act-cta" onClick={() => navigate(meta.path)}>{meta.cta} →</button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Slide-over Department Drill-down Drawer */}
      <div className={`drawer-bg${selectedDept ? ' open' : ''}`} onClick={() => setSelectedDept(null)} />
      <aside className={`drawer${selectedDept ? ' open' : ''}`} aria-label="Department detail drawer">
        {selectedDept && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <h3 style={{ fontSize: 20 }}>{selectedDept.department}</h3>
                <p className="mut" style={{ fontSize: 12.5 }}>Weighted total {Math.round(selectedDept.total)} / 100</p>
              </div>
              <button type="button" className="btn out sm" onClick={() => setSelectedDept(null)}>Close</button>
            </div>
            <div className="d-grid">
              <div className="d-stat"><small>Env</small><b style={{ color: PILLAR_COLOR.E }}>{Math.round(selectedDept.E)}</b></div>
              <div className="d-stat"><small>Social</small><b style={{ color: PILLAR_COLOR.S }}>{Math.round(selectedDept.S)}</b></div>
              <div className="d-stat"><small>Gov</small><b style={{ color: PILLAR_COLOR.G }}>{Math.round(selectedDept.G)}</b></div>
            </div>
            <div className={`att-item ${selectedDept.S < 70 || selectedDept.E < 70 || selectedDept.G < 70 ? 'warn' : 'ok'}`} style={{ display: 'block' }}>
              <b>Diagnostic</b>
              <span>
                {selectedDept.S < 70
                  ? `Social participation (${Math.round(selectedDept.S)}) trails the department's total (${Math.round(selectedDept.total)}). A targeted CSR or challenge boosts overall ESG fastest.`
                  : selectedDept.E < 70
                    ? `Environmental score (${Math.round(selectedDept.E)}) is below 70. Review fleet, purchase, or travel emissions for ${selectedDept.department}.`
                    : selectedDept.G < 70
                      ? `Governance score (${Math.round(selectedDept.G)}) is below 70. Check pending policy acknowledgements and open issues.`
                      : `${selectedDept.department} is balanced and on track across all three pillars.`}
              </span>
            </div>
            <button type="button" className="btn pri" style={{ justifyContent: 'center' }} onClick={() => { setSelectedDept(null); navigate('/gamification/challenges'); }}>
              Launch department challenge
            </button>
            <button type="button" className="btn out" style={{ justifyContent: 'center' }} onClick={() => { setSelectedDept(null); navigate('/environmental/transactions'); }}>
              Inspect carbon transactions
            </button>
          </>
        )}
      </aside>
    </>
  );
}

function EmployeeDashboard({ data, reload }) {
  const { user } = useAuth();
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);
  const me = data.me;
  const firstName = user ? user.name.split(' ')[0] : 'there';

  const acknowledge = async (policyId) => {
    setBusyId(policyId);
    try {
      await api(`/policies/${policyId}/acknowledge`, { method: 'POST' });
      toast('Policy acknowledged — recorded with timestamp');
      reload();
    } catch (err) {
      toast(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="pagehead">
        <div>
          <div className="eyebrow"><span className="ld" />Personal Snapshot</div>
          <h1>Welcome back, {firstName}</h1>
          <p style={{ marginTop: 2 }}>Your sustainability progress, active challenges, and pending policy actions.</p>
        </div>
      </div>

      <div className="grid g4">
        <KpiCard label="My XP" value={Number(me.xp).toLocaleString()} accent="var(--game-acc)" />
        <KpiCard label="Redeemable points" value={me.points} accent="var(--overall)" suffix=" pts" />
        <KpiCard label="Badges earned" value={me.badge_count} accent="var(--gov)" suffix={` / ${me.badge_total}`} />
        <KpiCard label="Leaderboard rank" value={me.rank ? `#${me.rank}` : '—'} accent="var(--soc)" />
      </div>

      <section className="dash-card">
        <div className="dash-card-top">
          <div>
            <div className="dash-card-title">My active challenges</div>
            <div className="dash-card-sub">Finish before the deadline to earn XP</div>
          </div>
        </div>
        <DataTable columns={['Challenge', 'Progress', 'Status']} empty="No active challenges — join one under Gamification."
          rows={data.my_challenges.map((c) => ({
            key: c.id,
            cells: [
              <span className="b">{c.challenge}</span>,
              <div style={{ minWidth: 150 }}><MeterRow value={c.progress} accent="var(--overall)" /></div>,
              <StatusPill status={c.status} />,
            ],
          }))} />
      </section>

      <section className="dash-card">
        <div className="dash-card-top">
          <div>
            <div className="dash-card-title">Pending policy acknowledgements</div>
            <div className="dash-card-sub">Required by Governance — reminders are sent automatically</div>
          </div>
        </div>
        <ul className="alist">
          {data.pending_acks.length === 0 && <li className="mut">Nothing pending — you're up to date.</li>}
          {data.pending_acks.map((a) => (
            <li key={a.policy_id} style={{ alignItems: 'center' }}>
              <span className="act-svg-ico" style={{ background: 'var(--gov-soft)', color: 'var(--gov)' }}><MonoIcon name="check" /></span>
              <span>
                <b>{a.name}</b> <span className="mono mut">{a.version}</span><br />
                <span className="mut" style={{ fontSize: 12 }}>Due {a.due}</span>
              </span>
              <button className="btn gov sm" style={{ marginLeft: 'auto' }}
                disabled={busyId === a.policy_id} onClick={() => acknowledge(a.policy_id)}>
                Acknowledge
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/* ---------- Super Admin (platform overview) ---------- */

function AlertBlock({ alert, sending, onSend, onAck }) {
  return (
    <div className={`note ${alert.severity === 'high' ? 'dgr' : 'warn'}`}
      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 7, marginTop: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Chip mono>{alert.ouid}</Chip>
        <b>{alert.org}</b>
        <SeverityPill severity={alert.severity} />
        <span style={{ marginLeft: 'auto', fontSize: 11.5, opacity: 0.8 }}>{alert.when}</span>
      </div>
      <p>{alert.msg}</p>
      <p><b>Where to act:</b> {alert.target}</p>
      <p><b>Suggested plan:</b> {alert.suggestion}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
        <button className="btn pri sm" disabled={sending} onClick={onSend}>
          {sending ? 'Sending…' : 'Send suggestion to admin'}
        </button>
        <button className="btn out sm" onClick={onAck}>Acknowledge</button>
      </div>
    </div>
  );
}

function SuperDashboard({ data, reload }) {
  const toast = useToast();
  const [dismissed, setDismissed] = useState({});
  const [togBusy, setTogBusy] = useState(false);
  const [sendBusy, setSendBusy] = useState(null);
  const k = data.kpis;

  const setAlerting = async (enabled) => {
    if (togBusy) return;
    setTogBusy(true);
    try {
      const res = await api('/platform/alerting', { method: 'PUT', body: { enabled } });
      toast(res.alerting_enabled
        ? 'Platform alerting enabled — alerts recomputed live'
        : 'Platform alerting disabled');
      reload();
    } catch (err) {
      toast(err.message);
    } finally {
      setTogBusy(false);
    }
  };

  const sendSuggestion = async (alert, idx) => {
    setSendBusy(idx);
    try {
      const res = await api('/platform/suggestions', {
        method: 'POST',
        body: { ouid: alert.ouid, message: alert.suggestion },
      });
      toast(`Sent to ${res && res.sent_to ? res.sent_to : alert.org}`);
    } catch (err) {
      toast(err.message);
    } finally {
      setSendBusy(null);
    }
  };

  const visibleAlerts = data.alerts
    .map((a, i) => ({ a, i }))
    .filter(({ i }) => !dismissed[i]);

  return (
    <>
      <div className="pagehead">
        <div>
          <div className="eyebrow"><span className="ld" />Platform Tier · {k.organizations} Tenants</div>
          <h1>Platform overview</h1>
          <p style={{ marginTop: 2 }}>All organizations — ESG posture, goal delivery, and live interventions.</p>
        </div>
      </div>

      <div className="grid g4 big">
        <KpiCard label="Organizations" value={k.organizations} accent="var(--gov)" />
        <KpiCard label="Avg ESG score" value={k.avg_esg} accent="var(--overall)" suffix=" / 100" />
        <KpiCard label="Goals on track" value={k.goals_on_track} accent="var(--env)" suffix={` of ${k.goals_total}`} />
        <KpiCard label="Goals at risk" value={k.goals_at_risk} accent="var(--soc)" />
      </div>

      <section className="dash-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <h2 style={{ marginBottom: 0 }}>Alerts &amp; interventions</h2>
          <Pill tone="pri">Premium</Pill>
        </div>
        <p className="sub">Underperformance alerts across organizations, with suggested action plans</p>
        <Toggle title="Platform alerting" sub="Master switch — alerts recompute from this month's live scores"
          on={data.alerting_enabled} onChange={setAlerting} />
        {!data.alerting_enabled && (
          <p className="hint">Alerting is off — turn it on to see live underperformance alerts and suggested interventions.</p>
        )}
        {data.alerting_enabled && visibleAlerts.length === 0 && (
          <p className="hint">No alerts — every organization is above its thresholds.</p>
        )}
        {data.alerting_enabled && visibleAlerts.map(({ a, i }) => (
          <AlertBlock key={i} alert={a} sending={sendBusy === i}
            onSend={() => sendSuggestion(a, i)}
            onAck={() => setDismissed((d) => ({ ...d, [i]: true }))} />
        ))}
      </section>

      <section className="dash-card">
        <div className="dash-card-top">
          <div>
            <div className="dash-card-title">Organizations</div>
            <div className="dash-card-sub">Live ESG posture per tenant — sorted by overall score</div>
          </div>
        </div>
        <DataTable columns={['OUID', 'Organization', 'ESG Admin', { label: 'Employees', num: true }, { label: 'E', num: true }, { label: 'S', num: true }, { label: 'G', num: true }, 'Overall']}
          empty="No organizations onboarded yet."
          rows={data.orgs.map((o) => ({
            key: o.id,
            cells: [
              <Chip mono>{o.ouid}</Chip>,
              <span className="b">{o.name}</span>,
              o.admin,
              <span className="num">{o.employees}</span>,
              <span className={`heat ${heatClass(o.E)}`}>{Math.round(o.E)}</span>,
              <span className={`heat ${heatClass(o.S)}`}>{Math.round(o.S)}</span>,
              <span className={`heat ${heatClass(o.G)}`}>{Math.round(o.G)}</span>,
              <div style={{ minWidth: 140 }}>
                <MeterRow value={o.overall} accent={o.overall < 72 ? 'var(--soc)' : 'var(--overall)'} />
              </div>,
            ],
          }))} />
      </section>

      <section className="dash-card">
        <div className="dash-card-top">
          <div>
            <div className="dash-card-title">Sustainability goals — all organizations</div>
            <div className="dash-card-sub">Every tenant goal, sorted by progress — worst first</div>
          </div>
        </div>
        <DataTable columns={['Org', 'Goal', 'Department', 'Progress', 'Deadline', 'Status']}
          empty="No goals defined anywhere yet."
          rows={data.all_goals.map((g, i) => ({
            key: `${g.ouid}-${g.id ?? i}`,
            cells: [
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Chip mono>{g.ouid}</Chip><span className="b">{g.org}</span>
              </span>,
              g.name,
              g.department,
              <div style={{ minWidth: 140 }}><MeterRow value={g.progress} accent="var(--env)" /></div>,
              <span className="mut">{g.deadline}</span>,
              <StatusPill status={g.status} />,
            ],
          }))} />
      </section>
    </>
  );
}

export default function Dashboard() {
  const { data, error, loading, reload } = useApi('/dashboard');
  if (loading) return <p className="loading">Loading dashboard…</p>;
  if (error) return <p className="loaderr">{error}</p>;
  if (data.role === 'super') return <SuperDashboard data={data} reload={reload} />;
  return data.role === 'admin'
    ? <AdminDashboard data={data} />
    : <EmployeeDashboard data={data} reload={reload} />;
}
