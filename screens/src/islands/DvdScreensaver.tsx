import { useEffect, useRef, useState } from 'preact/hooks';
import ToolStage from './lib/ToolStage';
import { useHashState, type Schema } from './lib/useHashState';
import { Chip, Field, Icon, Toggle } from './lib/ui';

// No bundled logo: the official DVD Video logo is trademarked artwork. The
// default is the plain word "DVD"; image mode only shows the visitor's upload.
const COLORS = ['#ff3b6b', '#3bd1ff', '#c8f135', '#ffb03b', '#a78bfa', '#ff7a3b', '#ff5cc8', '#2dd4bf'];

const SPEEDS = [
  { label: 'Calm', value: 1 },
  { label: 'Classic', value: 2 },
  { label: 'Fast', value: 4 },
];

type Settings = { text: string; speed: number; counter: boolean };
const SCHEMA: Schema<Settings> = { text: 'string', speed: 'number', counter: 'bool' };
const DEFAULTS: Settings = { text: 'DVD', speed: 2, counter: true };

export default function DvdScreensaver() {
  const { state: s, update, launch, setLaunch, shareUrl } = useHashState(SCHEMA, DEFAULTS);
  const boxRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [corners, setCorners] = useState(0);
  const [flash, setFlash] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  const speedRef = useRef(s.speed);
  speedRef.current = s.speed;

  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  // Bounce at a steady angle, in px per second scaled to the screen, so the
  // speed looks the same in the preview and fullscreen and at any refresh rate.
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const pos = { x: 0.1, y: 0.1, dx: 1, dy: 0.78 };
    let colorIndex = 0;
    let lastX = -1e9;
    let lastY = -1e9;
    const tick = (now: number) => {
      const box = boxRef.current;
      const logo = logoRef.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (box && logo) {
        const cw = box.clientWidth;
        const ch = box.clientHeight;
        const lw = logo.offsetWidth;
        const lh = logo.offsetHeight;
        const v = Math.min(cw, ch) * 0.16 * speedRef.current;
        let x = pos.x * cw + pos.dx * v * dt;
        let y = pos.y * ch + pos.dy * v * dt;
        let bounced = false;
        if (x <= 0 || x + lw >= cw) { pos.dx = -pos.dx; x = Math.max(0, Math.min(x, cw - lw)); bounced = true; lastX = now; }
        if (y <= 0 || y + lh >= ch) { pos.dy = -pos.dy; y = Math.max(0, Math.min(y, ch - lh)); bounced = true; lastY = now; }
        if (bounced) {
          colorIndex = (colorIndex + 1) % COLORS.length;
          setColor(COLORS[colorIndex]);
          // Both walls within ~80ms counts as a corner hit.
          if (Math.abs(lastX - lastY) < 80) {
            setCorners((c) => c + 1);
            setFlash((f) => f + 1);
            lastX = lastY = -1e9;
          }
        }
        pos.x = cw ? x / cw : 0;
        pos.y = ch ? y / ch : 0;
        logo.style.transform = `translate(${x}px, ${y}px)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const onUpload = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    setImage(objectUrl.current);
    input.value = '';
  };
  const clearImage = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    setImage(null);
  };

  const screen = () => (
    <div class="dvd" ref={boxRef}>
      <div class="dvd-logo" ref={logoRef}>
        {image
          ? <img src={image} alt="" draggable={false} />
          : <span style={{ color }}>{s.text || 'DVD'}</span>}
      </div>
      {s.counter && (
        <div class="dvd-count" aria-live="polite">
          {flash > 0 && <span class="dvd-hit" key={flash}>Corner!</span>}
          Corner hits: <b>{corners}</b>
        </div>
      )}
    </div>
  );

  const panel = (
    <>
      <Field label="Logo text">
        <input class="input" type="text" aria-label="Logo text" value={s.text} maxLength={12} disabled={!!image}
          onInput={(e) => update({ text: (e.currentTarget as HTMLInputElement).value.slice(0, 12) })} />
      </Field>
      <div class="field">
        <span class="field-label">Or use an image</span>
        <div class="panel-actions">
          <button type="button" class="btn btn-sm" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Upload logo</button>
          {image && <button type="button" class="btn btn-sm btn-ghost" onClick={clearImage}>Back to text</button>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden aria-label="Upload a logo" onChange={onUpload} />
      </div>
      <hr />
      <Toggle label="Show corner counter" checked={s.counter} onChange={(v) => update({ counter: v })} />
    </>
  );

  return (
    <ToolStage
      label="DVD screensaver"
      screenClass="dvd-screen"
      cursor="idle"
      renderScreen={screen}
      chips={SPEEDS.map((sp) => <Chip key={sp.label} active={s.speed === sp.value} onClick={() => update({ speed: sp.value })}>{sp.label}</Chip>)}
      panel={panel}
      shareUrl={shareUrl}
      launch={launch}
      setLaunch={setLaunch}
    />
  );
}
