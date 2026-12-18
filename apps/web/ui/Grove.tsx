import type {
  ButtonHTMLAttributes,
  CSSProperties,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import {
  colors,
  fonts,
  icons,
  navigation,
  type Destination,
  type navStyles,
  paw,
  radius,
  space,
  target,
  toneStyles,
  type,
  type IconName,
  type Tone,
} from "@duke/design";
import "./grove.css";
const vars = (items: Record<string, string | number>, prefix = "") =>
  Object.fromEntries(
    Object.entries(items).map(([k, v]) => [
      "--" + prefix + k,
      typeof v === "number" ? v + "px" : v,
    ]),
  );
export const theme: CSSProperties = {
  ...vars(colors),
  ...vars(radius, "round-"),
  ...vars(space, "gap-"),
  ...vars(type, "size-"),
  ...vars(fonts, "font-"),
  ...vars({ target }),
};
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function Logo() {
  return (
    <div className="wordmark">
      <svg
        aria-hidden="true"
        width="35"
        height="35"
        viewBox="0 0 64 64"
        fill="currentColor"
      >
        <ellipse cx="22" cy="13" rx="7" ry="10" transform="rotate(-15 22 13)" />
        <ellipse cx="42" cy="13" rx="7" ry="10" transform="rotate(15 42 13)" />
        <ellipse cx="8" cy="28" rx="6" ry="9" transform="rotate(-29 8 28)" />
        <ellipse cx="56" cy="28" rx="6" ry="9" transform="rotate(29 56 28)" />
        <path fillRule="evenodd" d={paw} />
      </svg>
      Pendoya
    </div>
  );
}
export function Button({
  variant = "primary",
  busy = false,
  disabled,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet" | "danger";
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      className={"action " + variant}
      aria-busy={busy}
      disabled={disabled || busy}
      {...props}
    >
      {busy ? (
        <>
          <span className="spinner" />
          Saving…
        </>
      ) : (
        children
      )}
    </button>
  );
}
export function Field({
  id,
  label,
  error,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
  error?: string;
  hint: string;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...props}
        id={id}
        aria-invalid={!!error}
        aria-describedby={id + "-help"}
      />
      <small id={id + "-help"} role={error ? "alert" : undefined}>
        {error || hint}
      </small>
    </div>
  );
}
export function Notice({
  tone,
  title,
  children,
}: {
  tone: Tone;
  title: string;
  children: ReactNode;
}) {
  const [color, background, icon] = toneStyles[tone];
  return (
    <div
      className="notice"
      role={tone === "urgent" || tone === "error" ? "alert" : "status"}
      style={{ color, background }}
    >
      <Icon name={icon} />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}
export function Choices<T extends string>({
  values,
  value,
  onSelect,
  label,
}: {
  values: readonly T[];
  value: T;
  onSelect: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" className="choices" aria-label={label}>
      {values.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => onSelect(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

export function Navigation({
  active,
  select,
  style,
}: {
  active: Destination;
  select: (label: Destination) => void;
  style: (typeof navStyles)[number];
}) {
  return (
    <nav
      className={style}
      aria-label={style + " navigation"}
      style={
        {
          "--tab": navigation.findIndex(([, tab]) => tab === active),
        } as CSSProperties
      }
    >
      {navigation.map(([icon, label]) => (
        <button
          key={icon}
          type="button"
          aria-label={label}
          aria-current={active === label ? "page" : undefined}
          onClick={() => select(label)}
        >
          <Icon name={icon} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
