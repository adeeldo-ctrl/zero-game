import test from "node:test";
import assert from "node:assert/strict";
import { clampAudioVolume, getMusicArrangement } from "../src/gameAudio.js";

test("audio volume is clamped between mute and full volume", () => {
  assert.equal(clampAudioVolume(-1), 0);
  assert.equal(clampAudioVolume(0), 0);
  assert.equal(clampAudioVolume(0.7), 0.7);
  assert.equal(clampAudioVolume(1), 1);
  assert.equal(clampAudioVolume(4), 1);
  assert.equal(clampAudioVolume("0.25"), 0.25);
  assert.equal(clampAudioVolume("invalid"), 0);
});


test("music and SFX volume settings persist between audio instances", async () => {
  const { createGameAudio } = await import("../src/gameAudio.js");
  const previousStorage = globalThis.localStorage;
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
  };
  try {
    const first = createGameAudio();
    first.setMusicVolume(0.25);
    first.setSfxVolume(0.5);
    first.setMusicEnabled(false);
    first.setSfxEnabled(false);
    const second = createGameAudio();
    assert.equal(second.getMusicVolume(), 0.25);
    assert.equal(second.getSfxVolume(), 0.5);
    assert.equal(second.isMusicEnabled(), false);
    assert.equal(second.isSfxEnabled(), false);
  } finally {
    if (previousStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previousStorage;
  }
});


test("stopping audio clears queued notes and suspends active audio", async () => {
  const { createGameAudio } = await import("../src/gameAudio.js");
  const previous = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };
  const timers = new Map();
  const oscillators = [];
  let nextTimer = 1;
  let suspended = false;
  let audioContext;
  class FakeAudioContext {
    constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; audioContext = this; }
    resume() { this.state = "running"; return Promise.resolve(); }
    suspend() { this.state = "suspended"; suspended = true; return Promise.resolve(); }
    createOscillator() {
      const oscillator = {
        frequency: { setValueAtTime() {} },
        connect() {}, disconnect() {},
        start() {},
        stop() { this.stopCalls = (this.stopCalls || 0) + 1; },
        type: "triangle",
      };
      oscillators.push(oscillator);
      return oscillator;
    }
    createGain() {
      return {
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {}, disconnect() {},
      };
    }
  }
  globalThis.window = { AudioContext: FakeAudioContext };
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
  globalThis.setTimeout = (callback) => {
    const id = nextTimer++;
    timers.set(id, callback);
    return id;
  };
  globalThis.clearTimeout = (id) => timers.delete(id);
  try {
    const audio = createGameAudio();
    audio.unlock();
    audio.play("fire");
    assert.ok(timers.size > 0, "music and effects should queue follow-up notes");
    audio.stop();
    assert.equal(timers.size, 0, "stop should clear all queued notes");
    assert.ok(oscillators.some((oscillator) => oscillator.stopCalls > 0),
      "stop should terminate currently playing oscillators");
    assert.equal(suspended, true, "stop should suspend the audio context");

    // Even with SFX muted, the first player interaction after returning
    // from the background must resume the selected music track.
    audio.setSfxEnabled(false);
    const oscillatorCountBeforeResume = oscillators.length;
    audio.play("jump");
    assert.equal(audioContext.state, "running", "a new player interaction should resume the suspended context");
    assert.ok(timers.size > 0, "the selected music track should resume after the first interaction");
    assert.ok(oscillators.length > oscillatorCountBeforeResume,
      "music notes should be scheduled even when sound effects are muted");
    audio.stop();
  } finally {
    globalThis.window = previous.window;
    globalThis.localStorage = previous.localStorage;
    globalThis.setTimeout = previous.setTimeout;
    globalThis.clearTimeout = previous.clearTimeout;
  }
});

test("original arcade score uses a 16-step four-chord groove", () => {
  const opening = getMusicArrangement("stage-1", 0);
  assert.equal(opening.position, 0);
  assert.equal(opening.chord, true);
  assert.equal(opening.bass, true);
  assert.equal(opening.kick, true);
  assert.equal(opening.melody, true);

  const backbeat = getMusicArrangement("stage-1", 4);
  assert.equal(backbeat.snare, true);
  assert.equal(backbeat.chord, true);
  assert.equal(backbeat.kick, false);

  const syncopation = getMusicArrangement("stage-1", 3);
  assert.equal(syncopation.bass, true);
  assert.equal(syncopation.hat, false);

  const offbeatHat = getMusicArrangement("stage-1", 6);
  assert.equal(offbeatHat.hat, true);

  const bossAccent = getMusicArrangement("boss", 7);
  assert.equal(bossAccent.accent, true);
  assert.equal(bossAccent.kick, false);
  assert.equal(bossAccent.snare, false);

  const bossDownbeat = getMusicArrangement("boss", 4);
  assert.equal(bossDownbeat.kick, true);
  assert.equal(bossDownbeat.snare, true);

  const victory = getMusicArrangement("victory", 7);
  assert.equal(victory.melody, true);
  assert.equal(victory.accent, false);

  assert.equal(getMusicArrangement("stage-1", 16).position, 0);
  assert.equal(getMusicArrangement("stage-1", 16).chord, true);
});


test("CC0 menu music loops and follows mute, volume, and track changes", async () => {
  const { createGameAudio } = await import("../src/gameAudio.js");
  const previous = {
    Audio: globalThis.Audio,
    localStorage: globalThis.localStorage,
    window: globalThis.window,
  };
  const values = new Map();
  const instances = [];
  class FakeAudio {
    constructor(src) {
      this.src = src;
      this.loop = false;
      this.preload = "";
      this.volume = 1;
      this.paused = true;
      this.currentTime = 0;
      this.playCalls = 0;
      this.pauseCalls = 0;
      instances.push(this);
    }
    play() { this.paused = false; this.playCalls += 1; return Promise.resolve(); }
    pause() { this.paused = true; this.pauseCalls += 1; }
  }
  globalThis.Audio = FakeAudio;
  globalThis.window = {};
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
  try {
    const audio = createGameAudio();
    audio.setMusicVolume(0.4);
    audio.playMenuTheme();
    assert.equal(instances.length, 1);
    assert.equal(instances[0].loop, true);
    assert.equal(instances[0].volume, 0.4);
    assert.equal(instances[0].playCalls, 1);

    audio.setMusicEnabled(false);
    assert.equal(instances[0].paused, true);
    audio.setMusicEnabled(true);
    assert.equal(instances[0].paused, false);
    assert.equal(instances[0].playCalls, 2);

    audio.playWorldTheme(0);
    assert.equal(instances[0].paused, true);
    assert.equal(instances[0].currentTime, 0);
    audio.stop();
  } finally {
    if (previous.Audio === undefined) delete globalThis.Audio;
    else globalThis.Audio = previous.Audio;
    if (previous.localStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous.localStorage;
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
  }
});
