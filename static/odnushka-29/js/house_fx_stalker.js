// ODNUSHKA // MIDWEST 1924 — House Lighting, Swinging Basement Bulb, Midwest Snow,
// High-Poly Anatomical Stalker ("The Echo"), Porch Shadow, and Dynamic Animation Loop

(function () {
  'use strict';

  const origBuild = window.ODNUSHKA_BUILD_CELLAR_ATTIC;
  window.ODNUSHKA_BUILD_CELLAR_ATTIC = function (h, roundedBox) {
    if (origBuild) origBuild(h, roundedBox);
    const S = h.scene;

    // 1. AMBIENT & MOONLIT NIGHT SKY (Clear enough to see Pine Woods, Full Moon & Winding River!)
    S.background = new THREE.Color(0x040812);
    S.fog = new THREE.FogExp2(0x04070f, 0.022);
    h.ambientLight = new THREE.AmbientLight(0x283244, 0.52);
    S.add(h.ambientLight);

    // Ground Floor Parlor, Dining Chandelier, Kitchen, Foyer & Fireplace Embers
    h.parlorLight = new THREE.PointLight(0xffcb82, 5.8, 11, 1.55);
    h.parlorLight.position.set(-3.3, 2.45, -0.2);
    h.parlorLight.castShadow = true;
    h.parlorLight.shadow.mapSize.set(1024, 1024);
    h.parlorLight.shadow.bias = -0.0006;
    S.add(h.parlorLight);

    h.fireplaceLight = new THREE.PointLight(0xff4e16, 2.2, 5.5, 1.8);
    h.fireplaceLight.position.set(-4.35, 0.45, -0.2);
    S.add(h.fireplaceLight);

    h.diningLight = new THREE.PointLight(0xffc97a, 4.4, 9.5, 1.55);
    h.diningLight.position.set(3.25, 2.2, 2.08);
    S.add(h.diningLight);

    h.kitchenLight = new THREE.PointLight(0xd9f2d8, 4.6, 9, 1.6);
    h.kitchenLight.position.set(3.2, 2.55, -2.0);
    S.add(h.kitchenLight);

    h.hallLight = new THREE.PointLight(0xffcf88, 3.8, 8.5, 1.6);
    h.hallLight.position.set(0.0, 2.45, 2.2);
    S.add(h.hallLight);

    // Swinging Bare Pull-Chain Tungsten Bulb in the Damp Basement!
    h.basementPivot = new THREE.Group();
    h.basementPivot.position.set(-0.6, -0.1, 0.6);
    const bCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.72, 8), h.mats.rubberSeal);
    bCord.position.y = -0.36;
    h.basementBulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcf84').multiplyScalar(2.4) })
    );
    h.basementBulbMesh.position.y = -0.74;
    h.basementLight = new THREE.PointLight(0xffbe68, 4.4, 11.0, 1.6);
    h.basementLight.position.y = -0.78;
    h.basementLight.castShadow = true;
    h.basementLight.shadow.mapSize.set(512, 512);
    h.basementLight.shadow.bias = -0.001;
    h.basementPivot.add(bCord, h.basementBulbMesh, h.basementLight);
    S.add(h.basementPivot);

    // Furnace Pilot Glow + Dim Attic Bulb + Warm Hanging Front Porch Lantern
    h.furnaceLight = new THREE.PointLight(0xff4a0c, 2.6, 6.5, 1.7);
    h.furnaceLight.position.set(-3.1, -2.35, 1.4);
    S.add(h.furnaceLight);

    h.atticLight = new THREE.PointLight(0xffc070, 3.8, 10.5, 1.6);
    h.atticLight.position.set(0.0, 5.25, 0.6);
    S.add(h.atticLight);

    h.porchLight = new THREE.PointLight(0xffbe6e, 5.2, 10.5, 1.45);
    h.porchLight.position.set(0.0, 2.24, 5.1);
    S.add(h.porchLight);

    // Zenith CRT TV Shadow-Casting Phosphor Glow + Whirlpool Fridge Interior Glow
    h.tvLight = new THREE.PointLight(0x74b2ff, 5.2, 10.5, 1.55);
    h.tvLight.position.set(-3.3, 1.24, -3.32);
    h.tvLight.castShadow = true;
    h.tvLight.shadow.mapSize.set(1024, 1024);
    h.tvLight.shadow.bias = -0.0006;
    S.add(h.tvLight);

    h.fridgeLight = new THREE.PointLight(0xfff1c4, 0, 7.5, 1.55);
    h.fridgeLight.position.set(4.52, 1.24, -2.55);
    S.add(h.fridgeLight);

    // 2. MIDWEST SNOWSTORM OUTSIDE WINDOWS + BLINKING DISTANT RADIO TOWER + RIVERBANK SHADOW!
    const snowCount = 340;
    const sPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      let sx = (Math.random() - 0.5) * 32, sz = -10 + Math.random() * 34;
      if (Math.abs(sx) < 5.6 && sz > -4.8 && sz < 6.6) sz += 11.5; // Never snow indoors or under porch roof!
      sPos[i * 3] = sx;
      sPos[i * 3 + 1] = Math.random() * 9;
      sPos[i * 3 + 2] = sz;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    h.snowFlakes = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xcce0f5, size: 0.08, transparent: true, opacity: 0.72 }));
    S.add(h.snowFlakes);

    // Distant blinking red Midwest radio-tower beacon out past the dark pines
    h.towerBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff1818, fog: false }));
    h.towerBeacon.position.set(-22, 8.2, 28);
    S.add(h.towerBeacon);

    // Procedural Gaunt Ash-Pale Horror Face Texture (Sunken Hollow Eye Sockets — NO goofy cartoon glow!)
    const makeGauntFaceMat = () => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#070709'; ctx.fillRect(0, 0, 256, 256);
      // Pale gaunt shadowed face center (uv centered around front of head sphere at x=128)
      const fg = ctx.createRadialGradient(128, 128, 12, 128, 128, 86);
      fg.addColorStop(0, '#8d8c84'); fg.addColorStop(0.55, '#464542'); fg.addColorStop(0.86, '#121215'); fg.addColorStop(1, '#050507');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(128, 130, 56, 78, 0, 0, Math.PI * 2); ctx.fill();
      // Gaunt sunken cheek shadows
      ctx.fillStyle = 'rgba(8,8,10,0.68)';
      ctx.beginPath(); ctx.ellipse(98, 146, 12, 24, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(158, 146, 12, 24, -0.2, 0, Math.PI * 2); ctx.fill();
      // Deep bruised hollow black eye cavities + tiny damp catchlight speck
      for (const ex of [108, 148]) {
        const eg = ctx.createRadialGradient(ex, 114, 2, ex, 114, 15);
        eg.addColorStop(0, '#010102'); eg.addColorStop(0.65, '#070608'); eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, 114, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(180,192,204,0.45)'; ctx.fillRect(ex - 1, 113, 2, 2);
      }
      // Subtle shadowed nasal bridge & dark sunken silent mouth
      ctx.fillStyle = 'rgba(10,10,12,0.55)'; ctx.fillRect(125, 116, 6, 22);
      const mg = ctx.createRadialGradient(128, 166, 2, 128, 166, 18);
      mg.addColorStop(0, '#020203'); mg.addColorStop(0.6, '#141112'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(128, 166, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.04 });
    };

    const buildShroudedFigure = (withFace) => {
      const grp = new THREE.Group();
      const coatMat = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.96, metalness: 0.04, side: THREE.DoubleSide });
      const skinDark = new THREE.MeshStandardMaterial({ color: 0x2b2a29, roughness: 0.86, metalness: 0.05 });

      // Sculpted tall ragged overcoat/shroud silhouette via smooth 28-segment LatheGeometry!
      const coatPts = [
        new THREE.Vector2(0.36, 0.04), new THREE.Vector2(0.31, 0.35), new THREE.Vector2(0.25, 0.78),
        new THREE.Vector2(0.21, 1.18), new THREE.Vector2(0.27, 1.56), new THREE.Vector2(0.24, 1.72),
        new THREE.Vector2(0.11, 1.82),
      ];
      const coatGeo = new THREE.LatheGeometry(coatPts, 28);
      // Irregular frayed bottom hem folds
      const cp = coatGeo.attributes.position;
      for (let i = 0; i < cp.count; i++) {
        const y = cp.getY(i), x = cp.getX(i), z = cp.getZ(i);
        const ang = Math.atan2(z, x);
        const fold = 1 + Math.sin(ang * 5) * 0.07 + Math.cos(ang * 3) * 0.06;
        cp.setX(i, x * fold * 1.12);
        cp.setZ(i, z * fold * 0.78);
        if (y < 0.2) cp.setY(i, Math.max(0.01, y + Math.sin(ang * 7) * 0.05));
      }
      coatGeo.computeVertexNormals();
      const coat = new THREE.Mesh(coatGeo, coatMat); coat.castShadow = true; grp.add(coat);

      // Hunched shoulders, draped ragged mantle & dark boots peeking underneath
      const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.34, 8, 16), coatMat);
      shoulders.rotation.z = Math.PI / 2; shoulders.position.set(0, 1.66, 0.04); shoulders.castShadow = true; grp.add(shoulders);
      for (const s of [-1, 1]) {
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.24), coatMat);
        boot.position.set(s * 0.12, 0.07, 0.05); grp.add(boot);
        // Long drooping coat sleeve + gaunt pale-grey skeletal hand
        const uArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.42, 8, 12), coatMat);
        uArm.position.set(s * 0.28, 1.44, 0.06); uArm.rotation.z = s * 0.1; uArm.rotation.x = -0.14; uArm.castShadow = true;
        const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.44, 8, 12), coatMat);
        lArm.position.set(s * 0.31, 1.04, 0.14); lArm.rotation.x = -0.22; lArm.castShadow = true;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.03), skinDark);
        hand.position.set(s * 0.31, 0.76, 0.2);
        grp.add(uArm, lArm, hand);
      }

      // Deep dark hood framing a gaunt pale shadowed head (lit realistically ONLY by flashlight/room light!)
      const head = new THREE.Group();
      head.position.set(0, 1.94, 0.1);
      const hoodGeo = new THREE.SphereGeometry(0.168, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.72);
      hoodGeo.scale(0.95, 1.24, 1.12);
      const hood = new THREE.Mesh(hoodGeo, coatMat);
      hood.rotation.x = -0.24; hood.position.set(0, 0.02, -0.02);
      head.add(hood);

      const skullGeo = new THREE.SphereGeometry(0.132, 22, 18);
      skullGeo.scale(0.84, 1.18, 0.92);
      const skull = new THREE.Mesh(skullGeo, withFace ? makeGauntFaceMat() : coatMat);
      skull.rotation.y = -Math.PI / 2; // Align procedural face center (+X on sphere UV 0.5) to face +Z!
      skull.castShadow = true;
      head.add(skull);

      grp.add(head);
      grp.userData = { head, active: false, stalking: false, stepTimer: 0, twitchTimer: 0, twitchAngle: 0.08 };
      return grp;
    };

    // Motionless Shrouded Figure standing out in the snow between the Porch Steps and Moonlit River!
    h.porchShadow = buildShroudedFigure(false);
    h.porchShadow.position.set(0.0, -0.68, 8.6);
    h.porchShadow.rotation.y = Math.PI; // Facing back toward the porch!
    h.porchShadow.visible = false;
    S.add(h.porchShadow);

    // 3. REALISTIC SHROUDED HORROR ENTITY ("THE ECHO") — Only reveals its gaunt pale face in your Flashlight beam!
    h.stalker = buildShroudedFigure(true);
    h.stalker.visible = false;
    S.add(h.stalker);
  };

  const Proto = window.ODNUSHKA_HOUSE.MidwestHouse.prototype;

  Proto.setLights = function (on) {
    this.lightsOn = on;
    this.breakerPip.material.color.setHex(on ? 0x33dd55 : 0xff2218);
    this.basementBulbMesh.material.color.set(on ? new THREE.Color('#ffcf84').multiplyScalar(2.4) : new THREE.Color('#181614'));
    if (this.porchBulbMesh) {
      this.porchBulbMesh.material.color.set(on ? new THREE.Color('#ffcf84').multiplyScalar(2.4) : new THREE.Color('#201c18'));
    }
  };

  Proto.update = function (dt, time, horrorLevel = 0) {
    this.crt.update(dt, time, horrorLevel);

    // Whirlpool Fridge door swing & cold interior glow
    const tgt = this.fridgeOpen ? -Math.PI * 0.58 : 0;
    this.fridgeAngle += (tgt - this.fridgeAngle) * Math.min(1, dt * 8.5);
    this.fridgeDoorPivot.rotation.y = this.fridgeAngle;
    this.fridgeLight.intensity = (Math.abs(this.fridgeAngle) / (Math.PI * 0.58)) * 3.8;

    // Operable Front Porch Storm Door swing + eerie knock rattle!
    const dTgt = this.frontDoorOpen ? Math.PI * 0.54 : 0;
    this.frontDoorAngle += (dTgt - this.frontDoorAngle) * Math.min(1, dt * 7.5);
    this.frontDoorPivot.rotation.y = this.frontDoorAngle;
    if (this.doorRattleTimer > 0) {
      this.doorRattleTimer -= dt;
      this.frontDoorPivot.position.z = 4.04 + Math.sin(time * 62) * 0.022;
    } else {
      this.frontDoorPivot.position.z = 4.04;
    }

    // Porch rocking chair gently creaking in the winter wind + Animated Moonlit River & Mist!
    if (this.rockingChair) this.rockingChair.rotation.x = Math.sin(time * 1.55) * 0.055;
    if (this.mats.riverWater && this.mats.riverWater.uniforms) {
      this.mats.riverWater.uniforms.uTime.value = time;
    }
    if (this.riverMist) {
      for (const sp of this.riverMist) {
        sp.position.x += sp.userData.speed * dt;
        if (sp.position.x > 26) sp.position.x = -24;
      }
    }

    // Swinging basement bulb pendulum & flickering furnace / fireplace embers
    this.basementPivot.rotation.z = Math.sin(time * 1.45) * 0.09;
    this.basementPivot.rotation.x = Math.cos(time * 1.1) * 0.04;
    this.furnaceLight.intensity = 2.4 + Math.sin(time * 16) * 0.45 + Math.random() * 0.35;
    this.fireplaceLight.intensity = 2.1 + Math.sin(time * 9.5) * 0.32 + Math.random() * 0.2;

    // House power state (when breaker trips, house lights & porch lantern die — rely on Flashlight & Moonlight!)
    const on = this.lightsOn;
    this.parlorLight.intensity = on ? 5.8 : 0;
    this.diningLight.intensity = on ? 4.4 : 0;
    this.kitchenLight.intensity = on ? 4.6 : 0;
    this.hallLight.intensity = on ? 3.8 : 0;
    this.porchLight.intensity = on ? 5.0 + Math.sin(time * 13) * 0.18 : 0;
    this.basementLight.intensity = on ? 4.4 + Math.sin(time * 22) * 0.25 : 0;
    this.atticLight.intensity = on ? 3.8 : 0;
    this.ambientLight.intensity = on ? 0.52 : 0.14;

    // CRT TV dynamic glow + Attic Shortwave Radio eerie amber glow + Tower Blinker
    if (this.crt.mode === 'off') {
      this.tvLight.intensity = 0;
    } else {
      const col = this.crt.mode === 'red_alert' ? 0xff242c : this.crt.mode === 'attic_cam' ? 0x62d480 : 0x74b2ff;
      this.tvLight.color.setHex(col);
      this.tvLight.intensity = 5.0 + Math.sin(time * 19) * 0.45 + (Math.random() - 0.5) * 0.5;
    }
    this.radioDial.material.color.setHex(this.radioActive ? (Math.floor(time * 8) % 2 === 0 ? 0xff9424 : 0xff3b18) : 0x1a1410);
    this.towerBeacon.visible = Math.sin(time * 2.2) > 0.2;
    this.porchShadow.visible = this.porchShadowVisible;

    // Blowing snow outside Midwest house & over river clearing (never enters house or underground basement!)
    const arr = this.snowFlakes.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= 1.05 * dt;
      arr[i] += 0.35 * dt;
      if (arr[i + 1] < -0.55) arr[i + 1] = 8.8;
      if (arr[i] > 16) arr[i] = -16;
      if (Math.abs(arr[i]) < 5.7 && arr[i + 2] > -4.8 && arr[i + 2] < 6.6) arr[i] = 6.1;
    }
    this.snowFlakes.geometry.attributes.position.needsUpdate = true;

    if (this.stalker.visible) {
      const ud = this.stalker.userData;
      ud.twitchTimer -= dt;
      if (ud.twitchTimer <= 0) {
        ud.twitchTimer = 0.14 + Math.random() * 0.55;
        ud.twitchAngle = Math.random() < 0.3 ? (Math.random() - 0.5) * 0.52 : (Math.random() - 0.5) * 0.08;
      }
      ud.head.rotation.z += (ud.twitchAngle - ud.head.rotation.z) * Math.min(1, dt * 26);
    }
  };
})();
