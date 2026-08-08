export type KeySoundKind = "correct" | "wrong" | "neutral";

export interface SoundController {
  playKey(kind: KeySoundKind): void;
  playLevelComplete(): void;
  setEnabled(enabled: boolean): void;
  destroy(): void;
}

type AudioContextFactory = () => AudioContext | undefined;
type Playback = (context: AudioContext, start: number) => number;

interface PendingPlayback {
  readonly context: AudioContext;
  readonly enqueuedAt: number;
  readonly epoch: number;
  readonly play: Playback;
}

interface ScheduledNodes {
  readonly context: AudioContext;
  readonly gain: GainNode;
  readonly oscillator: OscillatorNode;
}

const KEY_FREQUENCIES: Readonly<Record<KeySoundKind, number>> = {
  correct: 440,
  wrong: 260,
  neutral: 330,
};

const LEVEL_COMPLETE_NOTES = [523.25, 659.25, 783.99] as const;
const MAX_PENDING_PLAYBACKS = 128;
const MAX_RESUMED_PLAYBACKS = 32;
const PENDING_PLAYBACK_TTL_MS = 300;
const KEY_PLAYBACK_SPACING = 0.04;
const LEVEL_COMPLETE_PLAYBACK_SPACING = 0.26;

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
  const scheduledNodes = new Set<ScheduledNodes>();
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
    pendingPlaybacks.push({
      context: audioContext,
      enqueuedAt: globalThis.performance.now(),
      epoch: lifecycleEpoch,
      play,
    });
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

  function preparePendingBatch(audioContext: AudioContext, remaining: number): void {
    const now = globalThis.performance.now();
    for (let index = pendingPlaybacks.length - 1; index >= 0; index -= 1) {
      const pending = pendingPlaybacks[index]!;
      if (
        pending.context === audioContext &&
        (pending.epoch !== lifecycleEpoch ||
          now - pending.enqueuedAt > PENDING_PLAYBACK_TTL_MS)
      ) {
        pendingPlaybacks.splice(index, 1);
      }
    }

    let overflow = pendingPlaybacks.filter(
      (pending) => pending.context === audioContext,
    ).length - remaining;
    for (let index = 0; index < pendingPlaybacks.length && overflow > 0; ) {
      if (pendingPlaybacks[index]?.context === audioContext) {
        pendingPlaybacks.splice(index, 1);
        overflow -= 1;
      } else {
        index += 1;
      }
    }
  }

  function flushPending(audioContext: AudioContext): void {
    if (flushingContext === audioContext) return;
    flushingContext = audioContext;
    let remaining = MAX_RESUMED_PLAYBACKS;
    let nextStart: number;

    try {
      nextStart = audioContext.currentTime;
    } catch {
      clearPending(audioContext);
      flushingContext = undefined;
      return;
    }

    try {
      while (remaining > 0) {
        preparePendingBatch(audioContext, remaining);
        const nextIndex = pendingPlaybacks.findIndex(
          (pending) => pending.context === audioContext,
        );
        if (nextIndex < 0) break;
        const pending = pendingPlaybacks.splice(nextIndex, 1)[0]!;
        if (destroyed || !enabled || context !== audioContext) {
          clearPending(audioContext);
          return;
        }
        nextStart = pending.play(audioContext, nextStart);
        remaining -= 1;
      }
      clearPending(audioContext);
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
          if (String(audioContext.state) !== "running") {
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
      const state = String(audioContext.state);
      if (state === "suspended" || state === "interrupted") {
        enqueuePlayback(audioContext, play);
        resumeThenPlay(audioContext);
        return;
      }
    } catch {
      return;
    }

    try {
      play(audioContext, audioContext.currentTime);
    } catch {
      // Reading the audio clock can fail on an unavailable context.
    }
  }

  function disconnectNodes(nodes: ScheduledNodes): void {
    try {
      nodes.oscillator.disconnect();
    } catch {
      // Audio node cleanup is best-effort.
    }
    try {
      nodes.gain.disconnect();
    } catch {
      // Audio node cleanup is best-effort.
    }
  }

  function releaseNodes(nodes: ScheduledNodes): void {
    if (!scheduledNodes.delete(nodes)) return;
    disconnectNodes(nodes);
  }

  function cancelScheduledNodes(audioContext: AudioContext | undefined): void {
    if (!audioContext) return;

    let stopAt: number | undefined;
    try {
      stopAt = audioContext.currentTime;
    } catch {
      // Calling stop without a time still cancels immediately.
    }

    for (const nodes of [...scheduledNodes]) {
      if (nodes.context !== audioContext || !scheduledNodes.delete(nodes)) continue;
      try {
        if (stopAt === undefined) {
          nodes.oscillator.stop();
        } else {
          nodes.oscillator.stop(stopAt);
        }
      } catch {
        // A stopped or unavailable oscillator needs no further action.
      }
      disconnectNodes(nodes);
    }
  }

  function playToneAt(
    audioContext: AudioContext,
    frequency: number,
    start: number,
    duration: number,
  ): void {
    let oscillator: OscillatorNode | undefined;
    let nodes: ScheduledNodes | undefined;
    try {
      oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const stop = start + duration;
      const scheduled = { context: audioContext, gain, oscillator };
      nodes = scheduled;

      scheduledNodes.add(scheduled);
      try {
        oscillator.addEventListener("ended", () => releaseNodes(scheduled), { once: true });
      } catch {
        // Muting or destroying the controller will still release tracked nodes.
      }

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
      if (oscillator) {
        if (nodes) {
          scheduledNodes.delete(nodes);
          disconnectNodes(nodes);
        } else {
          try {
            oscillator.disconnect();
          } catch {
            // A partially created oscillator is optional feedback.
          }
        }
      }
      // Sound feedback must never interrupt typing when Web Audio fails.
    }
  }

  function playKeyNow(
    audioContext: AudioContext,
    kind: KeySoundKind,
    start: number,
  ): number {
    playToneAt(audioContext, KEY_FREQUENCIES[kind], start, 0.04);
    return start + KEY_PLAYBACK_SPACING;
  }

  function playLevelCompleteNow(audioContext: AudioContext, start: number): number {
    LEVEL_COMPLETE_NOTES.forEach((frequency, index) => {
      playToneAt(audioContext, frequency, start + index * 0.07, 0.12);
    });
    return start + LEVEL_COMPLETE_PLAYBACK_SPACING;
  }

  return {
    playKey(kind): void {
      requestPlayback((audioContext, start) => playKeyNow(audioContext, kind, start));
    },

    playLevelComplete(): void {
      requestPlayback(playLevelCompleteNow);
    },

    setEnabled(nextEnabled): void {
      enabled = nextEnabled;
      if (!enabled) {
        lifecycleEpoch += 1;
        cancelScheduledNodes(context);
        clearPending();
      }
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      lifecycleEpoch += 1;
      cancelScheduledNodes(context);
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
