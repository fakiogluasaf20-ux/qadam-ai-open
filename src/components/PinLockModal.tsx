import React, { useState } from 'react';
import { Language } from '../types';
import { translations } from '../i18n/translations';
import { Lock, Delete, Unlock } from 'lucide-react';

interface PinLockModalProps {
  isOpen: boolean;
  correctPin: string;
  onUnlock: () => void;
  language: Language;
}

export const PinLockModal: React.FC<PinLockModalProps> = ({
  isOpen,
  correctPin,
  onUnlock,
  language,
}) => {
  if (!isOpen) return null;

  const t = translations[language];
  const [enteredPin, setEnteredPin] = useState('');
  const [isError, setIsError] = useState(false);

  const handleDigit = (digit: string) => {
    if (enteredPin.length >= 4) return;
    const newPin = enteredPin + digit;
    setEnteredPin(newPin);
    setIsError(false);

    if (newPin.length === 4) {
      if (newPin === correctPin) {
        setTimeout(() => {
          setEnteredPin('');
          onUnlock();
        }, 150);
      } else {
        setTimeout(() => {
          setIsError(true);
          setEnteredPin('');
        }, 200);
      }
    }
  };

  const handleDelete = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
    setIsError(false);
  };

  const handleClear = () => {
    setEnteredPin('');
    setIsError(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 max-w-xs w-full p-6 text-center">
        
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <Lock className="w-7 h-7 stroke-[2.2]" />
        </div>

        <h3 className="text-xl font-black text-slate-900 mb-1">
          {t.pinTitle}
        </h3>
        <p className="text-xs text-slate-500 mb-6">
          {t.pinSubtitle}
        </p>

        {/* PIN Indicators */}
        <div className="flex items-center justify-center gap-3.5 mb-6">
          {[0, 1, 2, 3].map((idx) => {
            const filled = enteredPin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  isError
                    ? 'bg-rose-500 scale-110 animate-bounce'
                    : filled
                    ? 'bg-indigo-600 scale-110 shadow-sm shadow-indigo-600/30'
                    : 'bg-slate-200'
                }`}
              />
            );
          })}
        </div>

        {isError && (
          <p className="text-xs text-rose-600 font-bold mb-4 animate-shake">
            {t.pinIncorrect}
          </p>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[220px] mx-auto mb-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-13 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200/80 hover:border-indigo-300 text-lg font-black text-slate-800 hover:text-indigo-700 active:scale-95 transition-all shadow-sm flex items-center justify-center"
            >
              {digit}
            </button>
          ))}
          
          <button
            type="button"
            onClick={handleClear}
            className="h-13 rounded-2xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center justify-center active:scale-95"
          >
            C
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-13 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200/80 hover:border-indigo-300 text-lg font-black text-slate-800 hover:text-indigo-700 active:scale-95 transition-all shadow-sm flex items-center justify-center"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="h-13 rounded-2xl bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center active:scale-95 transition-colors"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
