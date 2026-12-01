import { useEffect, useRef, useState } from 'preact/hooks';

/**
 * Settings live in the URL hash (#heading=...&tips=18,20,25), never the query
 * string: the canonical URL stays clean, crawlers see one page, and a shared
 * link reopens the screen exactly as it was set up. Only values that differ
 * from the defaults are written, so an untouched page has no hash at all.
 */

export type FieldType = 'string' | 'number' | 'bool' | 'numbers';
export type Schema<T> = { [K in keyof T]: FieldType };

/** Hash key that makes a shared link open on "Tap to start". */
export const LAUNCH_KEY = 'start';

function encodeValue(type: FieldType, value: unknown): string {
  if (type === 'bool') return value ? '1' : '0';
  if (type === 'numbers') return (value as number[]).join(',');
  return String(value);
}

function decodeValue(type: FieldType, raw: string): unknown {
  switch (type) {
    case 'bool': return raw === '1' || raw === 'true';
    case 'number': { const n = Number(raw); return Number.isFinite(n) ? n : undefined; }
    case 'numbers': {
      const list = raw.split(',').map(Number);
      return list.length > 0 && list.every(Number.isFinite) ? list : undefined;
    }
    default: return raw;
  }
}

const same = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((v, i) => v === b[i]) : a === b;

export function encodeState<T extends Record<string, unknown>>(schema: Schema<T>, defaults: T, state: T): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of Object.keys(schema) as (keyof T & string)[]) {
    if (!same(state[key], defaults[key])) params.set(key, encodeValue(schema[key], state[key]));
  }
  return params;
}

export function readHash(): URLSearchParams {
  return new URLSearchParams(window.location.hash.replace(/^#/, ''));
}

export function useHashState<T extends Record<string, unknown>>(schema: Schema<T>, defaults: T) {
  const [state, setState] = useState<T>(defaults);
  const [launch, setLaunch] = useState(false);
  const loaded = useRef(false);

  // Read once after hydration (the server render always uses the defaults).
  useEffect(() => {
    const params = readHash();
    const next = { ...defaults };
    for (const key of Object.keys(schema) as (keyof T & string)[]) {
      const raw = params.get(key);
      if (raw === null) continue;
      const value = decodeValue(schema[key], raw);
      if (value !== undefined) (next as Record<string, unknown>)[key] = value;
    }
    setState(next);
    if (params.get(LAUNCH_KEY) === '1') setLaunch(true);
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the address bar in step, without adding history entries.
  useEffect(() => {
    if (!loaded.current) return;
    const id = window.setTimeout(() => {
      const hash = encodeState(schema, defaults, state).toString();
      const url = window.location.pathname + window.location.search + (hash ? `#${hash}` : '');
      if (url !== window.location.pathname + window.location.search + window.location.hash) {
        window.history.replaceState(window.history.state, '', url);
      }
    }, 250);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const update = (patch: Partial<T>) => setState((prev) => ({ ...prev, ...patch }));

  /** Absolute link to this page with the current settings, optionally opening on "Tap to start". */
  const shareUrl = (withLaunch: boolean) => {
    const params = encodeState(schema, defaults, state);
    if (withLaunch) params.set(LAUNCH_KEY, '1');
    const hash = params.toString();
    return `${window.location.origin}${window.location.pathname}${hash ? `#${hash}` : ''}`;
  };

  return { state, setState, update, launch, setLaunch, shareUrl };
}
