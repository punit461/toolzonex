import { useEffect, useMemo, useState } from 'preact/hooks';
import qrcode from 'qrcode-generator';
import ToolStage from './lib/ToolStage';
import { useHashState, type Schema } from './lib/useHashState';
import { Chip, Field, NumberInput, Segmented } from './lib/ui';

interface Props { os: number; variant: string }

// Real Windows stop codes, most familiar first.
const STOP_CODES = [
  'CRITICAL_PROCESS_DIED',
  'MEMORY_MANAGEMENT',
  'IRQL_NOT_LESS_OR_EQUAL',
  'SYSTEM_SERVICE_EXCEPTION',
  'KERNEL_SECURITY_CHECK_FAILURE',
  'PAGE_FAULT_IN_NONPAGED_AREA',
  'DPC_WATCHDOG_VIOLATION',
  'VIDEO_TDR_FAILURE',
];

const START_PRESETS = [
  { label: 'From 0%', value: 0 },
  { label: 'Halfway', value: 48 },
  { label: 'Stuck at 99%', value: 99 },
];

type Settings = { start: number; code: string; look: string };
const SCHEMA: Schema<Settings> = { start: 'number', code: 'string', look: 'string' };
const DEFAULTS: Settings = { start: 0, code: STOP_CODES[0], look: 'blue' };

/** The QR code on the real screen points at windows.com/stopcode. Drawn once as one SVG path. */
function useStopcodeQr() {
  return useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData('https://www.windows.com/stopcode');
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + 1} ${r + 1}h1v1h-1z`;
    return { size: n + 2, d };
  }, []);
}

/**
 * Counts up the way the real screens do: an update creeps a percent every few
 * seconds with stalls and never reaches 100%, while a crash dump runs to 100%
 * in about a minute. Remounted (via key) when the prank restarts.
 */
function Percent({ start, mode }: { start: number; mode: 'update' | 'bsod' }) {
  const [p, setP] = useState(start);
  useEffect(() => {
    const id = window.setInterval(() => {
      setP((v) => (mode === 'update' ? (v < 99 && Math.random() < 0.35 ? v + 1 : v) : (v < 100 && Math.random() < 0.5 ? v + 1 : v)));
    }, mode === 'update' ? 3000 : 300);
    return () => window.clearInterval(id);
  }, [mode]);
  return <>{p}</>;
}

export default function WindowsScreen({ os, variant }: Props) {
  const { state: s, update, launch, setLaunch, shareUrl } = useHashState(SCHEMA, DEFAULTS);
  const [isFs, setIsFs] = useState(false);
  const qr = useStopcodeQr();
  const isUpdate = variant === 'update';
  const black = !isUpdate && os === 11 && s.look === 'black';
  const runKey = `${isFs}-${s.start}-${s.code}-${s.look}`;
  const sibling = (targetOs: number) => `/windows-${targetOs}-${isUpdate ? 'update' : 'blue'}-screen`;

  const screen = () => (
    <div class={`win${black ? ' black' : ''}`}>
      {isUpdate && (
        <div class="win-update">
          <span class="win-dots"><span /><span /><span /><span /><span /></span>
          <p class="win-big">Working on updates&nbsp;<Percent key={runKey} start={s.start} mode="update" />% complete</p>
          <p class="win-small">{os === 11 ? "Don't turn off your PC. This will take a while." : "Don't turn off your computer"}</p>
        </div>
      )}
      {!isUpdate && black && (
        <div class="win-bsod">
          <p class="win-lead">Your device ran into a problem and needs to restart.</p>
          <p class="win-pct"><Percent key={runKey} start={0} mode="bsod" />% complete</p>
          <p class="win-fine">Stop code: {s.code}</p>
        </div>
      )}
      {!isUpdate && !black && (
        <div class="win-bsod">
          <p class="win-sad">:(</p>
          <p class="win-lead">Your PC ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.</p>
          <p class="win-pct"><Percent key={runKey} start={0} mode="bsod" />% complete</p>
          <div class="win-help">
            <svg class="win-qr" viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label="QR code linking to windows.com/stopcode">
              <rect width={qr.size} height={qr.size} fill="#fff" />
              <path d={qr.d} fill="#0078d4" />
            </svg>
            <div>
              <p class="win-fine">For more information about this issue and possible fixes, visit https://www.windows.com/stopcode</p>
              <p class="win-fine">If you call a support person, give them this info:<br />Stop code: {s.code}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const osSwitch = (
    <div class="field">
      <span class="field-label">Windows version</span>
      <div class="seg" role="group" aria-label="Windows version">
        {[10, 11].map((v) => (
          v === os
            ? <button type="button" key={v} aria-pressed="true">Windows {v}</button>
            // Carries the current settings across to the other version's page.
            : <a key={v} class="seg-link" href={sibling(v)} onClick={(e) => { e.preventDefault(); window.location.href = sibling(v) + window.location.hash; }}>Windows {v}</a>
        ))}
      </div>
    </div>
  );

  const panel = isUpdate ? (
    <>
      {osSwitch}
      <Field label="Start at">
        <NumberInput label="Start at percent" value={s.start} min={0} max={99} suffix="%" onChange={(v) => update({ start: Math.round(v) })} />
      </Field>
      <p class="panel-note">It then creeps up a percent every few seconds, with stalls, and never reaches 100%.</p>
    </>
  ) : (
    <>
      {osSwitch}
      <Field label="Stop code">
        <select class="select" aria-label="Stop code" value={s.code} onChange={(e) => update({ code: (e.currentTarget as HTMLSelectElement).value })}>
          {STOP_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      {os === 11 && (
        <Segmented
          label="Look"
          value={s.look}
          options={[{ value: 'blue', label: 'Classic blue' }, { value: 'black', label: '2025 black' }]}
          onChange={(v) => update({ look: v })}
        />
      )}
      <p class="panel-note">The percentage counts to 100% in about a minute, like a real crash dump.</p>
    </>
  );

  const chips = isUpdate
    ? START_PRESETS.map((p) => <Chip key={p.label} active={s.start === p.value} onClick={() => update({ start: p.value })}>{p.label}</Chip>)
    : STOP_CODES.slice(0, 5).map((c) => <Chip key={c} active={s.code === c} onClick={() => update({ code: c })}>{c}</Chip>);

  return (
    <ToolStage
      label={`Windows ${os} ${isUpdate ? 'update' : 'crash'} screen`}
      screenClass="windows-screen"
      cursor="always"
      renderScreen={screen}
      chips={chips}
      panel={panel}
      shareUrl={shareUrl}
      launch={launch}
      setLaunch={setLaunch}
      onFullscreenChange={setIsFs}
    />
  );
}
