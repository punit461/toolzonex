import { useEffect, useRef, useState } from 'preact/hooks';
import ToolStage from './lib/ToolStage';
import { useHashState, type Schema } from './lib/useHashState';
import { Chip, Icon } from './lib/ui';
import { paintBrokenScreen, seededRng, type ArtStyle } from './lib/brokenScreenArt';

type Settings = { style: string; seed: number };
const SCHEMA: Schema<Settings> = { style: 'string', seed: 'number' };
const DEFAULTS: Settings = { style: 'lcd', seed: 1 };

const STYLES: { id: ArtStyle; label: string }[] = [
  { id: 'lcd', label: 'Broken LCD' },
  { id: 'shattered', label: 'Shattered' },
  { id: 'crack', label: 'Cracked glass' },
];
// Offsets so switching style with the same seed doesn't reuse the same random stream.
const STYLE_SEED: Record<ArtStyle, number> = { lcd: 11, shattered: 23, crack: 37 };

/** One crack: a copy of the licensed crack photo. x/y are fractions of the screen. */
interface Crack { x: number; y: number; rotate: number; scale: number }

const CRACK_SRC = '/broken-glass-cracks.webp';
// Where the impact point sits in the photo, as fractions of its size.
const IMPACT = { x: 0.55, y: 0.45 };

export default function BrokenScreen() {
  const { state: s, update, launch, setLaunch, shareUrl } = useHashState(SCHEMA, DEFAULTS);
  const style: ArtStyle = (STYLES.some((x) => x.id === s.style) ? s.style : 'lcd') as ArtStyle;
  const [custom, setCustom] = useState<string | null>(null);
  const [useCustom, setUseCustom] = useState(false);
  const [taps, setTaps] = useState<Crack[]>([]);
  const [seeded, setSeeded] = useState<Crack[]>([]);
  const screenRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  // Paint the chosen style at the screen's size, and again on resize (entering
  // fullscreen). The seeded generator keeps the same pattern at every size.
  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const draw = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rng = seededRng(s.seed + STYLE_SEED[style]);
      const { impacts } = paintBrokenScreen(ctx, w, h, style, rng);
      // The photo is landscape; on a portrait screen the main break turns sideways.
      const baseTurn = h > w ? 90 : 0;
      setSeeded(impacts.map((p, i) => ({
        x: p.x / w, y: p.y / h,
        rotate: (i === 0 ? baseTurn : rng() * 360) + (rng() - 0.5) * 30,
        scale: p.scale,
      })));
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(box);
    return () => observer.disconnect();
  }, [style, s.seed]);

  const addCrack = (e: PointerEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTaps((prev) => [...prev, {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      rotate: Math.random() * 360,
      scale: 0.45 + Math.random() * 0.3,
    }]);
    // A short buzz on phones that support it makes the "crack" feel physical.
    navigator.vibrate?.(30);
  };

  const onUpload = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    setCustom(objectUrl.current);
    setUseCustom(true);
    input.value = '';
  };

  const cracks = [...(useCustom ? seeded.slice(0, 1) : seeded), ...taps];

  const screen = () => (
    <div class="broken" ref={screenRef} onPointerDown={addCrack}>
      <canvas class="broken-bg" ref={canvasRef} aria-hidden="true" />
      {useCustom && custom && <img class="broken-bg" src={custom} alt="" draggable={false} />}
      {cracks.map((c, i) => (
        <img
          key={i}
          class="crack"
          src={CRACK_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{
            left: `${c.x * 100}%`,
            top: `${c.y * 100}%`,
            width: `${125 * c.scale}cqmax`,
            transformOrigin: `${IMPACT.x * 100}% ${IMPACT.y * 100}%`,
            transform: `translate(-${IMPACT.x * 100}%, -${IMPACT.y * 100}%) rotate(${c.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );

  const panel = (
    <>
      <p class="panel-note">Tap or click the screen to add a crack where it lands. In fullscreen, every touch cracks it further.</p>
      <div class="panel-actions">
        <button type="button" class="btn btn-sm" onClick={() => update({ seed: Math.floor(Math.random() * 100000) + 2 })} disabled={useCustom}>
          <Icon name="reset" /> New pattern
        </button>
        <button type="button" class="btn btn-sm" onClick={() => setTaps([])} disabled={taps.length === 0}>Clear tap cracks</button>
      </div>
      <hr />
      <div class="field">
        <span class="field-label">Crack their own screen</span>
        <p class="panel-note">Upload a screenshot of their home screen or desktop and the cracks go over it. The image stays on this device.</p>
        <div class="panel-actions">
          <button type="button" class="btn btn-sm" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Upload screenshot</button>
          {custom && (
            <button type="button" class="btn btn-sm btn-ghost" onClick={() => setUseCustom(!useCustom)}>
              {useCustom ? 'Use drawn screen' : 'Use my screenshot'}
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden aria-label="Upload a screenshot" onChange={onUpload} />
      </div>
    </>
  );

  return (
    <ToolStage
      label="Broken screen"
      screenClass="broken-screen"
      cursor="always"
      renderScreen={screen}
      chips={[
        ...STYLES.map((x) => (
          <Chip key={x.id} active={!useCustom && style === x.id} onClick={() => { setUseCustom(false); update({ style: x.id }); }}>{x.label}</Chip>
        )),
        ...(custom ? [<Chip key="custom" active={useCustom} onClick={() => setUseCustom(true)}>My screenshot</Chip>] : []),
      ]}
      panel={panel}
      shareUrl={shareUrl}
      launch={launch}
      setLaunch={setLaunch}
    />
  );
}
