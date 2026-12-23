import { useEffect, useRef, useState } from 'react';

/**
 * Mouse-tracked CSS 3D tilt wrapper with a subtle specular glare highlight.
 * GPU-accelerated (transform only), disables tilt cleanly under reduced motion.
 */
export function Tilt3D({ children, className = '', maxTilt = 5, style }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * (maxTilt * 2),
      ry: (px - 0.5) * (maxTilt * 2),
      gx: px * 100,
      gy: py * 100,
      hover: true,
    });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  return (
    <div
      ref={ref}
      className={`tilt3d ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transform: tilt.hover
          ? `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(2px)`
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      }}
    >
      <span
        className="tilt-glare"
        aria-hidden="true"
        style={{
          opacity: tilt.hover ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx.toFixed(1)}% ${tilt.gy.toFixed(1)}%, rgba(255,255,255,0.42), rgba(255,255,255,0) 62%)`,
        }}
      />
      {children}
    </div>
  );
}

/**
 * Pure CSS 3D orbital ESG sphere — 4 tilted spinning rings representing
 * Overall (Ocean Blue), Environmental (Emerald), Social (Coral), and Governance (Indigo).
 */
export function EcoOrb3D({ size = 84 }) {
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
