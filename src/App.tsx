import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAacStore, sentenceText } from './state/store';
import { PageGrid } from './components/PageGrid';
import { CompositionBar } from './components/CompositionBar';
import { ExpansionBar } from './components/ExpansionBar';
import { PredictionStrip } from './components/PredictionStrip';
import { Settings } from './components/Settings';
import { speak, pickDefaultVoiceURI, onVoicesChanged, prewarmTts } from './services/tts';
import { AsrSession, isAsrSupported } from './services/asr';
import { useOrchestration } from './hooks/useOrchestration';
import { hasClaudeKey } from './services/llm';

// Minimal app shell — header, composition, expansion, predictions, grid.
// Search bar and modifier strip are folded into PredictionStrip; settings and
// mic indicator live in the header.

export default function App() {
  const sentence = useAacStore((s) => s.sentence);
  const composerPrefix = useAacStore((s) => s.composerPrefix);
  const settings = useAacStore((s) => s.settings);
  const updateSettings = useAacStore((s) => s.updateSettings);
  const setIsSpeaking = useAacStore((s) => s.setIsSpeaking);
  const setLastSpoken = useAacStore((s) => s.setLastSpoken);
  const isListening = useAacStore((s) => s.isListening);
  const setIsListening = useAacStore((s) => s.setIsListening);
  const pushUserUtterance = useAacStore((s) => s.pushUserUtterance);

  const [settingsOpen, setSettingsOpen] = useState(false);
  useOrchestration();

  // Default-voice resolution.
  useEffect(() => {
    if (settings.voiceURI) return;
    return onVoicesChanged(() => {
      if (!useAacStore.getState().settings.voiceURI) {
        const def = pickDefaultVoiceURI();
        if (def) updateSettings({ voiceURI: def });
      }
    });
  }, [settings.voiceURI, updateSettings]);

  // Pre-warm TTS once the user has interacted with the page. Browsers block
  // SpeechSynthesis until a user gesture, so we hook into the first click
  // anywhere in the app shell.
  useEffect(() => {
    const handler = () => {
      prewarmTts();
      window.removeEventListener('pointerdown', handler);
    };
    window.addEventListener('pointerdown', handler, { once: false });
    return () => window.removeEventListener('pointerdown', handler);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(settings.fontScale));
    document.documentElement.dataset.contrast = settings.highContrast ? 'high' : 'normal';
  }, [settings.fontScale, settings.highContrast]);

  const speakText = useCallback(
    (text: string, spokenForm: 'literal' | 'expanded') => {
      if (!text) return;
      setIsSpeaking(true);
      speak({
        text,
        voiceURI: settings.voiceURI,
        rate: settings.speechRate,
        onEnd: () => {
          setIsSpeaking(false);
          setLastSpoken(text);
        },
        onError: () => setIsSpeaking(false),
      });
      pushUserUtterance(
        text,
        spokenForm,
        useAacStore.getState().sentence.map((i) => i.symbolId)
      );
    },
    [settings.voiceURI, settings.speechRate, setIsSpeaking, setLastSpoken, pushUserUtterance]
  );

  const handleSpeakLiteral = useCallback(() => {
    const text = (sentenceText(sentence) + (composerPrefix ? ' ' + composerPrefix : '')).trim();
    speakText(text, 'literal');
  }, [sentence, composerPrefix, speakText]);

  const handleSpeakExpansion = useCallback(
    (text: string) => speakText(text, 'expanded'),
    [speakText]
  );

  // ASR session created once after mount so we don't allocate during render
  // (render-phase allocations get duplicated under React StrictMode and can
  // capture stale closures). Always read live store getters from inside the
  // callbacks rather than closing over the latest setter values.
  const asrRef = useRef<AsrSession | null>(null);
  useEffect(() => {
    asrRef.current = new AsrSession({
      onPartial: (t) => useAacStore.getState().setPartialPartnerText(t),
      onFinal: (t) => useAacStore.getState().pushPartnerUtterance(t),
      onError: (msg) => {
        console.warn('[ASR]', msg);
        useAacStore.getState().setIsListening(false);
      },
      onEnd: () => useAacStore.getState().setIsListening(false),
    });
    return () => {
      asrRef.current?.stop();
      asrRef.current = null;
    };
  }, []);
  const toggleListening = useCallback(() => {
    if (!isAsrSupported() || !asrRef.current) return;
    const cur = useAacStore.getState().isListening;
    if (cur) {
      asrRef.current.stop();
      setIsListening(false);
    } else {
      asrRef.current.start('en-US');
      setIsListening(true);
    }
  }, [setIsListening]);

  const llmHint = useMemo(() => {
    if (settings.llmMode === 'stub') return 'stub';
    if (settings.llmMode === 'claude') return 'claude';
    return hasClaudeKey() ? 'claude' : 'stub';
  }, [settings.llmMode]);

  const asrSupported = isAsrSupported();

  return (
    <div className={`app contrast-${settings.highContrast ? 'high' : 'normal'}`}>
      <header className="app-header">
        <span className="brand" aria-hidden="true">
          🗣️
        </span>
        <button
          className={`mic-pill ${isListening ? 'on' : 'off'}`}
          onClick={toggleListening}
          disabled={!asrSupported}
          aria-pressed={isListening}
          title={
            !asrSupported
              ? 'Speech recognition unsupported in this browser'
              : isListening
                ? 'Listening — tap to stop'
                : 'Tap to listen to your partner'
          }
        >
          <span className="mic-icon">{isListening ? '🎙️' : '🎤'}</span>
          <span className="mic-text">{isListening ? 'Listening' : 'Listen'}</span>
        </button>
        <span className={`llm-pill llm-${llmHint}`} title="LLM source">
          {llmHint}
        </span>
        <button
          className="settings-pill"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
          title="Settings"
        >
          ⚙
        </button>
      </header>

      <CompositionBar onSpeakLiteral={handleSpeakLiteral} />
      <ExpansionBar onSpeakExpansion={handleSpeakExpansion} />
      <PredictionStrip />

      <main className="grid-region">
        <PageGrid onSpeakText={handleSpeakLiteral} />
      </main>

      <Settings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
