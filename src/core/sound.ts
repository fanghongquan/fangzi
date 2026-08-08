export type KeySoundKind = "correct" | "wrong" | "neutral";

export interface SoundController {
  playKey(kind: KeySoundKind): void;
  playLevelComplete(): void;
  setEnabled(enabled: boolean): void;
  destroy(): void;
}

type AudioContextFactory = () => AudioContext | undefined;
type Playback = (context: AudioContext) => void;

interface PendingPlayback {
  readonly context: AudioContext;
  readonly play: Playback;
}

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
  let pendingPlayback: PendingPlayback | undefined;
  let resumeContext: AudioContext | undefined;
  let resumeInFlight: Promise<void> | undefined;

  function getContext(): AudioContext | undefined {
    if (context) return context;

    try {
      context = factory();
      return context;
    } catch {
      return undefined;
    }
  }

  function clearResume(
    audioContext: AudioContext,
    promise: Promise<void>,
  ): PendingPlayback | undefined {
    if (resumeContext !== audioContext || resumeInFlight !== promise) return undefined;

    resumeContext = undefined;
    resumeInFlight = undefined;
    const pending = pendingPlayback?.context === audioContext ? pendingPlayback : undefined;
    if (pending) pendingPlayback = undefined;
    return pending;
  }

  function resumeThenPlay(audioContext: AudioContext): void {
    if (resumeContext === audioContext && resumeInFlight) return;

    let promise: Promise<void>;
    try {
      promise = audioContext.resume();
    } catch {
      if (pendingPlayback?.context === audioContext) pendingPlayback = undefined;
      return;
    }

    resumeContext = audioContext;
    resumeInFlight = promise;
    void promise.then(
      () => {
        const pending = clearResume(audioContext, promise);
        if (
          !pending ||
          destroyed ||
          !enabled ||
          context !== audioContext
        ) {
          return;
        }

        try {
          if (audioContext.state !== "running") return;
        } catch {
          return;
        }
        pending.play(audioContext);
      },
      () => {
        clearResume(audioContext, promise);
      },
    );
  }

  function requestPlayback(play: Playback): void {
    if (!enabled || destroyed) return;

    const audioContext = getContext();
    if (!audioContext) return;

    try {
      if (audioContext.state === "suspended") {
        pendingPlayback = { context: audioContext, play };
        resumeThenPlay(audioContext);
        return;
      }
    } catch {
      return;
    }

    if (pendingPlayback?.context === audioContext) pendingPlayback = undefined;
    play(audioContext);
  }

  function playToneAt(
    audioContext: AudioContext,
    frequency: number,
    start: number,
    duration: number,
  ): void {
    try {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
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

  function playKeyNow(audioContext: AudioContext, kind: KeySoundKind): void {
    try {
      playToneAt(audioContext, KEY_FREQUENCIES[kind], audioContext.currentTime, 0.04);
    } catch {
      // Reading the audio clock can fail on an unavailable context.
    }
  }

  function playLevelCompleteNow(audioContext: AudioContext): void {
    try {
      const baseTime = audioContext.currentTime;
      LEVEL_COMPLETE_NOTES.forEach((frequency, index) => {
        playToneAt(audioContext, frequency, baseTime + index * 0.07, 0.12);
      });
    } catch {
      // Reading the audio clock can fail on an unavailable context.
    }
  }

  return {
    playKey(kind): void {
      requestPlayback((audioContext) => playKeyNow(audioContext, kind));
    },

    playLevelComplete(): void {
      requestPlayback(playLevelCompleteNow);
    },

    setEnabled(nextEnabled): void {
      enabled = nextEnabled;
      if (!enabled) pendingPlayback = undefined;
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      pendingPlayback = undefined;
      resumeContext = undefined;
      resumeInFlight = undefined;

      const closingContext = context;
      context = undefined;
      if (!closingContext) return;
      try {
        void closingContext.close().catch(() => undefined);
      } catch {
        // Closing an optional audio context is best-effort cleanup.
      }
    },
  };
}
