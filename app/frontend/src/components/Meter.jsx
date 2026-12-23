import { useEffect, useState } from 'react';

const clampPct = (v) => Math.max(0, Math.min(100, Number(v) || 0));

function useAnimatedWidth(value) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready ? clampPct(value) : 0;
}

/** Bare meter bar with smooth fill entrance. */
export default function Meter({ value, accent, height, style }) {
  const w = useAnimatedWidth(value);
  return (
    <div className="meter" style={{ '--acc': accent, height, ...style }}>
      <i style={{ width: `${w}%` }} />
    </div>
  );
}

/** Meter with value number to the right (table cells). */
export function MeterRow({ value, accent, suffix = '' }) {
  const w = useAnimatedWidth(value);
  return (
    <div className="mrow" style={{ '--acc': accent }}>
      <div className="meter" style={{ flex: 1 }}>
        <i style={{ width: `${w}%` }} />
      </div>
      <span className="num mut" style={{ fontSize: 12 }}>{Math.round(Number(value) || 0)}{suffix}</span>
    </div>
  );
}

/** Labeled meter (stat lists). */
export function LabeledMeter({ label, value, accent, display }) {
  const w = useAnimatedWidth(value);
  return (
    <div className="mlabeled" style={{ '--acc': accent }}>
      <div className="t"><span>{label}</span><b>{display ?? `${Math.round(Number(value) || 0)}%`}</b></div>
      <div className="meter"><i style={{ width: `${w}%` }} /></div>
    </div>
  );
}
