import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { User, LogIn, LogOut, CheckCircle2, Cloud, Smartphone, QrCode, X, Copy, Check, ExternalLink, AlertCircle, Sparkles } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Language, UserProfile } from '../types';
import { loginWithGoogle, logoutUser } from '../services/firebaseService';
import { getPublicAppUrl } from '../utils/appUrl';

interface GoogleAuthButtonProps {
  language: Language;
  profile: UserProfile;
  onUserChanged: (user: { uid: string; email: string; name: string; photoURL: string } | null) => void;
  showQrButton?: boolean;
  compact?: boolean;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  language,
  profile,
  onUserChanged,
  showQrButton = true,
  compact = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isLoggedIn = Boolean(profile.googleUid);
  const appUrl = getPublicAppUrl();

  const handleLogin = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const user = await loginWithGoogle();
      onUserChanged({
        uid: user.uid,
        email: user.email || '',
        name: user.displayName || user.email?.split('@')[0] || 'Пользователь',
        photoURL: user.photoURL || '',
      });
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        // User voluntarily closed the popup - no error banner needed
        return;
      }
      if (err?.code === 'auth/popup-blocked') {
        setErrorMsg(
          language === 'kz'
            ? 'Браузер қалқымалы терезені (pop-up) бұғаттады. Рұқсат беріңіз немесе сілтемені жаңа қойындыда ашыңыз.'
            : 'Браузер заблокировал всплывающее окно. Разрешите pop-up или откройте ссылку в новой вкладке.'
        );
        return;
      }
      if (err?.code === 'auth/unauthorized-domain') {
        setErrorMsg(
          language === 'kz'
            ? 'Бұл домен Firebase-те рұқсат етілген домендерге қосылуы қажет.'
            : 'Домен требует авторизации в Firebase Console. Откройте приложение по публичной ссылке.'
        );
        return;
      }
      setErrorMsg(err?.message || (language === 'kz' ? 'Кіру қатесі' : 'Ошибка входа через Google'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      await logoutUser();
      onUserChanged(null);
    } catch (err: any) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Mobile / QR sync trigger button */}
        {showQrButton && (
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            title={language === 'kz' ? 'Телефонға ашу (QR-код)' : 'Открыть на телефоне (QR-код)'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-bold transition-all border border-slate-200 hover:border-indigo-200 cursor-pointer shadow-2xs active:scale-95 shrink-0"
          >
            <QrCode className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span className="hidden sm:inline">
              {language === 'kz' ? 'QR код' : 'QR-код'}
            </span>
          </button>
        )}

        {/* Google Auth Status / Action Button */}
        {isLoggedIn ? (
          <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200/80 pl-2 pr-1.5 py-1 rounded-xl shrink-0">
            {profile.googlePhotoURL ? (
              <img
                src={profile.googlePhotoURL}
                alt="Avatar"
                className="w-5 h-5 rounded-full border border-emerald-300 shrink-0"
              />
            ) : (
              <Cloud className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            )}
            <span className="text-[11px] font-bold text-emerald-800 hidden xl:inline max-w-[80px] 2xl:max-w-[110px] truncate" title={profile.googleEmail}>
              {profile.googleEmail ? profile.googleEmail.split('@')[0] : 'В сети'}
            </span>
            <button
              onClick={handleLogout}
              disabled={loading}
              title={language === 'kz' ? 'Шығу' : 'Выйти из Google'}
              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogin}
            disabled={loading}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold transition-all shadow-xs hover:shadow-sm cursor-pointer shrink-0 whitespace-nowrap active:scale-95"
            title={language === 'kz' ? 'Google арқылы кіру' : 'Войти через Google'}
          >
            {loading ? (
              <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
            ) : (
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>
              {compact ? (
                <>
                  <span className="hidden 2xl:inline">{language === 'kz' ? 'Google-мен кіру' : 'Войти через Google'}</span>
                  <span className="2xl:hidden inline">{language === 'kz' ? 'Google' : 'Войти'}</span>
                </>
              ) : (
                language === 'kz' ? 'Google-мен кіру' : 'Войти через Google'
              )}
            </span>
          </button>
        )}
      </div>

      {/* Auth Error Notification Banner */}
      {errorMsg && typeof document !== 'undefined' && createPortal(
        <div className="fixed bottom-4 right-4 z-[9999] max-w-sm p-3.5 bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl shadow-lg flex items-start gap-2.5 text-xs animate-in slide-in-from-bottom-2">
          <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">{errorMsg}</p>
            <div className="mt-2 flex items-center gap-2">
              <a
                href={appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 underline hover:text-rose-900"
              >
                <span>{language === 'kz' ? 'Жаңа терезеде ашу' : 'Открыть в новом окне'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-rose-400 hover:text-rose-700 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>,
        document.body
      )}

      {/* QR & Cross-device sync Modal - Rendered via createPortal to break out of Header container */}
      {showQrModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-900/65 backdrop-blur-xs p-4 pt-16 sm:pt-24 pb-12 flex justify-center items-start animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowQrModal(false);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-sm sm:max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-100 relative mt-4 sm:mt-6 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
              title={language === 'kz' ? 'Жабу' : 'Закрыть'}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-tight">
                  {language === 'kz' ? 'Телефонға ашу (QR)' : 'Открыть на iPhone / телефоне'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'kz' ? 'Камерамен сканерлеп, бірден кіріңіз' : 'Наведите камеру смартфона на QR-код'}
                </p>
              </div>
            </div>

            {/* Crisp vector QR code using QRCodeSVG */}
            <div className="bg-gradient-to-b from-slate-50 to-indigo-50/40 p-4 rounded-2xl border border-indigo-100/80 flex flex-col items-center justify-center mb-4 shadow-inner">
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200/80">
                <QRCodeSVG
                  value={appUrl}
                  size={190}
                  level="M"
                  includeMargin={false}
                  className="rounded-lg"
                />
              </div>
              <span className="text-[11px] font-semibold text-indigo-900/80 mt-2.5 text-center flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>
                  {language === 'kz'
                    ? 'Камерамен сканерлеп, бірден ашыңыз'
                    : 'Сканируйте камерой телефона для быстрого входа'}
                </span>
              </span>
            </div>

            <div className="space-y-3 mb-5">
              <div className="p-3 bg-indigo-50/80 border border-indigo-100 rounded-2xl flex items-start gap-2.5">
                <Cloud className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                <p className="text-xs text-indigo-950 font-medium leading-relaxed">
                  {isLoggedIn ? (
                    language === 'kz' 
                      ? 'Сіз Google-мен жүйеге кірдіңіз! Телефоннан да осы аккаунтпен кірсеңіз, барлық сабақтар мен бағалар лезде синхрондалады.'
                      : 'Вы вошли через Google! Когда откроете сайт на телефоне, нажмите «Войти через Google» под этим же аккаунтом — все оценки и темы синхронизируются мгновенно.'
                  ) : (
                    language === 'kz'
                      ? 'Ескерту: Сабақтар мен тақырыптар сақталуы үшін «Google-мен кіру» батырмасын басыңыз.'
                      : 'Подсказка: войдите через Google на компьютере и телефоне, чтобы расписание, оценки СОР/СОЧ и чаты с ИИ были общими на обоих устройствах!'
                  )}
                </p>
              </div>

              {/* Direct Link Copy & Open */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={appUrl}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 select-all font-mono"
                  />
                  <button
                    onClick={copyUrl}
                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 transition-colors shadow-xs cursor-pointer active:scale-95"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? (language === 'kz' ? 'Көшірілді' : 'Скопировано') : (language === 'kz' ? 'Көшіру' : 'Копировать')}</span>
                  </button>
                </div>

                <a
                  href={appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-indigo-600 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{language === 'kz' ? 'Жаңа қойындыда ашу' : 'Открыть сайт в новой вкладке'}</span>
                </a>
              </div>
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              {language === 'kz' ? 'Жабу' : 'Понятно, закрыть'}
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
