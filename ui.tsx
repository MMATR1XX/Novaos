import { useId } from "react";
import type { CSSProperties, ReactNode } from "react";

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch${checked ? " on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-knob" />
    </button>
  );
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  label,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      className="slider"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ "--fill": `${pct}%` } as CSSProperties}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  label,
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
  label: string;
}) {
  return (
    <div className={`segmented ${size}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          className={value === o.value ? "active" : ""}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant = "secondary",
  icon,
  size = "md",
  disabled,
  title,
  className = "",
}: {
  children?: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: ReactNode;
  size?: "sm" | "md";
  disabled?: boolean;
  title?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`btn ${variant} ${size} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

export function SettingRow({
  title,
  desc,
  children,
  icon,
}: {
  title: string;
  desc?: string;
  children?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="setting-row">
      {icon ? <div className="setting-icon">{icon}</div> : null}
      <div className="setting-copy">
        <div className="setting-title">{title}</div>
        {desc ? <div className="setting-desc">{desc}</div> : null}
      </div>
      {children ? <div className="setting-control">{children}</div> : null}
    </div>
  );
}

export function Sparkline({
  data,
  height = 64,
  accent,
  area = true,
  className = "",
}: {
  data: number[];
  height?: number;
  accent?: string;
  area?: boolean;
  className?: string;
}) {
  const gid = useId().replace(/[:]/g, "");
  const safe = data.length > 1 ? data : [0, 0];
  const min = Math.min(...safe) * 0.96;
  const max = Math.max(...safe) * 1.04;
  const span = max - min || 1;
  const points = safe
    .map((v, i) => {
      const x = (i / (safe.length - 1)) * 100;
      const y = 100 - ((v - min) / span) * 100;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
  const color = accent ?? "var(--accent)";
  return (
    <svg
      className={`spark ${className}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ height }}
      role="img"
      aria-label="Performance history"
    >
      <defs>
        <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="0" y1="25" x2="100" y2="25" stroke="var(--chart-grid)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="0" y1="50" x2="100" y2="50" stroke="var(--chart-grid)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="0" y1="75" x2="100" y2="75" stroke="var(--chart-grid)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {area ? <polygon points={`0,100 ${points} 100,100`} fill={`url(#fill-${gid})`} /> : null}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Ring({
  value,
  size = 72,
  label,
  sub,
}: {
  value: number;
  size?: number;
  label?: string;
  sub?: string;
}) {
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const dash = (Math.min(100, Math.max(0, value)) / 100) * circumference;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" style={{ width: size, height: size }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--chart-grid)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dasharray .5s var(--ease)" }}
        />
      </svg>
      <div className="ring-text">
        <span className="ring-value num">{label ?? `${Math.round(value)}%`}</span>
        {sub ? <span className="ring-sub">{sub}</span> : null}
      </div>
    </div>
  );
}

export function Meter({
  value,
  tone = "accent",
  height = 6,
}: {
  value: number;
  tone?: "accent" | "ok" | "warn";
  height?: number;
}) {
  const color = tone === "ok" ? "var(--ok)" : tone === "warn" ? "var(--warn)" : "var(--accent)";
  return (
    <div className="meter" style={{ height }}>
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}
