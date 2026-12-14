// ODNUSHKA // 29m² — Procedural Web Audio Apartment & Psychological Horror Sound Engine
// Spatialized Minsk-15 fridge hum, CRT static, beer pops/gulps, door knocks, upstairs drill, TV voice, horror stings.

(function () {
  'use strict';

  class ApartmentAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.muted = false;

      this.fridgeGain = null;
      this.tvGain = null;
      this._fwd = new THREE.Vector3();
      this._up = new THREE.Vector3();
    }

    init(fridgePos, tvPos) {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);

      // Noise buffer
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 2.5);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const d = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      this._startFridgeHum(fridgePos);
      this._startTVHum(tvPos);
    }

    setMuted(m) {
      this.muted = m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.04);
      }
    }

    updateListener(camera) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const l = this.ctx.listener;
      const p = camera.position;
      camera.getWorldDirection(this._fwd);
      this._up.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
      if (l.positionX) {
        const t = this.ctx.currentTime;
        l.positionX.setValueAtTime(p.x, t);
        l.positionY.setValueAtTime(p.y, t);
        l.positionZ.setValueAtTime(p.z, t);
        l.forwardX.setValueAtTime(this._fwd.x, t);
        l.forwardY.setValueAtTime(this._fwd.y, t);
        l.forwardZ.setValueAtTime(this._fwd.z, t);
        l.upX.setValueAtTime(this._up.x, t);
        l.upY.setValueAtTime(this._up.y, t);
        l.upZ.setValueAtTime(this._up.z, t);
      }
    }

    _makePanner(pos, refDist = 1.6, maxDist = 16) {
      const p = this.ctx.createPanner();
      p.panningModel = 'HRTF';
      p.distanceModel = 'inverse';
      p.refDistance = refDist;
      p.maxDistance = maxDist;
      p.rolloffFactor = 1.1;
      if (p.positionX) {
        p.positionX.value = pos.x;
        p.positionY.value = pos.y;
        p.positionZ.value = pos.z;
      }
      p.connect(this.master);
      return p;
    }

    // Iconic 1998 Minsk-15 rattling compressor hum anchored to the kitchen fridge
    _startFridgeHum(pos) {
      const panner = this._makePanner(pos, 1.4, 14);
      this.fridgeGain = this.ctx.createGain();
      this.fridgeGain.gain.value = 0.085;
      this.fridgeGain.connect(panner);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 50; // 50Hz Soviet mains hum
      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 101.4; // Subtle rattling beat frequency

      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 160;

      osc1.connect(filt);
      osc2.connect(filt);
      filt.connect(this.fridgeGain);
      osc1.start();
      osc2.start();
    }

    // Spatialized CRT TV analog static hiss & subtle tube buzz
    _startTVHum(pos) {
      const panner = this._makePanner(pos, 1.5, 14);
      this.tvGain = this.ctx.createGain();
      this.tvGain.gain.value = 0.045;
      this.tvGain.connect(panner);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 2600;
      filt.Q.value = 0.8;
      src.connect(filt);
      filt.connect(this.tvGain);
      src.start();
    }

    setFridgeHum(level) {
      if (this.fridgeGain && this.ctx) {
        this.fridgeGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.08);
      }
    }

    setTVStatic(level) {
      if (this.tvGain && this.ctx) {
        this.tvGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.08);
      }
    }

    _noise(dur, freq, type, vol, delay = 0, dest = null) {
      if (!this.ctx || !this.noiseBuffer || this.muted) return;
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(dest || this.master);
      src.start(t);
      src.stop(t + dur + 0.02);
    }

    _tone(f0, f1, dur, type, vol, delay = 0, dest = null) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(dest || this.master);
      o.start(t);
      o.stop(t + dur + 0.02);
    }

    playFootstep(onParquet = true) {
      if (!this.ctx || this.muted) return;
      this._noise(0.055, onParquet ? 480 : 950, 'lowpass', 0.14);
      this._tone(onParquet ? 92 + Math.random() * 18 : 140, 38, 0.06, 'triangle', 0.11);
      // Occasional Soviet parquet floorboard creak!
      if (onParquet && Math.random() < 0.28) {
        this._tone(240 + Math.random() * 80, 175, 0.14, 'sawtooth', 0.028, 0.02);
      }
    }

    playFridgeDoor(opening) {
      if (!this.ctx || this.muted) return;
      if (opening) {
        // Rubber suction seal pop + heavy hinge groan
        this._noise(0.11, 1400, 'bandpass', 0.24);
        this._tone(160, 88, 0.22, 'sawtooth', 0.09, 0.04);
      } else {
        // Heavy hollow metal slam
        this._tone(110, 36, 0.18, 'triangle', 0.34);
        this._noise(0.14, 520, 'lowpass', 0.26);
      }
    }

    playDrinkBeer() {
      if (!this.ctx || this.muted) return;
      // Crisp bottle cap pop + fizzy PSSSHT + 3 refreshing gulps!
      this._tone(980, 1420, 0.045, 'triangle', 0.22);
      this._noise(0.24, 5200, 'highpass', 0.16, 0.03);
      for (let i = 0; i < 3; i++) {
        this._tone(220, 380, 0.11, 'sine', 0.16, 0.24 + i * 0.21);
        this._tone(140, 95, 0.09, 'triangle', 0.11, 0.3 + i * 0.21);
      }
    }

    // Unsettling haunted analog CRT TV gibberish/broadcast voice
    playTVVoice(eerieLevel = 0) {
      if (!this.ctx || this.muted) return;
      const syllables = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < syllables; i++) {
        const base = eerieLevel > 0.6 ? 95 + Math.random() * 65 : 145 + Math.random() * 90;
        const d = i * 0.095;
        this._tone(base, base * (0.82 + Math.random() * 0.35), 0.075, 'sawtooth', 0.09, d);
        this._noise(0.06, 1800, 'bandpass', 0.06, d);
      }
    }

    // Spatial heavy slow KNOCK... KNOCK... KNOCK on the hallway front door!
    playDoorKnocks(doorPos) {
      if (!this.ctx || this.muted) return;
      const panner = this._makePanner(doorPos, 2.0, 18);
      for (let i = 0; i < 3; i++) {
        const d = i * 0.62;
        this._tone(98, 34, 0.18, 'sine', 0.55, d, panner);
        this._noise(0.12, 340, 'lowpass', 0.42, d, panner);
      }
    }

    // Classic post-Soviet upstairs neighbor rotary hammer drill at 2 AM!
    playUpstairsDrill() {
      if (!this.ctx || this.muted) return;
      const dur = 1.65;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      o.type = 'sawtooth';
      o.frequency.value = 185;
      lfo.type = 'square';
      lfo.frequency.value = 28; // Hammer percussion rattle
      lfoGain.gain.value = 75;
      lfo.connect(lfoGain);
      lfoGain.connect(o.frequency);

      filt.type = 'bandpass';
      filt.frequency.value = 720;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.12);
      g.gain.setValueAtTime(0.22, t + dur - 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      o.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      o.start(t);
      lfo.start(t);
      o.stop(t + dur + 0.05);
      lfo.stop(t + dur + 0.05);
      this._noise(dur, 920, 'bandpass', 0.16);
    }

    playLightSwitch(popOut = false) {
      if (!this.ctx || this.muted) return;
      this._noise(0.035, 3200, 'highpass', 0.24);
      if (popOut) {
        this._tone(420, 60, 0.14, 'sawtooth', 0.28);
        this._noise(0.18, 1200, 'bandpass', 0.28);
      }
    }

    playHeartbeat(intensity = 0.5) {
      if (!this.ctx || this.muted) return;
      const v = 0.2 + intensity * 0.35;
      this._tone(64, 30, 0.16, 'sine', v, 0);
      this._tone(58, 28, 0.18, 'sine', v * 0.78, 0.22);
    }

    playHorrorSting(heavy = false) {
      if (!this.ctx || this.muted) return;
      // Sub-bass dread slam + dissonant high metallic screech!
      this._tone(85, 24, heavy ? 1.4 : 0.85, 'sine', heavy ? 0.55 : 0.36);
      this._tone(heavy ? 666 : 512, heavy ? 710 : 480, heavy ? 1.1 : 0.65, 'sawtooth', heavy ? 0.18 : 0.1);
      this._tone(heavy ? 702 : 542, heavy ? 680 : 510, heavy ? 1.1 : 0.65, 'sawtooth', heavy ? 0.15 : 0.08);
      this._noise(heavy ? 0.75 : 0.35, 1900, 'bandpass', heavy ? 0.32 : 0.18);
    }
  }

  window.ODNUSHKA_AUDIO = { ApartmentAudio };
})();
