import { useEffect, useState } from 'preact/hooks';
import ToolStage from './lib/ToolStage';
import { useHashState, type Schema } from './lib/useHashState';
import { Field } from './lib/ui';

interface Props { color: string; name: string; light?: number }

// The colour pages, in swatch order. Kept here (not imported from the page
// data) so the island stays small.
const PALETTE = [
  { slug: 'black-screen', name: 'Black', hex: '000000' },
  { slug: 'white-screen', name: 'White', hex: 'ffffff' },
  { slug: 'red-screen', name: 'Red', hex: 'e11d48' },
  { slug: 'blue-screen', name: 'Blue', hex: '1a56db' },
  { slug: 'green-screen', name: 'Green', hex: '00b140' },
  { slug: 'yellow-screen', name: 'Yellow', hex: 'eab308' },
  { slug: 'orange-screen', name: 'Orange', hex: 'f97316' },
  { slug: 'pink-screen', name: 'Pink', hex: 'ec4899' },
  { slug: 'purple-screen', name: 'Purple', hex: '7c3aed' },
];

type Settings = { color: string; bright: number; warmth: number };
const SCHEMA: Schema<Settings> = { color: 'string', bright: 'number', warmth: 'number' };

const isHex = (v: string) => /^[0-9a-f]{6}$/i.test(v);

/** Lighting screen colour: cool daylight at 0, neutral white at 50, candle-warm at 100. */
function warmColor(w: number): string {
  const cool = [228, 238, 255];
  const neutral = [255, 255, 255];
  const warm = [255, 206, 150];
  const [a, b, t] = w < 50 ? [cool, neutral, w / 50] : [neutral, warm, (w - 50) / 50];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
}

/** Relative luminance, for choosing readable hint text on any colour. */
function luminance(hex: string): number {
  const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export default function ColorScreen({ color, name, light }: Props) {
  const base = color.replace('#', '').toLowerCase();
  const defaults: Settings = { color: base, bright: 100, warmth: 60 };
  const { state: s, update, launch, setLaunch, shareUrl } = useHashState(SCHEMA, defaults);
  const [isFs, setIsFs] = useState(false);
  const hex = isHex(s.color) ? s.color.toLowerCase() : base;
  const custom = !light && hex !== base;
  const fill = light ? warmColor(s.warmth) : `#${hex}`;
  const dim = Math.max(0, Math.min(1, 1 - s.bright / 100));
  // Hint text: whichever of black or white has more contrast on the (dimmed) colour.
  const L = light ? 1 : luminance(hex) * (1 - dim);
  const textColor = (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? '#111' : '#fff';

  // Arrow keys step through the palette while fullscreen (in place, no reload).
  useEffect(() => {
    if (light || !isFs) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const i = Math.max(0, PALETTE.findIndex((p) => p.hex === hex));
      const next = PALETTE[(i + (e.key === 'ArrowRight' ? 1 : PALETTE.length - 1)) % PALETTE.length];
      update({ color: next.hex });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isFs, hex, light]);

  const screen = ({ isFullscreen }: { isFullscreen: boolean }) => (
    <div class="color" style={{ background: fill }}>
      {dim > 0 && <div class="color-dim" style={{ opacity: dim }} />}
      {!isFullscreen && (
        <p class="color-hint" style={{ color: textColor }}>
          {custom ? `#${hex.toUpperCase()}` : name} · click to go fullscreen
        </p>
      )}
    </div>
  );

  const panel = (
    <>
      {light ? (
        <Field label={`Warmth: ${s.warmth < 40 ? 'cool daylight' : s.warmth > 70 ? 'warm' : 'neutral'}`}>
          <input type="range" min={0} max={100} value={s.warmth} aria-label="Warmth" onInput={(e) => update({ warmth: Number((e.currentTarget as HTMLInputElement).value) })} />
        </Field>
      ) : (
        <div class="field">
          <span class="field-label">Any colour</span>
          <div class="color-pick">
            <input type="color" value={`#${hex}`} aria-label="Pick a colour" onInput={(e) => update({ color: (e.currentTarget as HTMLInputElement).value.slice(1) })} />
            <input class="input" type="text" aria-label="Hex colour" value={`#${hex.toUpperCase()}`} maxLength={7}
              onChange={(e) => { const v = (e.currentTarget as HTMLInputElement).value.replace('#', ''); if (isHex(v)) update({ color: v.toLowerCase() }); }} />
          </div>
        </div>
      )}
      <Field label={`Brightness: ${s.bright}%`}>
        <input type="range" min={10} max={100} value={s.bright} aria-label="Brightness" onInput={(e) => update({ bright: Number((e.currentTarget as HTMLInputElement).value) })} />
      </Field>
      {!!light && <p class="panel-note">Also turn the device's own brightness all the way up: this slider can only dim.</p>}
    </>
  );

  // Swatches link to each colour's own page; the current one is marked.
  const chips = light ? undefined : PALETTE.map((p) => (
    <a key={p.slug} class="chip" href={`/${p.slug}`} aria-current={!custom && p.hex === hex ? 'page' : undefined}>
      <span class="dot" style={{ background: `#${p.hex}` }} />{p.name}
    </a>
  ));

  return (
    <ToolStage
      label={name}
      screenClass="color-screen"
      cursor="idle"
      clickPreviewToEnter
      renderScreen={screen}
      chips={chips}
      panel={panel}
      shareUrl={shareUrl}
      launch={launch}
      setLaunch={setLaunch}
      shortcuts={light ? [] : [['← →', 'Previous / next colour (fullscreen)']]}
      onFullscreenChange={setIsFs}
    />
  );
}
