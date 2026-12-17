import React from 'react';
import { Language } from '../types';
import { translations } from '../i18n/translations';
import { BellRing, X, ArrowRight, Sun, Sunset, Moon, Coffee } from 'lucide-react';

interface EveningBannerProps {
  studentName: string;
  language: Language;
  onOpenTopicModal: () => void;
  onDismiss: () => void;
}

export const EveningBanner: React.FC<EveningBannerProps> = ({
  studentName,
  language,
  onOpenTopicModal,
  onDismiss,
}) => {
  const t = translations[language];
  const name =
    !studentName || studentName === 'Ученик' || studentName === 'Оқушы' || studentName === 'Student'
      ? (language === 'kz' ? 'Оқушы' : language === 'en' ? 'Student' : 'Ученик')
      : studentName;

  // Use the user's actual device hour so morning/afternoon/evening matches their current time
  const currentHour = new Date().getHours();

  // Natural school & study intervals:
  // 06:00 - 11:59 -> Morning (Утро / Таңғы чек-ин)
  // 12:00 - 16:59 -> Lunch / Afternoon (Обед / День: Обеденный чек-ин / Түскі чек-ин)
  // 17:00 - 23:59 -> Evening study (Вечер: Вечерний чек-ин / Кешкі чек-ин)
  // 00:00 - 05:59 -> Late night (Ночь: Ночной чек-ин / Түнгі чек-ин)
  const isMorning = currentHour >= 6 && currentHour < 12;
  const isLunch = currentHour >= 12 && currentHour < 17;
  const isEvening = currentHour >= 17 && currentHour < 24;

  let title = '';
  let text = '';
  let IconComponent = BellRing;

  if (language === 'kz') {
    if (isMorning) {
      title = '☀️ Таңғы чек-ин';
      text = `${name}, қайырлы таң! Бүгінгі сабақ кестесін шолып шығып, күніңді сенімді баста!`;
      IconComponent = Sun;
    } else if (isLunch) {
      title = '🍽️ Түскі / Обеденный чек-ин';
      text = `${name}, күннің бел ортасы! Бүгінгі жаңа тақырыптар мен формулаларды түртіп ал, тьютор оларды түсіндіруге дайын.`;
      IconComponent = Coffee;
    } else if (isEvening) {
      title = '🌙 Кешкі чек-ин';
      text = t.eveningBannerText(name);
      IconComponent = Sunset;
    } else {
      title = '🌌 Түнгі чек-ин және қайталау';
      text = `${name}, түнгі дайындық сәтті өтсін! Негізгі тақырыптарды пысықтап, ертеңге тынығып алуды ұмытпа.`;
      IconComponent = Moon;
    }
  } else if (language === 'en') {
    if (isMorning) {
      title = '☀️ Morning Check-in';
      text = `${name}, good morning! Review today's schedule and kick off your day with confidence!`;
      IconComponent = Sun;
    } else if (isLunch) {
      title = '🍽️ Lunchtime Check-in';
      text = `${name}, halfway through the school day! Log tricky concepts and formula questions right now.`;
      IconComponent = Coffee;
    } else if (isEvening) {
      title = '🌙 Evening Check-in';
      text = t.eveningBannerText(name);
      IconComponent = Sunset;
    } else {
      title = '🌌 Late Night Study Check-in';
      text = `${name}, good focus tonight! Review your key notes and ensure you get rest for tomorrow.`;
      IconComponent = Moon;
    }
  } else {
    if (isMorning) {
      title = '☀️ Утренний чек-ин';
      text = `${name}, доброе утро! Проверь расписание уроков на сегодня и начни учебный день с уверенностью!`;
      IconComponent = Sun;
    } else if (isLunch) {
      title = '🍽️ Обеденный чек-ин';
      text = `${name}, разгар учебного дня! Зафиксируй новые формулы и темы, чтобы разобрать их с ИИ-тьютором.`;
      IconComponent = Coffee;
    } else if (isEvening) {
      title = '🌙 Вечерний чек-ин';
      text = t.eveningBannerText(name);
      IconComponent = Sunset;
    } else {
      title = '🌌 Ночной чек-ин';
      text = `${name}, продуктивной учёбы! Повтори ключевые темы и обязательно выспись перед завтрашними уроками.`;
      IconComponent = Moon;
    }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-700 text-white p-4 sm:p-5 shadow-lg shadow-indigo-600/20 border border-indigo-500/30 mb-6">
      
      {/* Background soft circles */}
      <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-8 w-32 h-32 bg-violet-400/20 rounded-full blur-xl pointer-events-none" />

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 text-amber-300 shadow-inner">
            <IconComponent className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm sm:text-base tracking-tight">
              {title}
            </h4>
            <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 font-medium max-w-2xl leading-snug">
              {text}
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
          <button
            onClick={onOpenTopicModal}
            className="px-4 py-2 bg-white text-indigo-700 hover:bg-indigo-50 active:scale-95 font-black text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            <span>{t.recordGradesBtn}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            onClick={onDismiss}
            className="p-2 text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            title={t.dismissBanner}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
