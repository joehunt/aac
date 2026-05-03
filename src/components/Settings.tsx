import { useEffect, useState } from 'react';
import { useAacStore } from '../state/store';
import { listVoices, onVoicesChanged } from '../services/tts';
import { VOCABULARIES } from '../data/vocabularies';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function Settings({ open, onClose }: Props) {
  const settings = useAacStore((s) => s.settings);
  const update = useAacStore((s) => s.updateSettings);
  const llmStatus = useAacStore((s) => s.llmStatus);
  const llmStatusMessage = useAacStore((s) => s.llmStatusMessage);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(listVoices());

  useEffect(() => {
    return onVoicesChanged(() => setVoices(listVoices()));
  }, []);

  if (!open) return null;

  return (
    <div
      className="settings-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="settings-panel">
        <header className="settings-head">
          <h2 id="settings-title">Settings</h2>
          <button onClick={onClose} aria-label="Close settings">
            ✕
          </button>
        </header>

        <fieldset>
          <legend>Vocabulary configuration</legend>
          <select
            value={settings.vocabularyId}
            onChange={(e) => update({ vocabularyId: e.target.value })}
          >
            {VOCABULARIES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <p className="hint-line">
            Switching vocabularies clears the current sentence and returns to that vocabulary's home
            page.
          </p>
        </fieldset>

        <fieldset>
          <legend>LLM source</legend>
          {(['auto', 'claude', 'stub'] as const).map((m) => (
            <label key={m} className="radio-row">
              <input
                type="radio"
                name="llmMode"
                checked={settings.llmMode === m}
                onChange={() => update({ llmMode: m })}
              />
              <span>
                <strong>{m}</strong>
                {m === 'auto' && ' — Use Claude when API key configured, otherwise stub'}
                {m === 'claude' && ' — Force Claude (requires ANTHROPIC_API_KEY)'}
                {m === 'stub' && ' — Force deterministic offline heuristics'}
              </span>
            </label>
          ))}
          <div className={`status-line status-${llmStatus}`}>
            Status: {llmStatus}
            {llmStatusMessage ? ` — ${llmStatusMessage}` : ''}
          </div>
        </fieldset>

        <fieldset>
          <legend>Features</legend>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.predictionEnabled}
              onChange={(e) => update({ predictionEnabled: e.target.checked })}
            />
            Next-word prediction
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.expansionEnabled}
              onChange={(e) => update({ expansionEnabled: e.target.checked })}
            />
            Telegraphic expansion
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.topicShelfEnabled}
              onChange={(e) => update({ topicShelfEnabled: e.target.checked })}
            />
            Topic shelf
          </label>
        </fieldset>

        <fieldset>
          <legend>Voice</legend>
          <select
            value={settings.voiceURI ?? ''}
            onChange={(e) => update({ voiceURI: e.target.value || null })}
          >
            <option value="">(default)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} — {v.lang}
              </option>
            ))}
          </select>
          <label className="range-row">
            Rate: {settings.speechRate.toFixed(2)}
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) => update({ speechRate: Number(e.target.value) })}
            />
          </label>
        </fieldset>

        <fieldset>
          <legend>Display</legend>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => update({ highContrast: e.target.checked })}
            />
            High contrast
          </label>
          <label className="range-row">
            Font scale: {settings.fontScale.toFixed(2)}
            <input
              type="range"
              min="0.85"
              max="1.5"
              step="0.05"
              value={settings.fontScale}
              onChange={(e) => update({ fontScale: Number(e.target.value) })}
            />
          </label>
        </fieldset>
      </div>
    </div>
  );
}
