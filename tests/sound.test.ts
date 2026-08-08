import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createSoundController,
  type KeySoundKind,
} from "../src/core/sound";

interface ValueEvent {
  readonly method: "set" | "linear" | "exponential";
  readonly value: number;
  readonly time: number;
}

class FakeAudioParam {
  readonly events: ValueEvent[] = [];

  setValueAtTime(value: number, time: number): void {
    this.events.push({ method: "set", value, time });
  }

  linearRampToValueAtTime(value: number, time: number): void {
    this.events.push({ method: "linear", value, time });
  }

  exponentialRampToValueAtTime(value: number, time: number): void {
    this.events.push({ method: "exponential", value, time });
  }
}

class FakeOscillator {
  readonly frequency = new FakeAudioParam();
  type: OscillatorType = "sine";
  readonly starts: number[] = [];
  readonly stops: number[] = [];
  connectedTo?: unknown;
  disconnected = false;
  disconnectCalls = 0;
  addEventListenerCalls = 0;
  private endedListeners: Array<() => void> = [];

  constructor(private readonly behavior: FakeNodeBehavior) {}

  connect(destination: unknown): void {
    this.connectedTo = destination;
  }

  start(time = 0): void {
    this.starts.push(time);
    this.behavior.onOscillatorStart?.();
  }

  stop(time = 0): void {
    this.stops.push(time);
    if (this.behavior.throwOnStop) throw new Error("stop failed");
  }

  disconnect(): void {
    this.disconnectCalls += 1;
    this.disconnected = true;
    if (this.behavior.throwOnOscillatorDisconnect) {
      throw new Error("oscillator disconnect failed");
    }
  }

  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    this.addEventListenerCalls += 1;
    if (this.behavior.throwOnAddEventListener) {
      throw new Error("addEventListener failed");
    }
    if (type !== "ended") return;
    this.endedListeners.push(() => {
      if (typeof listener === "function") {
        listener(new Event("ended"));
      } else {
        listener.handleEvent(new Event("ended"));
      }
    });
  }

  emitEnded(): void {
    const listeners = this.endedListeners;
    this.endedListeners = [];
    for (const listener of listeners) listener();
  }
}

class FakeGain {
  readonly gain = new FakeAudioParam();
  connectedTo?: unknown;
  disconnected = false;
  disconnectCalls = 0;

  constructor(private readonly behavior: FakeNodeBehavior) {}

  connect(destination: unknown): void {
    this.connectedTo = destination;
  }

  disconnect(): void {
    this.disconnectCalls += 1;
    this.disconnected = true;
    if (this.behavior.throwOnGainDisconnect) throw new Error("gain disconnect failed");
  }
}

interface FakeNodeBehavior {
  onOscillatorStart?: () => void;
  throwOnAddEventListener: boolean;
  throwOnGainDisconnect: boolean;
  throwOnOscillatorDisconnect: boolean;
  throwOnStop: boolean;
}

class FakeAudioContext {
  readonly destination = { kind: "destination" };
  readonly oscillators: FakeOscillator[] = [];
  readonly gains: FakeGain[] = [];
  state: AudioContextState | "interrupted" = "running";
  currentTimeValue = 10;
  currentTimeStep = 0;
  currentTimeReads = 0;
  resumeCalls = 0;
  closeCalls = 0;
  throwOnCreateOscillator = false;
  throwOnCreateGain = false;
  throwOnAddEventListener = false;
  throwOnGainDisconnect = false;
  throwOnOscillatorDisconnect = false;
  throwOnStop = false;
  resumeFailure?: "reject" | "throw";
  closeFailure?: "reject" | "throw";
  resumeDeferred?: Deferred<void>;
  onOscillatorStart?: () => void;

  get currentTime(): number {
    const value = this.currentTimeValue;
    this.currentTimeReads += 1;
    this.currentTimeValue += this.currentTimeStep;
    return value;
  }

  createOscillator(): OscillatorNode {
    if (this.throwOnCreateOscillator) throw new Error("oscillator unavailable");
    const oscillator = new FakeOscillator(this);
    this.oscillators.push(oscillator);
    return oscillator as unknown as OscillatorNode;
  }

  createGain(): GainNode {
    if (this.throwOnCreateGain) throw new Error("gain unavailable");
    const gain = new FakeGain(this);
    this.gains.push(gain);
    return gain as unknown as GainNode;
  }

  resume(): Promise<void> {
    this.resumeCalls += 1;
    if (this.resumeFailure === "throw") throw new Error("resume failed");
    if (this.resumeFailure === "reject") return Promise.reject(new Error("resume failed"));
    if (this.resumeDeferred) {
      return this.resumeDeferred.promise.then(() => {
        this.state = "running";
      });
    }
    this.state = "running";
    return Promise.resolve();
  }

  close(): Promise<void> {
    this.closeCalls += 1;
    if (this.closeFailure === "throw") throw new Error("close failed");
    if (this.closeFailure === "reject") return Promise.reject(new Error("close failed"));
    this.state = "closed";
    return Promise.resolve();
  }
}

interface Deferred<T> {
  readonly promise: Promise<T>;
  resolve(value: T): void;
  reject(reason: unknown): void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

async function flushPromises(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

function replaceWindowAudioContext(
  value: typeof AudioContext | undefined,
): () => void {
  const original = Object.getOwnPropertyDescriptor(window, "AudioContext");
  Object.defineProperty(window, "AudioContext", {
    configurable: true,
    writable: true,
    value,
  });

  return () => {
    if (original) {
      Object.defineProperty(window, "AudioContext", original);
    } else {
      Reflect.deleteProperty(window, "AudioContext");
    }
  };
}

function fakeFactory(context: FakeAudioContext): {
  readonly factory: () => AudioContext;
  readonly calls: () => number;
} {
  let calls = 0;
  return {
    factory: () => {
      calls += 1;
      return context as unknown as AudioContext;
    },
    calls: () => calls,
  };
}

function noteFrequencies(context: FakeAudioContext): number[] {
  return context.oscillators.map(
    (oscillator) => oscillator.frequency.events[0]?.value ?? Number.NaN,
  );
}

function noteStarts(context: FakeAudioContext): number[] {
  return context.oscillators.map(
    (oscillator) => oscillator.starts[0] ?? Number.NaN,
  );
}

describe("打字音效控制器", () => {
  afterEach(() => vi.restoreAllMocks());

  it("首次发声时才创建并在后续发声中复用音频上下文", () => {
    const context = new FakeAudioContext();
    const { factory, calls } = fakeFactory(context);
    const sound = createSoundController(true, factory);

    expect(calls()).toBe(0);

    sound.playKey("correct");
    sound.playKey("neutral");

    expect(calls()).toBe(1);
    expect(context.oscillators).toHaveLength(2);
  });

  it.each<[KeySoundKind, number]>([
    ["correct", 440],
    ["wrong", 260],
    ["neutral", 330],
  ])("为 %s 键音播放柔和且可区分的 %iHz 短音", (kind, frequency) => {
    const context = new FakeAudioContext();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playKey(kind);

    const oscillator = context.oscillators[0]!;
    const gain = context.gains[0]!;
    expect(oscillator.frequency.events[0]).toEqual({
      method: "set",
      value: frequency,
      time: 10,
    });
    expect(oscillator.starts).toEqual([10]);
    expect(oscillator.stops[0]! - oscillator.starts[0]!).toBeCloseTo(0.04, 5);
    expect(oscillator.connectedTo).toBe(gain);
    expect(gain.connectedTo).toBe(context.destination);
    expect(Math.max(...gain.gain.events.map((event) => event.value))).toBeLessThanOrEqual(0.06);
    expect(gain.gain.events.at(-1)?.value).toBeLessThanOrEqual(0.001);
  });

  it("按 0.07 秒间隔播放 C5-E5-G5 三音过关提示", () => {
    const context = new FakeAudioContext();
    context.currentTimeStep = 0.5;
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playLevelComplete();

    expect(noteFrequencies(context)).toEqual([523.25, 659.25, 783.99]);
    expect(context.oscillators.map((oscillator) => oscillator.starts[0])).toEqual([
      10,
      10.07,
      10.14,
    ]);
    expect(context.currentTimeReads).toBe(1);
    for (const oscillator of context.oscillators) {
      expect(oscillator.stops[0]! - oscillator.starts[0]!).toBeCloseTo(0.12, 5);
    }
  });

  it("静音时不创建或播放，重新开启后恢复发声", () => {
    const context = new FakeAudioContext();
    const { factory, calls } = fakeFactory(context);
    const sound = createSoundController(false, factory);

    sound.playKey("correct");
    sound.playLevelComplete();
    expect(calls()).toBe(0);

    sound.setEnabled(true);
    sound.playKey("correct");
    expect(calls()).toBe(1);
    expect(context.oscillators).toHaveLength(1);

    sound.setEnabled(false);
    sound.playKey("wrong");
    expect(context.oscillators).toHaveLength(1);
  });

  it("resume 成功前不调度音符，成功后才播放", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playKey("neutral");

    expect(context.resumeCalls).toBe(1);
    expect(context.oscillators).toHaveLength(0);

    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(context.oscillators).toHaveLength(1);
  });

  it("并发发声共用一次 resume，成功后按顺序播放全部请求", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playKey("correct");
    sound.playKey("neutral");
    sound.playKey("wrong");
    sound.playLevelComplete();

    expect(context.resumeCalls).toBe(1);
    expect(context.oscillators).toHaveLength(0);

    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(noteFrequencies(context)).toEqual([
      440,
      330,
      260,
      523.25,
      659.25,
      783.99,
    ]);
    const starts = noteStarts(context);
    for (let index = 1; index < starts.length; index += 1) {
      expect(starts[index]!).toBeGreaterThan(starts[index - 1]!);
    }
    expect(context.currentTimeReads).toBe(1);
  });

  it("flush 期间新增的请求排在当前批次末尾且不会遗漏", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    let addedDuringFlush = false;
    context.onOscillatorStart = () => {
      if (addedDuringFlush) return;
      addedDuringFlush = true;
      sound.playKey("neutral");
    };

    sound.playKey("correct");
    sound.playKey("wrong");
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(noteFrequencies(context)).toEqual([440, 260, 330]);
  });

  it("resume 成功后最多播放最新 32 个请求且保持 FIFO", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    for (let index = 0; index < 98; index += 1) sound.playKey("correct");
    for (let index = 0; index < 16; index += 1) sound.playKey("neutral");
    for (let index = 0; index < 16; index += 1) sound.playKey("wrong");

    expect(context.resumeCalls).toBe(1);
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(noteFrequencies(context)).toEqual([
      ...Array<number>(16).fill(330),
      ...Array<number>(16).fill(260),
    ]);
    const starts = noteStarts(context);
    expect(new Set(starts)).toHaveLength(32);
    for (let index = 1; index < starts.length; index += 1) {
      expect(starts[index]!).toBeGreaterThan(starts[index - 1]!);
    }
  });

  it("resume 成功时丢弃超过 300ms 的请求并保留新请求", async () => {
    const now = vi.spyOn(globalThis.performance, "now").mockReturnValue(1_000);
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playKey("correct");
    now.mockReturnValue(1_301);
    sound.playKey("neutral");
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(noteFrequencies(context)).toEqual([330]);
  });

  it("恢复批次中过关音后的键音避开三音阶主要时段", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playLevelComplete();
    sound.playKey("correct");
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(noteFrequencies(context)).toEqual([523.25, 659.25, 783.99, 440]);
    const starts = noteStarts(context);
    expect(starts[1]! - starts[0]!).toBeCloseTo(0.07, 5);
    expect(starts[2]! - starts[0]!).toBeCloseTo(0.14, 5);
    expect(starts[3]! - starts[0]!).toBeCloseTo(0.26, 5);
  });

  it("interrupted 上下文恢复成功前不播放，成功后播放整批", async () => {
    const context = new FakeAudioContext();
    context.state = "interrupted";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    sound.playKey("correct");
    sound.playLevelComplete();

    expect(context.resumeCalls).toBe(1);
    expect(context.oscillators).toHaveLength(0);

    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(noteFrequencies(context)).toEqual([440, 523.25, 659.25, 783.99]);
  });

  it.each(["reject", "throw"] as const)(
    "interrupted 上下文 resume() %s 时丢弃整批音效",
    async (failure) => {
      const context = new FakeAudioContext();
      context.state = "interrupted";
      context.resumeFailure = failure;
      const sound = createSoundController(true, () => context as unknown as AudioContext);

      expect(() => sound.playKey("correct")).not.toThrow();
      expect(() => sound.playLevelComplete()).not.toThrow();
      await flushPromises();

      expect(context.resumeCalls).toBe(failure === "reject" ? 1 : 2);
      expect(context.oscillators).toHaveLength(0);
    },
  );

  it.each(["reject", "throw"] as const)(
    "resume() %s 时键音和过关音均静默降级",
    async (failure) => {
      const context = new FakeAudioContext();
      context.state = "suspended";
      context.resumeFailure = failure;
      const sound = createSoundController(true, () => context as unknown as AudioContext);

      expect(() => sound.playKey("correct")).not.toThrow();
      expect(() => sound.playKey("neutral")).not.toThrow();
      expect(() => sound.playLevelComplete()).not.toThrow();
      await flushPromises();

      expect(context.resumeCalls).toBe(failure === "reject" ? 1 : 3);
      expect(context.oscillators).toHaveLength(0);
    },
  );

  it("resume 等待期间 destroy 后不会播放过期音符", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    sound.playKey("correct");
    sound.playKey("wrong");
    sound.playLevelComplete();

    sound.destroy();
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(context.oscillators).toHaveLength(0);
    expect(context.closeCalls).toBe(1);
  });

  it("resume 等待期间关闭音效后不会播放过期音符", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    sound.playKey("correct");
    sound.playKey("neutral");
    sound.playLevelComplete();

    sound.setEnabled(false);
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    expect(context.oscillators).toHaveLength(0);
  });

  it("恢复批次调度后静音会立即取消全部节点，重新开启只播放新键音", async () => {
    const context = new FakeAudioContext();
    context.state = "suspended";
    context.resumeDeferred = deferred<void>();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    sound.playKey("correct");
    sound.playKey("neutral");
    sound.playKey("wrong");
    sound.playLevelComplete();
    context.resumeDeferred.resolve(undefined);
    await flushPromises();

    const oldOscillators = [...context.oscillators];
    expect(oldOscillators).toHaveLength(6);
    sound.setEnabled(false);

    for (const oscillator of oldOscillators) {
      expect(oscillator.stops).toHaveLength(2);
      expect(oscillator.stops.at(-1)).toBe(10);
      expect(oscillator.disconnected).toBe(true);
    }
    expect(context.gains.every((gain) => gain.disconnected)).toBe(true);

    sound.setEnabled(true);
    sound.playKey("correct");

    expect(context.oscillators).toHaveLength(7);
    expect(context.oscillators.at(-1)?.stops).toHaveLength(1);
    expect(context.oscillators.at(-1)?.disconnected).toBe(false);
    expect(oldOscillators.every((oscillator) => oscillator.disconnected)).toBe(true);
  });

  it("运行中的过关三音阶在静音时全部取消并断连", () => {
    const context = new FakeAudioContext();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    sound.playLevelComplete();

    sound.setEnabled(false);

    expect(context.oscillators).toHaveLength(3);
    for (const oscillator of context.oscillators) {
      expect(oscillator.stops).toHaveLength(2);
      expect(oscillator.stops.at(-1)).toBe(10);
      expect(oscillator.disconnected).toBe(true);
    }
    expect(context.gains.every((gain) => gain.disconnected)).toBe(true);
  });

  it("destroy 在关闭上下文前取消所有已调度节点", () => {
    const context = new FakeAudioContext();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    sound.playKey("correct");
    sound.playLevelComplete();

    sound.destroy();

    expect(context.oscillators).toHaveLength(4);
    expect(context.oscillators.every((oscillator) => oscillator.stops.length === 2)).toBe(true);
    expect(context.oscillators.every((oscillator) => oscillator.disconnected)).toBe(true);
    expect(context.gains.every((gain) => gain.disconnected)).toBe(true);
    expect(context.closeCalls).toBe(1);
  });

  it("ended 自动移除并断连节点，后续静音不再重复取消", () => {
    const context = new FakeAudioContext();
    const sound = createSoundController(true, () => context as unknown as AudioContext);
    sound.playKey("correct");
    const oscillator = context.oscillators[0]!;
    const gain = context.gains[0]!;

    oscillator.emitEnded();

    expect(oscillator.disconnected).toBe(true);
    expect(gain.disconnected).toBe(true);
    sound.setEnabled(false);
    expect(oscillator.stops).toHaveLength(1);
  });

  it("节点监听、取消和断连抛错时静默降级", () => {
    const context = new FakeAudioContext();
    context.throwOnAddEventListener = true;
    const sound = createSoundController(true, () => context as unknown as AudioContext);

    expect(() => sound.playKey("correct")).not.toThrow();
    context.throwOnStop = true;
    context.throwOnOscillatorDisconnect = true;
    context.throwOnGainDisconnect = true;

    expect(() => sound.setEnabled(false)).not.toThrow();
    expect(context.oscillators[0]?.stops).toHaveLength(2);
    expect(context.oscillators[0]?.disconnectCalls).toBe(1);
    expect(context.gains[0]?.disconnectCalls).toBe(1);
  });

  it("destroy 只关闭复用上下文一次，之后不再创建或发声", () => {
    const context = new FakeAudioContext();
    const { factory, calls } = fakeFactory(context);
    const sound = createSoundController(true, factory);
    sound.playKey("correct");

    sound.destroy();
    sound.destroy();
    sound.playKey("wrong");

    expect(context.closeCalls).toBe(1);
    expect(calls()).toBe(1);
    expect(context.oscillators).toHaveLength(1);
  });

  it.each(["reject", "throw"] as const)(
    "close() %s 时 destroy 静默降级且只调用一次",
    async (failure) => {
      const context = new FakeAudioContext();
      const sound = createSoundController(true, () => context as unknown as AudioContext);
      sound.playKey("correct");
      context.closeFailure = failure;

      expect(() => sound.destroy()).not.toThrow();
      expect(() => sound.destroy()).not.toThrow();
      await Promise.resolve();

      expect(context.closeCalls).toBe(1);
    },
  );

  it("默认工厂在首次键音时通过 window.AudioContext 创建上下文", () => {
    const instances: FakeAudioContext[] = [];
    class DefaultFakeAudioContext extends FakeAudioContext {
      constructor() {
        super();
        instances.push(this);
      }
    }
    const restore = replaceWindowAudioContext(
      DefaultFakeAudioContext as unknown as typeof AudioContext,
    );

    try {
      const sound = createSoundController(true);
      expect(instances).toHaveLength(0);

      sound.playKey("correct");

      expect(instances).toHaveLength(1);
      expect(instances[0]!.oscillators).toHaveLength(1);
    } finally {
      restore();
    }
  });

  it("window.AudioContext 不支持时默认工厂静默降级", () => {
    const restore = replaceWindowAudioContext(undefined);

    try {
      const sound = createSoundController(true);
      expect(() => sound.playKey("correct")).not.toThrow();
      expect(() => sound.playLevelComplete()).not.toThrow();
      expect(() => sound.destroy()).not.toThrow();
    } finally {
      restore();
    }
  });

  it("工厂不可用或抛错时静默降级", () => {
    expect(() => {
      const unavailable = createSoundController(true, () => undefined);
      unavailable.playKey("correct");
      unavailable.playLevelComplete();
      unavailable.destroy();
    }).not.toThrow();

    expect(() => {
      const failing = createSoundController(true, () => {
        throw new Error("audio context unavailable");
      });
      failing.playKey("correct");
      failing.playLevelComplete();
      failing.destroy();
    }).not.toThrow();
  });

  it("音频节点创建失败时静默降级并继续复用上下文", () => {
    const context = new FakeAudioContext();
    const { factory, calls } = fakeFactory(context);
    const sound = createSoundController(true, factory);

    context.throwOnCreateOscillator = true;
    expect(() => sound.playKey("wrong")).not.toThrow();

    context.throwOnCreateOscillator = false;
    context.throwOnCreateGain = true;
    expect(() => sound.playKey("correct")).not.toThrow();

    context.throwOnCreateGain = false;
    sound.playKey("neutral");

    expect(calls()).toBe(1);
    expect(context.oscillators).toHaveLength(2);
    expect(context.gains).toHaveLength(1);
  });
});
