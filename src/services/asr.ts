// Web Speech API ASR wrapper. Browser support is uneven (Chromium-strong,
// Safari partial, Firefox unsupported). We expose isSupported() so the UI can
// degrade gracefully.

interface AsrCallbacks {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (err: string) => void;
  onEnd: () => void;
}

export function isAsrSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
  );
}

export class AsrSession {
  private recognition: any = null;
  private active = false;
  private restartOnEnd = true;

  constructor(private cb: AsrCallbacks) {}

  start(lang = 'en-US') {
    if (!isAsrSupported()) {
      this.cb.onError('Speech recognition is not supported in this browser.');
      return;
    }
    if (this.active) return;

    const Ctor: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec: any = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;
    rec.maxAlternatives = 1;

    rec.onresult = (e: any) => {
      let interim = '';
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final) this.cb.onFinal(final.trim());
      if (interim) this.cb.onPartial(interim.trim());
    };

    rec.onerror = (e: any) => {
      const err = e?.error ?? 'unknown';
      // 'no-speech' and 'aborted' are routine; only surface real errors.
      if (err !== 'no-speech' && err !== 'aborted') {
        this.cb.onError(`ASR error: ${err}`);
      }
    };

    rec.onend = () => {
      // Continuous mode self-terminates after periods of silence on Chrome.
      // Restart unless explicitly stopped by the caller.
      if (this.active && this.restartOnEnd) {
        try {
          rec.start();
          return;
        } catch {
          // Fall through to onEnd if re-start fails.
        }
      }
      this.active = false;
      this.cb.onEnd();
    };

    this.recognition = rec;
    this.active = true;
    this.restartOnEnd = true;
    try {
      rec.start();
    } catch (err) {
      this.active = false;
      this.cb.onError(`Could not start ASR: ${(err as Error).message}`);
    }
  }

  stop() {
    this.restartOnEnd = false;
    this.active = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }
  }
}
