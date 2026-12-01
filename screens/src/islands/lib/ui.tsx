import type { ComponentChildren, JSX } from 'preact';

const PATHS: Record<string, JSX.Element> = {
  fullscreen: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  sliders: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  share: <><path d="M12 3v12M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  keyboard: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  upload: <><path d="M12 15V4M7 9l5-5 5 5" /><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></>,
  reset: <><path d="M4 12a8 8 0 1 0 2.3-5.6" /><path d="M4 4v4h4" /></>,
};

export function Icon({ name }: { name: keyof typeof PATHS | string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export function Field({ label, children }: { label: string; children: ComponentChildren }) {
  return (
    <label class="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="toggle">
      <span>{label}</span>
      <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(e) => onChange((e.currentTarget as HTMLInputElement).checked)} />
    </label>
  );
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ComponentChildren }) {
  return (
    <button type="button" class="chip" aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div class="field">
      <span class="field-label" id={`seg-${label}`}>{label}</span>
      <div class="seg" role="group" aria-labelledby={`seg-${label}`}>
        {options.map((o) => (
          <button type="button" key={String(o.value)} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

/** Number input that tolerates an empty field while typing. */
export function NumberInput({ value, onChange, min, max, step, label, prefix, suffix }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string; prefix?: string; suffix?: string;
}) {
  const input = (
    <input
      class="input"
      type="number"
      inputMode="decimal"
      aria-label={label}
      value={Number.isFinite(value) ? value : ''}
      min={min}
      max={max}
      step={step}
      onFocus={(e) => (e.currentTarget as HTMLInputElement).select()}
      onInput={(e) => {
        const raw = (e.currentTarget as HTMLInputElement).value;
        if (raw === '') return;
        let n = Number(raw);
        if (!Number.isFinite(n)) return;
        if (min !== undefined) n = Math.max(min, n);
        if (max !== undefined) n = Math.min(max, n);
        onChange(n);
      }}
    />
  );
  if (!prefix && !suffix) return input;
  return (
    <div class={`affix${suffix ? ' end' : ''}`}>
      {input}
      <i aria-hidden="true">{prefix ?? suffix}</i>
    </div>
  );
}
