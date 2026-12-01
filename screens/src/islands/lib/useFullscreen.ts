import { useCallback, useEffect, useRef, useState } from 'preact/hooks';

// Older Safari, and iPadOS before 16.4, only expose the webkit-prefixed API.
type PrefixedElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type PrefixedDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type WakeLockSentinelLike = { release: () => Promise<void> };

const nativeFullscreenElement = (): Element | null =>
  document.fullscreenElement ?? (document as PrefixedDocument).webkitFullscreenElement ?? null;

export interface FullscreenOptions {
  /** 'always' hides the pointer for the whole fullscreen session (pranks); 'idle' after 2s without movement. */
  cursor?: 'always' | 'idle';
}

/**
 * Fullscreen for one screen element. Ported from toolzonex.com's screen tools,
 * plus: the screen is kept awake while fullscreen (Wake Lock API where
 * available) and the pointer hides.
 *
 * iPhone Safari only lets <video> go fullscreen, so where the API is missing or
 * refuses, the element is pinned over the viewport instead ("pseudo
 * fullscreen"), and a history entry is pushed so a back swipe or Escape leaves
 * the screen rather than the page.
 */
export function useFullscreen<T extends HTMLElement>({ cursor = 'idle' }: FullscreenOptions = {}) {
  const targetRef = useRef<T | null>(null);
  const [isNative, setIsNative] = useState(false);
  const [isPseudo, setIsPseudo] = useState(false);
  const [cursorHidden, setCursorHidden] = useState(false);
  // Mirrors isPseudo for the callbacks, which would otherwise read a stale value.
  const isPseudoRef = useRef(false);
  const isFullscreen = isNative || isPseudo;

  const enterPseudo = useCallback(() => {
    if (isPseudoRef.current) return;
    isPseudoRef.current = true;
    window.history.pushState({ pseudoFullscreen: true }, '', window.location.href);
    setIsPseudo(true);
  }, []);

  const enter = useCallback(() => {
    const el = targetRef.current as PrefixedElement | null;
    if (!el) return;
    try {
      if (el.requestFullscreen) {
        // Some embedded browsers (in-app webviews, iframes without
        // allowfullscreen) leave the request pending forever instead of
        // refusing it, so the pinned fallback also kicks in after a second.
        let settled = false;
        const timer = window.setTimeout(() => { if (!settled && !nativeFullscreenElement()) enterPseudo(); }, 1000);
        el.requestFullscreen({ navigationUI: 'hide' })
          .then(() => {
            settled = true;
            window.clearTimeout(timer);
            // Granted after the fallback already pinned the screen: drop the
            // pinned mode (popping its history entry) so only native remains.
            if (isPseudoRef.current) window.history.back();
          })
          .catch(() => { settled = true; window.clearTimeout(timer); enterPseudo(); });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else {
        enterPseudo();
      }
    } catch {
      enterPseudo();
    }
  }, [enterPseudo]);

  const exit = useCallback(() => {
    const doc = document as PrefixedDocument;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else if (doc.webkitFullscreenElement) {
      doc.webkitExitFullscreen?.();
    } else if (isPseudoRef.current) {
      // Pops the entry pushed on the way in; the popstate listener clears the state.
      window.history.back();
    }
  }, []);

  const toggle = useCallback(() => {
    if (nativeFullscreenElement() || isPseudoRef.current) exit();
    else enter();
  }, [enter, exit]);

  useEffect(() => {
    const onChange = () => setIsNative(nativeFullscreenElement() === targetRef.current && !!targetRef.current);
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  // While pinned: a back swipe or Escape leaves it, and the page underneath can't scroll.
  useEffect(() => {
    if (!isPseudo) return;
    const onPopState = () => {
      isPseudoRef.current = false;
      setIsPseudo(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.history.back();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('popstate', onPopState);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isPseudo]);

  // F or Space enters fullscreen unless the visitor is typing or on a control.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'SUMMARY', 'A'].includes(tag)) return;
      if (target?.isContentEditable) return;
      if ((e.key === 'f' || e.key === 'F' || e.key === ' ') && !nativeFullscreenElement() && !isPseudoRef.current) {
        e.preventDefault();
        enter();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [enter]);

  // Keep the screen awake while fullscreen. The lock is dropped by the browser
  // when the tab is hidden, so it is re-requested on return.
  useEffect(() => {
    if (!isFullscreen) return;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } };
    if (!nav.wakeLock) return;
    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;
    const request = () => {
      nav.wakeLock!.request('screen').then((s) => {
        if (cancelled) s.release().catch(() => {});
        else sentinel = s;
      }).catch(() => {});
    };
    const onVisible = () => { if (document.visibilityState === 'visible') request(); };
    request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      sentinel?.release().catch(() => {});
    };
  }, [isFullscreen]);

  // Pointer: hidden for the whole session on pranks, after 2s idle otherwise.
  useEffect(() => {
    if (!isFullscreen) { setCursorHidden(false); return; }
    if (cursor === 'always') { setCursorHidden(true); return; }
    let timer = window.setTimeout(() => setCursorHidden(true), 2000);
    const onMove = () => {
      setCursorHidden(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setCursorHidden(true), 2000);
    };
    window.addEventListener('pointermove', onMove);
    return () => { window.clearTimeout(timer); window.removeEventListener('pointermove', onMove); };
  }, [isFullscreen, cursor]);

  return { targetRef, isFullscreen, cursorHidden, enter, exit, toggle };
}
