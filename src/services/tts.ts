// Wraps the browser SpeechSynthesis API. School-age default: pick a voice that
// sounds friendly when one is available, otherwise let the platform pick.

let cachedVoices: SpeechSynthesisVoice[] = [];

export function listVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function pickDefaultVoiceURI(): string | null {
  const voices = listVoices();
  if (!voices.length) return null;
  // Prefer English child-friendly voices when present (e.g., "Samantha", "Karen"
  // are pleasant; macOS "Junior" or female voices read more child-like). Fall
  // back to first English, then first overall.
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const preferred = ['Samantha', 'Karen', 'Google US English', 'Microsoft Zira'];
  for (const name of preferred) {
    const match = english.find((v) => v.name === name);
    if (match) return match.voiceURI;
  }
  return (english[0] ?? voices[0]).voiceURI;
}

export interface SpeakOptions {
  text: string;
  voiceURI?: string | null;
  rate?: number;
  pitch?: number;
  volume?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (e: SpeechSynthesisErrorEvent) => void;
}

// Chrome's SpeechSynthesis has a long-standing bug where the first ~200 ms of
// an utterance is clipped if the engine has been idle. Two mitigations:
//
// 1. Pre-pad the utterance with a comma-and-space. The comma creates a brief
//    natural pause that absorbs the engine's warm-up window without affecting
//    the spoken content.
// 2. Only call cancel() when something's actually playing/queued. Calling
//    cancel() on an idle engine has been observed to *cause* the cold-start
//    clip rather than prevent it.
function buildUtterance(opts: SpeakOptions): SpeechSynthesisUtterance {
  const padded = `, ${opts.text}`;
  const u = new SpeechSynthesisUtterance(padded);
  if (opts.voiceURI) {
    const voice = listVoices().find((v) => v.voiceURI === opts.voiceURI);
    if (voice) u.voice = voice;
  }
  u.rate = opts.rate ?? 1;
  u.pitch = opts.pitch ?? 1;
  u.volume = opts.volume ?? 1;
  u.onstart = () => opts.onStart?.();
  u.onend = () => {
    // Some Chrome versions leave the queue in a half-stuck state without an
    // explicit cancel at the end. Cheap insurance.
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    opts.onEnd?.();
  };
  u.onerror = (e) => opts.onError?.(e);
  return u;
}

export function speak(opts: SpeakOptions) {
  if (!isTtsSupported()) {
    opts.onError?.(new Event('error') as unknown as SpeechSynthesisErrorEvent);
    return;
  }
  const synth = window.speechSynthesis;
  const wasSpeaking = synth.speaking || synth.pending;
  const u = buildUtterance(opts);

  if (wasSpeaking) {
    // Cancel the in-flight utterance, then defer the new speak by one tick so
    // the engine has time to reset before we queue the next one.
    synth.cancel();
    setTimeout(() => synth.speak(u), 80);
  } else {
    synth.speak(u);
  }
}

// Pre-warm the SpeechSynthesis engine on app boot. The first utterance after
// a long idle period suffers a cold-start clip; sending a silent utterance
// immediately after voices load lets the user's first real Speak press play
// cleanly. Safe to call multiple times.
let prewarmed = false;
export function prewarmTts() {
  if (prewarmed || !isTtsSupported()) return;
  prewarmed = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  try {
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}

export function cancelSpeak() {
  if (isTtsSupported()) window.speechSynthesis.cancel();
}

// Voice list arrives asynchronously on Chromium — give callers a way to subscribe.
export function onVoicesChanged(cb: () => void): () => void {
  if (!isTtsSupported()) return () => {};
  const handler = () => {
    cachedVoices = window.speechSynthesis.getVoices();
    cb();
  };
  window.speechSynthesis.addEventListener('voiceschanged', handler);
  // Trigger an immediate read in case voices are already loaded.
  cachedVoices = window.speechSynthesis.getVoices();
  return () => window.speechSynthesis.removeEventListener('voiceschanged', handler);
}
