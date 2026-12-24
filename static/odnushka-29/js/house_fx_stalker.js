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

    // Ground Floor Parlor, Dining Chandelier, Kitchen, Foyer & Fireplace Embers (2048 crisp shadows!)
    h.parlorLight = new THREE.PointLight(0xffcb82, 5.8, 11, 1.55);
    h.parlorLight.position.set(-3.3, 2.45, -0.2);
    h.parlorLight.castShadow = true;
    h.parlorLight.shadow.mapSize.set(2048, 2048);
    h.parlorLight.shadow.bias = -0.0004;
    h.parlorLight.shadow.normalBias = 0.025;
    S.add(h.parlorLight);

    // Subtle Hemisphere bounce light (cold moonlight ceiling sky -> warm dark floor) for richer PBR depth!
    h.hemiLight = new THREE.HemisphereLight(0x4a668a, 0x1b1510, 0.34);
    S.add(h.hemiLight);

    // Feathered Volumetric Moonlight Shafts pouring through Parlor & Dining Windows + Floating Dust Motes!
    const rayCanvas = document.createElement('canvas'); rayCanvas.width = 128; rayCanvas.height = 128;
    const rCtx = rayCanvas.getContext('2d');
    const rg = rCtx.createLinearGradient(0, 0, 0, 128);
    rg.addColorStop(0, 'rgba(135,175,230,0.0)'); rg.addColorStop(0.25, 'rgba(135,175,230,0.20)'); rg.addColorStop(1, 'rgba(135,175,230,0.0)');
    rCtx.fillStyle = rg; rCtx.fillRect(0, 0, 128, 128);
    const rayMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(rayCanvas), transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    for (const [rx, ry, rz, ryRot] of [[-4.4, 1.35, -2.35, 0], [-4.4, 1.35, 1.95, 0], [-3.25, 1.35, 3.25, Math.PI / 2], [3.25, 1.35, 3.25, Math.PI / 2]]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 16, 1, true), rayMat);
      cone.position.set(rx, ry, rz);
      cone.rotation.z = ryRot === 0 ? -0.62 : 0;
      cone.rotation.x = ryRot !== 0 ? 0.62 : 0;
      S.add(cone);
    }
    const dustCount = 150, dPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = -4.8 + Math.random() * 9.6;
      dPos[i * 3 + 1] = 0.25 + Math.random() * 2.4;
      dPos[i * 3 + 2] = -4.0 + Math.random() * 7.8;
    }
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const moteC = document.createElement('canvas'); moteC.width = 32; moteC.height = 32;
    const mCtx = moteC.getContext('2d');
    const mg = mCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    mg.addColorStop(0, 'rgba(255,244,220,0.85)'); mg.addColorStop(1, 'rgba(255,244,220,0)');
    mCtx.fillStyle = mg; mCtx.fillRect(0, 0, 32, 32);
    h.dustMotes = new THREE.Points(dGeo, new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(moteC), size: 0.045, transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    S.add(h.dustMotes);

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
    h.tvLight.shadow.mapSize.set(2048, 2048);
    h.tvLight.shadow.bias = -0.0004;
    h.tvLight.shadow.normalBias = 0.025;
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
      ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, 256, 256);
      // Pale gaunt shadowed face center (uv centered around front of head sphere at x=128)
      const fg = ctx.createRadialGradient(128, 128, 12, 128, 128, 86);
      fg.addColorStop(0, '#8b8a82'); fg.addColorStop(0.54, '#444340'); fg.addColorStop(0.86, '#111114'); fg.addColorStop(1, '#040406');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(128, 130, 56, 78, 0, 0, Math.PI * 2); ctx.fill();
      // Gaunt sunken cheek & temple hollows
      ctx.fillStyle = 'rgba(7,7,9,0.72)';
      ctx.beginPath(); ctx.ellipse(98, 146, 13, 25, 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(158, 146, 13, 25, -0.22, 0, Math.PI * 2); ctx.fill();
      // Deep bruised hollow dark shadowed eye sockets (ZERO cartoon glowing balls!)
      for (const ex of [108, 148]) {
        const eg = ctx.createRadialGradient(ex, 114, 2, ex, 114, 17);
        eg.addColorStop(0, '#010102'); eg.addColorStop(0.68, '#080709'); eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, 114, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000001';
        ctx.beginPath(); ctx.ellipse(ex, 114, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        // Barely-perceptible dead wet cornea glint only when hit by flashlight
        ctx.fillStyle = 'rgba(148,158,168,0.22)'; ctx.fillRect(ex - 1, 113, 2, 1.5);
      }
      // Subtle shadowed nasal bridge & dark sunken silent mouth
      ctx.fillStyle = 'rgba(10,10,12,0.58)'; ctx.fillRect(125, 116, 6, 22);
      const mg = ctx.createRadialGradient(128, 166, 2, 128, 166, 18);
      mg.addColorStop(0, '#020203'); mg.addColorStop(0.6, '#141112'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(128, 166, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.76, metalness: 0.03 });
    };

    const makeShroudMat = (hexColor, extra = {}) => {
      const base = h.mats && h.mats.monsterShroud;
      if (base && typeof base.clone === 'function') {
        const m = base.clone();
        m.color = new THREE.Color(hexColor);
        m.roughness = extra.roughness !== undefined ? extra.roughness : 0.96;
        m.metalness = extra.metalness !== undefined ? extra.metalness : 0.03;
        m.side = THREE.DoubleSide;
        if (extra.transparent) {
          m.transparent = true;
          m.opacity = extra.opacity !== undefined ? extra.opacity : 0.9;
        }
        return m;
      }
      return new THREE.MeshStandardMaterial({
        color: hexColor,
        roughness: extra.roughness !== undefined ? extra.roughness : 0.96,
        metalness: extra.metalness !== undefined ? extra.metalness : 0.04,
        side: THREE.DoubleSide,
        transparent: !!extra.transparent,
        opacity: extra.opacity !== undefined ? extra.opacity : 1.0,
      });
    };

    const buildShroudedFigure = (withFace, tintHex = 0x2a2d33) => {
      const grp = new THREE.Group();
      const coatMat = makeShroudMat(tintHex, { roughness: 0.96, metalness: 0.03 });
      const hemMat = makeShroudMat(withFace ? 0x1d2026 : 0x15171c, { roughness: 0.97, transparent: true, opacity: 0.92 });
      const bootMat = new THREE.MeshStandardMaterial({ color: 0x0e0f12, roughness: 0.92, metalness: 0.06 });
      const skinDark = new THREE.MeshStandardMaterial({ color: withFace ? 0x4c4e4a : 0x262626, roughness: 0.88, metalness: 0.03 });

      // Sculpted tall ragged burial overcoat/shroud silhouette via smooth 28-segment LatheGeometry!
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
        const fold = 1 + Math.sin(ang * 5) * 0.075 + Math.cos(ang * 3) * 0.06;
        cp.setX(i, x * fold * 1.12);
        cp.setZ(i, z * fold * 0.78);
        if (y < 0.22) cp.setY(i, Math.max(0.01, y + Math.sin(ang * 7) * 0.055));
      }
      coatGeo.computeVertexNormals();
      const coat = new THREE.Mesh(coatGeo, coatMat);
      coat.castShadow = true; coat.receiveShadow = true;
      grp.add(coat);

      // Subtle sculpted gaunt ribcage / upper chest shroud wrap for eerie breathing expansion
      const ribGeo = new THREE.SphereGeometry(0.24, 16, 12);
      ribGeo.scale(1.08, 1.32, 0.76);
      const ribcage = new THREE.Mesh(ribGeo, coatMat);
      ribcage.position.set(0, 1.38, 0.03);
      ribcage.castShadow = true;
      grp.add(ribcage);

      // 8 Tattered burial hem strips hanging unevenly around lower coat perimeter
      const hemStrips = [];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.18;
        const len = 0.56 + (i % 3) * 0.14;
        const w = 0.16 + (i % 2) * 0.06;
        const sGeo = new THREE.PlaneGeometry(w, len, 2, 5);
        sGeo.translate(0, -len * 0.5, 0);
        const sp = sGeo.attributes.position;
        for (let v = 0; v < sp.count; v++) {
          const vy = sp.getY(v);
          const t = Math.min(1, Math.abs(vy) / len);
          sp.setZ(v, Math.sin(t * Math.PI) * 0.045);
          if (t > 0.72) sp.setX(v, sp.getX(v) * (1 - (t - 0.72) * 1.4));
        }
        sGeo.computeVertexNormals();
        const strip = new THREE.Mesh(sGeo, hemMat);
        strip.position.set(Math.sin(ang) * 0.31, 0.68, Math.cos(ang) * 0.24);
        strip.rotation.y = ang;
        strip.userData = { phase: i * 0.85, baseRotX: 0.06 + (i % 2) * 0.05 };
        grp.add(strip);
        hemStrips.push(strip);
      }

      // Hunched shoulders, draped tattered shoulder mantle & dark boots peeking underneath
      const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.35, 8, 16), coatMat);
      shoulders.rotation.z = Math.PI / 2; shoulders.position.set(0, 1.66, 0.04); shoulders.castShadow = true;
      grp.add(shoulders);

      for (const s of [-1, 1]) {
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.24), bootMat);
        boot.position.set(s * 0.12, 0.07, 0.05); grp.add(boot);
      }

      // Articulated Shoulder Joints + Long Gaunt Creeping Arms (leftArm, rightArm) with Elbows & 5-Fingered Hands
      const makeCreepingArm = (s) => {
        const shoulderPivot = new THREE.Group();
        shoulderPivot.position.set(s * 0.275, 1.64, 0.04);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), coatMat);
        cap.scale.set(1.0, 0.9, 1.1);
        const uArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.44, 8, 12), coatMat);
        uArm.position.set(s * 0.025, -0.24, 0.03);
        uArm.rotation.z = s * 0.08;
        uArm.rotation.x = -0.10;
        uArm.castShadow = true;

        const elbowPivot = new THREE.Group();
        elbowPivot.position.set(s * 0.042, -0.47, 0.065);
        const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.45, 8, 12), coatMat);
        lArm.position.set(0, -0.22, 0.06);
        lArm.rotation.x = -0.24;
        lArm.castShadow = true;

        const cuff = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 0.24), hemMat);
        cuff.position.set(s * 0.03, -0.36, 0.08);
        cuff.rotation.y = s * Math.PI * 0.4;
        cuff.rotation.x = 0.18;

        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.105, 0.024), skinDark);
        hand.position.set(0, -0.46, 0.12);
        hand.rotation.x = -0.18;
        elbowPivot.add(lArm, cuff, hand);

        // 5 elongated gaunt skeletal fingers curled slightly inward
        const fOffsets = [
          { x: -s * 0.030, y: -0.475, z: 0.132, len: 0.068, rz: s * 0.38 },
          { x: -s * 0.018, y: -0.525, z: 0.132, len: 0.092, rz: s * 0.08 },
          { x: -s * 0.004, y: -0.534, z: 0.134, len: 0.102, rz: 0.0 },
          { x: s * 0.010, y: -0.528, z: 0.132, len: 0.094, rz: -s * 0.06 },
          { x: s * 0.022, y: -0.516, z: 0.128, len: 0.076, rz: -s * 0.14 },
        ];
        for (const fo of fOffsets) {
          const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0062, fo.len, 5), skinDark);
          finger.position.set(fo.x, fo.y - fo.len * 0.32, fo.z);
          finger.rotation.x = -0.34;
          finger.rotation.z = fo.rz;
          elbowPivot.add(finger);
        }

        shoulderPivot.add(cap, uArm, elbowPivot);
        return { shoulderPivot, elbowPivot };
      };
      const lArmRig = makeCreepingArm(-1);
      const rArmRig = makeCreepingArm(1);
      grp.add(lArmRig.shoulderPivot, rArmRig.shoulderPivot);

      // Deep dark tattered hooded cowl framing a gaunt pale shadowed head (lit ONLY by flashlight/room light!)
      const head = new THREE.Group();
      head.position.set(0, 1.94, 0.1);
      const hoodGeo = new THREE.SphereGeometry(0.172, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.74);
      hoodGeo.scale(0.96, 1.26, 1.16);
      const hood = new THREE.Mesh(hoodGeo, coatMat);
      hood.rotation.x = -0.22; hood.position.set(0, 0.025, -0.02); hood.castShadow = true;
      head.add(hood);

      // Draped cowl neck shroud & overhanging shadow lip above brow
      const cowlCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.21, 0.16, 14, 1, true), coatMat);
      cowlCollar.position.set(0, -0.11, -0.01);
      head.add(cowlCollar);

      const skullGeo = new THREE.SphereGeometry(0.132, 22, 18);
      skullGeo.scale(0.84, 1.18, 0.92);
      const skull = new THREE.Mesh(skullGeo, withFace ? makeGauntFaceMat() : coatMat);
      skull.rotation.y = -Math.PI / 2; // Align procedural face center (+X on sphere UV 0.5) to face +Z!
      skull.castShadow = true;
      head.add(skull);

      if (withFace) {
        // Subtle recessed brow overhang so eye sockets sit physically deep in shadow
        const browShadow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.042), new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.94 }));
        browShadow.position.set(0, 0.042, 0.112);
        head.add(browShadow);
      }

      grp.add(head);
      grp.userData = {
        head, coat, shoulders, ribcage, hemStrips,
        leftArm: lArmRig.shoulderPivot, rightArm: rArmRig.shoulderPivot,
        leftElbow: lArmRig.elbowPivot, rightElbow: rArmRig.elbowPivot,
        baseShoulderY: 1.66, baseArmY: 1.64, baseHeadY: 1.94,
        active: false, stalking: false, searchingBlind: false,
        stepTimer: 0, twitchTimer: 0, twitchAngle: 0.06, twitchPitch: 0, twitchYaw: 0,
      };
      return grp;
    };

    // Motionless Shrouded Figure standing out in the snow between the Porch Steps and Moonlit River!
    h.porchShadow = buildShroudedFigure(false, 0x1c1f24);
    h.porchShadow.position.set(0.0, -0.68, 8.6);
    h.porchShadow.rotation.y = Math.PI; // Facing back toward the porch!
    h.porchShadow.visible = false;
    S.add(h.porchShadow);

    // 3. REALISTIC SHROUDED HORROR ENTITY ("THE ECHO") — Only reveals its gaunt pale face in your Flashlight beam!
    h.stalker = buildShroudedFigure(true, 0x2b2e35);
    h.stalker.visible = false;
    S.add(h.stalker);

    // 4. PSYCHOLOGICAL MICRO-SCARE PROPS (Parlor Frosted Window Hand, Church Nave Shadow Pass, Basement Ceiling Dust)
    // 4a. Subtle Pale Gaunt 5-Fingered Hand & Forearm Silhouette pressed just outside the West Parlor frosted storm window
    // Exact West Parlor window panes (house_ground.js): x = -5.24, y in [0.91..2.31], NW z = -2.35 (pane center -2.02), SW z = +1.95 (pane center +1.62)
    const buildWindowHand = () => {
      const grp = new THREE.Group();
      const handMat = new THREE.MeshStandardMaterial({
        color: 0xa0a6a1,
        roughness: 0.80,
        metalness: 0.02,
        emissive: new THREE.Color(0x161d24),
        emissiveIntensity: 0.34,
      });
      const sleeveMat = makeShroudMat(0x202329, { roughness: 0.96, transparent: true, opacity: 0.92 });

      // Flattened pale gaunt palm facing +X against the frosted window glass
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.125, 0.105), handMat);
      palm.position.set(0.008, 0.0, 0.0);
      grp.add(palm);

      // Subtle frosted-glass palm condensation smear where flesh meets freezing glass
      const smC = document.createElement('canvas'); smC.width = 64; smC.height = 64;
      const smCtx = smC.getContext('2d');
      const sg = smCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
      sg.addColorStop(0, 'rgba(185,205,222,0.34)');
      sg.addColorStop(0.65, 'rgba(150,175,198,0.14)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      smCtx.fillStyle = sg; smCtx.fillRect(0, 0, 64, 64);
      const smudge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 0.30),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(smC), transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide })
      );
      smudge.rotation.y = Math.PI * 0.5;
      smudge.position.set(0.026, 0.03, 0.0);
      grp.add(smudge);

      // 5 distinct gaunt splayed fingers (thumb + index, middle, ring, pinky) pressed flat to the glass
      const fingerSpecs = [
        // Thumb (splayed outward along -Z)
        { y: -0.012, z: -0.056, len1: 0.048, len2: 0.038, rx: -0.58, r: 0.0105 },
        // Index
        { y: 0.060, z: -0.038, len1: 0.058, len2: 0.048, rx: -0.14, r: 0.0092 },
        // Middle
        { y: 0.064, z: -0.011, len1: 0.066, len2: 0.052, rx: -0.03, r: 0.0095 },
        // Ring
        { y: 0.060, z: 0.017, len1: 0.060, len2: 0.046, rx: 0.08, r: 0.0088 },
        // Pinky
        { y: 0.050, z: 0.043, len1: 0.046, len2: 0.038, rx: 0.22, r: 0.0076 },
      ];
      for (const fs of fingerSpecs) {
        const fGrp = new THREE.Group();
        fGrp.position.set(0.011, fs.y, fs.z);
        fGrp.rotation.x = fs.rx;
        const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(fs.r, fs.len1, 4, 8), handMat);
        p1.scale.set(0.65, 1.0, 1.0);
        p1.position.set(0, fs.len1 * 0.55, 0);
        const p2 = new THREE.Mesh(new THREE.CapsuleGeometry(fs.r * 0.85, fs.len2, 4, 8), handMat);
        p2.scale.set(0.62, 1.0, 1.0);
        p2.position.set(0.003, fs.len1 + fs.len2 * 0.48, 0);
        fGrp.add(p1, p2);
        grp.add(fGrp);
      }

      // Gaunt wrist, downward-angled forearm & tattered dark linen sleeve cuff
      const wrist = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.08, 6, 10), handMat);
      wrist.scale.set(0.75, 1.0, 1.05);
      wrist.position.set(-0.004, -0.095, 0.008);
      wrist.rotation.z = -0.12;
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.38, 6, 10), handMat);
      forearm.position.set(-0.045, -0.30, 0.035);
      forearm.rotation.z = -0.22;
      forearm.rotation.x = 0.14;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.072, 0.24, 10, 1, true), sleeveMat);
      cuff.position.set(-0.048, -0.31, 0.036);
      cuff.rotation.z = -0.22;
      cuff.rotation.x = 0.14;
      grp.add(wrist, forearm, cuff);

      grp.position.set(-5.285, 1.44, -2.02);
      grp.userData = { baseX: -5.285, baseY: 1.44, baseZ: -2.02 };
      grp.visible = false;
      return grp;
    };
    h.windowHandMesh = buildWindowHand();
    S.add(h.windowHandMesh);

    // 4b. Tall silent Church Nave shadow silhouette (for one-time Iconostasis candle-shadow pass)
    h.churchShadowMesh = buildShroudedFigure(false, 0x121418);
    h.churchShadowMesh.scale.set(0.92, 1.08, 0.92);
    h.churchShadowMesh.position.set(13.1, -0.50, -2.45);
    h.churchShadowMesh.visible = false;
    S.add(h.churchShadowMesh);

    // 4c. Falling Basement Ceiling Dust Flutter burst shaken loose by overhead Ground Floor footsteps
    const bDustCount = 56;
    const bdPos = new Float32Array(bDustCount * 3);
    const bdVel = new Float32Array(bDustCount * 3);
    const bdGeo = new THREE.BufferGeometry();
    bdGeo.setAttribute('position', new THREE.BufferAttribute(bdPos, 3));
    const bdMat = new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(moteC),
      color: 0xd8cdb8,
      size: 0.058,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    h.basementDust = new THREE.Points(bdGeo, bdMat);
    h.basementDust.visible = false;
    h.basementDust.userData = { vel: bdVel };
    h.basementDustTimer = 0;
    h.basementBulbImpulse = 0;
    h.triggerBasementDust = function (cx, cz) {
      const arr = this.basementDust.geometry.attributes.position.array;
      const vel = this.basementDust.userData.vel;
      for (let i = 0; i < bDustCount; i++) {
        arr[i * 3] = cx + (Math.random() - 0.5) * 2.1;
        arr[i * 3 + 1] = -0.14 - Math.random() * 0.28;
        arr[i * 3 + 2] = cz + (Math.random() - 0.5) * 2.1;
        vel[i * 3] = (Math.random() - 0.5) * 0.14;
        vel[i * 3 + 1] = -0.42 - Math.random() * 0.55;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.14;
      }
      this.basementDust.geometry.attributes.position.needsUpdate = true;
      this.basementDust.visible = true;
      this.basementDustTimer = 2.6;
    };
    S.add(h.basementDust);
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
    if (this.basementBulbImpulse) {
      this.basementBulbImpulse *= Math.max(0, 1 - dt * 1.8);
    }
    this.basementPivot.rotation.z = Math.sin(time * 1.45) * 0.09 + Math.sin(time * 5.8) * (this.basementBulbImpulse || 0);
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

    if (this.dustMotes) {
      const da = this.dustMotes.geometry.attributes.position.array;
      for (let i = 0; i < da.length; i += 3) {
        da[i + 1] += Math.sin(time * 0.6 + i) * 0.022 * dt;
        da[i] += Math.cos(time * 0.4 + i) * 0.018 * dt;
      }
      this.dustMotes.geometry.attributes.position.needsUpdate = true;
    }

    // Falling Basement Ceiling Dust Flutter shaken loose by Ground Floor footsteps overhead
    if (this.basementDust && this.basementDustTimer > 0) {
      this.basementDustTimer = Math.max(0, this.basementDustTimer - dt);
      const bda = this.basementDust.geometry.attributes.position.array;
      const bdv = this.basementDust.userData.vel;
      for (let i = 0; i < bda.length; i += 3) {
        bda[i] += (bdv[i] + Math.sin(time * 2.4 + i) * 0.06) * dt;
        bda[i + 1] = Math.max(-3.05, bda[i + 1] + bdv[i + 1] * dt);
        bda[i + 2] += (bdv[i + 2] + Math.cos(time * 2.1 + i) * 0.06) * dt;
      }
      this.basementDust.geometry.attributes.position.needsUpdate = true;
      const fade = Math.min(1, this.basementDustTimer / 0.85);
      this.basementDust.material.opacity = fade * 0.68;
      if (this.basementDustTimer <= 0) this.basementDust.visible = false;
    }

    // Articulated Uncanny Animation for The Echo (ribcage breathing, creeping arms, tattered hem, off-axis neck snap)
    const animateShrouded = (fig, isStalker) => {
      if (!fig || !fig.visible) return;
      const ud = fig.userData;
      // Shallow irregular undead ribcage breathing expansion
      const breath = 0.5 + 0.5 * Math.sin(time * (isStalker ? 1.72 : 1.15)) + 0.22 * Math.sin(time * 0.68);
      if (ud.coat) {
        ud.coat.scale.set(1 + breath * 0.032, 1 + breath * 0.010, 1 + breath * 0.044);
      }
      if (ud.ribcage) {
        ud.ribcage.scale.set(1 + breath * 0.055, 1 + breath * 0.025, 1 + breath * 0.068);
      }
      if (ud.shoulders) {
        ud.shoulders.position.y = (ud.baseShoulderY || 1.66) + breath * 0.022;
      }
      if (ud.hemStrips) {
        const draftAmp = ud.stalking ? 0.13 : 0.065;
        for (const hs of ud.hemStrips) {
          hs.rotation.x = (hs.userData.baseRotX || 0.08) + Math.sin(time * 2.3 + hs.userData.phase) * draftAmp;
          hs.rotation.z = Math.cos(time * 1.7 + hs.userData.phase) * (draftAmp * 0.55);
        }
      }
      if (ud.leftArm && ud.rightArm) {
        const armY = (ud.baseArmY || 1.64) + breath * 0.020;
        ud.leftArm.position.y = armY;
        ud.rightArm.position.y = armY;
        const stalkBias = ud.stalking ? -0.24 : -0.05;
        ud.leftArm.rotation.x = stalkBias + Math.sin(time * 1.18) * 0.12 + Math.sin(time * 0.47) * 0.05;
        ud.rightArm.rotation.x = stalkBias + Math.sin(time * 1.18 + 2.4) * 0.11 + Math.cos(time * 0.53) * 0.05;
        ud.leftArm.rotation.z = -0.06 + Math.sin(time * 0.85) * 0.055;
        ud.rightArm.rotation.z = 0.06 - Math.cos(time * 0.82) * 0.055;
        if (ud.leftElbow && ud.rightElbow) {
          ud.leftElbow.rotation.x = (ud.stalking ? -0.32 : -0.14) + Math.sin(time * 1.45 + 0.6) * 0.09;
          ud.rightElbow.rotation.x = (ud.stalking ? -0.28 : -0.12) + Math.cos(time * 1.38) * 0.09;
        }
      }
      if (isStalker && ud.head) {
        ud.head.position.y = (ud.baseHeadY || 1.94) + breath * 0.014;
        ud.twitchTimer -= dt;
        if (ud.twitchTimer <= 0) {
          // Silent Hill / RE7 uncanny stillness punctuated by sharp off-axis neck snaps
          const snap = Math.random() < 0.34;
          ud.twitchTimer = snap ? (0.16 + Math.random() * 0.38) : (0.55 + Math.random() * 1.15);
          ud.twitchAngle = snap ? (Math.random() < 0.5 ? -1 : 1) * (0.24 + Math.random() * 0.24) : (Math.random() - 0.5) * 0.08;
          ud.twitchPitch = snap ? (Math.random() - 0.35) * 0.20 : (Math.random() - 0.5) * 0.05;
          ud.twitchYaw = ud.searchingBlind ? Math.sin(time * 1.6) * 0.34 : (snap ? (Math.random() - 0.5) * 0.16 : 0);
        }
        const snapRate = Math.min(1, dt * 28);
        ud.head.rotation.z += (ud.twitchAngle - ud.head.rotation.z) * snapRate;
        ud.head.rotation.x += (ud.twitchPitch - ud.head.rotation.x) * Math.min(1, dt * 18);
        const tgtYaw = ud.searchingBlind ? Math.sin(time * 1.35) * 0.38 : ud.twitchYaw;
        ud.head.rotation.y += (tgtYaw - ud.head.rotation.y) * Math.min(1, dt * 10);
      }
    };

    animateShrouded(this.stalker, true);
    animateShrouded(this.porchShadow, false);
    animateShrouded(this.churchShadowMesh, false);
  };

  window.ODNUSHKA_HOUSE_FX = { version: 2 };
})();
