// ODNUSHKA // MIDWEST 1924 — 3D HRTF Spatial Horror Audio Engine
// Winter Midwest wind, Whirlpool fridge hum, basement furnace rumble, phantom distant air-raid sirens,
// 3D spatial heavy footsteps on attic rafters & cellar stairs, flashlight clicks, breaker clunks & jumpscares.

(function () {
  'use strict';

  class HouseHorrorAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.muted = false;

      this.fridgeGain = null;
      this.tvGain = null;
      this.furnaceGain = null;
      this.radioGain = null;
      this.windFilter = null;
      this._fwd = new THREE.Vector3();
      this._up = new THREE.Vector3();
      this._right = new THREE.Vector3();
    }

    init({ fridgePos, tvPos, furnacePos, radioPos }) {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      this.master.connect(this.ctx.destination);

      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 3.0);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const d = this.noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + w * 0.03;
        b1 = 0.982 * b1 + w * 0.035;
        b2 = 0.945 * b2 + w * 0.05;
        d[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.16) * 1.15));
      }

      this._startWinterWind();
      this._startFridgeHum(fridgePos);
      this._startTVStatic(tvPos);
      this._startBasementFurnace(furnacePos);
      this._startAtticRadio(radioPos);
    }

    setMuted(m) {
      this.muted = m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(m ? 0 : 0.88, this.ctx.currentTime, 0.04);
      }
    }

    updateListener(camera, time) {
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
      // Slowly howl Midwest winter wind gusts outside
      if (this.windFilter) {
        const f = 220 + Math.sin(time * 0.27) * 110 + Math.sin(time * 0.71) * 55;
        this.windFilter.frequency.setTargetAtTime(Math.max(110, f), this.ctx.currentTime, 0.2);
      }
    }

    _makePanner(pos, refDist = 1.8, maxDist = 20, rolloff = 1.05) {
      const p = this.ctx.createPanner();
      p.panningModel = 'HRTF';
      p.distanceModel = 'inverse';
      p.refDistance = refDist;
      p.maxDistance = maxDist;
      p.rolloffFactor = rolloff;
      if (p.positionX) {
        p.positionX.value = pos.x;
        p.positionY.value = pos.y;
        p.positionZ.value = pos.z;
      }
      p.connect(this.master);
      return p;
    }

    _startWinterWind() {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 240;
      filt.Q.value = 2.8;
      this.windFilter = filt;
      const g = this.ctx.createGain();
      g.gain.value = 0.08;
      src.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      src.start();
    }

    _startFridgeHum(pos) {
      const panner = this._makePanner(pos, 1.4, 14);
      this.fridgeGain = this.ctx.createGain();
      this.fridgeGain.gain.value = 0.075;
      this.fridgeGain.connect(panner);

      const o1 = this.ctx.createOscillator();
      o1.type = 'sawtooth'; o1.frequency.value = 60; // 60Hz US mains hum!
      const o2 = this.ctx.createOscillator();
      o2.type = 'triangle'; o2.frequency.value = 121.2;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 170;
      o1.connect(f); o2.connect(f); f.connect(this.fridgeGain);
      o1.start(); o2.start();
    }

    _startTVStatic(pos) {
      const panner = this._makePanner(pos, 1.5, 16);
      this.tvGain = this.ctx.createGain();
      this.tvGain.gain.value = 0.04;
      this.tvGain.connect(panner);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer; src.loop = true;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 0.8;
      src.connect(f); f.connect(this.tvGain);
      src.start();
    }

    _startBasementFurnace(pos) {
      const panner = this._makePanner(pos, 2.0, 15, 1.2);
      this.furnaceGain = this.ctx.createGain();
      this.furnaceGain.gain.value = 0.14;
      this.furnaceGain.connect(panner);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer; src.loop = true;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 125;
      src.connect(f); f.connect(this.furnaceGain);
      src.start();
    }

    _startAtticRadio(pos) {
      const panner = this._makePanner(pos, 2.4, 22, 0.85);
      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.value = 0.0; // Activates eerily in Act III!
      this.radioGain.connect(panner);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer; src.loop = true;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 1650; f.Q.value = 2.4;
      src.connect(f); f.connect(this.radioGain);
      src.start();
    }

    setFridgeHum(v) {
      if (this.fridgeGain && this.ctx) this.fridgeGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08);
    }

    setTVStatic(v) {
      if (this.tvGain && this.ctx) this.tvGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08);
    }

    setAtticRadio(v) {
      if (this.radioGain && this.ctx) this.radioGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.12);
    }

    _noise(dur, freq, type, vol, delay = 0, dest = null) {
      if (!this.ctx || !this.noiseBuffer || this.muted) return;
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = type; f.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(dest || this.master);
      src.start(t); src.stop(t + dur + 0.02);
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
      o.connect(g); g.connect(dest || this.master);
      o.start(t); o.stop(t + dur + 0.02);
    }

    // Surface-accurate footsteps: 'carpet' | 'snow' | 'oak' | 'concrete' | 'attic' | 'vinyl'
    playFootstep(surface = 'carpet') {
      if (!this.ctx || this.muted) return;
      if (surface === 'snow') {
        // Crisp frozen Midwest snow crunch underfoot!
        this._noise(0.085, 2200, 'bandpass', 0.14);
        this._tone(120, 62, 0.05, 'triangle', 0.06);
      } else if (surface === 'carpet') {
        // Soft muffled low-pile rental carpet pad thump
        this._noise(0.055, 290, 'lowpass', 0.11);
        this._tone(74, 34, 0.055, 'sine', 0.09);
      } else if (surface === 'concrete') {
        // Hollow damp concrete slap in basement
        this._noise(0.06, 1350, 'bandpass', 0.16);
        this._tone(145, 58, 0.065, 'triangle', 0.14);
      } else if (surface === 'attic') {
        // Dry groaning attic plywood plank
        this._noise(0.065, 520, 'lowpass', 0.16);
        this._tone(110, 44, 0.075, 'triangle', 0.13);
        if (Math.random() < 0.52) this._tone(270 + Math.random() * 90, 165, 0.18, 'sawtooth', 0.036, 0.015);
      } else {
        this._noise(0.055, surface === 'vinyl' ? 920 : 480, 'lowpass', 0.14);
        this._tone(surface === 'vinyl' ? 130 : 94, 40, 0.06, 'triangle', 0.11);
        if (surface === 'oak' && Math.random() < 0.3) {
          this._tone(230 + Math.random() * 75, 165, 0.15, 'sawtooth', 0.028, 0.02);
        }
      }
    }

    // Terrifying 3D HRTF spatial heavy boot steps (on attic ceiling above you, or climbing cellar stairs!)
    playSpatialStalkerStep(worldPos) {
      if (!this.ctx || this.muted) return;
      const panner = this._makePanner(worldPos, 2.2, 18, 0.9);
      this._tone(84, 28, 0.19, 'sine', 0.45, 0, panner);
      this._noise(0.11, 360, 'lowpass', 0.28, 0, panner);
      this._tone(245 + Math.random() * 50, 145, 0.22, 'sawtooth', 0.055, 0.03, panner);
    }

    // Haunting distant muffled phantom air-raid siren echoing from basement or attic rafters!
    playPhantomSiren(worldPos, vol = 0.22) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const panner = this._makePanner(worldPos, 3.0, 26, 0.65);

      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      o1.type = 'sawtooth';
      o2.type = 'triangle';
      // Slow chilling mournful air-raid siren rise & fall
      o1.frequency.setValueAtTime(215, t);
      o1.frequency.linearRampToValueAtTime(510, t + 2.4);
      o1.frequency.linearRampToValueAtTime(480, t + 3.2);
      o1.frequency.linearRampToValueAtTime(195, t + 5.6);

      o2.frequency.setValueAtTime(217, t);
      o2.frequency.linearRampToValueAtTime(514, t + 2.4);
      o2.frequency.linearRampToValueAtTime(198, t + 5.6);

      // Muffled through old timber floorboards & concrete
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(580, t);
      filt.Q.value = 3.2;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 1.4);
      g.gain.setValueAtTime(vol, t + 3.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 5.8);

      o1.connect(filt); o2.connect(filt);
      filt.connect(g); g.connect(panner);
      o1.start(t); o2.start(t);
      o1.stop(t + 6.0); o2.stop(t + 6.0);
    }

    playFlashlightClick() {
      this._noise(0.025, 4200, 'highpass', 0.22);
      this._tone(1600, 900, 0.025, 'square', 0.08);
    }

    playBreakerThrow() {
      this._tone(180, 52, 0.14, 'square', 0.28);
      this._noise(0.09, 1400, 'bandpass', 0.25);
      this._tone(60, 120, 0.35, 'sawtooth', 0.1, 0.08);
    }

    playFridgeDoor(opening) {
      if (opening) {
        this._noise(0.11, 1400, 'bandpass', 0.22);
        this._tone(160, 88, 0.2, 'sawtooth', 0.08, 0.03);
      } else {
        this._tone(110, 36, 0.18, 'triangle', 0.34);
        this._noise(0.14, 520, 'lowpass', 0.25);
      }
    }

    playDrinkBeer() {
      this._tone(1020, 1480, 0.045, 'triangle', 0.22);
      this._noise(0.24, 5200, 'highpass', 0.15, 0.03);
      for (let i = 0; i < 3; i++) {
        this._tone(215, 375, 0.11, 'sine', 0.16, 0.24 + i * 0.21);
        this._tone(135, 92, 0.09, 'triangle', 0.11, 0.3 + i * 0.21);
      }
    }

    playTVVoice(eerie = 0) {
      const syl = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < syl; i++) {
        const base = eerie > 0.6 ? 90 + Math.random() * 60 : 140 + Math.random() * 85;
        const d = i * 0.095;
        this._tone(base, base * (0.82 + Math.random() * 0.35), 0.075, 'sawtooth', 0.09, d);
        this._noise(0.06, 1800, 'bandpass', 0.055, d);
      }
    }

    playPorchKnocks(doorPos) {
      if (!this.ctx || this.muted) return;
      const panner = this._makePanner(doorPos, 2.2, 20);
      for (let i = 0; i < 3; i++) {
        const d = i * 0.58;
        // Sharp knuckle knock on frosted storm-door glass + frame thud
        this._tone(115, 38, 0.16, 'sine', 0.52, d, panner);
        this._tone(880, 520, 0.055, 'triangle', 0.18, d, panner);
        this._noise(0.1, 1200, 'bandpass', 0.34, d, panner);
      }
    }

    playFurnaceBang(furnacePos) {
      if (!this.ctx || this.muted) return;
      const panner = this._makePanner(furnacePos, 2.6, 20);
      this._tone(135, 32, 0.45, 'sawtooth', 0.44, 0, panner);
      this._noise(0.28, 650, 'bandpass', 0.38, 0, panner);
    }

    playPowerOut() {
      this._tone(380, 42, 0.34, 'sawtooth', 0.32);
      this._noise(0.2, 1100, 'bandpass', 0.28);
    }

    playHeartbeat(intensity = 0.5) {
      const v = 0.2 + intensity * 0.38;
      this._tone(62, 28, 0.16, 'sine', v, 0);
      this._tone(56, 26, 0.18, 'sine', v * 0.8, 0.21);
    }

    playHorrorSting(heavy = false) {
      this._tone(82, 22, heavy ? 1.5 : 0.85, 'sine', heavy ? 0.58 : 0.36);
      this._tone(heavy ? 690 : 510, heavy ? 740 : 475, heavy ? 1.15 : 0.65, 'sawtooth', heavy ? 0.19 : 0.1);
      this._tone(heavy ? 732 : 542, heavy ? 688 : 508, heavy ? 1.15 : 0.65, 'sawtooth', heavy ? 0.16 : 0.08);
      this._noise(heavy ? 0.8 : 0.35, 2100, 'bandpass', heavy ? 0.34 : 0.18);
    }

    // Bone-chilling multi-layered jumpscare shriek when The Echo catches you!
    playJumpscare() {
      if (!this.ctx || this.muted) return;
      this._tone(95, 20, 1.8, 'sawtooth', 0.65);
      this._tone(920, 1480, 0.9, 'sawtooth', 0.32);
      this._tone(975, 1390, 0.9, 'square', 0.24);
      this._tone(1820, 640, 1.1, 'sawtooth', 0.2);
      this._noise(1.1, 2400, 'bandpass', 0.55);
    }

    // Tactile Puzzle Mechanics SFX
    playPaperRustle() {
      this._noise(0.11, 2400, 'bandpass', 0.14);
      this._noise(0.08, 3600, 'highpass', 0.08, 0.05);
    }
    playLockClick() {
      this._tone(1450, 680, 0.035, 'square', 0.11);
      this._noise(0.025, 2800, 'bandpass', 0.08);
    }
    playUnlockChime() {
      this._tone(440, 220, 0.09, 'triangle', 0.18);
      this._tone(660, 880, 0.24, 'sine', 0.16, 0.06);
      this._tone(990, 1320, 0.34, 'sine', 0.12, 0.14);
    }
    playValveTurn() {
      this._tone(210, 145, 0.14, 'sawtooth', 0.13);
      this._noise(0.22, 1900, 'highpass', 0.15, 0.05);
    }
    playRadioBeep(freq = 880, dur = 0.14) {
      this._tone(freq, freq, dur, 'sine', 0.14);
    }

    // ─── Spooky 3D HRTF Spatial Horror SFX (Hohol / Viy / Dikanka) ───

    // Formant-filtered eerie breathy whisper burst panned right behind the player's left or right ear
    playWhisperBehindEar(camera) {
      if (!this.ctx || !this.noiseBuffer || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;

      let earPos = { x: 0.4, y: 1.6, z: 0.3 };
      if (camera && camera.position && camera.getWorldDirection && camera.quaternion) {
        camera.getWorldDirection(this._fwd);
        this._up.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
        this._right.crossVectors(this._fwd, this._up).normalize();
        const side = Math.random() < 0.5 ? -1 : 1;
        earPos = {
          x: camera.position.x + this._right.x * (side * 0.42) - this._fwd.x * 0.34,
          y: camera.position.y - 0.04,
          z: camera.position.z + this._right.z * (side * 0.42) - this._fwd.z * 0.34
        };
      }

      const panner = this._makePanner(earPos, 0.28, 6.0, 1.5);
      const sylCount = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < sylCount; i++) {
        const st = t + i * (0.24 + Math.random() * 0.08);
        const dur = 0.22 + Math.random() * 0.14;

        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.setValueAtTime(920 + Math.random() * 440, st);
        f1.Q.value = 5.2;

        const f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.frequency.setValueAtTime(2400 + Math.random() * 1100, st);
        f2.Q.value = 6.0;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, st);
        g.gain.setTargetAtTime(0.24 + Math.random() * 0.08, st, 0.035);
        g.gain.setTargetAtTime(0.0001, st + dur * 0.55, dur * 0.32);

        src.connect(f1); src.connect(f2);
        f1.connect(g); f2.connect(g);
        g.connect(panner);
        src.start(st, Math.random() * 1.5);
        src.stop(st + dur + 0.35);
      }

      // Faint breathy vocal undertone behind the neck
      this._tone(148 + Math.random() * 24, 102, 0.65, 'sine', 0.045, 0.04, panner);
    }

    // Rusty metallic shriek + heavy cast-iron clank of the old cemetery gate
    playIronGateCreak(worldPos) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const panner = this._makePanner(worldPos || { x: 0, y: 1.5, z: 0 }, 2.6, 28, 0.9);

      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(450, t);
      o1.frequency.linearRampToValueAtTime(710, t + 0.36);
      o1.frequency.linearRampToValueAtTime(530, t + 0.68);
      o1.frequency.linearRampToValueAtTime(810, t + 1.05);

      o2.frequency.setValueAtTime(1120, t);
      o2.frequency.linearRampToValueAtTime(1640, t + 0.38);
      o2.frequency.linearRampToValueAtTime(1230, t + 0.72);
      o2.frequency.linearRampToValueAtTime(1780, t + 1.05);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1250, t);
      bp.Q.value = 6.5;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.setTargetAtTime(0.18, t, 0.06);
      g.gain.setTargetAtTime(0.08, t + 0.45, 0.08);
      g.gain.setTargetAtTime(0.21, t + 0.72, 0.06);
      g.gain.setTargetAtTime(0.0001, t + 1.02, 0.09);

      o1.connect(bp); o2.connect(bp);
      bp.connect(g); g.connect(panner);
      o1.start(t); o2.start(t);
      o1.stop(t + 1.4); o2.stop(t + 1.4);

      // Rusty hinge friction + heavy cast-iron latch clank
      this._noise(0.95, 2200, 'bandpass', 0.09, 0.05, panner);
      this._tone(152, 62, 0.24, 'triangle', 0.34, 1.04, panner);
      this._tone(410, 385, 0.28, 'sine', 0.14, 1.04, panner);
      this._tone(675, 640, 0.22, 'sine', 0.10, 1.04, panner);
      this._noise(0.14, 1500, 'bandpass', 0.24, 1.04, panner);
    }

    // Heavy resonant bronze Orthodox church bell echoing across the snow
    playChurchBellToll(worldPos, vol = 0.45) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const v = Math.min(Math.max(vol || 0.45, 0.02), 0.9);
      const panner = this._makePanner(worldPos || { x: 0, y: 8, z: 0 }, 6.0, 65, 0.65);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, t);
      lp.connect(panner);

      const partials = [1.0, 2.0, 2.4, 3.0, 4.2];
      const amps = [0.44, 0.25, 0.21, 0.14, 0.08];
      const decays = [3.2, 2.2, 1.85, 1.3, 0.8];

      partials.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110.0 * ratio, t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.setTargetAtTime(v * amps[idx], t, 0.008);
        g.gain.setTargetAtTime(0.0001, t + 0.04, decays[idx]);

        osc.connect(g); g.connect(lp);
        const stopAt = t + decays[idx] * 5.0 + 0.5;
        osc.start(t); osc.stop(stopAt);

        if (idx === 0 || idx === 2) {
          const oscB = ctx.createOscillator();
          oscB.type = 'sine';
          oscB.frequency.setValueAtTime(110.0 * ratio * 1.0036, t);
          oscB.connect(g);
          oscB.start(t); oscB.stop(stopAt);
        }
      });

      // Iron clapper impact + snowy woods distant echo reflections
      this._noise(0.11, 640, 'bandpass', v * 0.38, 0, lp);
      this._tone(110, 109.5, 2.6, 'sine', v * 0.15, 0.52, lp);
      this._tone(264, 263, 1.9, 'sine', v * 0.08, 0.52, lp);
      this._tone(110, 109.2, 2.2, 'sine', v * 0.075, 1.15, lp);
    }

    // Earth-shaking 38Hz sub-bass thud + stone-grinding groan + wooden floorboard crack
    playViyStomp(worldPos) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const panner = this._makePanner(worldPos || { x: 0, y: 0.4, z: 0 }, 3.8, 42, 0.78);

      // Massive 38Hz sub-bass quake
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(38, t);
      sub.frequency.exponentialRampToValueAtTime(21, t + 0.62);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.setTargetAtTime(0.65, t, 0.008);
      sg.gain.setTargetAtTime(0.0001, t + 0.09, 0.24);
      sub.connect(sg); sg.connect(panner);
      sub.start(t); sub.stop(t + 1.1);

      this._tone(58, 26, 0.45, 'triangle', 0.36, 0, panner);

      // Heavy stone-grinding subterranean groan
      const grind = ctx.createOscillator();
      grind.type = 'sawtooth';
      grind.frequency.setValueAtTime(76, t);
      grind.frequency.linearRampToValueAtTime(48, t + 0.58);
      const glp = ctx.createBiquadFilter();
      glp.type = 'bandpass';
      glp.frequency.setValueAtTime(195, t);
      glp.Q.value = 2.4;
      const gg = ctx.createGain();
      gg.gain.setValueAtTime(0.0001, t);
      gg.gain.setTargetAtTime(0.26, t + 0.02, 0.05);
      gg.gain.setTargetAtTime(0.0001, t + 0.22, 0.19);
      grind.connect(glp); glp.connect(gg); gg.connect(panner);
      grind.start(t); grind.stop(t + 0.95);

      this._noise(0.55, 240, 'lowpass', 0.38, 0, panner);

      // Dry church floorboards splitting under immense iron weight
      this._noise(0.075, 1650, 'highpass', 0.28, 0.035, panner);
      this._noise(0.11, 740, 'bandpass', 0.26, 0.07, panner);
      this._tone(340, 168, 0.24, 'sawtooth', 0.11, 0.05, panner);
    }

    // Chilling ethereal hollow-wind vocal sigh / ghostly harmonic wail
    playPannochkaLament(worldPos) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const panner = this._makePanner(worldPos || { x: 0, y: 2.0, z: 0 }, 3.2, 38, 0.72);

      // Ethereal descending Ukrainian-Hijaz ghostly vocal sigh (A4 -> Bb4 -> F#4 -> Eb4 -> D4)
      const v1 = ctx.createOscillator();
      const v2 = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      v1.type = 'triangle';
      v2.type = 'sawtooth';
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.1, t);
      vibG.gain.setValueAtTime(6.5, t);
      vib.connect(vibG);
      vibG.connect(v1.frequency);
      vibG.connect(v2.frequency);

      const glide = (osc, mult) => {
        osc.frequency.setValueAtTime(440 * mult, t);
        osc.frequency.linearRampToValueAtTime(466.16 * mult, t + 0.55);
        osc.frequency.linearRampToValueAtTime(369.99 * mult, t + 1.35);
        osc.frequency.linearRampToValueAtTime(311.13 * mult, t + 2.05);
        osc.frequency.linearRampToValueAtTime(293.66 * mult, t + 2.75);
      };
      glide(v1, 1.0);
      glide(v2, 1.004);

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass'; f1.frequency.setValueAtTime(620, t); f1.Q.value = 4.2;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass'; f2.frequency.setValueAtTime(1420, t); f2.Q.value = 5.0;

      const vg = ctx.createGain();
      vg.gain.setValueAtTime(0.0001, t);
      vg.gain.setTargetAtTime(0.24, t, 0.28);
      vg.gain.setTargetAtTime(0.0001, t + 1.65, 0.45);

      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      v1.connect(f1); v1.connect(f2);
      v2.connect(g2); g2.connect(f1); g2.connect(f2);
      f1.connect(vg); f2.connect(vg);
      vg.connect(panner);

      v1.start(t); v2.start(t); vib.start(t);
      v1.stop(t + 3.4); v2.stop(t + 3.4); vib.stop(t + 3.4);

      // Hollow ghostly draft swept beneath the lament
      if (this.noiseBuffer) {
        const w = ctx.createBufferSource();
        w.buffer = this.noiseBuffer; w.loop = true;
        const wf = ctx.createBiquadFilter();
        wf.type = 'bandpass';
        wf.frequency.setValueAtTime(920, t);
        wf.frequency.exponentialRampToValueAtTime(360, t + 2.6);
        wf.Q.value = 4.0;
        const wg = ctx.createGain();
        wg.gain.setValueAtTime(0.0001, t);
        wg.gain.setTargetAtTime(0.18, t, 0.32);
        wg.gain.setTargetAtTime(0.0001, t + 1.5, 0.48);
        w.connect(wf); wf.connect(wg); wg.connect(panner);
        w.start(t); w.stop(t + 3.4);
      }
    }

    // Heavy oak wood-on-wood coffin lid grinding open inside the church
    playCoffinScrape(worldPos) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const panner = this._makePanner(worldPos || { x: 0, y: 1.1, z: 0 }, 2.4, 28, 0.88);

      // Dry heavy timber-on-timber groaning resonance
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = 'sawtooth';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(114, t);
      o1.frequency.linearRampToValueAtTime(92, t + 0.55);
      o1.frequency.linearRampToValueAtTime(128, t + 1.05);
      o1.frequency.linearRampToValueAtTime(78, t + 1.55);

      o2.frequency.setValueAtTime(242, t);
      o2.frequency.linearRampToValueAtTime(190, t + 0.55);
      o2.frequency.linearRampToValueAtTime(268, t + 1.05);
      o2.frequency.linearRampToValueAtTime(164, t + 1.55);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, t);
      bp.Q.value = 3.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.setTargetAtTime(0.24, t, 0.08);
      g.gain.setTargetAtTime(0.11, t + 0.62, 0.08);
      g.gain.setTargetAtTime(0.27, t + 0.92, 0.07);
      g.gain.setTargetAtTime(0.0001, t + 1.48, 0.11);

      o1.connect(bp); o2.connect(bp);
      bp.connect(g); g.connect(panner);
      o1.start(t); o2.start(t);
      o1.stop(t + 1.9); o2.stop(t + 1.9);

      // Rough wood friction grain + dull oak thud as lid settles open
      if (this.noiseBuffer) {
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer; n.loop = true;
        const nf = ctx.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.setValueAtTime(680, t);
        nf.frequency.linearRampToValueAtTime(480, t + 1.5);
        nf.Q.value = 2.0;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.setTargetAtTime(0.25, t, 0.09);
        ng.gain.setTargetAtTime(0.0001, t + 1.45, 0.12);
        n.connect(nf); nf.connect(ng); ng.connect(panner);
        n.start(t); n.stop(t + 1.9);
      }
      this._tone(96, 36, 0.24, 'triangle', 0.36, 1.48, panner);
      this._noise(0.16, 360, 'lowpass', 0.28, 1.48, panner);
    }

    // Crisp dry chalk-on-wooden-floorboards scratch (Chalk Circle Vigil)
    playChalkDraw() {
      if (!this.ctx || !this.noiseBuffer || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;

      // 3 overlapping grainy dry chalk scrapes along timber grain
      for (let i = 0; i < 3; i++) {
        const st = t + i * 0.095;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.setValueAtTime(2850 + Math.random() * 650, st);
        bp1.Q.value = 4.6;

        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.setValueAtTime(4800 + Math.random() * 900, st);
        bp2.Q.value = 3.8;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, st);
        g.gain.setTargetAtTime(0.16, st, 0.012);
        g.gain.setTargetAtTime(0.0001, st + 0.065, 0.032);

        src.connect(bp1); src.connect(bp2);
        bp1.connect(g); bp2.connect(g);
        g.connect(this.master);
        src.start(st, Math.random() * 1.4);
        src.stop(st + 0.22);
      }
      // Subtle high dry-mineral squeak
      this._tone(2180 + Math.random() * 240, 2640, 0.14, 'sine', 0.032, 0.03);
    }

    // Distant lonely winter owl hoot or raspy crow caw echoing through the snowy pines
    playNightBird(worldPos) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const panner = this._makePanner(worldPos || { x: 14, y: 7, z: -18 }, 5.0, 58, 0.65);

      if (Math.random() < 0.55) {
        // Lonely winter owl: "Hoo... hoo-hoooo..."
        const hoot = (delay, fStart, fPeak, fEnd, dur, peak) => {
          const st = t + delay;
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(fStart, st);
          o.frequency.linearRampToValueAtTime(fPeak, st + dur * 0.28);
          o.frequency.linearRampToValueAtTime(fEnd, st + dur);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, st);
          g.gain.setTargetAtTime(peak, st, 0.04);
          g.gain.setTargetAtTime(0.0001, st + dur * 0.62, dur * 0.26);
          o.connect(g); g.connect(panner);
          o.start(st); o.stop(st + dur + 0.45);
        };
        hoot(0.0, 385, 420, 365, 0.26, 0.17);
        hoot(0.46, 370, 412, 336, 0.72, 0.21);
        this._noise(0.18, 820, 'bandpass', 0.035, 0.48, panner);
      } else {
        // Frozen winter crow: two raspy nasal caws
        for (let i = 0; i < 2; i++) {
          const st = t + i * 0.42;
          const o = ctx.createOscillator();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(670 - i * 35, st);
          o.frequency.linearRampToValueAtTime(485 - i * 30, st + 0.24);
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(1320, st);
          bp.Q.value = 3.2;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, st);
          g.gain.setTargetAtTime(0.16, st, 0.018);
          g.gain.setTargetAtTime(0.0001, st + 0.16, 0.048);
          o.connect(bp); bp.connect(g); g.connect(panner);
          o.start(st); o.stop(st + 0.38);
          this._noise(0.2, 1650, 'bandpass', 0.075, i * 0.42, panner);
        }
      }
    }

    // Aliases for Gogol director compatibility + Chernobyl/Pripyat Geiger-counter micro-crackle
    playChurchBell(worldPos, vol = 0.45) { this.playChurchBellToll(worldPos, vol); }
    playPannochkaWail(worldPos) { this.playPannochkaLament(worldPos); }
    playDoorSlam(worldPos) { this.playPorchKnocks(worldPos); }
    playRoosterCrow(worldPos) { this.playNightBird(worldPos); }
    playGeigerTick(intensity = 0.4) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const f = 3200 + Math.random() * 2800;
      const v = 0.032 + Math.min(1, intensity) * 0.068;
      this._tone(f, f * 0.45, 0.0045, 'square', v, 0);
      this._noise(0.004, 4200, 'highpass', v * 0.85, 0);
    }
  }

  window.ODNUSHKA_AUDIO = { ApartmentAudio: HouseHorrorAudio };
})();
