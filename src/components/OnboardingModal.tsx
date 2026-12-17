import React, { useState } from 'react';
import { Language, UserProfile } from '../types';
import { translations } from '../i18n/translations';
import { requestNotificationPermission } from '../services/notificationService';
import {
  GraduationCap,
  Sparkles,
  Bell,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onComplete: (updatedProfile: UserProfile) => void;
  onLanguageChange: (lang: Language) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  profile,
  onComplete,
  onLanguageChange,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(profile.name || '');
  const [grade, setGrade] = useState(profile.grade || '10 класс');
  const [lang, setLang] = useState<Language>(profile.language || 'ru');
  const [notificationTime, setNotificationTime] = useState(profile.eveningNotificationTime || '18:00');
  const [notificationsGranted, setNotificationsGranted] = useState(profile.notificationsEnabled);

  const t = translations[lang];

  const handleLangSelect = (selectedLang: Language) => {
    setLang(selectedLang);
    onLanguageChange(selectedLang);
  };

  const handleRequestNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotificationsGranted(granted);
  };

  const handleFinish = () => {
    onComplete({
      ...profile,
      name: name.trim() || (lang === 'kz' ? 'Оқушы' : 'Ученик'),
      grade,
      language: lang,
      eveningNotificationTime: notificationTime,
      notificationsEnabled: notificationsGranted,
      isOnboarded: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 max-w-lg w-full p-6 sm:p-8 overflow-hidden relative">
        
        {/* Decorative background glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              {t.onboardingTitle}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Qadam AI (Қадам AI) • Версия 5.0
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
          {t.onboardingSubtitle}
        </p>

        <div className="space-y-4 text-xs sm:text-sm">
          
          {/* Language Selector */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              {t.languageLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'ru', label: 'Русский', flag: '🇷🇺' },
                { id: 'kz', label: 'Қазақша', flag: '🇰🇿' },
                { id: 'en', label: 'English', flag: '🇬🇧' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLangSelect(item.id as Language)}
                  className={`py-2 px-3 rounded-xl border text-center font-bold transition-all ${
                    lang === item.id
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className="mr-1.5">{item.flag}</span>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Student Name */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              {t.studentNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.studentNamePlaceholder}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 font-medium"
            />
          </div>

          {/* Grade selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                {t.gradeLabel}
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 font-semibold bg-white"
              >
                <option value="5 класс">5 класс / 5-сынып</option>
                <option value="6 класс">6 класс / 6-сынып</option>
                <option value="7 класс">7 класс / 7-сынып</option>
                <option value="8 класс">8 класс / 8-сынып</option>
                <option value="9 класс">9 класс / 9-сынып</option>
                <option value="10 класс">10 класс / 10-сынып (ЕМН)</option>
                <option value="10 класс (ОГН)">10 класс / 10-сынып (ОГН)</option>
                <option value="11 класс">11 класс / 11-сынып (ҰБТ)</option>
              </select>
            </div>

            {/* Notification Time */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                {t.notificationTimeLabel}
              </label>
              <input
                type="time"
                value={notificationTime}
                onChange={(e) => setNotificationTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 font-semibold bg-white"
              />
            </div>
          </div>

          {/* Browser Notification Permission Card */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-indigo-950 text-xs">
                  {notificationsGranted ? t.notificationsGranted : t.notificationHint}
                </p>
                <p className="text-[11px] text-indigo-700">
                  Будни в {notificationTime}: «{name || (lang === 'kz' ? 'Оқушы' : 'Ученик')}, как прошли уроки?»
                </p>
              </div>
            </div>

            {!notificationsGranted && (
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="shrink-0 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm shadow-indigo-600/20"
              >
                {t.enableNotificationsBtn}
              </button>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleFinish}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 active:scale-[0.98] transition-all"
          >
            <span>{t.startAppBtn}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
};
