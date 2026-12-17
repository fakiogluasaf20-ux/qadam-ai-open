import React, { useState, useRef, useEffect } from 'react';
import { Language, UserProfile } from '../types';
import { translations } from '../i18n/translations';
import {
  Sparkles,
  Lock,
  Globe,
  Bell,
  BellOff,
  User,
  GraduationCap,
  ChevronDown,
  Check,
  Menu,
  X,
  Tv,
  Monitor,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { GoogleAuthButton } from './GoogleAuthButton';

interface HeaderProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  profile: UserProfile;
  onLockApp: () => void;
  onOpenProfile: () => void;
  onOpenUpgrade?: () => void;
  onSwitchGrade?: (grade: string) => void;
  onUserChanged?: (user: { uid: string; email: string; name: string; photoURL: string } | null) => void;
  isTvMode?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  language,
  onLanguageChange,
  profile,
  onLockApp,
  onOpenProfile,
  onOpenUpgrade,
  onSwitchGrade,
  onUserChanged,
  isTvMode,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const t = translations[language];
  const [isGradeMenuOpen, setIsGradeMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const gradeMenuRef = useRef<HTMLDivElement>(null);

  const studentName = profile.name?.trim();
  const displayName =
    !studentName || studentName === 'Ученик' || studentName === 'Оқушы' || studentName === 'Student'
      ? (language === 'kz' ? 'Оқушы' : language === 'en' ? 'Student' : 'Ученик')
      : studentName;
  const avatarLetter = displayName ? displayName[0].toUpperCase() : (language === 'kz' ? 'О' : 'У');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (gradeMenuRef.current && !gradeMenuRef.current.contains(event.target as Node)) {
        setIsGradeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const availableGrades = [
    { id: '5 класс', labelRu: '5 класс (Математика, Естествознание)', labelKz: '5-сынып (Математика, Жаратылыстану)' },
    { id: '6 класс', labelRu: '6 класс (Пропорции, Уравнения)', labelKz: '6-сынып (Пропорция, Теңдеулер)' },
    { id: '7 класс', labelRu: '7 класс (Алгебра, Геометрия, Физика)', labelKz: '7-сынып (Алгебра, Геометрия, Физика)' },
    { id: '8 класс', labelRu: '8 класс (Квадратные ур-ния, Закон Ома)', labelKz: '8-сынып (Квадрат теңдеулер, Ом заңы)' },
    { id: '9 класс', labelRu: '9 класс (Прогрессии, Подготовка к ГОС)', labelKz: '9-сынып (Прогрессия, Емтихан)' },
    { id: '10 класс', labelRu: '10 класс (Производные, МКТ, СОР/СОЧ)', labelKz: '10-сынып (Туынды, МКТ, БЖБ/ТЖБ)' },
    { id: '11 класс', labelRu: '11 класс (Интегралы, ЕНТ 130+)', labelKz: '11-сынып (Интеграл, ҰБТ 130+)' },
  ];

  const navItems = [
    {
      id: 'dashboard',
      label: t.tabDashboard,
      shortLabel: language === 'kz' ? 'Панель' : 'Панель',
      icon: '📊',
    },
    {
      id: 'readiness',
      label: language === 'kz' ? 'Дайындық' : 'Готовность',
      shortLabel: language === 'kz' ? 'Дайындық' : 'Готовность',
      icon: '🎯',
    },
    {
      id: 'subjects',
      label: t.tabSubjects,
      shortLabel: language === 'kz' ? 'Пәндер' : 'Предметы',
      icon: '📚',
    },
    {
      id: 'ai-tutor',
      label: t.tabAiTutor,
      shortLabel: 'Qadam AI',
      icon: '🤖',
    },
    {
      id: 'schedule',
      label: t.tabSchedule,
      shortLabel: language === 'kz' ? 'Кесте' : 'График',
      icon: '🗓️',
    },
    {
      id: 'cabinet',
      label: t.tabCabinet,
      shortLabel: language === 'kz' ? 'Кабинет' : 'Кабинет',
      icon: '👤',
    },
    {
      id: 'settings',
      label: t.tabSettings,
      shortLabel: language === 'kz' ? 'Баптау' : 'Настройки',
      icon: '⚙️',
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 border-b border-indigo-100/70 shadow-xs transition-all w-full backdrop-blur-md">
      <div className="w-full mx-auto px-3 sm:px-4 lg:px-6 xl:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4 min-w-0">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 cursor-pointer shrink-0"
              onClick={() => onTabChange('dashboard')}
            >
              <GraduationCap className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span
                  className="text-base sm:text-lg xl:text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-900 via-indigo-700 to-violet-800 bg-clip-text text-transparent cursor-pointer whitespace-nowrap"
                  onClick={() => onTabChange('dashboard')}
                >
                  Qadam AI
                </span>

                {/* Grade Badge with Dropdown */}
                <div className="relative" ref={gradeMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsGradeMenuOpen((prev) => !prev)}
                    className="px-1.5 sm:px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200/80 transition-all flex items-center gap-1 active:scale-95 cursor-pointer whitespace-nowrap"
                    title="Нажмите, чтобы сменить класс (5-11)"
                  >
                    <span>{profile.grade ? profile.grade.split(' ')[0] + ' кл' : '10 кл'}</span>
                    <ChevronDown className="w-2.5 h-2.5 stroke-[2.5]" />
                  </button>

                  {isGradeMenuOpen && (
                    <div className="absolute top-full left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-xl border border-indigo-100 py-1.5 z-50 animate-fade-in">
                      <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {language === 'kz' ? 'Сыныпты таңдаңыз (ҚР):' : 'Выберите класс (РК):'}
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        {availableGrades.map((g) => {
                          const isSelected = (profile.grade || '').includes(g.id.slice(0, 2));
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => {
                                if (onSwitchGrade) onSwitchGrade(g.id);
                                setIsGradeMenuOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between transition-colors ${
                                isSelected
                                  ? 'bg-indigo-50 text-indigo-700 font-bold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span>{language === 'kz' ? g.labelKz : g.labelRu}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden 2xl:block truncate max-w-[140px]">
                {displayName}
              </p>
            </div>
          </div>

          {/* Adaptive Navigation Tabs (Smoothly fits on Mac, Laptops, Desktops, and TVs) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/70 shadow-inner">
            {navItems.map((item) => {
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  title={item.label}
                  className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-indigo-700 shadow-xs font-bold border border-indigo-100/80 scale-[1.02]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <span className="text-xs shrink-0">{item.icon}</span>
                  <span className="text-xs whitespace-nowrap">
                    {active ? (
                      <>
                        <span className="hidden xl:inline">{item.label}</span>
                        <span className="xl:hidden inline">{item.shortLabel}</span>
                      </>
                    ) : (
                      <>
                        <span className="hidden 2xl:inline">{item.label}</span>
                        <span className="hidden xl:inline 2xl:hidden">{item.shortLabel}</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Desktop & Big Screen Right Controls (Clean, Fits perfectly without overflows) */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0">
            {/* Native Fullscreen Toggle for TVs / Large displays */}
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0 ${
                  isFullscreen
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                    : 'bg-slate-100 hover:bg-indigo-50 border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-700'
                }`}
                title={isFullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран (F)'}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 shrink-0" /> : <Maximize2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                <span className="hidden xl:inline">
                  {isFullscreen ? 'Обычный' : 'Во весь экран'}
                </span>
              </button>
            )}

            {/* Subtle PRO button */}
            {onOpenUpgrade && (
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0"
                title={language === 'kz' ? 'PRO нұсқаға жақсарту' : 'Улучшить до PRO'}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="text-[10px] bg-indigo-600 text-white px-1.5 py-0.2 rounded font-black tracking-wide uppercase">
                  PRO
                </span>
              </button>
            )}

            {/* Google Authentication (Dedicated priority container, fits cleanly on Mac) */}
            {onUserChanged && (
              <GoogleAuthButton
                language={language}
                profile={profile}
                onUserChanged={onUserChanged}
                showQrButton={false}
                compact={true}
              />
            )}
            
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold shrink-0">
              {(['kz', 'ru', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => onLanguageChange(lang)}
                  className={`px-1.5 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-indigo-600 text-white shadow-2xs font-extrabold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={lang.toUpperCase()}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Lock Button (if PIN enabled) */}
            {profile.pinEnabled && (
              <button
                onClick={onLockApp}
                className="p-1.5 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200/80 transition-colors cursor-pointer shrink-0"
                title={t.lockAppBtn}
              >
                <Lock className="w-4 h-4" />
              </button>
            )}

            {/* Profile Avatar Quick Button */}
            <button
              onClick={onOpenProfile}
              className="p-0.5 rounded-xl hover:bg-indigo-50 border border-slate-200/80 transition-colors cursor-pointer shrink-0"
              title={displayName}
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                {avatarLetter}
              </div>
            </button>
          </div>

          {/* Mobile & Small Screen Controls (< lg): Language Switcher + Hamburger ☰ */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            {/* Native Fullscreen Toggle for mobile/touch screens */}
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="p-1.5 rounded-xl border bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200 transition-colors cursor-pointer"
                title={isFullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4 text-indigo-600" /> : <Maximize2 className="w-4 h-4 text-slate-700" />}
              </button>
            )}

            {/* Compact Language Switcher on Mobile Header */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[10px] font-bold">
              {(['kz', 'ru', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => onLanguageChange(lang)}
                  className={`px-1.5 py-1 rounded-lg transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={lang.toUpperCase()}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Hamburger Button ☰ */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition-colors cursor-pointer"
              title={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню навигации'}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-indigo-600" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu (When ☰ is open) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white/98 backdrop-blur-xl px-4 py-4 space-y-4 shadow-xl animate-in slide-in-from-top-2 duration-150">
          
          {/* 1. Account, Google Auth & QR Section */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {language === 'kz' ? 'Бұлтты синхрондау' : 'Аккаунт и синхронизация'}
              </span>
              {onOpenUpgrade && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenUpgrade();
                  }}
                  className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[10px] font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-indigo-600" />
                  <span>PRO</span>
                </button>
              )}
            </div>

            {onUserChanged && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <GoogleAuthButton
                  language={language}
                  profile={profile}
                  onUserChanged={onUserChanged}
                  showQrButton={true}
                  compact={false}
                />
              </div>
            )}
          </div>

          {/* 3. All 7 Navigation Items (Clean Vertical Stack) */}
          <nav className="grid grid-cols-1 gap-1">
            {navItems.map((item) => {
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  {active && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-black">✓</span>}
                </button>
              );
            })}
          </nav>

          {/* 4. Footer row: Lock app + Profile quick button */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenProfile();
              }}
              className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-bold"
            >
              <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px]">
                {avatarLetter}
              </div>
              <span>{displayName}</span>
            </button>

            {profile.pinEnabled && (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLockApp();
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600 font-semibold cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{t.lockAppBtn}</span>
              </button>
            )}
          </div>

        </div>
      )}
    </header>
  );
};
