// ODNUSHKA // 29m² — Core Loop, First-Person Controller, Beer Survival, CRT TV Dialogue & 3 Horror Acts

(function () {
  'use strict';

  const EYE_H = 1.62;
  const WALK_SPEED = 2.65;

  // Interactive branching CRT Television conversations across all 3 horror acts!
  const TV_SCRIPTS = {
    act1: [
      {
        mode: 'broadcast',
        sub: 'VALERA... ARE YOU THERE?',
        speaker: 'RUBIN CRT // CHANNEL 04',
        text: '"Evening, Valera. Tough defeat on Prokhorovka. That cold dark lager from the Minsk tastes good, doesn\'t it?"',
        choices: [
          { label: '"Who the hell are you? This is Channel 4."', next: 1 },
          { label: '"Shut up, our scout threw the whole flank."', next: 1 },
          { label: '"Wait... how do you know I just opened the Minsk?"', next: 1 },
        ],
      },
      {
        mode: 'eyes',
        sub: 'I WATCH FROM THE SCREEN',
        speaker: 'RUBIN CRT // STATIC VOICE',
        text: '"Because I can see your wall carpet behind you, Valera. Twenty-nine square meters. No way out except the front door... and did you hear that?"',
        choices: [
          { label: '"Hear what? My upstairs neighbor with his drill?"', next: 2 },
          { label: '"I\'m not drunk enough for this nonsense."', next: 2 },
          { label: '"Stop staring at me."', next: 2 },
        ],
      },
      {
        mode: 'eyes',
        sub: 'DON\'T LET YOURSELF GO DRY',
        speaker: 'RUBIN CRT // STATIC VOICE',
        text: '"Stay hydrated with the dark lager, Valera. Sobriety kills faster than the hallway does. Now listen to the front door..."',
        choices: [
          { label: '[Step back from the TV]', finishAct: 1 },
        ],
      },
    ],
    act2: [
      {
        mode: 'camera',
        sub: 'REC // APT-29 // 01:47',
        speaker: 'RUBIN CRT // INTERNAL FEED',
        text: '"You heard the knocking, didn\'t you? You checked the dark hallway. Look at my screen, Valera. That camera isn\'t outside your front door."',
        choices: [
          { label: '"That\'s my sofa... who is standing behind it?!"', next: 1 },
          { label: '"Nice prank. I\'m flipping the breaker and going to bed."', next: 1 },
          { label: '"Why is there a jar with eyes in my Minsk fridge?"', next: 1 },
        ],
      },
      {
        mode: 'eyes',
        sub: 'IT HATES THE CEILING LIGHT',
        speaker: 'RUBIN CRT // STATIC VOICE',
        text: '"The Minsk restocked itself while you weren\'t looking. Drink one more cold beer, keep the hallway breaker switched ON when it trips... and come back to me at 03:14."',
        choices: [
          { label: '[Step back — brace for 03:14 AM]', finishAct: 2 },
        ],
      },
    ],
    act3: [
      {
        mode: 'red_alert',
        sub: '03:14 // FINAL BROADCAST',
        speaker: 'RUBIN CRT // SIGNAL OVERLOAD',
        red: true,
        text: '"The Minsk stopped humming, Valera. The whole panel block is asleep except us. One last choice before the static swallows the room: stay on the sofa forever with an endless cold fridge... or pull my plug out of the wall."',
        choices: [
          { label: '"UNPLUG THE RUBIN! I\'M GETTING OUT OF THIS LOOP!"', ending: 'escape' },
          { label: '"...Honestly? Endless cold beer and a warm sofa sounds fine."', ending: 'loop' },
        ],
      },
    ],
  };

  class OdnushkaGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.state = 'title'; // 'title' | 'playing' | 'dialogue' | 'paused' | 'ending'

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.scene = new THREE.Scene();
      this.envMap = window.ODNUSHKA_TEXTURES.createDarkApartmentEnvMap(this.renderer);
      this.scene.environment = this.envMap;
      this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.06, 45);

      this.audio = new window.ODNUSHKA_AUDIO.ApartmentAudio();
      this.postfx = new window.ODNUSHKA_POSTFX.HorrorPostFX(this.renderer);
      this.apt = new window.ODNUSHKA_APARTMENT.SkufApartment(this.scene, maxAniso);

      // First-person Beer Bottle Viewmodel Scene (rendered over depth clear!)
      this._buildBeerViewmodel();

      // Player state
      this.pos = new THREE.Vector3(-1.0, 0, 1.25);
      this.yaw = 0; // Facing North (-Z) straight toward CRT TV
      this.pitch = -0.05;
      this.keys = Object.create(null);
      this.pointerLocked = false;
      this.dragLooking = false;
      this.bobPhase = 0;
      this.stepTimer = 0;
      this.shakeMag = 0;

      // Survival & Horror Act progression
      this.beer = 76; // 0..100 (0 = death by terminal sobriety!)
      this.beersDrunk = 0;
      this.drinkAnimTimer = 0;
      this.act = 1; // 1 -> 2 -> 3
      this.actStage = 'get_beer_1'; // 'get_beer_1' | 'talk_tv_1' | 'act2_survive' | 'talk_tv_2' | 'act3_survive' | 'talk_tv_3'
      this.act2BeersTarget = 2;
      this.act3BeersTarget = 3;
      this.checkedPeephole = false;
      this.glimpsedStalker = false;

      // Horror FX & Stalker Timers
      this.glitchFlash = 0;
      this.blackoutFlash = 0;
      this.heartbeatTimer = 0;
      this.stalkerTripTimer = 0;
      this.stalkerCooldown = 0;
      this.horrorEventTimer = 0;

      // Dialogue state
      this.activeDialogue = null;
      this.activeNodeIdx = 0;
      this.currentTarget = null;
      this.whisperTimer = 0;

      this._cacheDom();
      this._bindEvents();

      this.clock = new THREE.Clock();
      this.elapsed = 0;
      this._loop();
    }

    _buildBeerViewmodel() {
      this.vmScene = new THREE.Scene();
      this.vmScene.environment = this.envMap;
      this.vmCamera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 5);
      this.vmScene.add(new THREE.HemisphereLight(0x9ab8d8, 0x20160c, 1.1));
      const dl = new THREE.DirectionalLight(0xffe0a8, 1.2);
      dl.position.set(1, 2, 1.5);
      this.vmScene.add(dl);

      this.heldBottle = this.apt._makeBeerBottleMesh();
      this.heldBottle.scale.setScalar(1.35);
      this.heldBottle.position.set(0.24, -0.45, -0.45);
      this.heldBottle.visible = false;
      this.vmScene.add(this.heldBottle);
    }

    _cacheDom() {
      this.el = {
        hud: document.getElementById('hud'),
        titleOverlay: document.getElementById('title-overlay'),
        pauseOverlay: document.getElementById('pause-overlay'),
        endingOverlay: document.getElementById('ending-overlay'),

        clockTime: document.getElementById('clock-time'),
        clockAct: document.getElementById('clock-act'),
        objective: document.getElementById('objective-box'),

        beerStatus: document.getElementById('beer-status'),
        beerFill: document.getElementById('beer-fill'),
        fridgeCount: document.getElementById('fridge-count'),
        powerStatus: document.getElementById('power-status'),

        reticle: document.getElementById('reticle'),
        prompt: document.getElementById('interact-prompt'),
        whisper: document.getElementById('whisper-box'),

        tvDialog: document.getElementById('tv-dialogue'),
        tvSpeaker: document.getElementById('tv-speaker'),
        tvLine: document.getElementById('tv-line'),
        tvChoices: document.getElementById('tv-choices'),

        endBadge: document.getElementById('ending-badge'),
        endTitle: document.getElementById('ending-title'),
        endText: document.getElementById('ending-text'),
        endStats: document.getElementById('ending-stats'),
      };
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._onResize());

      window.addEventListener('keydown', (e) => {
        const code = e.code;
        this.keys[code] = true;

        if (code === 'KeyM') {
          this.audio.setMuted(!this.audio.muted);
          this._whisper(this.audio.muted ? 'Audio muted.' : 'Audio restored.', false);
          return;
        }

        if (this.state === 'dialogue') {
          if (code === 'Digit1') this._pickDialogueChoice(0);
          else if (code === 'Digit2') this._pickDialogueChoice(1);
          else if (code === 'Digit3') this._pickDialogueChoice(2);
          return;
        }

        if (this.state === 'playing') {
          if (code === 'KeyE') {
            this._interact();
          } else if (code === 'KeyP') {
            this.pause();
          }
        } else if (this.state === 'paused' && (code === 'Escape' || code === 'KeyP')) {
          this.resume();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      window.addEventListener('blur', () => {
        this.keys = Object.create(null);
        this.dragLooking = false;
      });

      document.addEventListener('pointerlockchange', () => {
        const locked = document.pointerLockElement !== null;
        const was = this.pointerLocked;
        this.pointerLocked = locked;
        if (was && !locked && this.state === 'playing') {
          this.pause();
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (this.state !== 'playing') return;
        if (this.pointerLocked || this.dragLooking) {
          this.yaw -= (e.movementX || 0) * 0.0022;
          this.pitch -= (e.movementY || 0) * 0.0022;
          this.pitch = THREE.MathUtils.clamp(this.pitch, -1.25, 1.25);
        }
      });

      window.addEventListener('mousedown', (e) => {
        if (this.state !== 'playing') return;
        if (e.target && e.target.closest && e.target.closest('button, .overlay-panel, #tv-dialogue')) return;
        if (!this.pointerLocked) {
          this.requestLock();
          this.dragLooking = true;
        }
      });

      window.addEventListener('mouseup', () => {
        this.dragLooking = false;
      });

      document.getElementById('btn-start').addEventListener('click', () => this.startGame());
      document.getElementById('btn-resume').addEventListener('click', () => this.resume());
      document.getElementById('btn-restart-pause').addEventListener('click', () => this.startGame());
      document.getElementById('btn-replay').addEventListener('click', () => this.startGame());
    }

    requestLock() {
      const c = this.canvas;
      if (c && c.requestPointerLock) {
        try {
          const p = c.requestPointerLock();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
    }

    releaseLock() {
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
    }

    startGame() {
      this.audio.init(this.apt.fridgePos, this.apt.tvPos);
      this.state = 'playing';

      this.pos.set(-1.0, 0, 1.3);
      this.yaw = 0;
      this.pitch = -0.04;
      this.beer = 74;
      this.beersDrunk = 0;
      this.drinkAnimTimer = 0;
      this.act = 1;
      this.actStage = 'get_beer_1';
      this.checkedPeephole = false;
      this.glimpsedStalker = false;
      this.glitchFlash = 0;
      this.blackoutFlash = 0;
      this.shakeMag = 0;
      this.stalkerTripTimer = 0;
      this.stalkerCooldown = 0;

      // Reset apartment state
      this.apt.fridgeOpen = false;
      this.apt.setLights(true);
      this.apt.cursedJar.visible = false;
      this.apt.bathEyesVisible = false;
      this.apt.stalker.visible = false;
      this.apt.stalker.userData.active = false;
      this.apt.stalker.userData.stalking = false;
      this.apt.mysteriouslyRestockFridge(5);
      this.apt.crt.setMode('broadcast', 'CH-04 // LATE NIGHT');
      this.audio.setFridgeHum(0.085);
      this.audio.setTVStatic(0.045);

      this.el.titleOverlay.classList.add('hidden');
      this.el.pauseOverlay.classList.add('hidden');
      this.el.endingOverlay.classList.add('hidden');
      this.el.tvDialog.classList.remove('open', 'red');
      this.el.reticle.style.opacity = '1';
      this.el.hud.classList.add('visible');

      this._updateObjective();
      this._whisper('Mouth feels like dry plaster. Better grab a cold beer from the Minsk fridge in the kitchen.', false);
      this.requestLock();
    }

    pause() {
      if (this.state !== 'playing') return;
      this.state = 'paused';
      this.releaseLock();
      this.el.pauseOverlay.classList.remove('hidden');
    }

    resume() {
      if (this.state !== 'paused') return;
      this.state = 'playing';
      this.el.pauseOverlay.classList.add('hidden');
      this.requestLock();
    }

    _whisper(text, isHorror = false) {
      this.el.whisper.textContent = text;
      this.el.whisper.className = `show${isHorror ? ' horror' : ''}`;
      this.whisperTimer = 4.6;
    }

    _updateObjective() {
      if (this.act === 1) {
        this.el.clockTime.textContent = '23:14';
        this.el.clockAct.textContent = 'ACT I // LATE SHIFT';
        this.el.objective.textContent =
          this.actStage === 'get_beer_1'
            ? 'Walk through the kitchen doorway, open the Minsk-15 fridge [E], and drink a cold beer.'
            : 'The Rubin CRT television is calling your name. Walk up and talk to the TV [E].';
      } else if (this.act === 2) {
        this.el.clockTime.textContent = '01:47';
        this.el.clockAct.textContent = 'ACT II // THE KNOCKING';
        if (this.actStage === 'act2_survive') {
          this.el.objective.textContent =
            'The power popped out! Flip the hallway light switch [E], check the front door or grab another beer from the Minsk.';
        } else {
          this.el.objective.textContent =
            'The CRT screen switched to an interior camera. Talk to the TV [E].';
        }
      } else {
        this.el.clockTime.textContent = '03:14';
        this.el.clockAct.textContent = 'ACT III // INSIDE THE WALLS';
        if (this.actStage === 'act3_survive') {
          this.el.objective.textContent =
            'IT IS IN THE APARTMENT! Keep the hallway breaker ON [E], drink one last beer from the Minsk, then confront the TV!';
        } else {
          this.el.objective.textContent =
            'The Rubin CRT is overloading! Walk to the screaming TV [E] and make your final choice!';
        }
      }
    }

    // Ray/Proximity look detection so interacting with fridge, beer, TV, switch, and front door feels crisp
    _findLookTarget() {
      const eye = new THREE.Vector3(this.pos.x, EYE_H, this.pos.z);
      const fwd = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch)
      ).normalize();

      const candidates = [
        {
          id: 'beer',
          pos: new THREE.Vector3(2.86, 1.02, -1.95),
          maxDist: 2.05,
          enabled: this.apt.fridgeOpen && this.apt.getAvailableBeerCount() > 0,
          label: `[E] GRAB & DRINK COLD BEER (${this.apt.getAvailableBeerCount()} IN MINSK)`,
        },
        {
          id: 'fridge',
          pos: new THREE.Vector3(2.62, 1.15, -1.95),
          maxDist: 2.15,
          enabled: true,
          label: this.apt.fridgeOpen ? '[E] CLOSE MINSK-15 FRIDGE' : '[E] OPEN MINSK-15 FRIDGE',
        },
        {
          id: 'tv',
          pos: new THREE.Vector3(-1.0, 1.18, -2.12),
          maxDist: 2.35,
          enabled: true,
          label:
            this.actStage.startsWith('talk_tv')
              ? '[E] TALK TO RUBIN CRT TV'
              : '[E] LISTEN TO THE TV',
        },
        {
          id: 'switch',
          pos: this.apt.switchPos.clone(),
          maxDist: 1.9,
          enabled: true,
          label: this.apt.lightsOn ? '[E] TURN OFF APARTMENT LIGHTS' : '[E] FLIP BREAKER — RESTORE LIGHTS',
        },
        {
          id: 'front_door',
          pos: new THREE.Vector3(2.25, 1.45, 2.68),
          maxDist: 1.95,
          enabled: true,
          label: '[E] LOOK THROUGH PEEPHOLE',
        },
      ];

      let best = null;
      let bestScore = -Infinity;
      for (const c of candidates) {
        if (!c.enabled) continue;
        const diff = new THREE.Vector3().subVectors(c.pos, eye);
        const dist = diff.length();
        if (dist > c.maxDist) continue;
        const dot = diff.divideScalar(dist).dot(fwd);
        if (dot < 0.72) continue;
        // Prioritize grabbing beer when fridge is open and looking directly into shelves
        const bias = c.id === 'beer' ? 0.25 : 0;
        const score = dot - dist * 0.12 + bias;
        if (score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
      return best;
    }

    _interact() {
      const t = this.currentTarget;
      if (!t) return;

      if (t.id === 'fridge') {
        this.apt.fridgeOpen = !this.apt.fridgeOpen;
        this.audio.playFridgeDoor(this.apt.fridgeOpen);
        if (this.apt.fridgeOpen && this.apt.getAvailableBeerCount() === 0) {
          this._whisper('Empty racks... just frost and a buzzing bulb.', true);
        } else if (this.apt.fridgeOpen && this.act >= 2 && this.apt.cursedJar.visible) {
          this._whisper('...When did I buy a pickled jar that blinks?', true);
        }
      } else if (t.id === 'beer') {
        if (this.drinkAnimTimer > 0) return;
        if (this.apt.takeBeerFromFridge()) {
          this.beersDrunk++;
          this.beer = Math.min(100, this.beer + 48);
          this.drinkAnimTimer = 1.05;
          this.heldBottle.visible = true;
          this.audio.playDrinkBeer();

          if (this.act === 1 && this.actStage === 'get_beer_1') {
            this.actStage = 'talk_tv_1';
            this.apt.crt.setMode('broadcast', 'VALERA... COME TALK TO ME');
            this.audio.playTVVoice(0.1);
            this.glitchFlash = 0.4;
            this._whisper('Ahh, crisp dark lager. Wait — did the TV just say my name?!', false);
            this._updateObjective();
          } else if (this.act === 2 && this.actStage === 'act2_survive') {
            // Glimpse the Static Stalker standing silently in the dark corridor right as you drink!
            if (!this.glimpsedStalker) {
              this.glimpsedStalker = true;
              this._triggerAct2StalkerGlimpse();
            }
            if (this.beersDrunk >= this.act2BeersTarget) {
              this.actStage = 'talk_tv_2';
              this.apt.crt.setMode('camera', 'LOOK AT MY SCREEN, VALERA');
              this.audio.playTVVoice(0.65);
              this._whisper('The TV just switched to a green security feed... of MY living room.', true);
              this._updateObjective();
            } else {
              this._whisper('Cold lager steadies my shaking hands.', false);
            }
          } else if (this.act === 3 && this.actStage === 'act3_survive') {
            if (this.beersDrunk >= this.act3BeersTarget) {
              this.actStage = 'talk_tv_3';
              this.apt.crt.setMode('red_alert', 'FINAL CHOICE // TALK TO ME');
              this.audio.playHorrorSting(false);
              this._whisper('Last cold bottle down. Time to finish this with the Rubin TV!', true);
              this._updateObjective();
            }
          } else {
            this._whisper('Cold lager hits the spot. Heartbeat slowing down.', false);
          }
        }
      } else if (t.id === 'tv') {
        if (this.actStage === 'talk_tv_1') {
          this._openDialogue('act1');
        } else if (this.actStage === 'talk_tv_2') {
          this._openDialogue('act2');
        } else if (this.actStage === 'talk_tv_3') {
          this._openDialogue('act3');
        } else if (this.actStage === 'get_beer_1') {
          this.audio.playTVVoice(0);
          this._whisper('Just late-night static. Grab a beer from the Minsk fridge first.', false);
        } else {
          this.audio.playTVVoice(0.5);
          this._whisper('The CRT hisses quietly: "Not yet, Valera... check the fridge first."', true);
        }
      } else if (t.id === 'switch') {
        const nextOn = !this.apt.lightsOn;
        this.apt.setLights(nextOn);
        this.audio.playLightSwitch(false);
        if (nextOn && this.apt.stalker.userData.stalking) {
          // Restoring apartment lights drives the Static Stalker back into the dark!
          this.apt.stalker.visible = false;
          this.apt.stalker.userData.stalking = false;
          this.stalkerCooldown = 9.5;
          this.glitchFlash = 0.65;
          this.audio.playHorrorSting(false);
          this._whisper('The ceiling bulb flared on — the shadow recoiled and vanished!', false);
        }
      } else if (t.id === 'front_door') {
        this.checkedPeephole = true;
        if (this.act === 1) {
          this._whisper('Empty stairwell. Flickering bulb on floor 4. Smells like cabbage.', false);
        } else if (this.act === 2) {
          this.glitchFlash = 0.75;
          this.audio.playHorrorSting(false);
          this._whisper('Nothing in the stairwell... because the knocking came from INSIDE the hallway.', true);
          this.apt.bathEyesVisible = true;
        } else {
          this.apt.doorRattleTimer = 0.8;
          this.audio.playDoorKnocks(this.apt.frontDoorPos);
          this._whisper('Deadbolt won\'t budge while the Rubin TV is still plugged in!', true);
        }
      }
    }

    _openDialogue(scriptKey) {
      this.state = 'dialogue';
      this.releaseLock();
      this.el.prompt.classList.remove('show');
      this.el.reticle.style.opacity = '0';
      this.activeDialogue = TV_SCRIPTS[scriptKey];
      this.activeNodeIdx = 0;
      this.el.tvDialog.classList.add('open');
      this._renderDialogueNode();
    }

    _renderDialogueNode() {
      const node = this.activeDialogue[this.activeNodeIdx];
      this.apt.crt.setMode(node.mode, node.sub);
      this.audio.playTVVoice(this.act * 0.35);
      this.glitchFlash = Math.max(this.glitchFlash, 0.25 + this.act * 0.14);

      this.el.tvDialog.classList.toggle('red', !!node.red);
      this.el.tvSpeaker.textContent = node.speaker;
      this.el.tvLine.textContent = node.text;
      this.el.tvChoices.innerHTML = '';

      node.choices.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.className = 'tv-choice-btn';
        btn.innerHTML = `<span class="key">[${idx + 1}]</span> ${ch.label}`;
        btn.addEventListener('click', () => this._pickDialogueChoice(idx));
        this.el.tvChoices.appendChild(btn);
      });
    }

    _pickDialogueChoice(idx) {
      if (!this.activeDialogue) return;
      const node = this.activeDialogue[this.activeNodeIdx];
      const ch = node.choices[idx];
      if (!ch) return;

      if (ch.ending) {
        this.el.tvDialog.classList.remove('open', 'red');
        this._triggerEnding(ch.ending);
        return;
      }

      if (ch.finishAct === 1) {
        this.el.tvDialog.classList.remove('open', 'red');
        this.el.reticle.style.opacity = '1';
        this.state = 'playing';
        this._beginAct2();
        this.requestLock();
        return;
      }

      if (ch.finishAct === 2) {
        this.el.tvDialog.classList.remove('open', 'red');
        this.el.reticle.style.opacity = '1';
        this.state = 'playing';
        this._beginAct3();
        this.requestLock();
        return;
      }

      if (ch.next !== undefined) {
        this.activeNodeIdx = ch.next;
        this._renderDialogueNode();
      }
    }

    _beginAct2() {
      this.act = 2;
      this.actStage = 'act2_survive';
      this.act2BeersTarget = this.beersDrunk + 1;
      this.apt.cursedJar.visible = true;
      this.apt.bathEyesVisible = true;
      if (this.apt.getAvailableBeerCount() < 2) {
        this.apt.mysteriouslyRestockFridge(4);
      }

      // Immediate visceral horror sequence: Slow Heavy Front Door Knocks + Power Pop Blackout + Upstairs Drill!
      this.apt.doorRattleTimer = 1.9;
      this.audio.playDoorKnocks(this.apt.frontDoorPos);
      this.glitchFlash = 0.7;
      this._whisper('...Who knocks on a fourth-floor door at 01:47 AM?!', true);

      setTimeout(() => {
        if (this.state === 'ending') return;
        this.apt.setLights(false);
        this.audio.playLightSwitch(true);
        this.blackoutFlash = 0.75;
        this.shakeMag = 0.16;
      }, 950);

      setTimeout(() => {
        if (this.state === 'ending') return;
        this.audio.playUpstairsDrill();
        this.shakeMag = 0.22;
        this._whisper('Even the upstairs neighbor started his rotary hammer drill at 2 AM...', true);
      }, 2800);

      this._updateObjective();
    }

    _triggerAct2StalkerGlimpse() {
      // Place Static Stalker ominously in the archway/hallway for 1.9 seconds, then vanish!
      this.apt.stalker.position.set(2.15, 0, 1.55);
      this.apt.stalker.lookAt(this.pos.x, 0, this.pos.z);
      this.apt.stalker.visible = true;
      this.glitchFlash = 0.9;
      this.audio.playHorrorSting(true);
      this._whisper('WHAT THE HELL IS STANDING IN MY HALLWAY?!', true);

      setTimeout(() => {
        if (this.act === 2) {
          this.apt.stalker.visible = false;
          this.glitchFlash = 0.55;
        }
      }, 1900);
    }

    _beginAct3() {
      this.act = 3;
      this.actStage = 'act3_survive';
      this.act3BeersTarget = this.beersDrunk + 1;
      // Terrifying silence: the Minsk-15 fridge compressor abruptly stops humming!
      this.audio.setFridgeHum(0.0);
      this.audio.setTVStatic(0.11);
      this.apt.crt.setMode('red_alert', 'IT IS IN THE ROOM');
      if (this.apt.getAvailableBeerCount() < 2) {
        this.apt.mysteriouslyRestockFridge(3);
      }

      // Trip the breaker and unleash The Static Stalker!
      this.apt.setLights(false);
      this.audio.playLightSwitch(true);
      this.audio.playHorrorSting(true);
      this.glitchFlash = 1.0;
      this.stalkerCooldown = 2.0;
      this.stalkerTripTimer = 11.0;

      this._whisper('The Minsk fridge stopped humming. Complete silence... Flip the hallway breaker!', true);
      this._updateObjective();
    }

    _triggerEnding(kind) {
      this.state = 'ending';
      this.releaseLock();
      this.apt.stalker.visible = false;
      this.heldBottle.visible = false;

      if (kind === 'escape') {
        this.apt.crt.setMode('off', '');
        this.apt.setLights(true);
        this.audio.setTVStatic(0);
        this.audio.playLightSwitch(true);
        this.el.endBadge.textContent = 'ENDING B // TRUE ESCAPE';
        this.el.endBadge.className = 'good';
        this.el.endTitle.textContent = 'UNPLUGGED AT DAWN';
        this.el.endText.textContent =
          'You yank the frayed power cord straight out of the Soviet wall socket. The Rubin tube dies with a shrinking white pinpoint, the shadow in the hallway collapses into dust, and cold grey dawn breaks over the courtyard. The Minsk-15 rattles peacefully back to life.';
      } else if (kind === 'loop') {
        this.apt.crt.setMode('broadcast', 'WELCOME BACK, VALERA');
        this.audio.playDrinkBeer();
        this.el.endBadge.textContent = 'ENDING A // THE SKUF LOOP';
        this.el.endBadge.className = 'good';
        this.el.endTitle.textContent = 'ONE MORE COLD ONE';
        this.el.endText.textContent =
          'You sink back into the sagging fold-out sofa beneath grandmother\'s wall carpet. The digital clock rolls quietly back to 23:14. Prokhorovka loads again. The Minsk-15 is always full, the pelmeni never get cold, and Channel 4 never ends.';
      } else if (kind === 'sobriety') {
        this.audio.playHorrorSting(true);
        this.el.endBadge.textContent = 'ENDING C // BAD END';
        this.el.endBadge.className = '';
        this.el.endTitle.textContent = 'TERMINAL SOBRIETY';
        this.el.endText.textContent =
          'Your hands went rigid and your mouth turned to dry plaster before you could reach the Minsk-15. As you hit the scuffed parquet floor, the Rubin CRT softly laughs in monochrome static.';
      } else {
        this.audio.playHorrorSting(true);
        this.glitchFlash = 1.0;
        this.el.endBadge.textContent = 'ENDING D // TAKEN';
        this.el.endBadge.className = '';
        this.el.endTitle.textContent = 'BROADCAST FROM INSIDE';
        this.el.endText.textContent =
          'The lights stayed dark too long. Long cold fingers closed over your shoulders from behind the sofa. Tomorrow night at 23:14, someone else will see your face staring out from Channel 4.';
      }

      this.el.endStats.textContent = `COLD BEERS CONSUMED: ${this.beersDrunk}  •  REACHED ACT ${this.act}`;
      this.el.endingOverlay.classList.remove('hidden');
    }

    _updateStalker(dt) {
      if (this.act < 3 || this.state !== 'playing') return;

      // Periodically trip apartment breaker in Act 3 to keep horror pressure intense!
      if (this.apt.lightsOn) {
        this.stalkerTripTimer -= dt;
        if (this.stalkerTripTimer <= 0) {
          this.stalkerTripTimer = 12.5;
          this.apt.setLights(false);
          this.audio.playLightSwitch(true);
          this.glitchFlash = 0.7;
          this._whisper('The breaker popped again! Get to the hallway switch!', true);
        }
        return;
      }

      // Lights are OFF in Act 3 -> The Static Stalker hunts!
      if (!this.apt.stalker.userData.stalking) {
        this.stalkerCooldown -= dt;
        if (this.stalkerCooldown <= 0) {
          // Spawn Stalker at opposite side of apartment from player so it's always fair & dodgeable!
          const spawnPos = this.pos.x > 0.4 ? new THREE.Vector3(-2.3, 0, 1.5) : new THREE.Vector3(2.3, 0, 2.0);
          this.apt.stalker.position.copy(spawnPos);
          this.apt.stalker.visible = true;
          this.apt.stalker.userData.stalking = true;
          this.audio.playHorrorSting(true);
          this.glitchFlash = 0.85;
          this._whisper('IT\'S MOVING IN THE DARK! FLIP THE LIGHT SWITCH!', true);
        }
        return;
      }

      // Stalker glides slowly toward the player (slower if you're looking straight at it!)
      const sPos = this.apt.stalker.position;
      const toPlayer = new THREE.Vector3(this.pos.x - sPos.x, 0, this.pos.z - sPos.z);
      const dist = toPlayer.length();
      this.apt.stalker.lookAt(this.pos.x, 0, this.pos.z);

      // Check if player is staring straight at Stalker (Weeping-Angel slow-down gives thrilling counterplay!)
      const pFwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const dirToStalker = new THREE.Vector3(sPos.x - this.pos.x, 0, sPos.z - this.pos.z).normalize();
      const staring = pFwd.dot(dirToStalker) > 0.72;

      const spd = staring ? 0.42 : 1.38;
      if (dist > 0.05) {
        toPlayer.divideScalar(dist);
        sPos.x += toPlayer.x * spd * dt;
        sPos.z += toPlayer.z * spd * dt;
      }

      if (dist < 2.2) {
        this.glitchFlash = Math.max(this.glitchFlash, (1 - dist / 2.2) * 0.75);
      }

      if (dist < 0.82) {
        this._triggerEnding('caught');
      }
    }

    _updateMovement(dt) {
      let f = 0, r = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) f += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) f -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) r += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) r -= 1;

      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      let dx = fwdX * f + rightX * r;
      let dz = fwdZ * f + rightZ * r;
      const len = Math.hypot(dx, dz);
      if (len > 0.01) {
        dx /= len;
        dz /= len;
        const speedMult = this.beer < 22 ? 0.76 : 1.0;
        this.pos.x += dx * WALK_SPEED * speedMult * dt;
        this.pos.z += dz * WALK_SPEED * speedMult * dt;
        this.apt.resolvePlayerCollision(this.pos, 0.34);

        this.bobPhase += dt * 9.5;
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          this.stepTimer = 0.44;
          this.audio.playFootstep(this.pos.x < 1.15);
        }
      }

      // Close bathroom peering eyes if player walks right up to them
      if (this.apt.bathEyesVisible && this.pos.distanceTo(new THREE.Vector3(3.2, 0, 1.6)) < 1.35) {
        this.apt.bathEyesVisible = false;
        this.audio.playLightSwitch(false);
        this.glitchFlash = 0.55;
        this._whisper('The bathroom door clicked shut right before I reached it...', true);
      }

      const bobY = len > 0.01 ? Math.sin(this.bobPhase) * 0.036 : 0;
      const tremor = this.beer < 28 ? (1 - this.beer / 28) * 0.014 : 0;
      const shX = (Math.random() - 0.5) * (this.shakeMag * 0.14 + tremor);
      const shY = (Math.random() - 0.5) * (this.shakeMag * 0.14 + tremor);

      this.camera.position.set(this.pos.x + shX, EYE_H + bobY + shY, this.pos.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;
    }

    _updateBeerAndHUD(dt) {
      // Blood-Beer survival drain! Drains steadily so you MUST keep returning to the Minsk fridge!
      const drainRate = this.act === 1 ? 2.6 : this.act === 2 ? 3.2 : 3.8;
      this.beer = Math.max(0, this.beer - drainRate * dt);

      if (this.beer <= 0) {
        this._triggerEnding('sobriety');
        return;
      }

      // Heartbeat pulse when critically thirsty or stalker active
      const panic = this.beer < 35 ? (35 - this.beer) / 35 : 0;
      if (panic > 0.1 || this.apt.stalker.userData.stalking) {
        this.heartbeatTimer -= dt;
        if (this.heartbeatTimer <= 0) {
          this.heartbeatTimer = Math.max(0.45, 1.05 - panic * 0.55);
          this.audio.playHeartbeat(Math.max(panic, this.apt.stalker.userData.stalking ? 0.65 : 0));
        }
      }

      // Animate held 3D beer bottle tilting up to drink!
      if (this.drinkAnimTimer > 0) {
        this.drinkAnimTimer -= dt;
        const p = 1 - Math.max(0, this.drinkAnimTimer / 1.05);
        const lift = Math.sin(p * Math.PI);
        this.heldBottle.position.set(0.24 - lift * 0.12, -0.44 + lift * 0.25, -0.46 + lift * 0.06);
        this.heldBottle.rotation.x = lift * 0.92;
        this.heldBottle.rotation.z = lift * 0.35;
        if (this.drinkAnimTimer <= 0) this.heldBottle.visible = false;
      }

      // Update HUD
      const pct = Math.ceil(this.beer);
      this.el.beerStatus.textContent = pct < 28 ? `${pct}% — DRYING OUT!` : `${pct}%`;
      this.el.beerStatus.classList.toggle('critical', pct < 28);
      this.el.beerFill.style.width = `${pct}%`;
      this.el.beerFill.classList.toggle('critical', pct < 28);
      this.el.fridgeCount.textContent = `MINSK STOCK: ${this.apt.getAvailableBeerCount()} BEERS`;
      this.el.powerStatus.textContent = this.apt.lightsOn ? 'POWER: ON' : 'POWER: OUT!';
      this.el.powerStatus.style.color = this.apt.lightsOn ? '#8b877d' : '#ff4545';

      // Look-at interaction target
      this.currentTarget = this._findLookTarget();
      if (this.currentTarget) {
        this.el.reticle.classList.add('hover');
        this.el.prompt.textContent = this.currentTarget.label;
        this.el.prompt.classList.add('show');
      } else {
        this.el.reticle.classList.remove('hover');
        this.el.prompt.classList.remove('show');
      }

      if (this.whisperTimer > 0) {
        this.whisperTimer -= dt;
        if (this.whisperTimer <= 0) this.el.whisper.classList.remove('show');
      }
    }

    _onResize() {
      const w = window.innerWidth, h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.vmCamera.aspect = w / h;
      this.vmCamera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.postfx.resize(w, h);
    }

    _loop() {
      requestAnimationFrame(() => this._loop());
      const dt = Math.min(0.05, this.clock.getDelta());
      this.elapsed += dt;

      this.glitchFlash = Math.max(0, this.glitchFlash - dt * 1.9);
      this.blackoutFlash = Math.max(0, this.blackoutFlash - dt * 2.4);
      this.shakeMag = Math.max(0, this.shakeMag - dt * 1.6);

      const horrorLevel = (this.act - 1) * 0.5;

      if (this.state === 'title') {
        // Atmospheric slow pan inside Valera's glowing 29m² apartment facing the CRT TV & fridge doorway
        this.apt.update(dt, this.elapsed, 0.15);
        this.camera.position.set(-0.6 + Math.sin(this.elapsed * 0.28) * 0.45, 1.48, 1.6);
        this.camera.lookAt(-0.4, 1.15, -2.2);
        this.postfx.render(this.scene, this.camera, null, null, {
          time: this.elapsed,
          panic: 0,
          glitch: 0.04,
          horrorTint: 0.15,
          blackout: 0,
        });
        return;
      }

      if (this.state === 'playing') {
        this._updateMovement(dt);
        this._updateStalker(dt);
        this._updateBeerAndHUD(dt);
        this.audio.updateListener(this.camera);
      } else if (this.state === 'dialogue') {
        // Gently focus camera onto the glowing CRT television screen while conversing!
        this.camera.position.lerp(new THREE.Vector3(-1.0, 1.32, -0.95), Math.min(1, dt * 6));
        this.camera.lookAt(-1.0, 1.18, -2.12);
      }

      this.apt.update(dt, this.elapsed, horrorLevel);

      const panic = this.state === 'playing' && this.beer < 35 ? (35 - this.beer) / 35 : 0;
      this.postfx.render(
        this.scene,
        this.camera,
        this.heldBottle.visible ? this.vmScene : null,
        this.vmCamera,
        {
          time: this.elapsed,
          panic,
          glitch: this.glitchFlash,
          horrorTint: horrorLevel,
          blackout: this.blackoutFlash,
        }
      );
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.ODNUSHKA_GAME = new OdnushkaGame();
  });
})();
