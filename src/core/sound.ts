export type KeySoundKind = "correct" | "wrong" | "neutral";

export interface SoundController {
  playKey(kind: KeySoundKind): void;
  playLevelComplete(): void;
  setEnabled(enabled: boolean): void;
  destroy(): void;
}

type AudioContextFactory = () => AudioContext | undefined;

const KEY_FREQUENCIES: Readonly<Record<KeySoundKind, number>> = {
  correct: 440,
  wrong: 260,
  neutral: 330,
};

const LEVEL_COMPLETE_NOTES = [523.25, 659.25, 783.99] as const;

function defaultAudioContextFactory(): AudioContext | undefined {
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") {
    return undefined;
  }

  return new window.AudioContext();
}

export function createSoundController(
  initiallyEnabled: boolean,
  factory: AudioContextFactory = defaultAudioContextFactory,
): SoundController {
  let enabled = initiallyEnabled;
  let destroyed = false;
  let context: AudioContext | undefined;

  function getContext(): AudioContext | undefined {
    if (context) return context;

    try {
      context = factory();
      return context;
    } catch {
      return undefined;
    }
  }

  function prepareContext(): AudioContext | undefined {
    if (!enabled || destroyed) return undefined;

    const audioContext = getContext();
    if (!audioContext) return undefined;

    if (audioContext.state === "suspended") {
      try {
        void audioContext.resume().catch(() => undefined);
      } catch {
        // Audio is optional, so resume failures are intentionally ignored.
      }
    }

    return audioContext;
  }

  function playTone(
    audioContext: AudioContext,
    frequency: number,
    startOffset: number,
    duration: number,
  ): void {
    try {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + startOffset;
      const stop = start + duration;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.04, start + Math.min(0.01, duration / 4));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(stop);
    } catch {
      // Sound feedback must never interrupt typing when Web Audio fails.
    }
  }

  return {
    playKey(kind): void {
      const audioContext = prepareContext();
      if (!audioContext) return;
      playTone(audioContext, KEY_FREQUENCIES[kind], 0, 0.04);
    },

    playLevelComplete(): void {
      const audioContext = prepareContext();
      if (!audioContext) return;
      LEVEL_COMPLETE_NOTES.forEach((frequency, index) => {
        playTone(audioContext, frequency, index * 0.07, 0.12);
      });
    },

    setEnabled(nextEnabled): void {
      enabled = nextEnabled;
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;

      if (!context) return;
      try {
        void context.close().catch(() => undefined);
      } catch {
        // Closing an optional audio context is best-effort cleanup.
      }
    },
  };
}
