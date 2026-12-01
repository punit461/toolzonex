import { useEffect, useState } from 'preact/hooks';
import ToolStage from './lib/ToolStage';
import { useHashState, type Schema } from './lib/useHashState';
import { Chip, Toggle } from './lib/ui';

const COLORS = [
  { name: 'White', value: '#ffffff', ink: '#000' },
  { name: 'Black', value: '#000000', ink: '#fff' },
  { name: 'Red', value: '#ff0000', ink: '#fff' },
  { name: 'Green', value: '#00ff00', ink: '#000' },
  { name: 'Blue', value: '#0000ff', ink: '#fff' },
];

type Settings = { auto: boolean };
const SCHEMA: Schema<Settings> = { auto: 'bool' };
const DEFAULTS: Settings = { auto: false };
// Slow enough to look at the whole screen; colours change without flashing.
const AUTO_MS = 4000;

export default function DeadPixelTest() {
  const { state: s, update, launch, setLaunch, shareUrl } = useHashState(SCHEMA, DEFAULTS);
  const [i, setI] = useState(0);
  const [isFs, setIsFs] = useState(false);
  const c = COLORS[i];
  const next = () => setI((v) => (v + 1) % COLORS.length);
  const prev = () => setI((v) => (v - 1 + COLORS.length) % COLORS.length);

  useEffect(() => {
    if (!s.auto) return;
    const id = window.setInterval(next, AUTO_MS);
    return () => window.clearInterval(id);
  }, [s.auto]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); prev(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Tap zones: left third goes back, the rest goes forward.
  const onTap = (e: MouseEvent) => {
    if (!isFs) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) prev(); else next();
  };

  const screen = ({ isFullscreen }: { isFullscreen: boolean }) => (
    <div class="pixel" style={{ background: c.value, color: c.ink }} onClick={onTap}>
      <p class="pixel-label" key={i}>{c.name} · {i + 1} of {COLORS.length}</p>
      {!isFullscreen && (
        <>
          <button type="button" class="pixel-nav prev" aria-label="Previous colour" onClick={(e) => { e.stopPropagation(); prev(); }}>‹</button>
          <button type="button" class="pixel-nav next" aria-label="Next colour" onClick={(e) => { e.stopPropagation(); next(); }}>›</button>
        </>
      )}
    </div>
  );

  return (
    <ToolStage
      label="Dead pixel test"
      screenClass="pixel-screen"
      cursor="idle"
      renderScreen={screen}
      chips={COLORS.map((col, j) => (
        <Chip key={col.name} active={i === j} onClick={() => setI(j)}><span class="dot" style={{ background: col.value }} />{col.name}</Chip>
      ))}
      panel={
        <>
          <Toggle label={`Auto-step every ${AUTO_MS / 1000} seconds`} checked={s.auto} onChange={(v) => update({ auto: v })} />
          <p class="panel-note">In fullscreen, tap the left third of the screen to go back and anywhere else to go forward, or use the arrow keys.</p>
        </>
      }
      shareUrl={shareUrl}
      launch={launch}
      setLaunch={setLaunch}
      shortcuts={[['← →', 'Previous / next colour']]}
      onFullscreenChange={setIsFs}
    />
  );
}
