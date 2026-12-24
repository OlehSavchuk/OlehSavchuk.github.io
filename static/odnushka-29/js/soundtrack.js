// ODNUSHKA // HOHOL GOTHIC HORROR — Adaptive Procedural WebAudio Soundtrack
// Ukrainian-folk / Mykola Hohol (Viy & Dikanka) dark acoustic & liturgical synthesis:
// 1) Deep bowed contrabass / dark cello drone (D Phrygian / Ukrainian Dorian)
// 2) Haunting bandura / kobza plucked string arpeggiator with dark cathedral echo
// 3) Dark liturgical male church choir pad (3-formant Ooo/Ahh open fifths D2 + A2)
// 4) Distant bronze Orthodox church bell tolls (inharmonic partials at 110Hz base)
// 5) Adaptive terror / chase dissonance (bowed tritone violin D4 + Ab4 & sub-bass pulse)

(function () {
  'use strict';

  // D Phrygian / Ukrainian Dorian slow contrabass roots: D1, Eb1, D1, A0, G1, Eb1
  const DRONE_ROOTS = [36.71, 38.89, 36.71, 27.50, 49.00, 38.89];

  // Ukrainian-Dorian / Hijaz folk scale: D3, Eb3, F#3, G3, A3, Bb3, C4, D4
  const BANDURA_SCALE = [146.83, 155.56, 185.00, 196.00, 220.00, 233.08, 261.63, 293.66];
  const CALM_MOTIFS = [
    [0, 4, 3, 2, 1, 0],
    [0, 2, 4, 7, 4, 3],
    [4, 5, 4, 2, 1, 0],
    [0, 3, 4, 6, 4, 2]
  ];
  const TENSE_MOTIFS = [
    [0, 1, 2, 1, 5, 2],
    [7, 5, 4, 2, 1, 0],
    [2, 5, 2, 1, 4, 1]
  ];

  // Authentic cast-bronze Orthodox bell inharmonic partials (base 110Hz)
  const BELL_BASE_HZ = 110.0;
  const BELL_PARTIALS = [1.0, 2.0, 2.4, 3.0, 4.2];
  const BELL_AMPS = [0.42, 0.24, 0.20, 0.13, 0.08];
  const BELL_DECAYS = [3.1, 2.2, 1.85, 1.35, 0.85];

  class HorrorSoundtrack {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this._initialized = false;
      this._oscs = [];
      this._time = 0;

      // Audio graph buses
      this.bus = null;
      this.comp = null;
      this.echoIn = null;
      this.pluckNoise = null;

      // Layer 1: Contrabass drone
      this.droneGain = null;
      this.droneFilter = null;
      this.droneOscs = null;
      this._droneIdx = 0;
      this._droneTimer = 14.0;

      // Layer 2: Bandura arpeggiator
      this.banduraGain = null;
      this._banduraTimer = 2.8;
      this._motifIdx = 0;
      this._noteStep = 0;

      // Layer 3: Liturgical choir pad
      this.choirGain = null;
      this.choirFormants = [];

      // Layer 4: Distant church bell timer
      this._bellTimer = 16.0 + Math.random() * 8.0;

      // Layer 5: Terror / chase dissonance
      this.terrorViolinGain = null;
      this.terrorSubGain = null;
      this.terrorFilter = null;
      this.pulseLfo = null;
      this.vibGain = null;
    }

    init(ctx, masterGain) {
      if (!ctx || !masterGain) return;
      if (this._initialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      this.ctx = ctx;
      this.masterGain = masterGain;
      this._oscs = [];

      // Soft dynamics limiter into existing masterGain so [M] Mute controls soundtrack too
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14;
      this.comp.knee.value = 18;
      this.comp.ratio.value = 4;
      this.comp.attack.value = 0.015;
      this.comp.release.value = 0.22;

      this.bus = ctx.createGain();
      this.bus.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.bus.gain.setTargetAtTime(0.82, ctx.currentTime, 0.9);
      this.bus.connect(this.comp);
      this.comp.connect(masterGain);

      this._buildPluckNoise();
      this._buildEchoBus();
      this._buildDrone();
      this._buildChoir();
      this._buildTerror();

      this._initialized = true;
    }

    _trackOsc(osc) {
      this._oscs.push(osc);
      return osc;
    }

    _buildPluckNoise() {
      const sr = this.ctx.sampleRate;
      const len = Math.max(128, Math.floor(sr * 0.12));
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.018));
      }
      this.pluckNoise = buf;
    }

    _buildEchoBus() {
      const ctx = this.ctx;
      this.echoIn = ctx.createGain();
      this.echoIn.gain.value = 0.55;

      const d1 = ctx.createDelay(1.5);
      d1.delayTime.value = 0.37;
      const d2 = ctx.createDelay(1.5);
      d2.delayTime.value = 0.53;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1320;
      lp.Q.value = 0.7;

      const fb = ctx.createGain();
      fb.gain.value = 0.44;

      const wet = ctx.createGain();
      wet.gain.value = 0.65;

      this.echoIn.connect(d1);
      d1.connect(lp);
      lp.connect(d2);
      d2.connect(fb);
      fb.connect(d1);
      d1.connect(wet);
      d2.connect(wet);
      wet.connect(this.bus);

      this.banduraGain = ctx.createGain();
      this.banduraGain.gain.value = 0.72;
      this.banduraGain.connect(this.bus);
      this.banduraGain.connect(this.echoIn);
    }

    _buildDrone() {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const root = DRONE_ROOTS[0];

      const mix = ctx.createGain();
      mix.gain.value = 0.52;

      const oSub = this._trackOsc(ctx.createOscillator());
      oSub.type = 'triangle';
      oSub.frequency.setValueAtTime(root, t);

      const oSaw1 = this._trackOsc(ctx.createOscillator());
      oSaw1.type = 'sawtooth';
      oSaw1.frequency.setValueAtTime(root * 2, t);

      const oSaw2 = this._trackOsc(ctx.createOscillator());
      oSaw2.type = 'sawtooth';
      oSaw2.frequency.setValueAtTime(root * 2 * 1.0045, t);

      const oFifth = this._trackOsc(ctx.createOscillator());
      oFifth.type = 'triangle';
      oFifth.frequency.setValueAtTime(root * 3, t);

      const gSub = ctx.createGain(); gSub.gain.value = 0.55;
      const gSaw1 = ctx.createGain(); gSaw1.gain.value = 0.24;
      const gSaw2 = ctx.createGain(); gSaw2.gain.value = 0.22;
      const gFifth = ctx.createGain(); gFifth.gain.value = 0.10;

      oSub.connect(gSub); gSub.connect(mix);
      oSaw1.connect(gSaw1); gSaw1.connect(mix);
      oSaw2.connect(gSaw2); gSaw2.connect(mix);
      oFifth.connect(gFifth); gFifth.connect(mix);

      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(215, t);
      filt.Q.value = 2.6;
      this.droneFilter = filt;

      const swell = ctx.createGain();
      swell.gain.setValueAtTime(0.84, t);

      const lfoFilt = this._trackOsc(ctx.createOscillator());
      lfoFilt.type = 'sine';
      lfoFilt.frequency.setValueAtTime(0.11, t);
      const lfoFiltDepth = ctx.createGain();
      lfoFiltDepth.gain.value = 58;
      lfoFilt.connect(lfoFiltDepth);
      lfoFiltDepth.connect(filt.frequency);

      const lfoAmp = this._trackOsc(ctx.createOscillator());
      lfoAmp.type = 'sine';
      lfoAmp.frequency.setValueAtTime(0.085, t);
      const lfoAmpDepth = ctx.createGain();
      lfoAmpDepth.gain.value = 0.16;
      lfoAmp.connect(lfoAmpDepth);
      lfoAmpDepth.connect(swell.gain);

      this.droneGain = ctx.createGain();
      this.droneGain.gain.setValueAtTime(0.0001, t);
      this.droneGain.gain.setTargetAtTime(0.24, t, 1.4);

      mix.connect(filt);
      filt.connect(swell);
      swell.connect(this.droneGain);
      this.droneGain.connect(this.bus);

      this.droneOscs = { oSub, oSaw1, oSaw2, oFifth };
      oSub.start(t); oSaw1.start(t); oSaw2.start(t); oFifth.start(t);
      lfoFilt.start(t); lfoAmp.start(t);
    }

    _buildChoir() {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      // Haunting male liturgical open fifth: D2 (73.42Hz) + A2 (110.0Hz), detuned chorus pairs
      const pitches = [73.42, 73.76, 110.0, 109.54];
      const srcMix = ctx.createGain();
      srcMix.gain.value = 0.28;

      const vib = this._trackOsc(ctx.createOscillator());
      vib.type = 'sine';
      vib.frequency.setValueAtTime(4.4, t);
      const vibDepth = ctx.createGain();
      vibDepth.gain.value = 0.42;
      vib.connect(vibDepth);
      vib.start(t);

      pitches.forEach((hz, idx) => {
        const osc = this._trackOsc(ctx.createOscillator());
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(hz, t);
        if (idx % 2 === 1) vibDepth.connect(osc.frequency);
        osc.connect(srcMix);
        osc.start(t);
      });

      this.choirGain = ctx.createGain();
      this.choirGain.gain.setValueAtTime(0.0001, t);
      this.choirGain.connect(this.bus);
      this.choirGain.connect(this.echoIn);

      // 3 parallel bandpass formant filters simulating low-octave male choir "Ooo / Ahh"
      const specs = [
        { freq: 340, q: 5.4, gain: 0.68 },
        { freq: 780, q: 6.4, gain: 0.44 },
        { freq: 2320, q: 7.0, gain: 0.16 }
      ];
      this.choirFormants = specs.map((s) => {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(s.freq, t);
        bp.Q.value = s.q;
        const fg = ctx.createGain();
        fg.gain.value = s.gain;
        srcMix.connect(bp);
        bp.connect(fg);
        fg.connect(this.choirGain);
        return bp;
      });
    }

    _buildTerror() {
      const ctx = this.ctx;
      const t = ctx.currentTime;

      // Bowed violin screech / tritone cluster: D4 (293.66Hz) + Ab4 (415.30Hz) + detuned grit
      const vMix = ctx.createGain();
      vMix.gain.value = 0.25;
      const vib = this._trackOsc(ctx.createOscillator());
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.8, t);
      this.vibGain = ctx.createGain();
      this.vibGain.gain.setValueAtTime(2.6, t);
      vib.connect(this.vibGain);
      vib.start(t);

      [293.66, 295.4, 415.30, 418.2].forEach((hz) => {
        const osc = this._trackOsc(ctx.createOscillator());
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(hz, t);
        this.vibGain.connect(osc.frequency);
        osc.connect(vMix);
        osc.start(t);
      });

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(280, t);
      this.terrorFilter = ctx.createBiquadFilter();
      this.terrorFilter.type = 'bandpass';
      this.terrorFilter.frequency.setValueAtTime(1480, t);
      this.terrorFilter.Q.value = 2.3;

      this.terrorViolinGain = ctx.createGain();
      this.terrorViolinGain.gain.setValueAtTime(0.0001, t);
      vMix.connect(hp);
      hp.connect(this.terrorFilter);
      this.terrorFilter.connect(this.terrorViolinGain);
      this.terrorViolinGain.connect(this.bus);

      // Deep sub-bass pulse synced to horror escalation
      const sub1 = this._trackOsc(ctx.createOscillator());
      sub1.type = 'sine';
      sub1.frequency.setValueAtTime(36.71, t);
      const sub2 = this._trackOsc(ctx.createOscillator());
      sub2.type = 'triangle';
      sub2.frequency.setValueAtTime(73.42, t);

      const subLp = ctx.createBiquadFilter();
      subLp.type = 'lowpass';
      subLp.frequency.setValueAtTime(125, t);
      const subPulse = ctx.createGain();
      subPulse.gain.setValueAtTime(0.55, t);

      this.pulseLfo = this._trackOsc(ctx.createOscillator());
      this.pulseLfo.type = 'sine';
      this.pulseLfo.frequency.setValueAtTime(2.1, t);
      const pulseDepth = ctx.createGain();
      pulseDepth.gain.value = 0.42;
      this.pulseLfo.connect(pulseDepth);
      pulseDepth.connect(subPulse.gain);

      this.terrorSubGain = ctx.createGain();
      this.terrorSubGain.gain.setValueAtTime(0.0001, t);
      sub1.connect(subLp);
      sub2.connect(subLp);
      subLp.connect(subPulse);
      subPulse.connect(this.terrorSubGain);
      this.terrorSubGain.connect(this.bus);

      sub1.start(t); sub2.start(t); this.pulseLfo.start(t);
    }

    _pluckBandura(freq, vel = 0.14, bright = 0.5) {
      if (!this._initialized || !this.ctx || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;

      const sum = ctx.createGain();
      sum.gain.value = 1.0;

      const o1 = ctx.createOscillator();
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(freq, t);

      const o2 = ctx.createOscillator();
      o2.type = 'sawtooth';
      o2.frequency.setValueAtTime(freq * 1.0028, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.36;

      const o3 = ctx.createOscillator();
      o3.type = 'sine';
      o3.frequency.setValueAtTime(freq * 2.004, t);
      const g3 = ctx.createGain();
      g3.gain.value = 0.22;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 2.1;
      lp.frequency.setValueAtTime(Math.min(4400, freq * (5.2 + bright * 3.2)), t);
      lp.frequency.setTargetAtTime(freq * 1.45, t + 0.015, 0.28);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.setTargetAtTime(vel, t, 0.005);
      env.gain.setTargetAtTime(0.0001, t + 0.025, 0.62);

      o1.connect(sum);
      o2.connect(g2); g2.connect(sum);
      o3.connect(g3); g3.connect(sum);
      sum.connect(lp);
      lp.connect(env);
      env.connect(this.banduraGain);

      o1.start(t); o2.start(t); o3.start(t);
      o1.stop(t + 3.4); o2.stop(t + 3.4); o3.stop(t + 3.4);

      if (this.pluckNoise) {
        const n = ctx.createBufferSource();
        n.buffer = this.pluckNoise;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.min(3600, freq * 5.8), t);
        bp.Q.value = 2.2;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.setTargetAtTime(vel * 0.28, t, 0.003);
        ng.gain.setTargetAtTime(0.0001, t + 0.012, 0.018);
        n.connect(bp); bp.connect(ng); ng.connect(this.banduraGain);
        n.start(t); n.stop(t + 0.11);
      }
    }

    _stepBandura(intensity, zone) {
      const tense = intensity > 0.35 || zone === 'vigil';
      const bank = tense ? TENSE_MOTIFS : CALM_MOTIFS;
      const motif = bank[this._motifIdx % bank.length];
      const idx = motif[this._noteStep % motif.length];
      const freq = BANDURA_SCALE[idx];

      const vel = (tense ? 0.12 : 0.105) + Math.random() * 0.035;
      const bright = tense ? 0.72 : 0.38;
      this._pluckBandura(freq, vel, bright);

      // Subtle open D3 sympathetic string resonance on phrase starts
      if (this._noteStep === 0 && idx !== 0 && Math.random() < 0.55) {
        this._pluckBandura(BANDURA_SCALE[0], vel * 0.55, 0.25);
      }

      this._noteStep++;
      if (this._noteStep >= motif.length) {
        this._noteStep = 0;
        this._motifIdx = (this._motifIdx + 1 + Math.floor(Math.random() * 2)) % bank.length;
        return tense ? (0.85 + Math.random() * 1.15) : (2.4 + Math.random() * 2.1);
      }
      return tense ? (0.38 + Math.random() * 0.85) : (1.05 + Math.random() * 1.35);
    }

    tollChurchBell(vol = 0.25) {
      if (!this._initialized || !this.ctx || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const v = Math.min(Math.max(vol || 0.25, 0.01), 0.75);

      const bellLp = ctx.createBiquadFilter();
      bellLp.type = 'lowpass';
      bellLp.frequency.setValueAtTime(1750, t);
      bellLp.Q.value = 0.8;
      bellLp.connect(this.bus);
      bellLp.connect(this.echoIn);

      BELL_PARTIALS.forEach((ratio, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(BELL_BASE_HZ * ratio, t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.setTargetAtTime(v * BELL_AMPS[i], t, 0.008);
        g.gain.setTargetAtTime(0.0001, t + 0.04, BELL_DECAYS[i]);

        osc.connect(g);
        g.connect(bellLp);
        const stopAt = t + BELL_DECAYS[i] * 5.2 + 0.5;
        osc.start(t);
        osc.stop(stopAt);

        // Cast-bronze beating double on prime & minor-third tierce partials
        if (i === 0 || i === 2) {
          const oscB = ctx.createOscillator();
          oscB.type = 'sine';
          oscB.frequency.setValueAtTime(BELL_BASE_HZ * ratio * 1.0038, t);
          oscB.connect(g);
          oscB.start(t);
          oscB.stop(stopAt);
        }
      });

      if (this.pluckNoise) {
        const hit = ctx.createBufferSource();
        hit.buffer = this.pluckNoise;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(520, t);
        bp.Q.value = 1.9;
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.0001, t);
        hg.gain.setTargetAtTime(v * 0.35, t, 0.004);
        hg.gain.setTargetAtTime(0.0001, t + 0.02, 0.055);
        hit.connect(bp); bp.connect(hg); hg.connect(bellLp);
        hit.start(t); hit.stop(t + 0.12);
      }
    }

    update(dt, state = {}) {
      if (!this._initialized || !this.ctx || this.ctx.state !== 'running') return;
      const { zone = 'house', danger = 0, vigilActive = false } = state || {};
      const delta = Math.min(Math.max(dt || 0, 0), 0.25);
      this._time += delta;

      const t = this.ctx.currentTime;
      const d = Math.min(Math.max(danger || 0, 0), 1);
      const intensity = Math.min(1, Math.max(d, vigilActive ? 0.52 + d * 0.48 : 0));

      // 1) Contrabass drone slow root progression & bow darkness
      this._droneTimer -= delta;
      if (this._droneTimer <= 0 && this.droneOscs) {
        this._droneIdx = (this._droneIdx + 1) % DRONE_ROOTS.length;
        const root = DRONE_ROOTS[this._droneIdx];
        this.droneOscs.oSub.frequency.setTargetAtTime(root, t, 1.35);
        this.droneOscs.oSaw1.frequency.setTargetAtTime(root * 2, t, 1.35);
        this.droneOscs.oSaw2.frequency.setTargetAtTime(root * 2 * 1.0045, t, 1.35);
        this.droneOscs.oFifth.frequency.setTargetAtTime(root * 3, t, 1.35);
        this._droneTimer = intensity > 0.45 ? (8.5 + Math.random() * 5.0) : (13.0 + Math.random() * 6.0);
      }
      if (this.droneGain) {
        this.droneGain.gain.setTargetAtTime(0.22 + intensity * 0.11, t, 0.65);
      }
      if (this.droneFilter) {
        this.droneFilter.frequency.setTargetAtTime(195 + intensity * 145, t, 0.55);
      }

      // 2) Haunting bandura / kobza folk arpeggiator
      if (this.banduraGain) {
        this.banduraGain.gain.setTargetAtTime(0.72 - intensity * 0.20, t, 0.5);
      }
      this._banduraTimer -= delta;
      if (this._banduraTimer <= 0) {
        this._banduraTimer = this._stepBandura(intensity, zone);
      }

      // 3) Dark liturgical male choir pad (swells in church, cemetery, or vigil)
      const isSacred = zone === 'church' || zone === 'cemetery' || zone === 'vigil' || !!vigilActive;
      let choirTarget = 0.0001;
      if (vigilActive || zone === 'vigil') choirTarget = 0.28;
      else if (zone === 'church') choirTarget = 0.23;
      else if (zone === 'cemetery') choirTarget = 0.15;

      if (this.choirGain) {
        this.choirGain.gain.setTargetAtTime(choirTarget, t, isSacred ? 1.4 : 1.8);
      }
      if (this.choirFormants.length === 3) {
        const vowel = 0.5 + 0.5 * Math.sin(this._time * 0.22);
        this.choirFormants[0].frequency.setTargetAtTime(310 + vowel * 310, t, 0.25);
        this.choirFormants[1].frequency.setTargetAtTime(720 + vowel * 420, t, 0.25);
        this.choirFormants[2].frequency.setTargetAtTime(2280 + vowel * 280, t, 0.25);
      }

      // 4) Periodic distant bronze Orthodox church bell toll (every 26-38s)
      this._bellTimer -= delta;
      if (this._bellTimer <= 0) {
        this.tollChurchBell(isSacred ? 0.28 : 0.16);
        this._bellTimer = 26.0 + Math.random() * 12.0;
      }

      // 5) Terror / chase dissonance layer (tritone bowed violin + sub-bass pulse)
      const vTarget = intensity > 0.06 ? Math.pow(intensity, 1.45) * 0.115 : 0.0001;
      const sTarget = intensity > 0.06 ? Math.pow(intensity, 1.15) * 0.24 : 0.0001;
      if (this.terrorViolinGain) {
        this.terrorViolinGain.gain.setTargetAtTime(vTarget, t, 0.32);
      }
      if (this.terrorSubGain) {
        this.terrorSubGain.gain.setTargetAtTime(sTarget, t, 0.28);
      }
      if (this.terrorFilter) {
        this.terrorFilter.frequency.setTargetAtTime(1250 + intensity * 950, t, 0.25);
      }
      if (this.vibGain) {
        this.vibGain.gain.setTargetAtTime(2.2 + intensity * 5.2, t, 0.25);
      }
      if (this.pulseLfo) {
        this.pulseLfo.frequency.setTargetAtTime(2.0 + intensity * 1.9, t, 0.3);
      }
    }

    stop() {
      if (!this._initialized) return;
      const ctx = this.ctx;
      const t = ctx ? ctx.currentTime : 0;

      if (this.bus && ctx) {
        try {
          this.bus.gain.setTargetAtTime(0.0001, t, 0.045);
        } catch (_) {}
      }

      for (let i = 0; i < this._oscs.length; i++) {
        try {
          this._oscs[i].stop(t + 0.24);
        } catch (_) {}
      }

      const comp = this.comp;
      const bus = this.bus;
      setTimeout(() => {
        try { if (bus) bus.disconnect(); } catch (_) {}
        try { if (comp) comp.disconnect(); } catch (_) {}
      }, 320);

      this._oscs = [];
      this.droneOscs = null;
      this.choirFormants = [];
      this._initialized = false;
    }
  }

  window.ODNUSHKA_SOUNDTRACK = { HorrorSoundtrack };
})();
