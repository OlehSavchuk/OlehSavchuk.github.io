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
      this.furnaceEncounterCooldown = 0;
      this.huntActive = false;
      this.stalkerRespawnTimer = 0;
      this.jumpscareTimer = 0;

      // One-per-night psychological micro-scare flags & active state machines
      this.scareWindowHandDone = false;
      this.scareChurchPassDone = false;
      this.scareBasementStepsDone = false;
      this.windowHandScare = null;
      this.churchPassScare = null;
      this.basementStepsScare = null;

      const g = this.g, h = g && g.house;
      if (h) {
        if (h.stalker && h.stalker.userData) h.stalker.userData.searchingBlind = false;
        if (h.windowHandMesh) {
          const ud = h.windowHandMesh.userData || {};
          h.windowHandMesh.visible = false;
          h.windowHandMesh.position.set(ud.baseX || -5.285, ud.baseY || 1.44, ud.baseZ || -2.02);
          h.windowHandMesh.rotation.set(0, 0, 0);
        }
        if (h.churchShadowMesh) h.churchShadowMesh.visible = false;
        if (h.church && !(g.gogol && g.gogol.vigilActive)) {
          h.church.vigilCandleDim = 0;
        }
      }
      if (g && g.gogol && g.gogol.churchPassShadow) {
        g.gogol.churchPassShadow.visible = false;
      }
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

    _updateMicroScares(dt, time) {
      const g = this.g, h = g.house, st = g.puzzles;
      const flags = st && st.flags;

      // ─── SCARE 1: Frosted Parlor Window Hand (once per night after drinking first beer) ───
      if (
        !this.scareWindowHandDone &&
        flags && flags.drankFirstBeer &&
        g.floorZone === 'ground' &&
        g.pos.x < -1.3 && g.pos.z < 3.6
      ) {
        const fwdX = -Math.sin(g.yaw);
        const fwdZ = -Math.cos(g.yaw);
        // Trigger when player glances generally westward toward the frosted West Parlor storm windows
        if (fwdX < -0.35) {
          this.scareWindowHandDone = true;
          // Choose whichever West Parlor window pane (NW z=-2.02 or SW z=+1.62) best aligns with player gaze
          const toNW = new THREE.Vector2(-5.24 - g.pos.x, -2.02 - g.pos.z).normalize();
          const toSW = new THREE.Vector2(-5.24 - g.pos.x, 1.62 - g.pos.z).normalize();
          const dotNW = toNW.x * fwdX + toNW.y * fwdZ;
          const dotSW = toSW.x * fwdX + toSW.y * fwdZ;
          const winZ = dotSW > dotNW + 0.08 ? 1.62 : -2.02;

          const hand = h && h.windowHandMesh;
          const baseX = (hand && hand.userData && hand.userData.baseX) || -5.285;
          const baseY = (hand && hand.userData && hand.userData.baseY) || 1.44;
          if (hand) {
            hand.position.set(baseX - 0.09, baseY, winZ);
            hand.rotation.set(0, 0, 0);
            hand.visible = true;
          }
          this.windowHandScare = {
            elapsed: 0, dur: 2.4, baseX, baseY, winZ, scrapePlayed: false,
          };

          g.glitchFlash = Math.max(g.glitchFlash, 0.22);
          if (g.audio) {
            if (typeof g.audio.playWhisperBehindEar === 'function') {
              g.audio.playWhisperBehindEar(g.camera);
            } else if (typeof g.audio.playCoffinScrape === 'function') {
              g.audio.playCoffinScrape(new THREE.Vector3(baseX, baseY, winZ));
            }
          }
          g.whisper('Something just pressed its pale palm against the frosted parlor glass...', true);
        }
      }

      if (this.windowHandScare) {
        const s = this.windowHandScare;
        s.elapsed += dt;
        const hand = h && h.windowHandMesh;
        if (hand) {
          if (s.elapsed < 0.28) {
            // Firm press forward flush against the cold frosted pane
            const p = s.elapsed / 0.28;
            const ease = 1 - Math.pow(1 - p, 3);
            hand.position.set(s.baseX - 0.09 * (1 - ease), s.baseY, s.winZ);
            hand.rotation.set(0, 0, (1 - ease) * 0.08);
          } else if (s.elapsed < 1.15) {
            // Eerie near-still hold against the frosted glass with cold micro-tremor
            const trem = Math.sin(time * 24) * 0.0024;
            hand.position.set(s.baseX + 0.004, s.baseY + trem, s.winZ + Math.cos(time * 19) * 0.0018);
            hand.rotation.set(Math.sin(time * 14) * 0.015, 0, 0);
          } else {
            // Slow heavy downward drag across the frost until slipping below the window sill
            if (!s.scrapePlayed) {
              s.scrapePlayed = true;
              if (g.audio && typeof g.audio.playCoffinScrape === 'function') {
                g.audio.playCoffinScrape(new THREE.Vector3(s.baseX, s.baseY - 0.12, s.winZ));
              }
            }
            const p = Math.min(1, (s.elapsed - 1.15) / (s.dur - 1.15));
            const ease = p * p * (3 - 2 * p);
            const dragY = s.baseY - ease * 0.84;
            const pullBack = p > 0.72 ? ((p - 0.72) / 0.28) * 0.10 : 0;
            hand.position.set(s.baseX + 0.004 - pullBack, dragY, s.winZ + Math.sin(p * Math.PI * 3) * 0.008);
            hand.rotation.set(0, 0, -ease * 0.14);
          }
        }
        if (s.elapsed >= s.dur) {
          if (hand) {
            const ud = hand.userData || {};
            hand.visible = false;
            hand.position.set(ud.baseX || -5.285, ud.baseY || 1.44, ud.baseZ || -2.02);
            hand.rotation.set(0, 0, 0);
          }
          this.windowHandScare = null;
        }
      }

      // ─── SCARE 2: Church Nave Candle-Shadow Pass (once per night on first church entry) ───
      const vigilActive = !!(g.gogol && g.gogol.vigilActive);
      if (
        !this.scareChurchPassDone &&
        !vigilActive &&
        g.floorZone === 'ground' &&
        g.pos.x > 12.2 && g.pos.x < 20.0 &&
        g.pos.z < 5.0 && g.pos.z > -4.0
      ) {
        this.scareChurchPassDone = true;
        const shadowMesh = (g.gogol && g.gogol.churchPassShadow) || (h && h.churchShadowMesh);
        if (shadowMesh) {
          shadowMesh.position.set(13.0, -0.50, -2.65);
          shadowMesh.rotation.set(0, Math.PI * 0.46, 0);
          shadowMesh.visible = true;
        }
        this.churchPassScare = {
          elapsed: 0,
          dur: 0.75,
          settleDur: 1.15,
          startX: 13.0,
          endX: 19.2,
          z: -2.65,
          y: -0.50,
          mesh: shadowMesh,
        };
        g.glitchFlash = Math.max(g.glitchFlash, 0.16);
        if (g.audio) {
          if (typeof g.audio.playSpatialStalkerStep === 'function') {
            g.audio.playSpatialStalkerStep(new THREE.Vector3(16.0, -0.50, -2.65));
          } else if (typeof g.audio.playWhisperBehindEar === 'function') {
            g.audio.playWhisperBehindEar(g.camera);
          }
        }
        g.whisper('Did someone just step across the church aisle in front of the iconostasis?', false);
      }

      if (this.churchPassScare) {
        const s = this.churchPassScare;
        s.elapsed += dt;
        const p = Math.min(1, s.elapsed / s.dur);
        if (s.mesh) {
          if (s.elapsed < s.dur) {
            // Swift dark shrouded glide across the aisle in front of the iconostasis
            const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            const gx = s.startX + (s.endX - s.startX) * ease;
            const glideBob = Math.sin(p * Math.PI * 3) * 0.025;
            s.mesh.position.set(gx, s.y + glideBob, s.z);
            s.mesh.rotation.y = Math.PI * 0.46;
            s.mesh.visible = true;
          } else {
            s.mesh.visible = false;
          }
        }
        // Subtle altar candle flicker wave as the shadow sweeps between the beeswax candelabras
        if (h && h.church && !vigilActive) {
          if (s.elapsed < s.dur) {
            const bell = Math.sin(p * Math.PI);
            h.church.vigilCandleDim = 0.24 + bell * 0.30 + Math.sin(time * 38) * 0.07;
          } else {
            const tail = Math.max(0, 1 - (s.elapsed - s.dur) / (s.settleDur - s.dur));
            h.church.vigilCandleDim = tail * 0.22;
          }
        }
        if (s.elapsed >= s.settleDur) {
          if (s.mesh) s.mesh.visible = false;
          if (h && h.church && !vigilActive) h.church.vigilCandleDim = 0;
          this.churchPassScare = null;
        }
      }

      // ─── SCARE 3: Basement Overhead Footsteps (once per night on first basement descent) ───
      if (
        !this.scareBasementStepsDone &&
        g.floorZone === 'basement' &&
        this.furnaceEncounterCooldown <= 0
      ) {
        this.scareBasementStepsDone = true;
        this.basementStepsScare = {
          stepIndex: 0,
          totalSteps: 4,
          stepInterval: 0.62,
          timer: 0,
          baseX: THREE.MathUtils.clamp(g.pos.x, -3.4, 3.4),
          baseZ: THREE.MathUtils.clamp(g.pos.z, -2.6, 2.6),
        };
      }

      if (this.basementStepsScare) {
        const s = this.basementStepsScare;
        s.timer -= dt;
        if (s.timer <= 0) {
          const i = s.stepIndex;
          const overheadPos = new THREE.Vector3(
            s.baseX - 1.15 + i * 0.78,
            0.05,
            s.baseZ - 0.48 + i * 0.32
          );
          if (g.audio) {
            if (typeof g.audio.playFootstep === 'function') g.audio.playFootstep('oak');
            if (typeof g.audio.playSpatialStalkerStep === 'function') g.audio.playSpatialStalkerStep(overheadPos);
          }
          if (h) {
            h.basementBulbImpulse = Math.max(h.basementBulbImpulse || 0, 0.13);
            if ((i === 0 || i === 2) && typeof h.triggerBasementDust === 'function') {
              h.triggerBasementDust(overheadPos.x, overheadPos.z);
            }
          }
          g.shakeMag = Math.max(g.shakeMag, 0.042);
          if (i === 0) {
            g.whisper('Heavy, deliberate footsteps are pacing directly above the basement ceiling...', true);
          }
          s.stepIndex += 1;
          if (s.stepIndex >= s.totalSteps) {
            this.basementStepsScare = null;
          } else {
            s.timer = s.stepInterval;
          }
        }
      }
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
      if (this.furnaceEncounterCooldown > 0) {
        this.furnaceEncounterCooldown = Math.max(0, this.furnaceEncounterCooldown - dt);
      }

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
        this.furnaceEncounterCooldown = 3.6;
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

      // 2b. Grounded One-Per-Night Psychological Micro-Scares (Window Hand, Church Shadow Pass, Basement Overhead Steps)
      this._updateMicroScares(dt, time);

      // 3. Distant haunted phantom air-raid sirens in Chapters 3-6
      if (st.chapter >= 3 && !st.flags.dockSignaled) {
        this.sirenTimer -= dt;
        if (this.sirenTimer <= 0) {
          this.sirenTimer = 28 + Math.random() * 18;
          g.audio.playPhantomSiren(h.props.dockLanternPos, 0.2);
        }
      }

      // 4. Chapter 6 Active Multi-Floor Stalking AI (fair & counterable with [F] Flashlight & Crouch Stealth!)
      if (!this.huntActive || st.flags.dockSignaled) {
        if (st.flags.dockSignaled && h.stalker.userData.stalking) {
          h.stalker.visible = false;
          h.stalker.userData.stalking = false;
          h.stalker.userData.searchingBlind = false;
        }
        return;
      }

      // Crouch Stealth: crouching with flashlight OFF reduces The Echo's detection & close-in speed by 42%!
      const isStealthCrouched = !!(g.isCrouching && !g.flashlightOn);
      const stealthFactor = isStealthCrouched ? 0.58 : 1.0;

      if (!h.stalker.userData.stalking) {
        this.stalkerRespawnTimer -= dt * stealthFactor;
        if (this.stalkerRespawnTimer <= 0 && g.pos.z < 6.4) {
          const fy = g.floorZone === 'basement' ? -3.1 : g.floorZone === 'attic' ? 3.05 : 0.0;
          const sx = g.pos.x > 0 ? -4.1 : 4.1;
          const sz = g.pos.z > 0 ? -3.2 : 3.1;
          h.stalker.position.set(sx, fy, sz);
          h.stalker.visible = true;
          h.stalker.userData.stalking = true;
          h.stalker.userData.searchingBlind = isStealthCrouched;
          g.audio.playHorrorSting(false);
        }
        return;
      }

      // Stall outside in yard if player steps down to river dock (watches from porch!)
      const sp = h.stalker.position;
      const dy = Math.abs(g.pos.y - sp.y);
      if (dy > 1.8) {
        sp.y += Math.sign(g.pos.y - sp.y) * (1.25 * stealthFactor) * dt;
        sp.x += ((g.pos.y > 1 ? -0.64 : 0.7) - sp.x) * Math.min(1, dt * 1.6 * stealthFactor);
        sp.z += (-3.3 - sp.z) * Math.min(1, dt * 1.6 * stealthFactor);
      }
      const toP = new THREE.Vector3(g.pos.x - sp.x, 0, g.pos.z - sp.z);
      const dist = toP.length();
      h.stalker.lookAt(g.pos.x, sp.y, g.pos.z);

      const pFwd = new THREE.Vector3(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
      const dirToS = dist > 0.01 ? new THREE.Vector3(sp.x - g.pos.x, 0, sp.z - g.pos.z).normalize() : pFwd;
      const litByFlashlight = g.flashlightOn && pFwd.dot(dirToS) > 0.80 && dist < 8.5 && dy < 1.6;
      const baseSpeed = litByFlashlight ? 0.25 : h.lightsOn ? 0.85 : 1.38;
      const speed = baseSpeed * stealthFactor;
      h.stalker.userData.searchingBlind = isStealthCrouched && dist > 2.0;

      if (dist > 0.1 && g.pos.z < 6.3) {
        toP.divideScalar(dist);
        sp.x += toP.x * speed * dt;
        sp.z += toP.z * speed * dt;
      }
      h.stalker.userData.stepTimer -= dt;
      if (h.stalker.userData.stepTimer <= 0 && dist < 12) {
        h.stalker.userData.stepTimer = litByFlashlight ? 1.05 : isStealthCrouched ? 0.92 : 0.62;
        g.audio.playSpatialStalkerStep(sp);
      }
      const senseRange = 4.5 * stealthFactor;
      if (dist < senseRange && dy < 1.5) {
        g.flashlightFlicker = Math.max(g.flashlightFlicker, (1 - dist / senseRange));
        g.glitchFlash = Math.max(g.glitchFlash, (1 - dist / senseRange) * 0.55);
      }
      if (dist < 0.88 && dy < 1.35 && g.pos.z < 6.3) {
        this.jumpscareTimer = 0.88;
        h.stalker.userData.searchingBlind = false;
        g.audio.playJumpscare();
        g.releaseLock();
      }
    }
  }

  window.ODNUSHKA_HORROR = { HorrorDirector };
})();
