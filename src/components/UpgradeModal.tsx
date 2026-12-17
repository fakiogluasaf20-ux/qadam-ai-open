import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  X,
  Zap,
  Shield,
  CreditCard,
  Crown,
  Clock,
  ArrowRight,
  Flame,
  CheckCircle2,
  Gift,
  HelpCircle,
} from 'lucide-react';
import { Language } from '../types';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  userEmail?: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  language,
  userEmail,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'quarter' | 'annual'>('annual');
  const [showStatusNotice, setShowStatusNotice] = useState(false);
  const [isWaitlisted, setIsWaitlisted] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'kaspi' | 'freedom' | 'card'>('kaspi');

  if (!isOpen) return null;

  const isKz = language === 'kz';

  const handleSelectUpgrade = () => {
    setShowStatusNotice(true);
  };

  const handleJoinWaitlist = () => {
    setIsWaitlisted(true);
  };

  // Pricing calculations
  // Monthly base: 1 490 ₸/mo
  // Quarter (3 mo): 990 ₸/mo (2 970 ₸ total)
  // Annual (12 mo): 1 190 ₸/mo or 20% discount on 12 months = 14 300 ₸/год (~1 190 ₸/мес) or 1 190 ₸/мес (экономия 20%)
  const getPlanPriceDisplay = () => {
    if (selectedPlan === 'annual') {
      return {
        perMonth: '1 190 ₸',
        total: '14 300 ₸',
        savings: isKz ? 'Жылдық жазылымда 20% үнем (3 580 ₸ үнемдеу)' : 'Скидка 20% на годовую подписку (экономия 3 580 ₸)',
        badge: '-20%',
      };
    }
    if (selectedPlan === 'quarter') {
      return {
        perMonth: '1 290 ₸',
        total: '3 870 ₸',
        savings: isKz ? 'Тоқсандық үнем 15%' : 'Экономия 15% на 3 месяца',
        badge: '-15%',
      };
    }
    return {
      perMonth: '1 490 ₸',
      total: '1 490 ₸',
      savings: null,
      badge: null,
    };
  };

  const currentPricing = getPlanPriceDisplay();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Top Glow */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-r from-indigo-600 via-violet-600 to-amber-500 opacity-95" />
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/20 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 bg-black/20 hover:bg-black/40 text-white rounded-full flex items-center justify-center transition-all cursor-pointer backdrop-blur-sm"
          title={isKz ? 'Жабу' : 'Закрыть'}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="relative pt-6 px-6 sm:px-8 pb-4 text-white z-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/25 border border-amber-300/40 text-amber-200 text-xs font-bold uppercase tracking-wider mb-2.5 backdrop-blur-md">
            <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>Qadam AI PRO</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {isKz ? 'Оқуды жаңа деңгейге көтеріңіз 🚀' : 'Улучшите аккаунт до PRO 🚀'}
          </h2>
          <p className="text-indigo-100 text-xs sm:text-sm mt-1 max-w-lg font-medium">
            {isKz
              ? 'БЖБ, ТЖБ және ҰБТ-ға дайындық шектеусіз. Жеке AI-репетитор 24/7 жаныңызда.'
              : 'Максимальная подготовка к СОР, СОЧ и экзаменам без ограничений и лимитов.'}
          </p>

          {/* Billing Switcher (1 месяц vs 3 месяца vs 1 ГОД -20% СКИДКА) */}
          <div className="mt-4 flex flex-wrap gap-1 p-1 bg-black/25 rounded-2xl backdrop-blur-md border border-white/10 w-fit">
            <button
              onClick={() => setSelectedPlan('monthly')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedPlan === 'monthly'
                  ? 'bg-white text-indigo-900 shadow-md'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {isKz ? '1 айлық' : '1 месяц'}
            </button>
            <button
              onClick={() => setSelectedPlan('quarter')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedPlan === 'quarter'
                  ? 'bg-white text-indigo-900 shadow-md'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span>{isKz ? '3 ай' : '3 месяца'}</span>
              <span className="text-[10px] bg-white/20 text-white px-1.5 py-0.2 rounded-md font-extrabold">
                -15%
              </span>
            </button>
            <button
              onClick={() => setSelectedPlan('annual')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedPlan === 'annual'
                  ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-amber-950 shadow-md font-extrabold ring-1 ring-amber-400'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{isKz ? 'Жылдық (1 жыл)' : 'Годовая (1 год)'}</span>
              <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-md font-extrabold shadow-sm animate-pulse">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 bg-white">

          {/* Notice when clicked on Upgrade */}
          {showStatusNotice && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50 via-amber-50/60 to-purple-50 border-2 border-indigo-200/90 shadow-sm animate-fade-in">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-200">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {isKz ? 'Орнату процесі: Төлем жүйесі қосылуда ⏳' : 'Функция в разработке: Подключение оплаты ⏳'}
                    </h4>
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-md uppercase">
                      Скоро
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {isKz
                      ? 'Қазіргі уақытта Kaspi QR және Freedom Bank арқылы автоматты төлем қабылдау модулі дайындалуда. Қазір барлық оқушылар үшін тегін нұсқа белсенді (базалық лимиттермен).'
                      : 'В данный момент настраивается модуль безопасной онлайн-оплаты через Kaspi QR и Freedom Bank (без отображения личного номера телефона). Сейчас все функции доступны бесплатно с базовыми дневными лимитами!'}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {!isWaitlisted ? (
                      <button
                        onClick={handleJoinWaitlist}
                        className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{isKz ? 'PRO шыққанда хабарлау (Кезекке жазылу)' : 'Уведомить о запуске PRO (В лист ожидания)'}</span>
                      </button>
                    ) : (
                      <div className="px-3.5 py-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{isKz ? 'Сіз бірінші болып жеңілдік аласыз! ✓' : 'Вы в списке ожидания! При запуске будет скидка 50% ✓'}</span>
                      </div>
                    )}

                    <button
                      onClick={() => setShowStatusNotice(false)}
                      className="px-3 py-2 bg-slate-200/80 hover:bg-slate-300/80 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {isKz ? 'Жасыру' : 'Понятно'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Comparison Cards: Free vs PRO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Current Free Plan */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-slate-200/80 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isKz ? 'Тегін (Ағымдағы)' : 'Бесплатный (Текущий)'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                    {isKz ? 'Белсенді' : 'Активен'}
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-slate-800 mb-3">
                  0 ₸ <span className="text-xs font-medium text-slate-500">{isKz ? '/ әрдайым' : '/ навсегда'}</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{isKz ? 'Күніне 20 AI-тьютор сұрағы' : '20 запросов к AI-тьютору в день'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{isKz ? 'Күніне 3 БЖБ/ТЖБ тесті' : 'До 3 пробных тестов СОР/СОЧ'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{isKz ? 'Стандартты жылдамдық' : 'Стандартная скорость ответов'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{isKz ? 'Базалық бұлттық сақтау' : 'Базовое облачное сохранение'}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 text-center">
                <span className="text-xs font-semibold text-slate-400">
                  {isKz ? 'Қазір осы нұсқа қолданылуда' : 'Вы используете этот тариф'}
                </span>
              </div>
            </div>

            {/* Qadam PRO Plan */}
            <div className="relative p-4 sm:p-5 rounded-2xl border-2 border-indigo-500 bg-gradient-to-b from-indigo-50/50 to-white shadow-lg shadow-indigo-100 flex flex-col justify-between">
              {/* Highlight Badge */}
              <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{isKz ? 'Ұсынылады' : 'Рекомендуется'}</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 text-amber-500" />
                    Qadam PRO
                  </span>
                </div>

                <div className="mb-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-indigo-950">
                      {currentPricing.perMonth}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {isKz ? '/ айына' : '/ месяц'}
                    </span>
                    {currentPricing.badge && (
                      <span className="ml-1 text-[11px] font-extrabold px-1.5 py-0.5 rounded-md bg-red-100 text-red-700 border border-red-200">
                        {currentPricing.badge}
                      </span>
                    )}
                  </div>
                  {currentPricing.savings && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md w-fit border border-emerald-200">
                      <Gift className="w-3 h-3 text-emerald-600" />
                      <span>{currentPricing.savings}</span>
                    </div>
                  )}
                  {selectedPlan === 'annual' && (
                    <div className="text-[11px] text-slate-500 mt-1">
                      {isKz ? `Барлығы: ${currentPricing.total} жылына (17 880 ₸ орнына)` : `Итого: ${currentPricing.total} в год (вместо 17 880 ₸)`}
                    </div>
                  )}
                  {selectedPlan === 'quarter' && (
                    <div className="text-[11px] text-slate-500 mt-1">
                      {isKz ? `Барлығы: ${currentPricing.total} тоқсанына` : `Итого: ${currentPricing.total} за 3 месяца`}
                    </div>
                  )}
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                  <li className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0 fill-amber-500" />
                    <span><strong>{isKz ? 'Шектеусіз AI-тьютор' : 'Безлимитный AI-репетитор'}</strong> {isKz ? '(24/7 сұрақтар)' : '(любые вопросы 24/7)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 stroke-[3]" />
                    <span><strong>{isKz ? 'Шектеусіз БЖБ / ТЖБ' : 'Безлимитные СОР / СОЧ'}</strong> {isKz ? 'және ҰБТ тестері' : 'и пробные тесты'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 stroke-[3]" />
                    <span>{isKz ? 'Есептерді фотомен шешу' : 'Разбор задач по фото без лимита'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 stroke-[3]" />
                    <span>{isKz ? 'Максималды жылдамдық (Ultra Fast)' : 'Максимальный приоритет скорости'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 stroke-[3]" />
                    <span>{isKz ? 'Құрылғылар арасында лезде синхрондау' : 'Синхронизация iPhone, Android, ПК'}</span>
                  </li>
                </ul>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-3 border-t border-indigo-100">
                <button
                  onClick={handleSelectUpgrade}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-extrabold text-xs shadow-md shadow-indigo-300/50 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {isKz
                      ? `PRO нұсқасын таңдау (${currentPricing.perMonth}${selectedPlan === 'annual' ? ' • -20% жеңілдік' : ''})`
                      : `Выбрать PRO (${currentPricing.perMonth}${selectedPlan === 'annual' ? ' • скидка 20%' : ''})`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            </div>

          </div>

          {/* Payment Methods Preview (Kaspi & Freedom Bank & Card) */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                {isKz ? 'Төлем әдістері (Қазақстан):' : 'Способы оплаты (Казахстан):'}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {isKz ? 'Қауіпсіз төлем' : 'Безопасная оплата'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedPaymentMethod('kaspi')}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  selectedPaymentMethod === 'kaspi'
                    ? 'border-red-400 bg-red-50/50 text-red-950 font-bold shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-[10px]">
                  K
                </div>
                <span className="text-[11px] font-bold">Kaspi QR</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPaymentMethod('freedom')}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  selectedPaymentMethod === 'freedom'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-950 font-bold shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-[10px]">
                  F
                </div>
                <span className="text-[11px] font-bold">Freedom Bank</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPaymentMethod('card')}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  selectedPaymentMethod === 'card'
                    ? 'border-indigo-400 bg-indigo-50/50 text-indigo-950 font-bold shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <CreditCard className="w-5 h-5 text-indigo-600" />
                <span className="text-[11px] font-bold">Visa / MC</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 mt-2 text-center">
              {isKz
                ? '🔒 Карта деректері автоматты түрде банк арқылы өңделеді, жеке нөмір жасырын қалады.'
                : '🔒 Оплата будет проходить напрямую через банк (Kaspi / Freedom), без раскрытия вашего номера телефона.'}
            </p>
          </div>

          {/* Footer note & Close */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              {isKz ? 'Барлық деректер қорғалған' : 'Данные надежно защищены'}
            </span>

            <button
              onClick={onClose}
              className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer underline text-xs"
            >
              {isKz ? 'Тегін нұсқада қалу' : 'Продолжить на бесплатном'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
