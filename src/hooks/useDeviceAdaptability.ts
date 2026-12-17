import { useState, useEffect, useCallback } from 'react';

export type DeviceMode =
  | 'auto'
  | 'tv'
  | 'smartboard'
  | 'ultrawide'
  | 'desktop'
  | 'laptop'
  | 'tablet'
  | 'mobile';

export interface DeviceInfo {
  width: number;
  height: number;
  dpr: number;
  isTvUserAgent: boolean;
  isTouch: boolean;
  detectedCategory: 'tv' | 'smartboard' | 'ultrawide' | 'desktop' | 'tablet' | 'mobile';
  aspectRatio: string;
}

const STORAGE_KEY_MODE = 'qadam_device_mode';
const STORAGE_KEY_SCALE = 'qadam_interface_scale';

export function detectCurrentDevice(): DeviceInfo {
  if (typeof window === 'undefined') {
    return {
      width: 1920,
      height: 1080,
      dpr: 1,
      isTvUserAgent: false,
      isTouch: false,
      detectedCategory: 'desktop',
      aspectRatio: '16:9',
    };
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  const ua = (navigator.userAgent || '').toLowerCase();

  const isTvUserAgent = /(smart-tv|smarttv|googletv|appletv|hbbtv|pov_tv|netcast|viera|bravia|tizen|web0s|webos|roku|android tv|crkey|large screen|aftb|aftt)/i.test(
    ua
  );

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const ratio = (w / Math.max(h, 1)).toFixed(2);

  let detectedCategory: 'tv' | 'smartboard' | 'ultrawide' | 'desktop' | 'tablet' | 'mobile' = 'desktop';

  // Only assign TV category if user agent explicitly identifies as Smart TV
  if (isTvUserAgent) {
    detectedCategory = 'tv';
  } else if (isTouch && w >= 1366 && h >= 768) {
    // School interactive panels / Smart Boards (large touchscreens in classrooms)
    detectedCategory = 'smartboard';
  } else if (w >= 2400 || (w >= 2000 && parseFloat(ratio) >= 2.1)) {
    detectedCategory = 'ultrawide';
  } else if (w >= 1024) {
    detectedCategory = 'desktop';
  } else if (w >= 640) {
    detectedCategory = 'tablet';
  } else {
    detectedCategory = 'mobile';
  }

  return {
    width: w,
    height: h,
    dpr,
    isTvUserAgent,
    isTouch,
    detectedCategory,
    aspectRatio: `${ratio}:1`,
  };
}

export function useDeviceAdaptability(
  currentTab?: string,
  onTabChange?: (tab: string) => void
) {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(detectCurrentDevice);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('auto');
  const [interfaceScale, setInterfaceScale] = useState<number>(100);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    const doc = document as any;
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  });

  // Re-detect on resize and fullscreen change
  useEffect(() => {
    const handleResize = () => {
      setDeviceInfo(detectCurrentDevice());
    };

    const handleFullscreenChange = () => {
      const doc = document as any;
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
      setDeviceInfo(detectCurrentDevice());
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const effectiveCategory = deviceMode === 'auto' ? deviceInfo.detectedCategory : deviceMode;
  const isTvMode = effectiveCategory === 'tv' || effectiveCategory === 'smartboard';

  // Apply CSS classes cleanly
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    const body = document.body;

    // Clean up classes
    root.classList.remove('tv-mode', 'smartboard-mode', 'ultrawide-mode', 'mobile-mode', 'tablet-mode');
    body.classList.remove('tv-mode', 'smartboard-mode', 'ultrawide-mode');

    if (effectiveCategory === 'tv') {
      root.classList.add('tv-mode');
      body.classList.add('tv-mode');
    } else if (effectiveCategory === 'smartboard') {
      root.classList.add('smartboard-mode');
      body.classList.add('smartboard-mode');
    }
  }, [effectiveCategory]);

  // Save changes
  const updateDeviceMode = (mode: DeviceMode) => {
    setDeviceMode(mode);
  };

  const updateInterfaceScale = (scale: number) => {
    setInterfaceScale(scale);
  };

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      const doc = document as any;
      const docEl = document.documentElement as any;
      const isCurrentlyFull = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
      if (!isCurrentlyFull) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
      } else {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      }
    } catch (e) {
      console.warn('Fullscreen toggle failed:', e);
    }
  }, []);

  // TV Remote D-Pad / Arrow keys navigation
  useEffect(() => {
    if (!onTabChange || !currentTab) return;

    const tabOrder = ['dashboard', 'readiness', 'subjects', 'ai-tutor', 'schedule', 'cabinet', 'settings'];

    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not intercept if user is typing in an input, textarea or contenteditable
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // 'F' key: toggle fullscreen
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      // TV D-Pad Left / Right arrow navigation between main tabs
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const currentIndex = tabOrder.indexOf(currentTab);
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : tabOrder.length - 1;
        onTabChange(tabOrder[prevIndex]);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const currentIndex = tabOrder.indexOf(currentTab);
        const nextIndex = currentIndex < tabOrder.length - 1 ? currentIndex + 1 : 0;
        onTabChange(tabOrder[nextIndex]);
      } else if (e.key === 'ArrowUp' && isTvMode) {
        // Smooth TV scroll up
        window.scrollBy({ top: -250, behavior: 'smooth' });
      } else if (e.key === 'ArrowDown' && isTvMode) {
        // Smooth TV scroll down
        window.scrollBy({ top: 250, behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTab, onTabChange, isTvMode, toggleFullscreen]);

  return {
    deviceInfo,
    deviceMode,
    updateDeviceMode,
    interfaceScale,
    updateInterfaceScale,
    isFullscreen,
    toggleFullscreen,
    effectiveCategory,
    isTvMode,
  };
}
