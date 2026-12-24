// COUNTY LINE // 1924 — AAA First-Person Flashlight Viewmodel, Volumetric Beam,
// Storm-Cloud Night Sky Dome, Hearth Fire & Embers, Outdoor Cold Breath & Circular Snow

(function () {
  'use strict';

  function makeRadialCanvasTex(stops, size = 128) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size * 0.5, size * 0.5, 1, size * 0.5, size * 0.5, size * 0.49);
    for (const [t, col] of stops) g.addColorStop(t, col);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeFlameTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 192;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 140, 6, 64, 108, 72);
    g.addColorStop(0.0, 'rgba(255,250,210,1.0)');
    g.addColorStop(0.28, 'rgba(255,168,48,0.88)');
    g.addColorStop(0.62, 'rgba(218,62,14,0.38)');
    g.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 192);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  class AAAVisualFX {
    constructor(game) {
      this.game = game;
      this.scene = game.scene;
      this.vmScene = game.vmScene;
      this.swayYaw = 0;
      this.swayPitch = 0;
      this.prevYaw = game.yaw || 0;
      this.prevPitch = game.pitch || 0;
      this.holsterBlend = 0;
      this.breathTimer = 1.8;

      this._buildFlashlightViewmodel();
      this._buildVolumetricBeam();
      this._buildStormSkyDome();
      this._buildHearthFire();
      this._buildBreathPuffs();
      this._upgradeSnowParticles();
    }

    _buildFlashlightViewmodel() {
      const grp = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.44, metalness: 0.78 });
      const knurlMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.72, metalness: 0.62 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0x9c7b38, roughness: 0.30, metalness: 0.88 });
      const rubberMat = new THREE.MeshStandardMaterial({ color: 0x201c1a, roughness: 0.88, metalness: 0.05 });

      // Vintage heavy 2D-cell metal barrel oriented along -Z (pointing straight forward)
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.021, 0.22, 18), bodyMat);
      barrel.rotation.x = Math.PI * 0.5;
      grp.add(barrel);

      // Knurled grip rings
      for (let i = -3; i <= 2; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0226, 0.0022, 6, 18), knurlMat);
        ring.position.z = i * 0.019 + 0.01;
        grp.add(ring);
      }

      // Tailcap with brass lanyard ring
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.0235, 0.021, 0.024, 16), brassMat);
      tail.rotation.x = Math.PI * 0.5; tail.position.z = 0.118;
      grp.add(tail);

      // Flared antique brass bezel head
      const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.023, 0.048, 20), brassMat);
      flare.rotation.x = Math.PI * 0.5; flare.position.z = -0.132;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0355, 0.0042, 8, 22), bodyMat);
      rim.position.z = -0.156;
      grp.add(flare, rim);

      // Parabolic interior dish + halogen bulb glow disc
      this.lensMat = new THREE.MeshBasicMaterial({ color: 0x2a241c });
      const lensDisc = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), this.lensMat);
      lensDisc.rotation.y = Math.PI; lensDisc.position.z = -0.151;
      const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.034, 20),
        new THREE.MeshPhysicalMaterial({ color: 0xfff4df, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
      );
      glass.rotation.y = Math.PI; glass.position.z = -0.155;
      grp.add(lensDisc, glass);

      // Side rubber thumb-slider switch
      const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.008, 0.034), rubberMat);
      swBase.position.set(-0.004, 0.023, -0.052);
      this.switchKnob = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.007, 0.012), brassMat);
      this.switchKnob.position.set(-0.004, 0.027, -0.048);
      grp.add(swBase, this.switchKnob);

      // Soft warm bounce light inside vmScene when beam is ON so the brass bezel catches light!
      this.vmBounce = new THREE.PointLight(0xffdba2, 0.0, 1.4, 2.0);
      this.vmBounce.position.set(0.18, -0.12, -0.58);
      this.vmScene.add(this.vmBounce);

      this.flashlightBase = new THREE.Vector3(0.24, -0.24, -0.44);
      grp.position.copy(this.flashlightBase);
      grp.rotation.set(0.05, -0.11, 0.06);
      this.flashlightVM = grp;
      this.vmScene.add(grp);
    }

    _buildVolumetricBeam() {
      // Soft edge-faded Fresnel additive dust cone aligned with flashlight
      const geo = new THREE.CylinderGeometry(0.06, 1.42, 7.6, 20, 1, true);
      geo.translate(0, -3.8, 0);
      geo.rotateX(Math.PI * 0.5); // Apex at origin, widens along -Z
      this.beamMat = new THREE.ShaderMaterial({
        uniforms: {
          uIntensity: { value: 0.0 },
          uTime: { value: 0.0 },
          uColor: { value: new THREE.Color(0xffe9c2) },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uIntensity;
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          void main() {
            float fresnel = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.3);
            float nearFade = smoothstep(1.0, 0.86, vUv.y);
            float farFade = smoothstep(0.0, 0.72, vUv.y);
            float mote = 0.84 + 0.16 * sin(vUv.x * 26.0 + uTime * 0.9) * cos(vUv.y * 18.0 - uTime * 0.55);
            float alpha = fresnel * nearFade * farFade * mote * uIntensity * 0.105;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      this.beamMesh = new THREE.Mesh(geo, this.beamMat);
      this.beamMesh.frustumCulled = false;
      this.beamMesh.visible = false;
      this.scene.add(this.beamMesh);
    }

    _buildStormSkyDome() {
      const geo = new THREE.SphereGeometry(84, 32, 20);
      this.skyMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0.0 },
          uMoonDir: { value: new THREE.Vector3(-7.5, 13.8, 42.0).normalize() },
          uHorror: { value: 0.0 },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uMoonDir;
          uniform float uHorror;
          varying vec3 vDir;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          float fbm(vec2 p) {
            float v = 0.0, a = 0.52;
            for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.06; a *= 0.5; }
            return v;
          }

          void main() {
            vec3 d = normalize(vDir);
            float h = clamp(d.y, 0.0, 1.0);
            vec3 horizon = mix(vec3(0.042, 0.068, 0.115), vec3(0.055, 0.032, 0.042), uHorror * 0.45);
            vec3 zenith = vec3(0.008, 0.014, 0.028);
            vec3 col = mix(horizon, zenith, pow(h, 0.58));

            // Drifting winter storm clouds lit by silver moonlight
            if (d.y > -0.02) {
              vec2 uv = d.xz / (d.y + 0.24) * 1.45;
              float c1 = fbm(uv + vec2(uTime * 0.018, -uTime * 0.011));
              float c2 = fbm(uv * 2.1 - vec2(uTime * 0.028, uTime * 0.009));
              float cloud = smoothstep(0.42, 0.84, c1 * 0.65 + c2 * 0.35) * smoothstep(-0.02, 0.22, d.y);
              float moonDot = max(dot(d, uMoonDir), 0.0);
              float silverRim = pow(moonDot, 5.0) * 0.34 + pow(moonDot, 24.0) * 0.45;
              vec3 cloudCol = vec3(0.065, 0.092, 0.14) + vec3(0.32, 0.44, 0.62) * silverRim;
              col = mix(col, cloudCol, cloud * 0.72);
              col += vec3(0.18, 0.26, 0.42) * pow(moonDot, 12.0) * 0.42;
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      });
      this.skyDome = new THREE.Mesh(geo, this.skyMat);
      this.skyDome.renderOrder = -10;
      this.scene.add(this.skyDome);
    }

    _buildHearthFire() {
      // Charred oak firewood logs inside Parlor Brick Fireplace (firebox center -4.62, 0.38, -0.20)
      const logMat = new THREE.MeshStandardMaterial({ color: 0x1a120e, roughness: 0.96, emissive: 0x3a0e04, emissiveIntensity: 0.55 });
      const logGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.56, 8);
      for (const [lx, ly, lz, rx, ry, rz] of [
        [-4.56, 0.14, -0.20, Math.PI * 0.5, 0.28, 0.12],
        [-4.52, 0.16, -0.16, Math.PI * 0.5, -0.34, -0.10],
        [-4.58, 0.21, -0.23, Math.PI * 0.44, 0.08, 0.22],
      ]) {
        const log = new THREE.Mesh(logGeo, logMat);
        log.position.set(lx, ly, lz);
        log.rotation.set(rx, ry, rz);
        this.scene.add(log);
      }

      // Layered flickering flame sprites
      const flameTex = makeFlameTex();
      this.hearthFlames = [];
      for (let i = 0; i < 6; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: flameTex,
          color: i % 2 === 0 ? 0xffa638 : 0xff6218,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }));
        const zOff = -0.36 + i * 0.064;
        const baseY = 0.28 + (i % 2) * 0.05;
        sp.position.set(-4.53 + (i % 3 - 1) * 0.03, baseY, zOff);
        sp.scale.set(0.24 + (i % 2) * 0.08, 0.36 + (i % 3) * 0.09, 1);
        sp.userData = { baseY, baseZ: zOff, phase: i * 1.37, baseScaleX: sp.scale.x, baseScaleY: sp.scale.y };
        this.scene.add(sp);
        this.hearthFlames.push(sp);
      }

      // Rising glowing ember sparks inside hearth
      const eCount = 22;
      const ePos = new Float32Array(eCount * 3);
      this.emberData = [];
      for (let i = 0; i < eCount; i++) {
        const t = Math.random();
        const z0 = -0.42 + Math.random() * 0.44;
        ePos[i * 3] = -4.52 + (Math.random() - 0.5) * 0.14;
        ePos[i * 3 + 1] = 0.14 + t * 0.62;
        ePos[i * 3 + 2] = z0;
        this.emberData.push({ z0, speed: 0.24 + Math.random() * 0.32, phase: Math.random() * 6.28 });
      }
      const eGeo = new THREE.BufferGeometry();
      eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
      const eTex = makeRadialCanvasTex([[0, 'rgba(255,230,140,1)'], [0.4, 'rgba(255,104,20,0.85)'], [1, 'rgba(0,0,0,0)']], 64);
      this.hearthEmbers = new THREE.Points(eGeo, new THREE.PointsMaterial({
        map: eTex, color: 0xffa840, size: 0.045, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      this.scene.add(this.hearthEmbers);

      // Warm crackling hearth fill light spilling across the vintage Persian rug & tufted sofa
      this.hearthLight = new THREE.PointLight(0xff7d2c, 1.55, 6.2, 1.85);
      this.hearthLight.position.set(-4.18, 0.46, -0.20);
      this.scene.add(this.hearthLight);
    }

    _buildBreathPuffs() {
      const vaporTex = makeRadialCanvasTex([
        [0.0, 'rgba(210,226,244,0.34)'],
        [0.5, 'rgba(175,198,225,0.12)'],
        [1.0, 'rgba(0,0,0,0)'],
      ], 128);
      this.breathPuffs = [];
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: vaporTex, transparent: true, opacity: 0, depthWrite: false,
        }));
        sp.visible = false;
        sp.userData = { age: 99, maxAge: 1.9, vel: new THREE.Vector3() };
        this.scene.add(sp);
        this.breathPuffs.push(sp);
      }
    }

    _upgradeSnowParticles() {
      const sf = this.game.house && this.game.house.snowFlakes;
      if (!sf || !sf.material) return;
      const snowTex = makeRadialCanvasTex([
        [0.0, 'rgba(235,246,255,0.95)'],
        [0.45, 'rgba(205,224,248,0.58)'],
        [1.0, 'rgba(0,0,0,0)'],
      ], 64);
      sf.material.map = snowTex;
      sf.material.alphaTest = 0.02;
      sf.material.size = Math.max(sf.material.size || 0.06, 0.085);
      sf.material.needsUpdate = true;
    }

    _spawnBreathPuff(cam, lookDir) {
      const slot = this.breathPuffs.find((p) => p.userData.age >= p.userData.maxAge) || this.breathPuffs[0];
      slot.position.copy(cam.position).addScaledVector(lookDir, 0.36);
      slot.position.y -= 0.14;
      slot.scale.setScalar(0.14);
      slot.visible = true;
      slot.userData.age = 0;
      slot.userData.maxAge = 1.7 + Math.random() * 0.5;
      slot.userData.vel.copy(lookDir).multiplyScalar(0.32);
      slot.userData.vel.y += 0.11;
      slot.userData.vel.x += (Math.random() - 0.5) * 0.08;
    }

    update(dt, elapsed, opts) {
      const {
        yaw = 0, pitch = 0, moving = false, sprinting = false, crouching = false,
        bobPhase = 0, flashlightOn = false, flashlightIntensity = 0,
        drinking = false, isOutdoor = false, horrorLevel = 0,
      } = opts || {};

      // 1. Keep storm sky dome centered on camera XZ
      this.skyDome.position.set(this.game.camera.position.x, 0, this.game.camera.position.z);
      this.skyMat.uniforms.uTime.value = elapsed;
      this.skyMat.uniforms.uHorror.value = horrorLevel;

      // 2. First-person weighted Flashlight Viewmodel inertial sway, bob & holster dip
      let dYaw = yaw - this.prevYaw;
      if (dYaw > Math.PI) dYaw -= Math.PI * 2;
      if (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const dPitch = pitch - this.prevPitch;
      this.prevYaw = yaw;
      this.prevPitch = pitch;

      this.swayYaw = THREE.MathUtils.lerp(this.swayYaw, THREE.MathUtils.clamp(dYaw * 2.4, -0.075, 0.075), Math.min(1, dt * 10));
      this.swayPitch = THREE.MathUtils.lerp(this.swayPitch, THREE.MathUtils.clamp(dPitch * 2.1, -0.055, 0.055), Math.min(1, dt * 10));
      this.holsterBlend = THREE.MathUtils.lerp(this.holsterBlend, drinking ? 1 : 0, Math.min(1, dt * 9));

      const amp = moving ? (sprinting ? 0.017 : crouching ? 0.005 : 0.010) : 0.0022;
      const bobX = moving ? Math.cos(bobPhase * 0.5) * amp : Math.sin(elapsed * 1.4) * 0.0018;
      const bobY = moving ? Math.abs(Math.sin(bobPhase * 0.5)) * amp * 1.25 : Math.cos(elapsed * 1.9) * 0.0024;
      const crouchOffY = crouching ? -0.025 : 0;

      this.flashlightVM.position.set(
        this.flashlightBase.x + this.swayYaw * 0.45 + bobX,
        this.flashlightBase.y + this.swayPitch * 0.45 - bobY + crouchOffY - this.holsterBlend * 0.24,
        this.flashlightBase.z + this.holsterBlend * 0.08
      );
      this.flashlightVM.rotation.set(
        0.05 + this.swayPitch * 1.25 - this.holsterBlend * 0.65 + (sprinting ? -0.08 : 0),
        -0.11 + this.swayYaw * 1.4,
        0.06 - this.swayYaw * 0.9
      );

      const powerNorm = flashlightOn ? Math.min(1.0, flashlightIntensity / 9.2) : 0.0;
      this.lensMat.color.setHex(powerNorm > 0.15 ? 0xfff2cc : 0x26211a);
      this.vmBounce.intensity = powerNorm * 0.65;
      this.switchKnob.position.z = flashlightOn ? -0.058 : -0.044;

      // 3. Volumetric Flashlight Beam Cone anchored to camera right-hand beam origin
      this.beamMesh.visible = powerNorm > 0.05 && !drinking;
      if (this.beamMesh.visible) {
        const cam = this.game.camera;
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
        this.beamMesh.position.copy(cam.position).addScaledVector(right, 0.19).addScaledVector(up, -0.17).addScaledVector(fwd, 0.26);
        this.beamMesh.quaternion.copy(cam.quaternion);
        this.beamMat.uniforms.uIntensity.value = powerNorm * (this.game.house.lightsOn ? 0.78 : 1.18);
        this.beamMat.uniforms.uTime.value = elapsed;
      }

      // 4. Animate Parlor Hearth Flames, Rising Embers & Warm Flicker Light
      for (const fl of this.hearthFlames) {
        const d = fl.userData;
        const flick = 0.78 + Math.sin(elapsed * 9.2 + d.phase) * 0.18 + Math.sin(elapsed * 17.5 + d.phase * 2.1) * 0.10;
        fl.scale.set(d.baseScaleX * (0.88 + flick * 0.2), d.baseScaleY * flick, 1);
        fl.position.y = d.baseY + (flick - 0.85) * 0.06;
        fl.position.z = d.baseZ + Math.sin(elapsed * 5.8 + d.phase) * 0.02;
        fl.material.opacity = 0.52 + flick * 0.28;
      }
      const ep = this.hearthEmbers.geometry.attributes.position;
      for (let i = 0; i < this.emberData.length; i++) {
        const ed = this.emberData[i];
        let y = ep.getY(i) + ed.speed * dt;
        if (y > 0.86) y = 0.14;
        ep.setY(i, y);
        ep.setZ(i, ed.z0 + Math.sin(elapsed * 2.8 + ed.phase + y * 4.0) * 0.045);
      }
      ep.needsUpdate = true;
      this.hearthLight.intensity = 1.38 + Math.sin(elapsed * 8.4) * 0.24 + Math.sin(elapsed * 19.3) * 0.12;

      // 5. Cold Winter Breath Vapor Outdoors
      if (isOutdoor) {
        this.breathTimer -= dt;
        if (this.breathTimer <= 0) {
          this.breathTimer = sprinting ? 1.55 : 3.2;
          const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.game.camera.quaternion);
          this._spawnBreathPuff(this.game.camera, lookDir);
        }
      }
      for (const p of this.breathPuffs) {
        if (!p.visible) continue;
        p.userData.age += dt;
        const u = p.userData.age / p.userData.maxAge;
        if (u >= 1) { p.visible = false; continue; }
        p.position.addScaledVector(p.userData.vel, dt);
        p.userData.vel.multiplyScalar(Math.max(0, 1 - dt * 1.4));
        const sc = 0.15 + u * 0.42;
        p.scale.set(sc, sc * 0.82, 1);
        p.material.opacity = Math.sin(u * Math.PI) * 0.28;
      }
    }
  }

  window.ODNUSHKA_AAA_FX = { AAAVisualFX };
})();
