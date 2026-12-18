// COUNTY LINE // 1924 — Paced 6-Chapter Horror Director ("The Echo"), Ambient Dread & Stalker AI

(function () {
  'use strict';

  class HorrorDirector {
    constructor(game) {
      this.g = game;
      this.reset();
    }

    reset() {
      this.atticStepTimer = 11.0;
      this.sirenTimer = 26.0;
      this.furnaceEncounterDone = false;
      this.huntActive = false;
      this.stalkerRespawnTimer = 0;
      this.jumpscareTimer = 0;
    }

    // Triggered when player unlocks the Basement Cellar Door in Chapter 2!
    triggerChapter2Blackout() {
      const g = this.g;
      g.puzzles.flags.blackoutTriggered = true;
      g.house.cursedJar.visible = true;
      g.house.porchShadowVisible = true;
      g.house.doorRattleTimer = 1.9;
      g.audio.playPorchKnocks(g.house.frontDoorPos);
      g.glitchFlash = 0.7;
      g.whisper('Cellar door unlocked! Wait — HEAVY KNOCKS ON THE FRONT PORCH STORM DOOR?!', true);

      setTimeout(() => {
        if (g.state === 'ending') return;
        g.house.setLights(false);
        g.audio.playPowerOut();
        g.blackoutFlash = 0.85;
        g.shakeMag = 0.18;
        g.whisper('THE 200A BREAKER TRIPPED! Press [F] for flashlight — find all 3 ceramic fuses & fix the Basement panel!', true);
        g.updateObjective();
      }, 1450);

      setTimeout(() => {
        if (g.state === 'ending') return;
        g.audio.playPhantomSiren(g.house.furnacePos, 0.22);
      }, 4200);
    }

    // Triggered when player cracks the Hidden Fireplace Wall Safe (Chapter 6 climax!)
    awakenEchoHunt() {
      const g = this.g;
      this.huntActive = true;
      this.stalkerRespawnTimer = 4.5;
      g.house.radioActive = true;
      g.audio.setAtticRadio(0.14);
      g.audio.playPhantomSiren(g.house.props.dockLanternPos, 0.3);
      g.glitchFlash = 0.9;
      g.shakeMag = 0.22;
    }

    update(dt, time) {
      const g = this.g, h = g.house, st = g.puzzles;

      // Active Jumpscare Lunge
      if (this.jumpscareTimer > 0) {
        this.jumpscareTimer -= dt;
        g.glitchFlash = 1.0; g.shakeMag = 0.45;
        const eye = new THREE.Vector3(g.pos.x, g.pos.y + 1.62, g.pos.z);
        const fwd = new THREE.Vector3(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
        h.stalker.position.copy(eye).addScaledVector(fwd, 0.78);
        h.stalker.position.y = g.pos.y - 0.15;
        h.stalker.lookAt(g.pos.x, g.pos.y, g.pos.z);
        g.camera.lookAt(h.stalker.position.x, h.stalker.position.y + 1.9, h.stalker.position.z);
        if (this.jumpscareTimer <= 0) g.triggerEnding('caught');
        return;
      }

      if (g.state !== 'playing') return;

      // 1. Eerie spatial attic footsteps overhead while exploring the ground floor!
      if (g.floorZone === 'ground' && g.pos.z < 4.0) {
        this.atticStepTimer -= dt;
        if (this.atticStepTimer <= 0) {
          this.atticStepTimer = 18 + Math.random() * 14;
          const stepPos = new THREE.Vector3(g.pos.x + (Math.random() - 0.5) * 2.5, 3.2, g.pos.z + (Math.random() - 0.5) * 2.5);
          g.audio.playSpatialStalkerStep(stepPos);
          setTimeout(() => { if (g.state === 'playing') g.audio.playSpatialStalkerStep(stepPos.clone().add(new THREE.Vector3(0.6, 0, -0.5))); }, 660);
        }
      }

      // 2. Chapter 2 Basement Furnace Peek Encounter (non-lethal dread scare!)
      if (st.chapter >= 2 && !this.furnaceEncounterDone && g.floorZone === 'basement' && g.pos.z > -1.8) {
        this.furnaceEncounterDone = true;
        h.stalker.position.set(-2.75, -3.1, 1.35);
        h.stalker.lookAt(g.pos.x, -3.1, g.pos.z);
        h.stalker.visible = true;
        g.audio.playFurnaceBang(h.furnacePos);
        g.audio.playHorrorSting(true);
        g.glitchFlash = 0.85; g.shakeMag = 0.22;
        g.whisper('A TALL FIGURE IN A DARK COAT JUST DUCKED BEHIND THE FURNACE!!', true);
        setTimeout(() => {
          if (!this.huntActive) { h.stalker.visible = false; g.glitchFlash = 0.4; }
        }, 1850);
      }

      // 3. Distant haunted phantom air-raid sirens in Chapters 3-6
      if (st.chapter >= 3 && !st.flags.dockSignaled) {
        this.sirenTimer -= dt;
        if (this.sirenTimer <= 0) {
          this.sirenTimer = 28 + Math.random() * 18;
          g.audio.playPhantomSiren(h.props.dockLanternPos, 0.2);
        }
      }

      // 4. Chapter 6 Active Multi-Floor Stalking AI (fair & counterable with [F] Flashlight!)
      if (!this.huntActive || st.flags.dockSignaled) {
        if (st.flags.dockSignaled && h.stalker.userData.stalking) {
          h.stalker.visible = false; h.stalker.userData.stalking = false;
        }
        return;
      }

      if (!h.stalker.userData.stalking) {
        this.stalkerRespawnTimer -= dt;
        if (this.stalkerRespawnTimer <= 0 && g.pos.z < 6.4) {
          const fy = g.floorZone === 'basement' ? -3.1 : g.floorZone === 'attic' ? 3.05 : 0.0;
          const sx = g.pos.x > 0 ? -4.1 : 4.1;
          const sz = g.pos.z > 0 ? -3.2 : 3.1;
          h.stalker.position.set(sx, fy, sz);
          h.stalker.visible = true;
          h.stalker.userData.stalking = true;
          g.audio.playHorrorSting(false);
        }
        return;
      }

      // Stall outside in yard if player steps down to river dock (watches from porch!)
      const sp = h.stalker.position;
      const dy = Math.abs(g.pos.y - sp.y);
      if (dy > 1.8) {
        sp.y += Math.sign(g.pos.y - sp.y) * 1.25 * dt;
        sp.x += ((g.pos.y > 1 ? -0.64 : 0.7) - sp.x) * Math.min(1, dt * 1.6);
        sp.z += (-3.3 - sp.z) * Math.min(1, dt * 1.6);
      }
      const toP = new THREE.Vector3(g.pos.x - sp.x, 0, g.pos.z - sp.z);
      const dist = toP.length();
      h.stalker.lookAt(g.pos.x, sp.y, g.pos.z);

      const pFwd = new THREE.Vector3(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
      const dirToS = dist > 0.01 ? new THREE.Vector3(sp.x - g.pos.x, 0, sp.z - g.pos.z).normalize() : pFwd;
      const litByFlashlight = g.flashlightOn && pFwd.dot(dirToS) > 0.80 && dist < 8.5 && dy < 1.6;
      const speed = litByFlashlight ? 0.25 : h.lightsOn ? 0.85 : 1.38;

      if (dist > 0.1 && g.pos.z < 6.3) {
        toP.divideScalar(dist);
        sp.x += toP.x * speed * dt;
        sp.z += toP.z * speed * dt;
      }
      h.stalker.userData.stepTimer -= dt;
      if (h.stalker.userData.stepTimer <= 0 && dist < 12) {
        h.stalker.userData.stepTimer = litByFlashlight ? 1.05 : 0.62;
        g.audio.playSpatialStalkerStep(sp);
      }
      if (dist < 4.5 && dy < 1.5) {
        g.flashlightFlicker = Math.max(g.flashlightFlicker, (1 - dist / 4.5));
        g.glitchFlash = Math.max(g.glitchFlash, (1 - dist / 4.5) * 0.55);
      }
      if (dist < 0.88 && dy < 1.35 && g.pos.z < 6.3) {
        this.jumpscareTimer = 0.88;
        g.audio.playJumpscare();
        g.releaseLock();
      }
    }
  }

  window.ODNUSHKA_HORROR = { HorrorDirector };
})();
