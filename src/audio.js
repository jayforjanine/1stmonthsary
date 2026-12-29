(function (global) {
  'use strict';

  function createRomanticAudio() {
    let ctx = null;
    let masterGain = null;
    let reverbDelay = null;
    let isPlaying = false;
    let muted = false;
    let stepTimer = null;
    let stepIdx = 0;

    // Gentle 3/4 Slow-Waltz Romantic Progression (C -> G/B -> Am7 -> Fmaj7 -> Dm7 -> G7 -> C)
    const waltzBars = [
      { bass: 130.81, chord: [261.63, 329.63, 392.00], melody: [523.25, 493.88, 523.25] },
      { bass: 123.47, chord: [246.94, 293.66, 392.00], melody: [587.33, 523.25, 493.88] },
      { bass: 110.00, chord: [220.00, 261.63, 329.63], melody: [440.00, 493.88, 523.25] },
      { bass: 87.31,  chord: [220.00, 261.63, 349.23], melody: [659.25, 587.33, 523.25] },
      { bass: 146.83, chord: [261.63, 349.23, 440.00], melody: [587.33, 523.25, 440.00] },
      { bass: 98.00,  chord: [246.94, 293.66, 349.23], melody: [493.88, 440.00, 392.00] },
      { bass: 130.81, chord: [261.63, 329.63, 392.00], melody: [523.25, 659.25, 783.99] },
      { bass: 98.00,  chord: [246.94, 293.66, 392.00], melody: [659.25, 587.33, 523.25] }
    ];

    function ensureContext() {
      if (ctx) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        return true;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;

      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.42;

      // Soft warm stereo feedback echo for dreamy acoustic classroom ambiance
      reverbDelay = ctx.createDelay(1.0);
      reverbDelay.delayTime.value = 0.28;
      const fb = ctx.createGain();
      fb.gain.value = 0.34;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1750;

      reverbDelay.connect(lp);
      lp.connect(fb);
      fb.connect(reverbDelay);
      lp.connect(masterGain);

      masterGain.connect(ctx.destination);
      return true;
    }

    function playPianoTone(freq, duration, volume, type) {
      if (!ctx || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();

      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = ctx.createGain();
      g2.gain.value = 0.14;
      osc2.connect(g2);
      g2.connect(g);
      osc.connect(g);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(volume, now + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      g.connect(masterGain);
      g.connect(reverbDelay);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    function tickWaltz() {
      if (!isPlaying || !ctx) return;
      const barIdx = Math.floor(stepIdx / 3) % waltzBars.length;
      const beat = stepIdx % 3;
      const bar = waltzBars[barIdx];

      if (beat === 0) {
        playPianoTone(bar.bass, 1.5, 0.14, 'sine');
        playPianoTone(bar.melody[0], 1.25, 0.09, 'triangle');
      } else {
        const chordNote = bar.chord[(beat - 1) % bar.chord.length];
        playPianoTone(chordNote, 0.9, 0.075, 'sine');
        playPianoTone(bar.melody[beat], 0.85, 0.075, 'triangle');
      }

      stepIdx++;
      stepTimer = setTimeout(tickWaltz, 620);
    }

    function startMusic() {
      if (!ensureContext()) return;
      if (isPlaying) return;
      isPlaying = true;
      tickWaltz();
    }

    function toggleMute() {
      muted = !muted;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.08);
      }
      return !muted;
    }

    function playChime(freqs) {
      if (!ensureContext() || muted) return;
      (freqs || [523.25, 659.25, 783.99]).forEach(function (f, i) {
        setTimeout(function () {
          playPianoTone(f, 0.9, 0.09, 'sine');
        }, i * 85);
      });
    }

    function playEnvelopeOpen() {
      playChime([440, 554.37, 659.25, 880]);
    }

    function playHeartChime() {
      playChime([587.33, 739.99, 880]);
    }

    function dispose() {
      isPlaying = false;
      if (stepTimer) clearTimeout(stepTimer);
    }

    return {
      startMusic,
      toggleMute,
      isMuted: function () { return muted; },
      playEnvelopeOpen,
      playHeartChime,
      playChime,
      dispose
    };
  }

  global.MonthsaryGame = global.MonthsaryGame || {};
  global.MonthsaryGame.Audio = { createRomanticAudio };
})(window);
