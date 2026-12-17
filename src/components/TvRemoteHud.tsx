import React, { useState } from 'react';
import { Language } from '../types';
import { Tv, Maximize2, Minimize2, Sliders, ChevronDown, ChevronUp, X } from 'lucide-react';

interface TvRemoteHudProps {
  language: Language;
  isTvMode: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

export const TvRemoteHud: React.FC<TvRemoteHudProps> = ({
  language,
  isTvMode,
  isFullscreen,
  onToggleFullscreen,
  onOpenSettings,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!isTvMode) return null;

  if (isCollapsed) {
    return (
      <div className="fixed bottom-3 right-3 z-40 animate-fade-in">
        <button
          type="button"
          onClick={() => setIsCollapsed(false)}
          className="p-2.5 rounded-2xl bg-slate-900/90 text-white shadow-xl border border-white/20 backdrop-blur-md flex items-center gap-2 text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
          title="Развернуть пульт ТВ"
        >
          <Tv className="w-4 h-4 text-violet-400" />
          <span>Smart TV</span>
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-auto max-w-[95vw] animate-in slide-in-from-bottom-3 duration-200">
      <div className="bg-slate-950/92 backdrop-blur-xl text-white px-4 py-2.5 rounded-2xl border border-white/15 shadow-2xl flex items-center gap-3 sm:gap-4 text-xs font-semibold">
        
        {/* TV indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div className="flex items-center gap-1.5 text-violet-300 font-black">
            <Tv className="w-4 h-4" />
            <span className="hidden sm:inline">Smart TV</span>
          </div>
        </div>

        {/* Remote D-Pad Navigation Hints */}
        <div className="hidden md:flex items-center gap-3 text-slate-300 text-[11px] font-mono border-l border-r border-white/15 px-3">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">◄ ►</kbd>
            <span>{language === 'kz' ? 'Бөлімдер' : 'Вкладки'}</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">▲ ▼</kbd>
            <span>{language === 'kz' ? 'Скролл' : 'Прокрутка'}</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">OK</kbd>
            <span>{language === 'kz' ? 'Таңдау' : 'Выбор'}</span>
          </span>
        </div>

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-all cursor-pointer"
          title={isFullscreen ? 'Выйти из полноэкранного' : 'На весь экран'}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5 text-violet-300" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5 text-violet-300" />
          )}
          <span className="hidden sm:inline">
            {isFullscreen ? (language === 'kz' ? 'Шығу' : 'Окно') : (language === 'kz' ? 'Толық экран' : 'Во весь экран')}
          </span>
        </button>

        {/* Settings button */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-all cursor-pointer"
          title="Настройки масштаба и экрана"
        >
          <Sliders className="w-3.5 h-3.5" />
        </button>

        {/* Collapse button */}
        <button
          type="button"
          onClick={() => setIsCollapsed(true)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Свернуть панель"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>

      </div>
    </div>
  );
};
