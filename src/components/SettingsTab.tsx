import React, { useState, useEffect } from 'react';
import { AppState, Language, UserProfile, ReminderSlot } from '../types';
import { translations } from '../i18n/translations';
import { syncReminderPreferencesToServer,
  getReminderUserId,
} from '../services/notificationService';
import {
  User,
  Shield,
  Bell,
  Check,
  Lock,
  Clock,
  GraduationCap,
  Sun,
  Sunset,
  Moon,
  Sliders,
  CheckCircle2,
  RotateCcw,
  Tv,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Minimize2,
  Radio,
  Cast,
  Layers,
} from 'lucide-react';
import { DeviceMode, DeviceInfo } from '../hooks/useDeviceAdaptability';

interface SettingsTabProps {
  state: AppState;
  language: Language;
  onUpdateProfile: (newProfile: UserProfile) => void;
  onLanguageChange: (lang: Language) => void;
  onResetToDefaults: () => void;
  onImportState: (newState: AppState) => void;
  deviceMode?: DeviceMode;
  onSelectDeviceMode?: (mode: DeviceMode) => void;
  deviceInfo?: DeviceInfo;
  interfaceScale?: number;
  onSelectScale?: (scale: number) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  state,
  language,
  onUpdateProfile,
  onLanguageChange,
  onResetToDefaults,
  onImportState,
  deviceMode = 'auto',
  onSelectDeviceMode,
  deviceInfo,
  interfaceScale = 100,
  onSelectScale,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const t = translations[language];

  const [name, setName] = useState(state.profile.name);
  const [grade, setGrade] = useState(state.profile.grade);
  const [city, setCity] = useState(state.profile.city || 'Астана');
  const [school, setSchool] = useState(state.profile.school || 'Лицей-интернат БИЛ / РФМШ');
  const [eveningTime, setEveningTime] = useState(state.profile.eveningNotificationTime || '20:00');
  const [reminderSlot, setReminderSlot] = useState<ReminderSlot>(state.profile.reminderSlot || 'evening');
  const [customHour, setCustomHour] = useState<number>(
    state.profile.customReminderHour !== undefined
      ? state.profile.customReminderHour
      : parseInt((state.profile.eveningNotificationTime || '20:00').split(':')[0], 10) || 20
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(state.profile.notificationsEnabled ?? true);
  const [pinEnabled, setPinEnabled] = useState(state.profile.pinEnabled);
  const [newPin, setNewPin] = useState(state.profile.pinCode || '');
  const [confirmPin, setConfirmPin] = useState(state.profile.pinCode || '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [pinError, setPinError] = useState('');

  const [timeSyncNotice, setTimeSyncNotice] = useState<string>('');

  const handleUpdateReminderSchedule = async (newSlot: ReminderSlot, newHour?: number) => {
    const slotToUse = newSlot;
    const hourToUse = newHour !== undefined ? newHour : customHour;
    setReminderSlot(slotToUse);
    if (newHour !== undefined) {
      setCustomHour(newHour);
    }

    let targetTime = eveningTime;
    if (slotToUse === 'morning') targetTime = '09:00';
    else if (slotToUse === 'afternoon') targetTime = '14:00';
    else if (slotToUse === 'evening') targetTime = '20:00';
    else if (slotToUse === 'custom') {
      targetTime = `${String(hourToUse).padStart(2, '0')}:00`;
    }

    onUpdateProfile({
      ...state.profile,
      reminderSlot: slotToUse,
      customReminderHour: hourToUse,
      eveningNotificationTime: targetTime,
    });

    const studentName = name.trim() || (language === 'kz' ? 'Оқушы' : 'Ученик');
    await syncReminderPreferencesToServer({
      userId: getReminderUserId(),
      name: studentName,
      language,
      slot: slotToUse,
      customTime: targetTime,
      customHour: slotToUse === 'custom' ? hourToUse : undefined,
      enabled: notificationsEnabled,
    });

    setTimeSyncNotice(`✓ Расписание сохранено на сервере: ${targetTime} (время Казахстана UTC+5)`);
    setTimeout(() => {
      setTimeSyncNotice('');
    }, 4000);
  };

  const handleToggleNotifications = async (val: boolean) => {
    setNotificationsEnabled(val);
    onUpdateProfile({
      ...state.profile,
      notificationsEnabled: val,
    });
    const studentName = name.trim() || (language === 'kz' ? 'Оқушы' : 'Ученик');
    let targetTime = eveningTime;
    if (reminderSlot === 'morning') targetTime = '09:00';
    else if (reminderSlot === 'afternoon') targetTime = '14:00';
    else if (reminderSlot === 'evening') targetTime = '20:00';
    else if (reminderSlot === 'custom') {
      targetTime = `${String(customHour).padStart(2, '0')}:00`;
    }
    await syncReminderPreferencesToServer({
      userId: getReminderUserId(),
      name: studentName,
      language,
      slot: reminderSlot,
      customTime: targetTime,
      customHour: reminderSlot === 'custom' ? customHour : undefined,
      enabled: val,
    });
    setTimeSyncNotice(val ? '✓ Уведомления включены' : '✕ Уведомления выключены');
    setTimeout(() => setTimeSyncNotice(''), 3000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (pinEnabled) {
      if (newPin.length !== 4) {
        setPinError('PIN-код должен состоять ровно из 4 цифр');
        return;
      }
      if (newPin !== confirmPin) {
        setPinError('Введенные PIN-коды не совпадают');
        return;
      }
    }
    setPinError('');

    // Format target time string based on slot
    let targetTime = eveningTime;
    if (reminderSlot === 'morning') targetTime = '09:00';
    else if (reminderSlot === 'afternoon') targetTime = '14:00';
    else if (reminderSlot === 'evening') targetTime = '20:00';
    else if (reminderSlot === 'custom') {
      targetTime = `${String(customHour).padStart(2, '0')}:00`;
    }

    const updatedProfile: UserProfile = {
      ...state.profile,
      name: name.trim() || (language === 'kz' ? 'Оқушы' : 'Ученик'),
      grade,
      city: city.trim(),
      school: school.trim(),
      eveningNotificationTime: targetTime,
      reminderSlot,
      customReminderHour: customHour,
      notificationsEnabled,
      pinEnabled,
      pinCode: pinEnabled ? newPin : '',
    };

    onUpdateProfile(updatedProfile);

    // Save reminder preferences to server database & cron
    await syncReminderPreferencesToServer({
      userId: getReminderUserId(),
      name: updatedProfile.name,
      language,
      slot: reminderSlot,
      customTime: targetTime,
      customHour: reminderSlot === 'custom' ? customHour : undefined,
      enabled: notificationsEnabled,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-12 max-w-4xl mx-auto">
      
      {/* Top Header */}
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          {t.settingsTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          {t.settingsSubtitle}
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        
        {/* 1. Student Profile Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-indigo-100/70 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {t.profileSection}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Имя ученика:
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Класс:
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                <option value="5 класс">5 класс / 5-сынып</option>
                <option value="6 класс">6 класс / 6-сынып</option>
                <option value="7 класс">7 класс / 7-сынып</option>
                <option value="8 класс">8 класс / 8-сынып</option>
                <option value="9 класс">9 класс / 9-сынып</option>
                <option value="10 класс">10 класс / 10-сынып (ЕМН)</option>
                <option value="10 класс (ОГН)">10 класс / 10-сынып (ОГН)</option>
                <option value="11 класс">11 класс / 11-сынып (ЕМН)</option>
                <option value="11 класс (ОГН)">11 класс / 11-сынып (ОГН)</option>
                <option value="12 класс (НИШ)">12 класс / 12-сынып (НИШ)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Город:
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Школа / Лицей:
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* 2. Unified Daily Reminders & Delivery Channels Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-indigo-100/70 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-100 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  Ежедневные напоминания и чек-ин
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Cron / Сервер
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'kz'
                    ? 'Браузердегі күнделікті еске салу уақыты'
                    : language === 'en'
                    ? 'Unified schedule for daily browser reminders'
                    : 'Единое расписание для ежедневных уведомлений в браузере'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <label className="text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-2 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200">
                <span>{notificationsEnabled ? 'Уведомления активны' : 'Отключены'}</span>
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => handleToggleNotifications(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Real-time server sync badge */}
          {timeSyncNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2 animate-fade-in shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{timeSyncNotice}</span>
            </div>
          )}

          {/* SINGLE UNIFIED TIME SELECTION MENU (3 preset slots + 1 custom) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wider">
                Время отправки напоминания:
              </label>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                Выбрано:{' '}
                {reminderSlot === 'morning'
                  ? '09:00'
                  : reminderSlot === 'afternoon'
                  ? '14:00'
                  : reminderSlot === 'evening'
                  ? '20:00'
                  : `${String(customHour).padStart(2, '0')}:00`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* 1. Morning (09:00) */}
              <button
                type="button"
                onClick={() => handleUpdateReminderSchedule('morning')}
                className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-28 ${
                  reminderSlot === 'morning'
                    ? 'border-amber-500 bg-amber-50/70 shadow-sm ring-2 ring-amber-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="p-2 rounded-xl bg-amber-100 text-amber-700">
                    <Sun className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-black text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                    09:00
                  </span>
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900">Утро</div>
                  <div className="text-[11px] text-slate-500 font-medium">План на день и расписание</div>
                </div>
              </button>

              {/* 2. Afternoon (14:00) */}
              <button
                type="button"
                onClick={() => handleUpdateReminderSchedule('afternoon')}
                className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-28 ${
                  reminderSlot === 'afternoon'
                    ? 'border-indigo-500 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                    <Sunset className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-black text-indigo-800 bg-indigo-100/80 px-2 py-0.5 rounded-full">
                    14:00
                  </span>
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900">Обед / День</div>
                  <div className="text-[11px] text-slate-500 font-medium">Обеденный чек-ин тем (14:00)</div>
                </div>
              </button>

              {/* 3. Evening (20:00) */}
              <button
                type="button"
                onClick={() => handleUpdateReminderSchedule('evening')}
                className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-28 ${
                  reminderSlot === 'evening'
                    ? 'border-violet-500 bg-violet-50/70 shadow-sm ring-2 ring-violet-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="p-2 rounded-xl bg-violet-100 text-violet-700">
                    <Moon className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-black text-violet-800 bg-violet-100/80 px-2 py-0.5 rounded-full">
                    20:00
                  </span>
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900">Вечер</div>
                  <div className="text-[11px] text-slate-500 font-medium">Итоги дня и повторение</div>
                </div>
              </button>

              {/* 4. Custom Hour */}
              <button
                type="button"
                onClick={() => handleUpdateReminderSchedule('custom')}
                className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-28 ${
                  reminderSlot === 'custom'
                    ? 'border-emerald-500 bg-emerald-50/70 shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                    <Sliders className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-black text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                    {String(customHour).padStart(2, '0')}:00
                  </span>
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900">Свой час</div>
                  <div className="text-[11px] text-slate-500 font-medium">Точное время (0–23 ч)</div>
                </div>
              </button>
            </div>
          </div>

          {/* Custom Hour Dropdown */}
          {reminderSlot === 'custom' && (
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
              <div className="space-y-0.5">
                <span className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  Выберите конкретный час суток (от 0 до 23):
                </span>
                <p className="text-[11px] text-emerald-800 font-medium">
                  Сервер отправит напоминание ровно в выбранный час по времени Казахстана.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={customHour}
                  onChange={(e) => handleUpdateReminderSchedule('custom', parseInt(e.target.value, 10))}
                  className="px-3.5 py-2 rounded-xl border border-emerald-300 text-sm font-bold text-emerald-950 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 cursor-pointer"
                >
                  {Array.from({ length: 24 }).map((_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}:00 ({h < 12 ? 'утро' : h < 18 ? 'день' : 'вечер'})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

        </div>

        {/* 3. PIN Code Protection Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-indigo-100/70 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                {t.securitySection}
              </h3>
              <p className="text-xs text-slate-500">
                Защита личных оценок и заметок 4-значным PIN-кодом
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-xs font-bold text-slate-800">
              {t.pinToggle}
            </span>
            <input
              type="checkbox"
              checked={pinEnabled}
              onChange={(e) => setPinEnabled(e.target.checked)}
              className="w-5 h-5 text-indigo-600 rounded-md cursor-pointer"
            />
          </div>

          {pinEnabled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.enterNewPin}
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-center text-lg font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.confirmPin}
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  placeholder="••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-center text-lg font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              {pinError && (
                <div className="sm:col-span-2 text-xs text-rose-600 font-bold">
                  {pinError}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4. Device Adaptability & Screen Modes (ТВ, мониторы, планшеты, смартфоны) */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-indigo-100 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <Tv className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'kz' ? 'Экран, құрылғылар және Smart TV режимі' : 'Экран, гаджеты и режим Smart TV'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'kz'
                    ? 'Теледидар, интерактивті тақта, ультракең мониторлар мен планшеттерге бейімделу'
                    : 'Оптимизация под Smart TV (4K/1080p), интерактивные доски, UltraWide мониторы и планшеты'}
                </p>
              </div>
            </div>

            {deviceInfo && (
              <span className="hidden sm:inline-block font-mono text-[11px] font-black bg-slate-100 text-slate-700 px-2.5 py-1 rounded-xl border border-slate-200">
                {deviceInfo.width} × {deviceInfo.height} px
              </span>
            )}
          </div>

          {/* Quick diagnostics bar */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-600">
                {language === 'kz' ? 'Анықталған гаджет:' : 'Определенный гаджет:'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-800">
                {deviceInfo?.detectedCategory || 'desktop'}
              </span>
              {deviceInfo && (
                <span className="text-slate-400 text-[11px]">
                  (DPR: {deviceInfo.dpr.toFixed(1)}x)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {onToggleFullscreen && (
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isFullscreen
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isFullscreen
                      ? (language === 'kz' ? 'Шығу' : 'Выйти из полноэкранного')
                      : (language === 'kz' ? 'Толық экран (ТВ)' : 'Во весь экран (для ТВ)')}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Interface Scale selector */}
          {onSelectScale && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/80">
              <div>
                <span className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  {language === 'kz' ? 'Интерфейс пен қаріп масштабы:' : 'Масштаб интерфейса и шрифта:'}
                </span>
                <p className="text-[11px] text-indigo-800/80 mt-0.5">
                  {language === 'kz'
                    ? 'Теледидарда немесе алыс қашықтықта оқу үшін 115% немесе 130% таңдаңыз'
                    : 'Для комфортного чтения с дивана на ТВ выберите 115% или 130%'}
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-center">
                {[85, 100, 115, 130].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onSelectScale(s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      interfaceScale === s
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {s}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mode Selector Cards */}
          {onSelectDeviceMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                {
                  id: 'auto' as DeviceMode,
                  titleRu: 'Авто-адаптация (Рекомендуется)',
                  titleKz: 'Авто-бейімделу (Ұсынылады)',
                  descRu: 'Автоматически определяет любой экран от 320px до 4K.',
                  descKz: '320px-тен 4K-ға дейінгі кез келген экранға автоматты бейімделеді.',
                  icon: <Radio className="w-4 h-4 text-indigo-600" />,
                },
                {
                  id: 'tv' as DeviceMode,
                  titleRu: 'Телевизор / Smart TV (4K & 1080p)',
                  titleKz: 'Теледидар / Smart TV (4K & 1080p)',
                  descRu: 'Крупный шрифт для дивана, управление стрелками пульта ТВ.',
                  descKz: 'Диваннан оқуға арналған үлкен қаріп, пультпен басқару.',
                  icon: <Tv className="w-4 h-4 text-violet-600" />,
                },
                {
                  id: 'smartboard' as DeviceMode,
                  titleRu: 'Интерактивная доска (Smart Board)',
                  titleKz: 'Интерактивті тақта (Smart Board)',
                  descRu: 'Для школьного класса (Bilimland 65"-86"), крупный сенсорный вид.',
                  descKz: 'Мектеп сыныбына (Bilimland 65"-86"), үлкен сенсорлық көрініс.',
                  icon: <Cast className="w-4 h-4 text-amber-600" />,
                },
                {
                  id: 'ultrawide' as DeviceMode,
                  titleRu: 'UltraWide / Большой монитор',
                  titleKz: 'UltraWide / Үлкен монитор',
                  descRu: '4-колоночная сетка на экранах 2560px и 3440px.',
                  descKz: '2560px және 3440px экрандарында 4-бағанды тор.',
                  icon: <Layers className="w-4 h-4 text-sky-600" />,
                },
                {
                  id: 'desktop' as DeviceMode,
                  titleRu: 'Ноутбук / ПК (Desktop)',
                  titleKz: 'Ноутбук / ДК (Desktop)',
                  descRu: 'Классический настольный вид с полной панелью вкладок.',
                  descKz: 'Толық қойындылар тақтасы бар классикалық жұмыс үстелі.',
                  icon: <Monitor className="w-4 h-4 text-blue-600" />,
                },
                {
                  id: 'tablet' as DeviceMode,
                  titleRu: 'Планшет / iPad',
                  titleKz: 'Планшет / iPad',
                  descRu: 'Оптимизирован для книжной и альбомной ориентации планшетов.',
                  descKz: 'Планшеттердің тік және көлденең қалпына оңтайландырылған.',
                  icon: <Tablet className="w-4 h-4 text-emerald-600" />,
                },
                {
                  id: 'mobile' as DeviceMode,
                  titleRu: 'Смартфон (Mobile)',
                  titleKz: 'Смартфон (Mobile)',
                  descRu: 'Компактный вид для узких экранов и управления одной рукой.',
                  descKz: 'Тар экрандарға және бір қолмен басқаруға арналған ықшам көрініс.',
                  icon: <Smartphone className="w-4 h-4 text-pink-600" />,
                },
              ].map((m) => {
                const isSelected = deviceMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectDeviceMode(m.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                        {m.icon}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900">
                          {language === 'kz' ? m.titleKz : m.titleRu}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {language === 'kz' ? m.descKz : m.descRu}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. Reset & Clean Slate (Старт с нуля) */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-rose-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-rose-100">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                {language === 'kz' ? 'Деректерді тазарту және нөлден бастау' : 'Очистка данных и старт с чистого нуля'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'kz'
                  ? 'Барлық бағаларды, тақырыптарды және мақсаттарды өшіріп, сайтты жаңадан бастау'
                  : 'Сбросить все оценки, темы и учебные цели, чтобы начать полностью с чистого листа'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50/50 border border-rose-200/80">
            <div>
              <h4 className="text-xs font-bold text-rose-950">
                {language === 'kz' ? 'Таза парақтан бастау (0 балл, 0 тақырып)' : 'Чистый старт (0 баллов, 0 тем, без предварительных оценок)'}
              </h4>
              <p className="text-[11px] text-rose-700 mt-0.5">
                {language === 'kz'
                  ? 'Өзіңіз немесе жаңа клиенттер үшін сайтты толықтай таза күйге қайтарады. Таңдалған сынып пәндері сақталады.'
                  : 'Очищает кэш браузера и удаляет любые предварительные оценки. Предметы выбранного класса сохраняются.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(language === 'kz'
                  ? 'Барлық тақырыптар мен бағаларды сброс жасап, таза парақтан бастағыңыз келетініне сенімдісіз бе?'
                  : 'Вы уверены, что хотите сбросить все оценки, темы и цели и начать обучение абсолютно с чистого нуля?')) {
                  onResetToDefaults();
                }
              }}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black text-xs rounded-xl shadow-sm transition-all whitespace-nowrap self-start sm:self-center"
            >
              {language === 'kz' ? 'Нөлден бастау 🔄' : 'Сбросить всё к нулю 🔄'}
            </button>
          </div>
        </div>

        {/* Save button banner */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <div className="flex items-center gap-3">
            {savedSuccess && (
              <span className="text-xs font-black text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 animate-fade-in">
                <Check className="w-4 h-4" />
                Настройки сохранены!
              </span>
            )}
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-xs sm:text-sm rounded-xl shadow-md shadow-indigo-600/25 transition-all"
            >
              {t.saveChanges}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
