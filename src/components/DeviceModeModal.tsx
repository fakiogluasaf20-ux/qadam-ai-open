import React from 'react';
import { DeviceMode, DeviceInfo } from '../hooks/useDeviceAdaptability';
import { Language } from '../types';
import {
  Tv,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Minimize2,
  Sliders,
  Check,
  X,
  Sparkles,
  Info,
  Radio,
  Cast,
  Layers,
} from 'lucide-react';

interface DeviceModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  deviceMode: DeviceMode;
  onSelectMode: (mode: DeviceMode) => void;
  deviceInfo: DeviceInfo;
  interfaceScale: number;
  onSelectScale: (scale: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const DeviceModeModal: React.FC<DeviceModeModalProps> = ({
  isOpen,
  onClose,
  language,
  deviceMode,
  onSelectMode,
  deviceInfo,
  interfaceScale,
  onSelectScale,
  isFullscreen,
  onToggleFullscreen,
}) => {
  if (!isOpen) return null;

  const modes: {
    id: DeviceMode;
    titleRu: string;
    titleKz: string;
    descRu: string;
    descKz: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'auto',
      titleRu: 'Авто-адаптация (Рекомендуется)',
      titleKz: 'Авто-бейімделу (Ұсынылады)',
      descRu: 'Автоматически определяет размер экрана, плотность пикселей и тип гаджета.',
      descKz: 'Экран өлшемін, пиксель тығыздығын және құрылғы түрін автоматты анықтайды.',
      icon: <Radio className="w-5 h-5 text-indigo-600" />,
      badge: 'Smart Auto',
    },
    {
      id: 'tv',
      titleRu: 'Телевизор / Smart TV (4K & 1080p)',
      titleKz: 'Теледидар / Smart TV (4K & 1080p)',
      descRu: 'Крупный шрифт для чтения с дивана (3-4 метра), управление стрелками пульта ТВ.',
      descKz: 'Диваннан (3-4 метр) оқуға арналған үлкейтілген қаріп, пульттің стрелкаларымен басқару.',
      icon: <Tv className="w-5 h-5 text-violet-600" />,
      badge: '10-Foot UI',
    },
    {
      id: 'smartboard',
      titleRu: 'Интерактивная доска (Smart Board)',
      titleKz: 'Интерактивті тақта (Smart Board)',
      descRu: 'Для школьного класса (панели 65"-86" Bilimland/РК), крупный сенсорный интерфейс.',
      descKz: 'Мектеп сыныптары үшін (65"-86" Bilimland/ҚР панельдері), үлкен сенсорлы басқару.',
      icon: <Cast className="w-5 h-5 text-amber-600" />,
      badge: 'Школа / Сынып',
    },
    {
      id: 'ultrawide',
      titleRu: 'UltraWide / Большой монитор (2K/4K)',
      titleKz: 'UltraWide / Үлкен монитор (2K/4K)',
      descRu: 'Широкая 4-колоночная сетка без пустых полей на мониторах 2560px и 3440px.',
      descKz: '2560px және 3440px мониторларда бос орын қалдырмайтын кең 4-бағанды тор.',
      icon: <Layers className="w-5 h-5 text-sky-600" />,
    },
    {
      id: 'desktop',
      titleRu: 'Ноутбук / ПК (Desktop)',
      titleKz: 'Ноутбук / ДК (Desktop)',
      descRu: 'Классический настольный вид с полной панелью вкладок и плотной информацией.',
      descKz: 'Барлық қойындылар тақтасы бар классикалық жұмыс үстелі көрінісі.',
      icon: <Monitor className="w-5 h-5 text-blue-600" />,
    },
    {
      id: 'tablet',
      titleRu: 'Планшет / iPad',
      titleKz: 'Планшет / iPad',
      descRu: 'Оптимизирован для книжной и альбомной ориентации iPad и Android-планшетов.',
      descKz: 'iPad және Android планшеттерінің көлденең және тік қалпына оңтайландырылған.',
      icon: <Tablet className="w-5 h-5 text-emerald-600" />,
    },
    {
      id: 'mobile',
      titleRu: 'Смартфон (Mobile)',
      titleKz: 'Смартфон (Mobile)',
      descRu: 'Компактный вертикальный вид для узких экранов и управления одной рукой.',
      descKz: 'Тар экрандарға және бір қолмен басқаруға арналған ықшам тік көрініс.',
      icon: <Smartphone className="w-5 h-5 text-pink-600" />,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl border border-indigo-100 max-h-[92vh] overflow-y-auto relative animate-in zoom-in-95">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Tv className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {language === 'kz' ? 'Құрылғылар мен экран режимдері' : 'Гаджеты и режимы экрана'}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {language === 'kz'
                ? 'Теледидар, үлкен мониторлар, планшеттер мен кез келген гаджеттерге бейімдеу'
                : 'Адаптация под Smart TV, 4K мониторы, планшеты и любые гаджеты'}
            </p>
          </div>
        </div>

        {/* Current Screen Diagnostics Badge */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 mb-5 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-bold">
              {language === 'kz' ? 'Ағымдағы экран:' : 'Текущий экран:'}
            </span>
            <span className="font-mono bg-white px-2 py-0.5 rounded-md border border-slate-200 font-extrabold text-indigo-900">
              {deviceInfo.width} × {deviceInfo.height} px
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500">
              DPR: <b>{deviceInfo.dpr.toFixed(1)}x</b>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-800">
              {deviceInfo.detectedCategory}
            </span>
          </div>
        </div>

        {/* Fullscreen & Scale Quick Action Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            className={`p-3 rounded-2xl border text-left font-bold text-xs flex items-center justify-between transition-all cursor-pointer ${
              isFullscreen
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-white" />
              ) : (
                <Maximize2 className="w-4 h-4 text-indigo-600" />
              )}
              <span>
                {isFullscreen
                  ? language === 'kz'
                    ? 'Толық экраннан шығу'
                    : 'Выйти из полноэкранного'
                  : language === 'kz'
                  ? 'Толық экран режимі (ТВ)'
                  : 'Во весь экран (для ТВ)'}
              </span>
            </div>
            <span className="text-[10px] opacity-80 font-mono">F key</span>
          </button>

          {/* Interface Scale Selector */}
          <div className="p-2.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold text-slate-600 pl-1.5 flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-slate-500" />
              {language === 'kz' ? 'Масштаб:' : 'Масштаб:'}
            </span>
            <div className="flex items-center gap-1">
              {[85, 100, 115, 130].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSelectScale(s)}
                  className={`px-2 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    interfaceScale === s
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/60'
                  }`}
                  title={`${s}%`}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Device Modes List */}
        <div className="space-y-2 mb-6">
          <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400 block px-1">
            {language === 'kz' ? 'Құрылғы режимін таңдаңыз:' : 'Выберите режим устройства:'}
          </label>
          {modes.map((m) => {
            const isSelected = deviceMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                    {m.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900">
                        {language === 'kz' ? m.titleKz : m.titleRu}
                      </span>
                      {m.badge && (
                        <span className="px-2 py-0.2 rounded-full text-[9px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-700">
                          {m.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {language === 'kz' ? m.descKz : m.descRu}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Smart TV Remote Control Tips */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-50 to-indigo-50 border border-indigo-100/80 text-xs text-indigo-950 space-y-1.5">
          <div className="font-extrabold flex items-center gap-1.5 text-indigo-900">
            <Tv className="w-4 h-4 text-violet-600" />
            <span>
              {language === 'kz'
                ? 'Smart TV пультімен басқару нұсқаулығы:'
                : 'Управление пультом Smart TV (D-Pad стрелки):'}
            </span>
          </div>
          <p className="text-[11px] text-indigo-800 leading-relaxed font-medium">
            • <b>◄ Стрелка влево / ► Стрелка вправо</b> — быстрое переключение между вкладками (Обзор, Предметы, Тьютор, Расписание, Кабинет, Настройки).
            <br />
            • <b>▲ / ▼ Стрелки вверх и вниз</b> — плавная прокрутка страницы на ТВ.
            <br />
            • <b>Клавиша [ F ]</b> — полноэкранный режим без полос браузера.
            <br />
            • <b>Кнопка [ OK / Enter ]</b> — открытие выбранного урока или кнопки.
          </p>
        </div>

        {/* Bottom Done Button */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-indigo-600/25 active:scale-95 transition-all cursor-pointer"
          >
            {language === 'kz' ? 'Дайын' : 'Готово'}
          </button>
        </div>

      </div>
    </div>
  );
};
