/**
 * Crisp SVG segmented donut ring with subtle gaps and interactive hover support.
 * parts: [{ value, color, key? }] — slice size proportional to value.
 * center: text shown in the hole (supports \n line breaks).
 */
export default function Donut({ parts, center, size = 148, stroke = 17, activeKey = null, onHover }) {
  const usable = parts.filter((p) => Number(p.value) > 0);
  const total = usable.reduce((a, p) => a + Number(p.value), 0) || 1;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = usable.length > 1 ? 3.5 : 0;
  let offset = 0;

  const lines = String(center || '').split('\n');

  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line2)" strokeWidth={stroke} />
        {usable.map((p, idx) => {
          const len = Math.max(0, (Number(p.value) / total) * c - gap);
          const curOffset = offset;
          offset += (Number(p.value) / total) * c;
          const dim = activeKey && p.key && activeKey !== p.key;
          return (
            <circle
              key={p.key || idx}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={p.color}
              strokeWidth={stroke}
              strokeDasharray={`${len.toFixed(2)} ${c.toFixed(2)}`}
              strokeDashoffset={(-curOffset).toFixed(2)}
              style={{ opacity: dim ? 0.28 : 1, transition: 'opacity .16s ease', cursor: onHover ? 'pointer' : 'default' }}
              onMouseEnter={() => onHover && p.key && onHover(p.key)}
              onMouseLeave={() => onHover && onHover(null)}
            />
          );
        })}
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center', pointerEvents: 'none',
      }}>
        <b style={{ fontSize: 26, fontWeight: 700, color: 'var(--ink)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
          {lines[0]}
        </b>
        {lines[1] && (
          <span style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 3 }}>{lines[1]}</span>
        )}
      </div>
    </div>
  );
}
