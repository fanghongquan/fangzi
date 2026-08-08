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
  readonly epoch: number;
  readonly play: Playback;
}

const KEY_FREQUENCIES: Readonly<Record<KeySoundKind, number>> = {
  correct: 440,
  wrong: 260,
  neutral: 330,
};

const LEVEL_COMPLETE_NOTES = [523.25, 659.25, 783.99] as const;
const MAX_PENDING_PLAYBACKS = 128;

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
  const pendingPlaybacks: PendingPlayback[] = [];
  let lifecycleEpoch = 0;
  let flushingContext: AudioContext | undefined;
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

  function enqueuePlayback(audioContext: AudioContext, play: Playback): void {
    if (pendingPlaybacks.length >= MAX_PENDING_PLAYBACKS) pendingPlaybacks.shift();
    pendingPlaybacks.push({ context: audioContext, epoch: lifecycleEpoch, play });
  }

  function clearPending(audioContext?: AudioContext): void {
    if (!audioContext) {
      pendingPlaybacks.length = 0;
      return;
    }

    for (let index = pendingPlaybacks.length - 1; index >= 0; index -= 1) {
      if (pendingPlaybacks[index]?.context === audioContext) {
        pendingPlaybacks.splice(index, 1);
      }
    }
  }

  function clearResume(audioContext: AudioContext, promise: Promise<void>): boolean {
    if (resumeContext !== audioContext || resumeInFlight !== promise) return false;

    resumeContext = undefined;
    resumeInFlight = undefined;
    return true;
  }

  function flushPending(audioContext: AudioContext): void {
    if (flushingContext === audioContext) return;
    flushingContext = audioContext;

    try {
      while (pendingPlaybacks.length > 0) {
        const pending = pendingPlaybacks.shift()!;
        if (
          pending.context !== audioContext ||
          pending.epoch !== lifecycleEpoch
        ) {
          continue;
        }
        if (destroyed || !enabled || context !== audioContext) {
          clearPending(audioContext);
          return;
        }
        pending.play(audioContext);
      }
    } finally {
      flushingContext = undefined;
    }
  }

  function resumeThenPlay(audioContext: AudioContext): void {
    if (resumeContext === audioContext && resumeInFlight) return;

    let promise: Promise<void>;
    try {
      promise = audioContext.resume();
    } catch {
      clearPending(audioContext);
      return;
    }

    resumeContext = audioContext;
    resumeInFlight = promise;
    void promise.then(
      () => {
        if (!clearResume(audioContext, promise)) return;
        if (destroyed || !enabled || context !== audioContext) {
          clearPending(audioContext);
          return;
        }

        try {
          if (audioContext.state !== "running") {
            clearPending(audioContext);
            return;
          }
        } catch {
          clearPending(audioContext);
          return;
        }
        flushPending(audioContext);
      },
      () => {
        if (clearResume(audioContext, promise)) clearPending(audioContext);
      },
    );
  }

  function requestPlayback(play: Playback): void {
    if (!enabled || destroyed) return;

    const audioContext = getContext();
    if (!audioContext) return;

    if (
      flushingContext === audioContext ||
      (resumeContext === audioContext && resumeInFlight)
    ) {
      enqueuePlayback(audioContext, play);
      return;
    }

    try {
      if (audioContext.state === "suspended") {
        enqueuePlayback(audioContext, play);
        resumeThenPlay(audioContext);
        return;
      }
    } catch {
      return;
    }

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
      if (!enabled) {
        lifecycleEpoch += 1;
        clearPending();
      }
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      lifecycleEpoch += 1;
      clearPending();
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
