// ============================================================================
// FULLSCREEN ĐA NỀN TẢNG (DESKTOP + ANDROID + TABLET + iOS SAFARI + PWA)
// Đồng bộ chiều cao thực visualViewport -> --app-height để không che nút đáy
// ============================================================================

interface WebkitDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebkitElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface StandaloneNavigator extends Navigator {
  standalone?: boolean;
}

interface LockableOrientation extends ScreenOrientation {
  lock?: (orientation: 'landscape' | 'landscape-primary') => Promise<void>;
}

export type FullscreenTriggerResult = 'entered' | 'exited' | 'pwa_active' | 'ios_guide';

export function isRunningAsStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMedia =
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.matchMedia?.('(display-mode: standalone)').matches;
  const iosStandalone = Boolean((window.navigator as StandaloneNavigator).standalone);
  return Boolean(standaloneMedia || iosStandalone);
}

export function isCurrentlyFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as WebkitDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement || isRunningAsStandalonePwa());
}

export function canUseNativeFullscreenApi(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as WebkitElement;
  const doc = document as WebkitDocument;
  const hasMethod = Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
  const enabled = doc.fullscreenEnabled !== false || Boolean(doc.webkitFullscreenEnabled);
  return hasMethod && enabled;
}

export function isIosPhoneOrTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIPhoneIPod = /iPhone|iPod/i.test(ua);
  const isIPadTouch = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  return isIPhoneIPod || isIPadTouch;
}

export async function triggerCrossPlatformFullscreen(): Promise<FullscreenTriggerResult> {
  if (typeof window === 'undefined') return 'ios_guide';

  // 1. Đang mở dạng PWA ngoài màn hình chính (đã full tràn viền 100%)
  if (isRunningAsStandalonePwa()) {
    return 'pwa_active';
  }

  const doc = document as WebkitDocument;
  const root = document.documentElement as WebkitElement;

  // 2. Desktop, Android Phone/Tablet & iPadOS có hỗ trợ Fullscreen API
  if (canUseNativeFullscreenApi()) {
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        return 'exited';
      }

      if (root.requestFullscreen) {
        await root.requestFullscreen({ navigationUI: 'hide' });
      } else if (root.webkitRequestFullscreen) {
        await root.webkitRequestFullscreen();
      }

      if (navigator.maxTouchPoints > 0 && window.screen?.orientation) {
        (window.screen.orientation as LockableOrientation).lock?.('landscape').catch(() => {});
      }
      return 'entered';
    } catch {
      // Nếu trình duyệt chặn hoặc iPhone Safari từ chối -> chuyển xuống fallback iOS
    }
  }

  // 3. Fallback chuẩn cho iPhone iOS Safari khi mở trong tab trình duyệt thường
  try {
    window.scrollTo(0, 1);
  } catch {
    // ignore
  }
  document.documentElement.classList.add('ios-compact-hud');
  return 'ios_guide';
}

export function installVisualViewportSync(): () => void {
  if (typeof window === 'undefined') return () => {};

  const applyViewportVars = () => {
    const vv = window.visualViewport;
    const h = Math.round(vv?.height ?? window.innerHeight);
    const w = Math.round(vv?.width ?? window.innerWidth);
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--app-height', `${h}px`);
    rootStyle.setProperty('--app-width', `${w}px`);
  };

  applyViewportVars();
  const vv = window.visualViewport;
  vv?.addEventListener('resize', applyViewportVars);
  vv?.addEventListener('scroll', applyViewportVars);
  window.addEventListener('resize', applyViewportVars);
  window.addEventListener('orientationchange', applyViewportVars);

  return () => {
    vv?.removeEventListener('resize', applyViewportVars);
    vv?.removeEventListener('scroll', applyViewportVars);
    window.removeEventListener('resize', applyViewportVars);
    window.removeEventListener('orientationchange', applyViewportVars);
  };
}
