// ODNUSHKA // MIDWEST 1924 — Main Loop, Flashlight, 3-Floor Controller, Beer Survival & TV Dialogue

(function () {
  'use strict';

  const EYE_H = 1.62;
  const CROUCH_EYE_H = 1.02;
  const WALK_SPEED = 2.85;
  const SPRINT_SPEED = 4.25;
  const CROUCH_SPEED = 1.55;

  class MidwestHorrorGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.state = 'title'; // 'title' | 'playing' | 'dialogue' | 'paused' | 'ending'

      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.0));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.scene = new THREE.Scene();
      this.envMap = window.ODNUSHKA_TEXTURES.createDarkHouseEnvMap(this.renderer);
      this.scene.environment = this.envMap;
      this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.06, 130);
      this.camera.rotation.order = 'YXZ';

      this.audio = new window.ODNUSHKA_AUDIO.ApartmentAudio();
      this.soundtrack = window.ODNUSHKA_SOUNDTRACK ? new window.ODNUSHKA_SOUNDTRACK.HorrorSoundtrack() : null;
      this.postfx = new window.ODNUSHKA_POSTFX.HorrorPostFX(this.renderer);
      this.house = new window.ODNUSHKA_HOUSE.MidwestHouse(this.scene, maxAniso);
      this.puzzles = new window.ODNUSHKA_PUZZLE_STATE.PuzzleState();
      this.modals = new window.ODNUSHKA_PUZZLE_MODALS.PuzzleModals(this);
      this.pCtrl = new window.ODNUSHKA_PUZZLE_CTRL.PuzzleController(this);
      this.horror = new window.ODNUSHKA_HORROR.HorrorDirector(this);
      this.gogol = window.ODNUSHKA_GOGOL_MONSTERS ? new window.ODNUSHKA_GOGOL_MONSTERS.GogolMonsters(this) : null;

      this._initFlashlightAndBottle();
      this.aaaFX = window.ODNUSHKA_AAA_FX ? new window.ODNUSHKA_AAA_FX.AAAVisualFX(this) : null;

      // Player state (starts in West Parlor facing the Zenith CRT TV!)
      this.pos = new THREE.Vector3(-2.1, 0, 1.1);
      this.yaw = 0.24;
      this.pitch = -0.04;
      this.eyeHeight = EYE_H;
      this.stamina = 100;
      this.staminaExhausted = false;
      this.isSprinting = false;
      this.isCrouching = false;
      this.crouchToggled = false;
      this.lastShownChapter = 0;
      this.floorZone = 'ground';
      this.surface = 'carpet';
      this.keys = Object.create(null);
      this.pointerLocked = false;
      this.dragLooking = false;
      this.bobPhase = 0;
      this.stepTimer = 0;
      this.shakeMag = 0;
      this.autoSaveTimer = 15;

      // Survival & Chapter state
      this.beer = 88;
      this.beersDrunk = 0;
      this.drinkAnimTimer = 0;
      this.act = 1;
      this.flashlightOn = false;
      this.flashlightFlicker = 0;
      this.glitchFlash = 0;
      this.blackoutFlash = 0;
      this.heartbeatTimer = 0;
      this.geigerTimer = 0.8;
      this.radiationMode = 1; // 1 = normal Chernobyl radiation film, 2 = heavy, 0 = subtle off

      this.activeDialogue = null;
      this.activeNodeIdx = 0;
      this.currentTarget = null;
      this.whisperTimer = 0;

      this._cacheDom();
      this._bindEvents();
      this.aaaUI = window.ODNUSHKA_AAA_UI ? new window.ODNUSHKA_AAA_UI.AAACinematicUI(this) : null;
      this._refreshContinueBtn();
      this.clock = new THREE.Clock();
      this.elapsed = 0;
      this._loop();
    }

    _initFlashlightAndBottle() {
      // Real-time shadow-casting handheld flashlight beam cutting through basement & attic darkness!
      this.flashlight = new THREE.SpotLight(0xfff0d4, 9.6, 20.0, Math.PI * 0.22, 0.72, 1.55);
      this.flashlight.castShadow = true;
      this.flashlight.shadow.mapSize.set(2048, 2048);
      this.flashlight.shadow.camera.near = 0.18;
      this.flashlight.shadow.camera.far = 20;
      this.flashlight.shadow.bias = -0.0004;
      this.flashlight.shadow.normalBias = 0.025;
      this.flashlightTarget = new THREE.Object3D();
      this.scene.add(this.flashlight, this.flashlightTarget);
      this.flashlight.target = this.flashlightTarget;

      // First-person glossy lathe-turned beer bottle viewmodel
      this.vmScene = new THREE.Scene();
      this.vmScene.environment = this.envMap;
      this.vmCamera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 5);
      this.vmScene.add(new THREE.HemisphereLight(0x9ab8d8, 0x20160c, 1.1));
      const dl = new THREE.DirectionalLight(0xffe0a8, 1.2);
      dl.position.set(1, 2, 1.5); this.vmScene.add(dl);
      this.heldBottle = this.house.makeBeerBottleMesh();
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
        locationTag: document.getElementById('location-tag'),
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
        const c = e.code; this.keys[c] = true;
        if (c === 'Tab') e.preventDefault();
        if (c === 'KeyM' && this.state !== 'modal') { this.audio.setMuted(!this.audio.muted); this.whisper(this.audio.muted ? 'Audio muted.' : 'Audio restored.', false); return; }
        if (this.state === 'modal') {
          if (c === 'Escape' || c === 'KeyI' || c === 'KeyJ' || c === 'KeyB' || c === 'Tab') this.modals.close();
          return;
        }
        if (this.state === 'dialogue') {
          if (c === 'Digit1') this._pickDialogueChoice(0);
          else if (c === 'Digit2') this._pickDialogueChoice(1);
          else if (c === 'Digit3') this._pickDialogueChoice(2);
          return;
        }
        if (this.state === 'playing') {
          if (c === 'KeyE') this._interact();
          else if (c === 'KeyF') this._toggleFlashlight();
          else if (c === 'KeyC') { this.crouchToggled = !this.crouchToggled; }
          else if (c === 'KeyB') this.modals.openJournal('map');
          else if (c === 'KeyG') {
            this.radiationMode = (this.radiationMode + 1) % 3;
            if (this.aaaUI) { this.aaaUI.settings.radiationMode = this.radiationMode; this.aaaUI._saveSettings(); this.aaaUI._syncSettingsUI(); }
            const lbl = this.radiationMode === 2 ? 'HEAVY' : this.radiationMode === 1 ? 'NORMAL' : 'OFF';
            this.whisper(`Radiation film noise filter: ${lbl}`, false);
          }
          else if (c === 'KeyI' || c === 'Tab') this.modals.openJournal('inv');
          else if (c === 'KeyJ') this.modals.openJournal('clues');
          else if (c === 'KeyP') this.pause();
        } else if (this.state === 'paused' && (c === 'Escape' || c === 'KeyP')) this.resume();
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
      window.addEventListener('blur', () => { this.keys = Object.create(null); this.dragLooking = false; });
      document.addEventListener('pointerlockchange', () => {
        const l = document.pointerLockElement !== null;
        if (this.pointerLocked && !l && this.state === 'playing') this.pause();
        this.pointerLocked = l;
      });
      window.addEventListener('mousemove', (e) => {
        if (this.state !== 'playing' || (!this.pointerLocked && !this.dragLooking)) return;
        const sens = (this.aaaUI ? this.aaaUI.settings.sensitivity : 1.0) * 0.0022;
        const inv = (this.aaaUI && this.aaaUI.settings.invertY) ? -1 : 1;
        this.yaw -= (e.movementX || 0) * sens;
        this.pitch = THREE.MathUtils.clamp(this.pitch - (e.movementY || 0) * sens * inv, -1.25, 1.25);
      });
      window.addEventListener('mousedown', (e) => {
        if (this.state !== 'playing') return;
        if (e.target && e.target.closest && e.target.closest('button, .overlay-panel, #tv-dialogue')) return;
        if (e.button === 2) { this._toggleFlashlight(); return; }
        if (!this.pointerLocked) { this.requestLock(); this.dragLooking = true; }
      });
      window.addEventListener('mouseup', () => { this.dragLooking = false; });
      window.addEventListener('contextmenu', (e) => { if (this.state === 'playing') e.preventDefault(); });

      document.getElementById('btn-start').addEventListener('click', () => this.startGame(false));
      const contBtn = document.getElementById('btn-continue');
      if (contBtn) contBtn.addEventListener('click', () => this.startGame(true));
      document.getElementById('btn-resume').addEventListener('click', () => this.resume());
      document.getElementById('btn-restart-pause').addEventListener('click', () => this.startGame(false));
      document.getElementById('btn-replay').addEventListener('click', () => this.startGame(false));
    }

    _refreshContinueBtn() {
      const btn = document.getElementById('btn-continue');
      if (!btn) return;
      const saved = this.puzzles.peekSave();
      if (saved && saved.chapter) {
        btn.style.display = 'block';
        btn.textContent = `CONTINUE NIGHT (CHAPTER ${saved.chapter} • ${this.puzzles.formatPlayTime(saved.playTimeSec || 0)})`;
      } else {
        btn.style.display = 'none';
      }
    }

    _toggleFlashlight() {
      this.flashlightOn = !this.flashlightOn;
      this.audio.playFlashlightClick();
    }

    requestLock() {
      if (this.canvas.requestPointerLock) {
        try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
      }
    }
    releaseLock() {
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
    }

    startGame(loadSave = false) {
      this.audio.init({
        fridgePos: this.house.fridgePos, tvPos: this.house.tvPos,
        furnacePos: this.house.furnacePos, radioPos: this.house.radioPos,
      });
      if (this.soundtrack && this.audio.ctx && this.audio.master) {
        this.soundtrack.init(this.audio.ctx, this.audio.master);
      }
      if (loadSave && this.puzzles.load()) {
        // Restored saved chapter, inventory, docs, locks, and position!
      } else {
        this.puzzles.clearSave();
        this.puzzles.reset();
      }
      const st = this.puzzles;
      this.state = 'playing';
      if (st.savedPos) this.pos.set(st.savedPos.x, st.savedPos.y, st.savedPos.z);
      else this.pos.set(-2.1, 0, 1.1);
      this.yaw = st.savedYaw || 0.24; this.pitch = -0.04;
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
      this.beer = st.savedBeer || 88; this.beersDrunk = st.savedBeersDrunk || 0; this.drinkAnimTimer = 0;
      this.act = st.chapter;
      this.stamina = 100; this.staminaExhausted = false; this.isSprinting = false;
      this.isCrouching = false; this.crouchToggled = false; this.eyeHeight = EYE_H;
      this.lastShownChapter = 0;
      this.flashlightOn = false; this.flashlightFlicker = 0;
      if (this.aaaUI) this.aaaUI.applySettings();
      this.glitchFlash = 0; this.blackoutFlash = 0; this.shakeMag = 0;
      this.horror.reset();
      if (this.gogol) this.gogol.reset();
      this.horror.huntActive = !!(st.flags.safeUnlocked && !st.flags.dockSignaled);

      const powerOn = !st.flags.blackoutTriggered || st.flags.breakerSolved;
      this.house.fridgeOpen = false; this.house.frontDoorOpen = false; this.house.setLights(powerOn);
      this.house.cursedJar.visible = st.chapter >= 2;
      this.house.porchShadowVisible = st.chapter === 2 && !st.flags.breakerSolved;
      this.house.radioActive = st.chapter >= 4 && !st.flags.dockSignaled;
      this.house.stalker.visible = false; this.house.stalker.userData.stalking = false;
      this.house.mysteriouslyRestockFridge(5);
      this.house.syncPuzzleProps(st);
      this.house.crt.setMode(st.flags.finalReady ? 'red_alert' : 'broadcast', st.flags.finalReady ? '03:14 // FINAL BROADCAST' : 'NWS MIDWEST // SNOW ADVISORY');
      this.audio.setFridgeHum(0.065); this.audio.setTVStatic(0.035); this.audio.setAtticRadio(this.house.radioActive ? 0.1 : 0);

      this.el.titleOverlay.classList.add('hidden');
      this.el.pauseOverlay.classList.add('hidden');
      this.el.endingOverlay.classList.add('hidden');
      this.el.tvDialog.classList.remove('open', 'red');
      this.modals.close();
      this.el.reticle.style.opacity = '1';
      this.el.hud.classList.add('visible');

      this.updateObjective();
      this.whisper(loadSave ? `Resumed Chapter ${st.chapter} (${st.formatPlayTime()}). Press [J] for Journal & [I] for Inventory.` : 'Explore the 1924 house, read notes, press [J] for Clue Journal & [I] for Inventory. Grab a cold lager in the kitchen.', false);
      this.requestLock();
    }

    pause() { if (this.state === 'playing') { this.puzzles.save(this); this.state = 'paused'; this.releaseLock(); this.el.pauseOverlay.classList.remove('hidden'); } }
    resume() { if (this.state === 'paused') { this.state = 'playing'; this.el.pauseOverlay.classList.add('hidden'); this.requestLock(); } }

    whisper(text, isHorror = false) {
      this.el.whisper.textContent = text;
      this.el.whisper.className = `show${isHorror ? ' horror' : ''}`;
      this.whisperTimer = 5.4;
    }

    updateObjective() {
      const ch = this.puzzles.getChapterInfo();
      this.act = ch.id;
      this.el.clockTime.textContent = ch.clock;
      this.el.clockAct.textContent = ch.tag;
      this.el.objective.textContent = ch.objective;
      if (this.aaaUI && ch.id !== this.lastShownChapter) {
        this.lastShownChapter = ch.id;
        this.aaaUI.showChapterCard(ch.id);
      }
    }

    _findLookTarget() {
      const eye = new THREE.Vector3(this.pos.x, this.pos.y + this.eyeHeight, this.pos.z);
      const fwd = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)).normalize();
      const st = this.puzzles;
      const cands = [
        { id: 'beer', pos: new THREE.Vector3(4.7, 1.02, -2.55), maxD: 2.1, ok: this.house.fridgeOpen && this.house.getAvailableBeerCount() > 0, label: `[E] GRAB & DRINK COLD LAGER (${this.house.getAvailableBeerCount()} LEFT)` },
        { id: 'fridge', pos: new THREE.Vector3(4.45, 1.15, -2.55), maxD: 2.2, ok: true, label: this.house.fridgeOpen ? '[E] CLOSE WHIRLPOOL FRIDGE' : '[E] OPEN WHIRLPOOL FRIDGE' },
        { id: 'tv', pos: new THREE.Vector3(-3.3, 1.24, -3.62), maxD: 2.4, ok: true, label: st.flags.finalReady ? '[E] ZENITH CRT // FINAL BROADCAST' : '[E] TALK TO ZENITH CRT TV' },
        { id: 'breaker', pos: this.house.breakerPos.clone(), maxD: 2.3, ok: true, label: st.flags.breakerSolved ? '[E] 200A MAIN BREAKER PANEL' : '[E] OPEN 200A 3-FUSE BREAKER PANEL' },
        { id: 'radio', pos: this.house.radioPos.clone(), maxD: 2.3, ok: true, label: '[E] TUNE ATTIC SHORTWAVE RADIO (MHz)' },
        { id: 'porch', pos: this.house.frontDoorPos.clone(), maxD: 2.2, ok: true, label: this.house.frontDoorOpen ? '[E] CLOSE FRONT PORCH DOOR' : '[E] OPEN FRONT PORCH DOOR (STEP OUTSIDE)' },
        ...this.pCtrl.getWorldCandidates(),
      ];
      let best = null, bestS = -Infinity;
      for (const c of cands) {
        if (!c.ok) continue;
        const diff = new THREE.Vector3().subVectors(c.pos, eye);
        const d = diff.length();
        if (d > c.maxD) continue;
        const dot = diff.divideScalar(d).dot(fwd);
        if (dot < 0.72) continue;
        const sc = dot - d * 0.1 + (c.id === 'beer' ? 0.28 : c.id.startsWith('pick:') ? 0.18 : 0);
        if (sc > bestS) { bestS = sc; best = c; }
      }
      return best;
    }

    _interact() {
      const t = this.currentTarget; if (!t) return;
      if (this.pCtrl.handleInteract(t.id)) return;
      const st = this.puzzles;

      if (t.id === 'fridge') {
        this.house.fridgeOpen = !this.house.fridgeOpen;
        this.audio.playFridgeDoor(this.house.fridgeOpen);
        if (this.house.fridgeOpen && this.house.getAvailableBeerCount() === 0) this.house.mysteriouslyRestockFridge(4);
        if (this.house.fridgeOpen && st.chapter >= 2 && this.house.cursedJar.visible) {
          this.whisper('...Why is there a dark jar sitting on the bottom rack?', true);
        }
      } else if (t.id === 'beer' && this.drinkAnimTimer <= 0 && this.house.takeBeerFromFridge()) {
        this.beersDrunk++; this.beer = Math.min(100, this.beer + 55);
        this.drinkAnimTimer = 1.05; this.heldBottle.visible = true;
        this.audio.playDrinkBeer();
        if (!st.flags.drankFirstBeer) {
          st.flags.drankFirstBeer = true;
          this.house.crt.setMode('broadcast', 'ANDRIY... COME TO THE PARLOR');
          this.audio.playTVVoice(0.15); this.glitchFlash = 0.35;
          this.whisper('Cold lager calms your pulse. Check the Zenith TV in the parlor — and read notes around the house [J].', false);
        } else { this.whisper('Cold lager steadies your nerves.', false); }
        st.save(this);
      } else if (t.id === 'tv') {
        if (st.flags.finalReady) this._openDialogue('act3');
        else if (!st.flags.tvIntroDone) this._openDialogue('act1');
        else {
          this.audio.playTVVoice(0.35);
          this.whisper(`Zenith static whispers: "${st.getChapterInfo().objective}"`, false);
        }
      } else if (t.id === 'porch') {
        this.house.frontDoorOpen = !this.house.frontDoorOpen;
        this.audio.playFridgeDoor(this.house.frontDoorOpen);
        if (this.house.frontDoorOpen && this.house.porchShadowVisible) {
          this.whisper('A tall dark coat stands motionless down by the snowy river dock...', true);
        } else if (this.house.frontDoorOpen) {
          this.whisper('Cold winter wind rolls off the moonlit river. You can step onto the porch and down to the yard.', false);
        }
      }
    }

    _openDialogue(key) {
      this.state = 'dialogue'; this.releaseLock();
      this.el.prompt.classList.remove('show'); this.el.reticle.style.opacity = '0';
      this.activeDialogue = window.ODNUSHKA_STORY.TV_SCRIPTS[key]; this.activeNodeIdx = 0;
      this.el.tvDialog.classList.add('open'); this._renderDialogueNode();
    }

    _renderDialogueNode() {
      const n = this.activeDialogue[this.activeNodeIdx];
      const st = this.puzzles;
      const allSolved = st.tapesWatched.length >= 3 && st.radioDecoded.length >= 3;
      this._visibleChoices = n.choices.filter((ch) => (!ch.reqComplete || allSolved) && (!ch.reqVigil || !!st.flags.churchVigilDone));
      this.house.crt.setMode(n.mode, n.sub); this.audio.playTVVoice(Math.min(1, st.chapter * 0.2));
      this.glitchFlash = Math.max(this.glitchFlash, 0.22 + st.chapter * 0.06);
      this.el.tvDialog.classList.toggle('red', !!n.red);
      this.el.tvSpeaker.textContent = n.speaker; this.el.tvLine.textContent = n.text;
      this.el.tvChoices.innerHTML = '';
      this._visibleChoices.forEach((ch, i) => {
        const b = document.createElement('button');
        b.className = 'tv-choice-btn';
        b.innerHTML = `<span class="key">[${i + 1}]</span> ${ch.label}`;
        b.addEventListener('click', () => this._pickDialogueChoice(i));
        this.el.tvChoices.appendChild(b);
      });
    }

    _pickDialogueChoice(i) {
      if (!this.activeDialogue || !this._visibleChoices) return;
      const ch = this._visibleChoices[i];
      if (!ch) return;
      if (ch.ending) { this.el.tvDialog.classList.remove('open', 'red'); this.triggerEnding(ch.ending); return; }
      if (ch.finishAct === 1) {
        this.el.tvDialog.classList.remove('open', 'red'); this.el.reticle.style.opacity = '1';
        this.state = 'playing'; this.puzzles.flags.tvIntroDone = true; this.puzzles.save(this);
        this.whisper('Search the Entry Console lease notice, Kitchen utility log, and Covered Porch — then set the Dining Room Grandfather Clock.', false);
        this.requestLock(); return;
      }
      if (ch.next !== undefined) { this.activeNodeIdx = ch.next; this._renderDialogueNode(); }
    }

    triggerEnding(kind) {
      this.state = 'ending'; this.releaseLock();
      this.house.stalker.visible = false; this.heldBottle.visible = false; this.audio.setAtticRadio(0);
      if (kind === 'escape' || kind === 'river' || kind === 'viy_dawn') { this.house.crt.setMode('off', ''); this.house.setLights(true); this.audio.setTVStatic(0); this.puzzles.clearSave(); this._refreshContinueBtn(); }
      else if (kind === 'loop') { this.house.crt.setMode('broadcast', 'WELCOME HOME, ANDRIY'); this.audio.playDrinkBeer(); }
      else { this.audio.playHorrorSting(true); }

      const e = window.ODNUSHKA_STORY.ENDINGS[kind];
      this.el.endBadge.textContent = e.badge; this.el.endBadge.className = e.good ? 'good' : '';
      this.el.endTitle.textContent = e.title; this.el.endText.textContent = e.text;
      this.el.endStats.textContent = `TIME: ${this.puzzles.formatPlayTime()}  •  CH. ${this.puzzles.chapter}/6  •  DOCS: ${this.puzzles.docsRead.length}  •  LAGERS: ${this.beersDrunk}`;
      this.el.endingOverlay.classList.remove('hidden');
    }

    _updateMovementAndFlashlight(dt) {
      // Smooth Arrow-key camera look (great for laptop trackpads alongside Mouse Pointer-Lock & drag!)
      if (this.keys['ArrowLeft']) this.yaw += 2.15 * dt;
      if (this.keys['ArrowRight']) this.yaw -= 2.15 * dt;
      if (this.keys['ArrowUp']) this.pitch = THREE.MathUtils.clamp(this.pitch + 1.35 * dt, -1.25, 1.25);
      if (this.keys['ArrowDown']) this.pitch = THREE.MathUtils.clamp(this.pitch - 1.35 * dt, -1.25, 1.25);

      let f = 0, r = 0;
      if (this.keys['KeyW']) f += 1;
      if (this.keys['KeyS']) f -= 1;
      if (this.keys['KeyD']) r += 1;
      if (this.keys['KeyA']) r -= 1;

      const fwdX = -Math.sin(this.yaw), fwdZ = -Math.cos(this.yaw);
      const rX = Math.cos(this.yaw), rZ = -Math.sin(this.yaw);
      let dx = fwdX * f + rX * r, dz = fwdZ * f + rZ * r;
      const len = Math.hypot(dx, dz);
      const moving = len > 0.01;

      const wantSprint = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']) && moving && f > 0;
      if (wantSprint && this.crouchToggled) this.crouchToggled = false;
      this.isCrouching = (this.crouchToggled || !!this.keys['ControlLeft']) && !wantSprint;
      if (this.staminaExhausted && this.stamina >= 22) this.staminaExhausted = false;
      this.isSprinting = wantSprint && !this.isCrouching && !this.staminaExhausted && this.stamina > 1;

      if (this.isSprinting) {
        this.stamina = Math.max(0, this.stamina - 24 * dt);
        if (this.stamina <= 0.5) this.staminaExhausted = true;
      } else {
        const regen = moving ? 12.5 : 19.5;
        this.stamina = Math.min(100, this.stamina + regen * dt);
      }

      const targetEye = this.isCrouching ? CROUCH_EYE_H : EYE_H;
      this.eyeHeight = THREE.MathUtils.lerp(this.eyeHeight, targetEye, Math.min(1, dt * 11));

      if (moving) {
        const baseSpd = this.isSprinting ? SPRINT_SPEED : this.isCrouching ? CROUCH_SPEED : WALK_SPEED;
        const spd = baseSpd * (this.beer < 22 ? 0.78 : 1.0);
        this.pos.x += (dx / len) * spd * dt; this.pos.z += (dz / len) * spd * dt;
        const res = this.house.resolvePlayerMovement(this.pos, 0.32, this.puzzles.flags);
        this.floorZone = res.level; this.surface = res.surface;
        const bobRate = this.isSprinting ? 13.6 : this.isCrouching ? 6.4 : 9.5;
        this.bobPhase += dt * bobRate; this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          this.stepTimer = this.isSprinting ? 0.30 : this.isCrouching ? 0.62 : 0.43;
          if (!this.isCrouching || Math.random() < 0.55) this.audio.playFootstep(this.surface);
        }
      }

      const bobAmp = this.isSprinting ? 0.056 : this.isCrouching ? 0.018 : 0.036;
      const bobY = moving ? Math.sin(this.bobPhase) * bobAmp : 0;
      const sh = this.shakeMag * 0.14 + (this.beer < 26 ? (1 - this.beer / 26) * 0.014 : 0);
      this.camera.position.set(this.pos.x + (Math.random() - 0.5) * sh, this.pos.y + this.eyeHeight + bobY + (Math.random() - 0.5) * sh, this.pos.z);
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

      // Update Handheld Shadow-Casting Flashlight Beam!
      const lookDir = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
      this.flashlight.position.copy(this.camera.position).add(new THREE.Vector3(0, -0.14, 0));
      this.flashlightTarget.position.copy(this.camera.position).addScaledVector(lookDir, 6.0);
      const flk = this.flashlightFlicker > 0.05 && Math.random() < this.flashlightFlicker * 0.65 ? 0.08 : 1.0;
      this.flashlight.intensity = this.flashlightOn ? 9.2 * flk : 0;
      this.flashlightFlicker = Math.max(0, this.flashlightFlicker - dt * 2.5);
      this._isMovingFrame = moving;
    }

    _updateHUD(dt) {
      this.puzzles.playTimeSec += dt;
      this.autoSaveTimer -= dt;
      if (this.autoSaveTimer <= 0) { this.autoSaveTimer = 15; this.puzzles.save(this); }

      // Paced for a 2-hour investigative puzzle mystery (~6 min per cold lager; restockable in kitchen & basement crate!)
      const darkMult = !this.house.lightsOn && !this.flashlightOn ? 2.2 : !this.house.lightsOn ? 1.25 : 1.0;
      const drain = 0.24 * darkMult;
      this.beer = Math.max(0, this.beer - drain * dt);
      if (this.beer <= 0) { this.triggerEnding('sobriety'); return; }

      const panic = this.beer < 34 ? (34 - this.beer) / 34 : 0;
      if (panic > 0.1 || this.house.stalker.userData.stalking) {
        this.heartbeatTimer -= dt;
        if (this.heartbeatTimer <= 0) {
          this.heartbeatTimer = Math.max(0.44, 1.05 - panic * 0.55);
          this.audio.playHeartbeat(Math.max(panic, this.house.stalker.userData.stalking ? 0.65 : 0));
        }
      }
      if (this.drinkAnimTimer > 0) {
        this.drinkAnimTimer -= dt;
        const lift = Math.sin((1 - Math.max(0, this.drinkAnimTimer / 1.05)) * Math.PI);
        this.heldBottle.position.set(0.24 - lift * 0.12, -0.44 + lift * 0.25, -0.46 + lift * 0.06);
        this.heldBottle.rotation.set(lift * 0.92, 0, lift * 0.35);
        if (this.drinkAnimTimer <= 0) this.heldBottle.visible = false;
      }

      const pct = Math.ceil(this.beer);
      this.el.beerStatus.textContent = pct < 28 ? `${pct}% — PANIC!` : `${pct}%`;
      this.el.beerStatus.classList.toggle('critical', pct < 28);
      this.el.beerFill.style.width = `${pct}%`; this.el.beerFill.classList.toggle('critical', pct < 28);
      this.el.fridgeCount.textContent = `DOCS: ${this.puzzles.docsRead.length} • INV: ${this.puzzles.inventory.length}`;
      this.el.powerStatus.textContent = `LIGHT [F]: ${this.flashlightOn ? 'ON' : 'OFF'}`;
      this.el.powerStatus.style.color = this.house.lightsOn ? '#8b877d' : '#ff5555';

      const roomName = this.floorZone === 'basement' ? 'BASEMENT (200A BREAKER)'
        : this.floorZone === 'attic' ? 'ATTIC RAFTERS'
        : this.pos.x >= 11.4 && this.pos.x <= 20.6 && this.pos.z <= 5.6 ? '1909 TIMBER CHURCH (NAVE)'
        : this.pos.x >= 18.4 && this.pos.z >= 13.0 ? 'MOSSY STONE CRYPT (1909)'
        : this.pos.x >= 9.6 ? 'ORTHODOX CEMETERY (1909)'
        : this.pos.z > 10.3 && this.pos.x >= -2.6 && this.pos.x <= -1.0 ? 'WOODEN RIVER DOCK'
        : this.pos.z > 7.4 && this.pos.x < -6.3 ? 'YARD TOOL SHED'
        : this.pos.z > 6.4 ? 'SNOWY RIVER YARD'
        : this.pos.z > 4.02 ? 'COVERED FRONT PORCH'
        : this.pos.x < -1.3 ? 'PARLOR (1F)'
        : this.pos.x > 1.3 ? (this.pos.z > 0.2 ? 'DINING ROOM (1F)' : 'KITCHEN (1F)')
        : this.pos.z < -2.4 ? 'BACK HALL (1F)' : 'ENTRY FOYER (1F)';
      this.el.locationTag.textContent = roomName;

      // Stepping out onto the moonlit porch in Ch. 2 makes the riverbank silhouette vanish in a dread flash!
      if (this.floorZone === 'ground' && this.pos.z > 5.05 && this.house.porchShadowVisible) {
        this.house.porchShadowVisible = false;
        this.glitchFlash = 0.88;
        this.shakeMag = 0.16;
        this.audio.playHorrorSting(true);
        this.whisper('THE FIGURE BY THE RIVER JUST VANISHED INTO THE PINES!!', true);
      }

      this.currentTarget = this._findLookTarget();
      this.el.reticle.classList.toggle('hover', !!this.currentTarget);
      if (this.currentTarget) { this.el.prompt.textContent = this.currentTarget.label; this.el.prompt.classList.add('show'); }
      else this.el.prompt.classList.remove('show');
      if (this.whisperTimer > 0) { this.whisperTimer -= dt; if (this.whisperTimer <= 0) this.el.whisper.classList.remove('show'); }
    }

    _onResize() {
      const w = window.innerWidth, h = window.innerHeight;
      this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
      this.vmCamera.aspect = w / h; this.vmCamera.updateProjectionMatrix();
      this.renderer.setSize(w, h); this.postfx.resize(w, h);
    }

    _loop() {
      requestAnimationFrame(() => this._loop());
      const dt = Math.min(0.05, this.clock.getDelta()); this.elapsed += dt;
      this.glitchFlash = Math.max(0, this.glitchFlash - dt * 1.9);
      this.blackoutFlash = Math.max(0, this.blackoutFlash - dt * 2.4);
      this.shakeMag = Math.max(0, this.shakeMag - dt * 1.6);
      const horrorLvl = Math.min(1.0, (this.puzzles.chapter - 1) * 0.2);

      if (this.state === 'title') {
        this.house.update(dt, this.elapsed, 0.2);
        this.flashlight.intensity = 0;
        this.camera.position.set(3.9 + Math.sin(this.elapsed * 0.22) * 0.65, 1.72, 5.55);
        this.camera.lookAt(-3.6, 2.2, 18.0);
        if (this.aaaFX) this.aaaFX.update(dt, this.elapsed, { yaw: 0, pitch: 0, flashlightOn: false, flashlightIntensity: 0, isOutdoor: true, horrorLevel: 0.22 });
        if (this.aaaUI) this.aaaUI.update(dt, { stamina: 100, isOutdoor: false });
        this.postfx.render(this.scene, this.camera, null, null, { time: this.elapsed, panic: 0, glitch: 0.03, horrorTint: 0.24, blackout: 0, radiation: 0.36, ssaoEnabled: this.aaaUI ? this.aaaUI.settings.ssaoEnabled : true });
        return;
      }

      let radLevel = 0.34;
      if (this.state === 'playing') {
        if (this.horror.jumpscareTimer <= 0) {
          this._updateMovementAndFlashlight(dt);
          this._updateHUD(dt);
        }
        this.horror.update(dt, this.elapsed);
        if (this.gogol) this.gogol.update(dt, this.elapsed);
        this.audio.updateListener(this.camera, this.elapsed);

        // Compute dynamic Ionizing Radiation level (spikes near Zenith CRT, Basement, Church Vigil & Monsters!)
        const inChurch = this.pos.x >= 11.4 && this.pos.z <= 5.8;
        const inCem = this.pos.x >= 9.6 && this.pos.z > 5.8;
        const vigil = !!(this.gogol && this.gogol.vigil && this.gogol.vigil.active);
        const tvDist = this.pos.distanceTo(this.house.tvPos);
        const echoDist = this.house.stalker.visible ? this.pos.distanceTo(this.house.stalker.position) : 99;
        const panDist = (this.gogol && this.gogol.pannochka && this.gogol.pannochka.visible) ? this.pos.distanceTo(this.gogol.pannochka.position) : 99;
        const viyDist = (this.gogol && this.gogol.viy && this.gogol.viy.visible) ? this.pos.distanceTo(this.gogol.viy.position) : 99;
        const nearestM = Math.min(echoDist, panDist, viyDist);
        const monsterRad = nearestM < 12 ? (1 - nearestM / 12) * 0.62 : 0;
        const envRad = (this.floorZone === 'basement' ? 0.16 : 0) + (inChurch || inCem ? 0.14 : 0) + (tvDist < 3.2 ? (1 - tvDist / 3.2) * 0.22 : 0) + (vigil ? 0.38 : 0);
        const baseRad = Math.min(1.0, 0.32 + envRad + monsterRad + this.glitchFlash * 0.45);
        radLevel = this.radiationMode === 0 ? 0.0 : this.radiationMode === 2 ? Math.min(1.0, baseRad * 1.45 + 0.18) : baseRad;

        // Crisp subtle Chernobyl Geiger-counter crackles when radiation rises!
        if (radLevel > 0.36 && this.audio.playGeigerTick) {
          this.geigerTimer -= dt;
          if (this.geigerTimer <= 0) {
            const rate = Math.max(0.055, 0.72 - radLevel * 0.62);
            this.geigerTimer = rate * (0.4 + Math.random() * 1.4);
            this.audio.playGeigerTick(radLevel);
          }
        }

        if (this.soundtrack) {
          const zone = vigil ? 'vigil' : inChurch ? 'church' : inCem ? 'cemetery' : this.pos.z > 4.2 ? 'woods' : 'house';
          const danger = vigil ? 0.92 : this.house.stalker.userData.stalking ? 0.85 : Math.max(0, (36 - this.beer) / 36) * 0.7;
          this.soundtrack.update(dt, { zone, danger, vigilActive: vigil });
        }
      } else if (this.state === 'dialogue') {
        this.camera.position.lerp(new THREE.Vector3(-3.3, 1.3, -2.4), Math.min(1, dt * 6));
        this.camera.lookAt(-3.3, 1.15, -3.88);
        radLevel = this.radiationMode === 0 ? 0.0 : 0.56;
      }
      if (this.house.church && this.house.church.update) this.house.church.update(dt, this.elapsed);

      this.house.update(dt, this.elapsed, horrorLvl);
      const isOutdoor = this.floorZone === 'ground' && (this.pos.z > 4.2 || (this.pos.x > 7.6 && !(this.pos.x >= 11.4 && this.pos.x <= 20.6 && this.pos.z <= 5.5)));
      const vigilNow = !!(this.gogol && this.gogol.vigil && this.gogol.vigil.active);
      if (this.aaaFX) {
        this.aaaFX.update(dt, this.elapsed, {
          yaw: this.yaw, pitch: this.pitch, moving: !!this._isMovingFrame,
          sprinting: this.isSprinting, crouching: this.isCrouching, bobPhase: this.bobPhase,
          flashlightOn: this.flashlightOn, flashlightIntensity: this.flashlight.intensity,
          drinking: this.drinkAnimTimer > 0, isOutdoor, horrorLevel: horrorLvl,
        });
      }
      if (this.aaaUI) {
        this.aaaUI.update(dt, {
          stamina: this.stamina, isSprinting: this.isSprinting, isCrouching: this.isCrouching,
          isOutdoor, vigilActive: vigilNow,
        });
      }
      const panic = this.state === 'playing' && this.beer < 34 ? (34 - this.beer) / 34 : 0;
      const showVM = this.state === 'playing' || this.heldBottle.visible;
      this.postfx.render(this.scene, this.camera, showVM ? this.vmScene : null, this.vmCamera, {
        time: this.elapsed, panic, glitch: this.glitchFlash, horrorTint: horrorLvl, blackout: this.blackoutFlash,
        radiation: radLevel, ssaoEnabled: this.aaaUI ? this.aaaUI.settings.ssaoEnabled : true,
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => { window.ODNUSHKA_GAME = new MidwestHorrorGame(); });
})();
