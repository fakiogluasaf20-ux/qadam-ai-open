import { Language } from '../types';

export interface SpeechRecognitionResultHandler {
  onResult: (text: string) => void;
  onError?: (err: any) => void;
  onEnd?: () => void;
}

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition ||
    (window as any).mozSpeechRecognition ||
    (window as any).msSpeechRecognition
  );
}

export function startSpeechRecognition(
  lang: Language,
  handlers: SpeechRecognitionResultHandler
): { stop: () => void } | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const SpeechRecognition =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition ||
    (window as any).mozSpeechRecognition ||
    (window as any).msSpeechRecognition;

  if (!SpeechRecognition) {
    const errorMsg =
      lang === 'kz'
        ? 'Бұл браузерде дауыспен енгізу қолдау көрсетілмейді. Google Chrome немесе Edge пайдаланыңыз.'
        : 'Распознавание речи не поддерживается в этом браузере. Рекомендуем Google Chrome или Яндекс Браузер.';
    handlers.onError?.(errorMsg);
    return null;
  }

  try {
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    // Map language code to BCP 47
    if (lang === 'kz') {
      recognition.lang = 'kk-KZ';
    } else if (lang === 'en') {
      recognition.lang = 'en-US';
    } else {
      recognition.lang = 'ru-RU';
    }

    let isStoppedManually = false;

    recognition.onstart = () => {
      // recognition active
    };

    recognition.onresult = (event: any) => {
      let fullTranscript = '';
      for (let i = 0; i < event.results.length; ++i) {
        fullTranscript += event.results[i][0].transcript;
      }

      const text = fullTranscript.trim();
      if (text) {
        handlers.onResult(text);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition status/error:', event.error);
      if (event.error === 'no-speech') {
        // Just no sound detected yet, don't crash
        return;
      }
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        handlers.onError?.(
          lang === 'kz'
            ? 'Микрофонға рұқсат берілмеді. Браузер баптауынан микрофонды қосыңыз.'
            : 'Доступ к микрофону заблокирован. Разрешите микрофон в настройках браузера.'
        );
      } else {
        handlers.onError?.(event.error);
      }
      handlers.onEnd?.();
    };

    recognition.onend = () => {
      if (!isStoppedManually) {
        handlers.onEnd?.();
      }
    };

    recognition.start();

    return {
      stop: () => {
        isStoppedManually = true;
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch (err: any) {
    console.error('Failed to initialize speech recognition:', err);
    handlers.onError?.(err?.message || 'Не удалось запустить микрофон');
    return null;
  }
}
