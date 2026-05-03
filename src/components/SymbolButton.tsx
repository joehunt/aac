import type { AacSymbol } from '../types';
import { useLongPress } from '../hooks/useLongPress';
import { speak } from '../services/tts';
import { useAacStore } from '../state/store';
import { BrandBadge, ColorSwatch, isKnownBrand } from '../data/brandIcons';

interface Props {
  symbol: AacSymbol;
  onSelect: (id: string) => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'core' | 'predict' | 'topic' | 'sentence';
  disabled?: boolean;
}

export function SymbolButton({ symbol, onSelect, size = 'md', variant = 'core', disabled }: Props) {
  const longPress = useLongPress<HTMLButtonElement>(() => {
    const settings = useAacStore.getState().settings;
    speak({
      text: symbol.speakAs ?? symbol.label,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
  }, 450);

  return (
    <button
      type="button"
      className={`sym-btn sym-${variant} sym-${size}`}
      onClick={() => {
        if (longPress.consumeIfFired()) return;
        onSelect(symbol.id);
      }}
      {...longPress.handlers}
      disabled={disabled}
      aria-label={symbol.label}
      title={`${symbol.label} (hold to preview)`}
    >
      {symbol.swatchColor ? (
        <ColorSwatch color={symbol.swatchColor} />
      ) : symbol.iconKey && isKnownBrand(symbol.iconKey) ? (
        <BrandBadge keyName={symbol.iconKey} />
      ) : symbol.imageUri ? (
        <img className="sym-img" src={symbol.imageUri} alt="" />
      ) : (
        <span className="sym-emoji" aria-hidden="true">
          {symbol.emoji ?? '·'}
        </span>
      )}
      <span className="sym-label">{symbol.label}</span>
    </button>
  );
}
