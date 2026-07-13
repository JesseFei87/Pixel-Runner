"use strict";

// Pixel Runner music engine: two pulse-like voices, triangle bass and noise drums.
// The score is data-driven so the game only passes its explicit state to sync().
(() => {
  const TRACKS = Object.freeze([
    {
      tempo: 148,
      lead: [72,76,79,76,74,77,81,77,76,79,84,79,74,76,79,null,72,76,79,84,81,79,77,76,74,77,81,77,76,74,72,null],
      roots: [48,53,55,48,48,53,55,47],
    },
    {
      tempo: 154,
      lead: [67,71,74,79,74,71,69,72,76,81,76,72,71,74,79,74,67,69,71,74,76,74,71,69,72,76,79,83,81,79,74,null],
      roots: [43,47,48,50,43,45,48,50],
    },
    {
      tempo: 136,
      lead: [74,null,81,79,77,74,72,74,77,null,84,81,79,77,76,null,74,77,81,86,84,81,79,77,76,79,83,81,79,77,74,null],
      roots: [50,46,48,45,50,53,48,45],
    },
    {
      tempo: 122,
      lead: [69,72,71,69,65,69,64,null,69,72,76,75,72,71,68,null,69,67,64,62,64,67,68,null,69,72,71,68,64,67,69,null],
      roots: [45,41,40,44,45,43,40,44],
    },
    {
      tempo: 164,
      lead: [76,79,83,88,83,79,78,81,84,90,88,84,83,86,91,null,76,78,79,83,86,84,83,81,79,83,88,86,84,83,79,null],
      roots: [40,43,45,47,40,42,45,47],
    },
    {
      tempo: 184,
      lead: [74,77,76,75,74,81,80,77,76,82,81,78,77,84,83,78,74,77,81,80,77,76,75,74,73,74,77,76,72,73,74,null],
      roots: [38,39,41,42,38,36,37,41],
      boss: true,
    },
  ]);

  const COUNTER_INTERVALS = Object.freeze([12, 19, 15, 19]);
  const LOOK_AHEAD_SECONDS = 0.14;
  const SCHEDULER_INTERVAL_MS = 45;
  let context = null;
  let timer = null;
  let activeTrack = -1;
  let nextStepTime = 0;
  let step = 0;
  let master = null;
  let noiseBuffer = null;

  const midiToFrequency = (note) => 440 * (2 ** ((note - 69) / 12));

  function createVoice(type, note, when, duration, volume) {
    if (note == null || !master) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(midiToFrequency(note), when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.008);
    gain.gain.setValueAtTime(volume * 0.72, when + duration * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.02);
  }

  function getNoiseBuffer() {
    if (noiseBuffer) return noiseBuffer;
    const length = Math.floor(context.sampleRate * 0.08);
    noiseBuffer = context.createBuffer(1, length, context.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return noiseBuffer;
  }

  function createDrum(when, accent) {
    if (!master) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = getNoiseBuffer();
    filter.type = accent ? "lowpass" : "highpass";
    filter.frequency.setValueAtTime(accent ? 900 : 4200, when);
    gain.gain.setValueAtTime(accent ? 0.034 : 0.012, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + (accent ? 0.065 : 0.025));
    source.connect(filter).connect(gain).connect(master);
    source.start(when);
    source.stop(when + 0.08);
  }

  function scheduleStep(track, index, when, stepDuration) {
    const lead = track.lead[index % track.lead.length];
    const root = track.roots[Math.floor(index / 4) % track.roots.length];
    const interval = COUNTER_INTERVALS[index % COUNTER_INTERVALS.length];
    createVoice("square", lead, when, stepDuration * 0.86, track.boss ? 0.038 : 0.032);
    createVoice("square", root + interval, when, stepDuration * 0.48, 0.014);
    if (index % 4 === 0) createVoice("triangle", root, when, stepDuration * 3.5, 0.052);
    if (index % 2 === 0) createDrum(when, index % 4 === 0);
  }

  function schedule() {
    if (activeTrack < 0 || !context) return;
    const track = TRACKS[activeTrack];
    const stepDuration = 60 / track.tempo / 2;
    const horizon = context.currentTime + LOOK_AHEAD_SECONDS;
    while (nextStepTime < horizon) {
      scheduleStep(track, step, nextStepTime, stepDuration);
      nextStepTime += stepDuration;
      step = (step + 1) % track.lead.length;
    }
  }

  function stop() {
    if (timer != null) clearInterval(timer);
    timer = null;
    activeTrack = -1;
    step = 0;
    if (!master || !context) return;
    const oldMaster = master;
    const now = context.currentTime;
    oldMaster.gain.cancelScheduledValues(now);
    oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
    oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    setTimeout(() => oldMaster.disconnect(), 100);
    master = null;
  }

  function play(trackIndex) {
    if (!context || activeTrack === trackIndex) return;
    stop();
    master = context.createGain();
    master.gain.value = 0.72;
    master.connect(context.destination);
    activeTrack = trackIndex;
    nextStepTime = context.currentTime + 0.04;
    schedule();
    timer = setInterval(schedule, SCHEDULER_INTERVAL_MS);
  }

  function attachContext(audioContext) {
    if (context === audioContext) return;
    stop();
    context = audioContext;
    noiseBuffer = null;
  }

  function sync(snapshot) {
    const shouldPlay = snapshot.state === "playing" && !document.hidden;
    if (!shouldPlay) {
      stop();
      return;
    }
    const trackIndex = snapshot.boss ? TRACKS.length - 1 : snapshot.level;
    play(trackIndex);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });

  window.PixelRunnerMusic = Object.freeze({ attachContext, sync, stop });
})();
