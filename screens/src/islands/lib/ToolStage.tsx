import { Fragment, type ComponentChildren, type JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useFullscreen } from './useFullscreen';
import { Icon } from './ui';
import { LAUNCH_KEY, readHash } from './useHashState';

export interface StageContext { isFullscreen: boolean; enter: () => void; exit: () => void }

interface Props {
  /** Accessible name of the screen, e.g. "Tip screen preview". */
  label: string;
  renderScreen: (ctx: StageContext) => ComponentChildren;
  screenStyle?: JSX.CSSProperties;
  screenClass?: string;
  /** Hide the pointer for the whole fullscreen session (pranks), or only when idle. */
  cursor?: 'always' | 'idle';
  /** Clicking the preview (not fullscreen) goes fullscreen. For screens with nothing to tap. */
  clickPreviewToEnter?: boolean;
  chips?: ComponentChildren;
  panel?: ComponentChildren;
  shareUrl: (launch: boolean) => string;
  launch: boolean;
  setLaunch: (v: boolean) => void;
  /** Extra rows for the "?" shortcut list. */
  shortcuts?: [string, string][];
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export default function ToolStage(props: Props) {
  const { label, renderScreen, screenStyle, screenClass = '', cursor = 'idle', clickPreviewToEnter, chips, panel, shareUrl, launch, setLaunch, shortcuts = [], onFullscreenChange } = props;
  const { targetRef, isFullscreen, cursorHidden, enter, exit, toggle } = useFullscreen<HTMLDivElement>({ cursor });

  const [sheetOpen, setSheetOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hintKey, setHintKey] = useState(0);
  const [isTouch, setIsTouch] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const customiseBtn = useRef<HTMLButtonElement>(null);
  const shareBtn = useRef<HTMLButtonElement>(null);
  const shareMenu = useRef<HTMLDivElement>(null);
  const shortcutsDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setIsTouch(window.matchMedia('(hover: none)').matches);
    setCanNativeShare(typeof navigator.share === 'function' && window.matchMedia('(hover: none)').matches);
  }, []);

  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
    if (isFullscreen) {
      setSheetOpen(false);
      setShareOpen(false);
      setHintKey((k) => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFullscreen]);

  // The fullscreen hint removes itself once its fade has played.
  useEffect(() => {
    if (!hintKey) return;
    const id = window.setTimeout(() => setHintKey(0), 3300);
    return () => window.clearTimeout(id);
  }, [hintKey]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Bottom sheet: focus moves in on open and back to the button on close; Esc closes.
  useEffect(() => {
    if (!sheetOpen) return;
    const first = panelRef.current?.querySelector<HTMLElement>('input, select, button:not(.panel-close), textarea');
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSheetOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      customiseBtn.current?.focus({ preventScroll: true });
    };
  }, [sheetOpen]);

  // Share menu closes on outside click or Esc.
  useEffect(() => {
    if (!shareOpen) return;
    shareMenu.current?.querySelector<HTMLElement>('button')?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!shareMenu.current?.contains(t) && !shareBtn.current?.contains(t)) setShareOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setShareOpen(false); shareBtn.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [shareOpen]);

  // "?" opens the shortcut list.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '?' && !isFullscreen) {
        e.preventDefault();
        const d = shortcutsDialog.current;
        if (d && !d.open) d.showModal();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const doCopy = async (launchLink: boolean) => {
    setShareOpen(false);
    const ok = await copyText(shareUrl(launchLink));
    setToast(ok ? (launchLink ? 'Prank link copied' : 'Link copied') : 'Could not copy. Copy the address bar instead.');
  };

  const doNativeShare = async () => {
    setShareOpen(false);
    try {
      await navigator.share({ title: document.title, url: shareUrl(false) });
    } catch { /* dismissed */ }
  };

  const startFromLaunch = () => {
    setLaunch(false);
    const params = readHash();
    params.delete(LAUNCH_KEY);
    const hash = params.toString();
    window.history.replaceState(window.history.state, '', window.location.pathname + (hash ? `#${hash}` : ''));
    enter();
  };

  const screenClasses = ['screen', screenClass, isFullscreen ? 'is-fs' : '', isFullscreen && cursorHidden ? 'no-cursor' : ''].filter(Boolean).join(' ');

  return (
    <div class="workspace">
      <div class="stage-col">
        <div class="stage">
          <div class="stage-screen-wrap">
            <div
              ref={targetRef}
              class={screenClasses}
              style={screenStyle}
              role="region"
              aria-label={label}
              onClick={clickPreviewToEnter && !isFullscreen ? enter : undefined}
            >
              {renderScreen({ isFullscreen, enter, exit })}
              {hintKey > 0 && (
                <div class="fs-hint" key={hintKey} aria-hidden="true">
                  {isTouch ? 'Swipe back to exit' : 'Press Esc to exit'}
                </div>
              )}
            </div>
          </div>
        </div>

        <div class="actionbar">
          <button type="button" class="btn btn-primary" onClick={toggle}>
            <Icon name="fullscreen" /> Go fullscreen
          </button>
          {panel && (
            <button type="button" class="btn hide-desktop" ref={customiseBtn} aria-expanded={sheetOpen} aria-controls="customise" onClick={() => setSheetOpen(true)}>
              <Icon name="sliders" /> Customise
            </button>
          )}
          <div class="share-wrap">
            <button type="button" class="btn" ref={shareBtn} aria-haspopup="menu" aria-expanded={shareOpen} onClick={() => setShareOpen((v) => !v)}>
              <Icon name="share" /> Share
            </button>
            {shareOpen && (
              <div class="menu-pop" role="menu" ref={shareMenu} style={{ bottom: 'calc(100% + 8px)', left: 0 }}>
                <button type="button" role="menuitem" onClick={() => doCopy(false)}>
                  Copy link<span>Opens this screen with your settings</span>
                </button>
                <button type="button" role="menuitem" onClick={() => doCopy(true)}>
                  Copy prank link<span>Opens on a plain "tap to start" screen</span>
                </button>
                {canNativeShare && (
                  <button type="button" role="menuitem" onClick={doNativeShare}>
                    Share to an app<span>Messages, WhatsApp, email…</span>
                  </button>
                )}
              </div>
            )}
          </div>
          <span class="grow" />
          <span class="kbd-hint"><kbd>F</kbd> fullscreen <kbd>Esc</kbd> exit <kbd>?</kbd> shortcuts</span>
        </div>

        {chips && <div class="chips" role="group" aria-label="Presets">{chips}</div>}
      </div>

      {panel && (
        <>
          {sheetOpen && <div class="scrim only-sheet" onClick={() => setSheetOpen(false)} />}
          <div
            class={`panel${sheetOpen ? ' open' : ''}`}
            id="customise"
            ref={panelRef}
            role="group"
            aria-label="Customise"
          >
            <div class="panel-head">
              <h2>Customise</h2>
              <button type="button" class="btn btn-sm btn-ghost panel-close" onClick={() => setSheetOpen(false)}>Done</button>
            </div>
            {panel}
          </div>
        </>
      )}

      <dialog class="shortcuts" ref={shortcutsDialog} aria-labelledby="shortcuts-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <h2 id="shortcuts-title" style={{ fontSize: '1.1rem' }}>Keyboard shortcuts</h2>
        <dl>
          <dt><kbd>F</kbd> or <kbd>Space</kbd></dt><dd>Go fullscreen</dd>
          <dt><kbd>Esc</kbd></dt><dd>Leave fullscreen</dd>
          {shortcuts.map(([k, d]) => (<Fragment key={k}><dt><kbd>{k}</kbd></dt><dd>{d}</dd></Fragment>))}
          <dt><kbd>?</kbd></dt><dd>Show this list</dd>
        </dl>
        <form method="dialog"><button class="btn btn-sm">Close</button></form>
      </dialog>

      {launch && (
        <button type="button" class="launch" onClick={startFromLaunch}>
          <span><b>Ready</b>Tap anywhere to start</span>
        </button>
      )}

      <div class={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
