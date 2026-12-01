import { useEffect, useMemo, useState } from 'preact/hooks';
import ToolStage from './lib/ToolStage';
import { useHashState, type Schema } from './lib/useHashState';
import { Chip, Field, NumberInput, Toggle } from './lib/ui';

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)', symbol: '$', locale: 'en-US' },
  { value: 'EUR', label: 'Euro (€)', symbol: '€', locale: 'de-DE' },
  { value: 'GBP', label: 'British pound (£)', symbol: '£', locale: 'en-GB' },
  { value: 'CAD', label: 'Canadian dollar (C$)', symbol: 'C$', locale: 'en-CA' },
  { value: 'AUD', label: 'Australian dollar (A$)', symbol: 'A$', locale: 'en-AU' },
  { value: 'INR', label: 'Indian rupee (₹)', symbol: '₹', locale: 'en-IN' },
] as const;

type Settings = {
  heading: string;
  subtotal: number;
  tips: number[];
  currency: string;
  custom: boolean;
  notip: boolean;
  joke: boolean;
};

const SCHEMA: Schema<Settings> = {
  heading: 'string', subtotal: 'number', tips: 'numbers', currency: 'string', custom: 'bool', notip: 'bool', joke: 'bool',
};

const PRESETS: { label: string; settings: Pick<Settings, 'heading' | 'subtotal' | 'tips' | 'joke'> }[] = [
  { label: 'Restaurant', settings: { heading: 'Add a Tip', subtotal: 40, tips: [18, 20, 25], joke: false } },
  { label: 'Coffee shop', settings: { heading: 'Add a tip?', subtotal: 5.5, tips: [20, 25, 30], joke: false } },
  { label: 'Self-checkout', settings: { heading: 'Leave a tip for your self-checkout?', subtotal: 12.49, tips: [25, 30, 35], joke: true } },
  { label: 'Joke', settings: { heading: 'Tip for holding the door?', subtotal: 0.5, tips: [50, 75, 100], joke: true } },
];

const DEFAULTS: Settings = { ...PRESETS[0].settings, currency: 'USD', custom: true, notip: true };

// Joke mode: "No Tip" has to be confirmed once per line before it goes through.
const GUILT_LINES = [
  'Are you sure? This screen has feelings.',
  'The card reader will remember this.',
  'Somewhere, a tablet sheds a single tear.',
];

// How long the thank-you screen stays up before the next customer's turn.
const RESET_MS = 6000;

type Stage =
  | { kind: 'choose' }
  | { kind: 'custom' }
  | { kind: 'confirmNoTip'; step: number }
  | { kind: 'done'; tip: number };

export default function TipScreen() {
  const { state: s, update, launch, setLaunch, shareUrl } = useHashState(SCHEMA, DEFAULTS);
  const [stage, setStage] = useState<Stage>({ kind: 'choose' });
  const [customTip, setCustomTip] = useState('');

  const cur = CURRENCIES.find((c) => c.value === s.currency) ?? CURRENCIES[0];
  const money = (v: number) => `${cur.symbol}${v.toLocaleString(cur.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const bill = Math.max(0, s.subtotal);
  const amounts = useMemo(() => s.tips.map((p) => bill * (p / 100)), [s.tips, bill]);

  useEffect(() => {
    if (stage.kind !== 'done') return;
    const t = window.setTimeout(() => setStage({ kind: 'choose' }), RESET_MS);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Any settings change shows the result straight away on the choose screen.
  useEffect(() => { setStage({ kind: 'choose' }); }, [s.heading, s.subtotal, s.tips.join(), s.custom, s.notip, s.joke, s.currency]);

  const pressNoTip = () => setStage(s.joke ? { kind: 'confirmNoTip', step: 0 } : { kind: 'done', tip: 0 });
  const confirmNoTip = (step: number) =>
    setStage(step + 1 < GUILT_LINES.length ? { kind: 'confirmNoTip', step: step + 1 } : { kind: 'done', tip: 0 });
  const addCustom = () => {
    const n = Number(customTip);
    if (!Number.isFinite(n) || n < 0 || customTip === '') return;
    setCustomTip('');
    setStage({ kind: 'done', tip: n });
  };

  const presetActive = (p: (typeof PRESETS)[number]) =>
    p.settings.heading === s.heading && p.settings.subtotal === s.subtotal && p.settings.joke === s.joke &&
    p.settings.tips.join() === s.tips.join();

  const screen = () => (
    <div class="tip">
      {stage.kind === 'choose' && (
        <div class="tip-inner">
          <p class="tip-h">{s.heading || 'Add a Tip'}</p>
          <p class="tip-sub">Subtotal {money(bill)}</p>
          <div class="tip-grid">
            {s.tips.map((pct, i) => (
              <button type="button" class="tip-tile" key={i} aria-label={`${pct}% tip, ${money(amounts[i])}`} onClick={() => setStage({ kind: 'done', tip: amounts[i] })}>
                <strong>{pct}%</strong>
                <span>{money(amounts[i])}</span>
              </button>
            ))}
          </div>
          {(s.custom || s.notip) && (
            <div class={`tip-row${s.custom && s.notip ? ' two' : ''}`}>
              {s.custom && <button type="button" class="tip-alt" onClick={() => setStage({ kind: 'custom' })}>Custom Tip</button>}
              {s.notip && <button type="button" class="tip-alt" onClick={pressNoTip}>No Tip</button>}
            </div>
          )}
        </div>
      )}

      {stage.kind === 'custom' && (
        <div class="tip-inner">
          <p class="tip-h">Enter a tip amount</p>
          <div class="tip-input">
            <span aria-hidden="true">{cur.symbol}</span>
            <input
              autoFocus
              type="number"
              inputMode="decimal"
              aria-label="Custom tip amount"
              value={customTip}
              onInput={(e) => setCustomTip((e.currentTarget as HTMLInputElement).value)}
              onKeyDown={(e) => { if (e.key === 'Enter') addCustom(); }}
            />
          </div>
          <div class="tip-row two">
            <button type="button" class="tip-alt" onClick={() => setStage({ kind: 'choose' })}>Back</button>
            <button type="button" class="tip-alt solid" onClick={addCustom} disabled={customTip === ''}>Add Tip</button>
          </div>
        </div>
      )}

      {stage.kind === 'confirmNoTip' && (
        <div class="tip-inner">
          <p class="tip-h">{GUILT_LINES[stage.step]}</p>
          <div class="tip-row two">
            <button type="button" class="tip-alt solid" onClick={() => setStage({ kind: 'choose' })}>Add a Tip</button>
            <button type="button" class="tip-alt quiet" onClick={() => confirmNoTip(stage.step)}>Yes, no tip</button>
          </div>
        </div>
      )}

      {stage.kind === 'done' && (
        <button type="button" class="tip-inner tip-done" onClick={() => setStage({ kind: 'choose' })}>
          <svg class="tip-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25" /><path d="m15 27 7 7 15-16" /></svg>
          <span class="tip-h">{stage.tip === 0 && s.joke ? 'Okay then.' : 'Thank you!'}</span>
          <span class="tip-sub">Tip {money(stage.tip)}</span>
          <span class="tip-total">Total {money(bill + stage.tip)}</span>
          <span class="tip-again">Tap to start over</span>
        </button>
      )}
    </div>
  );

  const panel = (
    <>
      <Field label="Heading">
        <input class="input" type="text" aria-label="Heading" value={s.heading} maxLength={80} onInput={(e) => update({ heading: (e.currentTarget as HTMLInputElement).value })} />
      </Field>
      <div class="row">
        <Field label="Subtotal">
          <NumberInput label="Subtotal" value={s.subtotal} min={0} step={0.01} prefix={cur.symbol} onChange={(v) => update({ subtotal: v })} />
        </Field>
        <Field label="Currency">
          <select class="select" aria-label="Currency" value={s.currency} onChange={(e) => update({ currency: (e.currentTarget as HTMLSelectElement).value })}>
            {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
      </div>
      <div class="field">
        <span class="field-label">Tip options</span>
        <div class="row3">
          {s.tips.map((pct, i) => (
            <NumberInput key={i} label={`Tip option ${i + 1}`} value={pct} min={0} max={999} suffix="%" onChange={(v) => update({ tips: s.tips.map((p, j) => (j === i ? v : p)) })} />
          ))}
        </div>
      </div>
      <hr />
      <div>
        <Toggle label="Custom Tip button" checked={s.custom} onChange={(v) => update({ custom: v })} />
        <Toggle label="No Tip button" checked={s.notip} onChange={(v) => update({ notip: v })} />
        <Toggle label="Joke mode: No Tip guilt-trips them" checked={s.joke} onChange={(v) => update({ joke: v })} />
      </div>
    </>
  );

  return (
    <ToolStage
      label="Tip screen"
      screenClass="tip-screen"
      cursor="idle"
      renderScreen={screen}
      chips={PRESETS.map((p) => (
        <Chip key={p.label} active={presetActive(p)} onClick={() => update({ ...p.settings, tips: [...p.settings.tips], notip: true })}>{p.label}</Chip>
      ))}
      panel={panel}
      shareUrl={shareUrl}
      launch={launch}
      setLaunch={setLaunch}
    />
  );
}
