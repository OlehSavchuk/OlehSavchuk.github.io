// COUNTY LINE // 1924 — Photorealistic Hohol (Viy) Horror Entities: The Pannochka, Viy & Upgraded Echo
// Zero cartoon glowing balls — dead-pale burial textures, hunched earth-and-root Viy, 18s Chalk Circle Vigil

(function () {
  'use strict';

  function makeTex(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Procedural 256x256 Dead-Pale Sunken-Eye Gaunt Face for The Pannochka (NO cartoon white glow!)
  function makePannochkaFaceMat() {
    const tex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#08080a'; ctx.fillRect(0, 0, w, h);
      // Dead-pale porcelain-ash face gradient centered at UV (0.5, 0.5)
      const fg = ctx.createRadialGradient(128, 126, 10, 128, 128, 84);
      fg.addColorStop(0.0, '#b5b2a8');
      fg.addColorStop(0.52, '#797c82');
      fg.addColorStop(0.82, '#22242b');
      fg.addColorStop(1.0, '#060608');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(128, 130, 56, 78, 0, 0, Math.PI * 2); ctx.fill();
      // Bruised hollow cheekbones & faint bluish temple veins
      ctx.fillStyle = 'rgba(20,18,28,0.52)';
      ctx.beginPath(); ctx.ellipse(96, 148, 13, 25, 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(160, 148, 13, 25, -0.24, 0, Math.PI * 2); ctx.fill();
      // Deep bruised grey-violet sunken eye hollows + dark recessed sockets (tiny damp glint only!)
      for (const ex of [106, 150]) {
        const bg = ctx.createRadialGradient(ex, 114, 3, ex, 114, 18);
        bg.addColorStop(0, '#020204');
        bg.addColorStop(0.55, '#191420');
        bg.addColorStop(1, 'rgba(28,24,36,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(ex, 114, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#010102';
        ctx.beginPath(); ctx.ellipse(ex, 114, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(170,186,204,0.34)';
        ctx.fillRect(ex - 1, 113, 2, 1.5);
      }
      // Narrow shadowed nose ridge & dried-ink silently parted mouth
      ctx.fillStyle = 'rgba(26,24,30,0.45)'; ctx.fillRect(126, 116, 4, 24);
      const mg = ctx.createRadialGradient(128, 164, 2, 128, 164, 16);
      mg.addColorStop(0, '#070305'); mg.addColorStop(0.55, '#241418'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.ellipse(128, 164, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.74, metalness: 0.04 });
  }

  // Damp soil-stained pale linen burial shroud texture
  function makeShroudMat(opacity = 0.90) {
    const tex = makeTex(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#8f9396');
      g.addColorStop(0.55, '#6d7074');
      g.addColorStop(0.84, '#3a3834');
      g.addColorStop(1, '#1c1814');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(20,22,26,0.14)' : 'rgba(200,208,216,0.08)';
        ctx.fillRect((i * 19) % w, 0, 4 + (i % 5) * 2, h);
      }
    });
    return new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.94, metalness: 0.02, transparent: true, opacity, side: THREE.DoubleSide,
    });
  }

  // Earth, wet grave mud, moss & gnarled bark texture for Viy
  function makeViyEarthMat() {
    const tex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1b1713'; ctx.fillRect(0, 0, w, h);
      let s = 1835;
      const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 520; i++) {
        const c = 18 + Math.floor(r() * 34);
        ctx.fillStyle = r() < 0.28 ? `rgba(28,44,24,0.45)` : `rgba(${c + 8},${c + 2},${c - 4},0.55)`;
        ctx.fillRect(r() * w, r() * h, 4 + r() * 14, 6 + r() * 22);
      }
      ctx.strokeStyle = 'rgba(66,54,40,0.45)'; ctx.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const x = r() * w, y = r() * h;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + (r() - 0.5) * 40, y + 25, x + (r() - 0.5) * 40, y + 55, x + (r() - 0.5) * 24, y + 80);
        ctx.stroke();
      }
    });
    return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.06, roughness: 0.97, metalness: 0.06 });
  }

  // Weathered Pale-Stone Burial Face for Viy (deep crevices, iron-shadowed brow)
  function makeViyFaceMat() {
    const tex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#24221f'; ctx.fillRect(0, 0, w, h);
      const fg = ctx.createRadialGradient(128, 128, 14, 128, 128, 92);
      fg.addColorStop(0, '#7c786e'); fg.addColorStop(0.65, '#4b4842'); fg.addColorStop(1, '#1a1816');
      ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(16,14,12,0.72)'; ctx.lineWidth = 3;
      for (let y = 78; y <= 98; y += 9) {
        ctx.beginPath(); ctx.moveTo(82, y); ctx.quadraticCurveTo(128, y + 6, 174, y); ctx.stroke();
      }
      // Deep shadowed lower jaw crevice
      ctx.fillStyle = '#070606';
      ctx.beginPath(); ctx.ellipse(128, 174, 28, 11, 0, 0, Math.PI * 2); ctx.fill();
    });
    return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.05, roughness: 0.92, metalness: 0.1 });
  }

  function makeSoftMistSpriteMat(rgbaInner, opacity) {
    const tex = makeTex(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      g.addColorStop(0, rgbaInner); g.addColorStop(0.55, 'rgba(130,152,180,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    });
    return new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  }

  // Clone shared monsterShroud PBR material cleanly with custom tint, with procedural fallback
  function cloneShroudPBR(baseShroudMat, hexColor, opts = {}, fallbackFn = null) {
    if (baseShroudMat && typeof baseShroudMat.clone === 'function') {
      const m = baseShroudMat.clone();
      m.color = new THREE.Color(hexColor);
      m.roughness = opts.roughness !== undefined ? opts.roughness : 0.95;
      m.metalness = opts.metalness !== undefined ? opts.metalness : 0.02;
      m.side = opts.side !== undefined ? opts.side : THREE.DoubleSide;
      if (opts.transparent) {
        m.transparent = true;
        m.opacity = opts.opacity !== undefined ? opts.opacity : 0.9;
      } else {
        m.transparent = false;
        m.opacity = 1.0;
      }
      if (opts.depthWrite !== undefined) m.depthWrite = opts.depthWrite;
      if (opts.normalScale !== undefined && m.normalScale) {
        m.normalScale = new THREE.Vector2(opts.normalScale, opts.normalScale);
      }
      return m;
    }
    if (typeof fallbackFn === 'function') return fallbackFn();
    return new THREE.MeshStandardMaterial({
      color: hexColor,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.95,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.03,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1.0,
      depthWrite: opts.depthWrite !== undefined ? opts.depthWrite : true,
      side: opts.side !== undefined ? opts.side : THREE.DoubleSide,
    });
  }

  // Corroded Dark-Iron Plate Texture for Viy's Heavy Hanging Eyelids (pitted forged iron, zero cartoon glow!)
  function makeCorrodedIronMat() {
    const tex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1b1918'; ctx.fillRect(0, 0, w, h);
      let s = 1924;
      const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 640; i++) {
        const rust = r() < 0.32;
        if (rust) {
          ctx.fillStyle = `rgba(${56 + Math.floor(r() * 34)},${28 + Math.floor(r() * 18)},${18 + Math.floor(r() * 12)},${0.28 + r() * 0.36})`;
        } else {
          const v = 18 + Math.floor(r() * 26);
          ctx.fillStyle = `rgba(${v},${v + 1},${v + 3},${0.35 + r() * 0.45})`;
        }
        ctx.fillRect(r() * w, r() * h, 3 + r() * 14, 3 + r() * 16);
      }
      // Forged iron seam lines & hammered corrosion pits
      ctx.strokeStyle = 'rgba(8,7,7,0.72)'; ctx.lineWidth = 2;
      for (let y = 32; y < h; y += 44) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + (r() - 0.5) * 6); ctx.stroke();
      }
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = 'rgba(6,5,5,0.68)';
        ctx.beginPath(); ctx.arc(r() * w, r() * h, 1.5 + r() * 3.5, 0, Math.PI * 2); ctx.fill();
      }
    });
    return new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: 0.045, color: 0x3b3430, roughness: 0.74, metalness: 0.78,
    });
  }

  // ENTITY 1 — THE PANNOCHKA (Aged ivory-ash monsterShroud funeral dress, slow trailing veil ribbons & articulated reaching forearms)
  function buildPannochka(baseShroudMat) {
    const grp = new THREE.Group();
    const shroudMat = cloneShroudPBR(
      baseShroudMat, 0x8e969e,
      { roughness: 0.94, metalness: 0.02, transparent: true, opacity: 0.94, normalScale: 1.4 },
      () => makeShroudMat(0.92)
    );
    const veilMat = cloneShroudPBR(
      baseShroudMat, 0x8e969e,
      { roughness: 0.95, metalness: 0.01, transparent: true, opacity: 0.44, depthWrite: false, normalScale: 1.1 },
      () => makeShroudMat(0.42)
    );
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xa2a5a1, roughness: 0.80, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: 0.92, side: THREE.DoubleSide });
    const twigMat = new THREE.MeshStandardMaterial({ color: 0x261f1a, roughness: 0.96 });

    // Sculpted 32-segment LatheGeometry ragged funeral dress
    const pts = [
      new THREE.Vector2(0.45, 0.02), new THREE.Vector2(0.37, 0.34), new THREE.Vector2(0.26, 0.74),
      new THREE.Vector2(0.18, 1.12), new THREE.Vector2(0.22, 1.38), new THREE.Vector2(0.17, 1.54),
      new THREE.Vector2(0.08, 1.62),
    ];
    const shroudGeo = new THREE.LatheGeometry(pts, 32);
    const sp = shroudGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
      const a = Math.atan2(z, x);
      const wave = 1 + Math.sin(a * 6) * 0.08 + Math.cos(a * 4) * 0.06;
      sp.setX(i, x * wave * 1.05);
      sp.setZ(i, z * wave * 0.82);
      if (y < 0.25) sp.setY(i, Math.max(0.0, y + Math.sin(a * 9) * 0.08));
    }
    shroudGeo.computeVertexNormals();
    const shroud = new THREE.Mesh(shroudGeo, shroudMat);
    shroud.castShadow = true; shroud.receiveShadow = true;
    grp.add(shroud);

    // 8 Ragged Tapered Trailing Funeral Veil Ribbons (draped from shoulders & crown for eerie slow flutter!)
    const veils = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25;
      const isCrownTrain = i >= 5;
      const len = isCrownTrain ? (1.42 + (i % 2) * 0.22) : (1.18 + (i % 3) * 0.16);
      const w = isCrownTrain ? 0.24 : 0.26;
      const vGeo = new THREE.PlaneGeometry(w, len, 2, 8);
      vGeo.translate(0, -len * 0.5, 0);
      const vp = vGeo.attributes.position;
      for (let k = 0; k < vp.count; k++) {
        const vy = vp.getY(k);
        const t = Math.min(1, Math.abs(vy) / len);
        // Subtle cloth billow + tattered frayed tapering toward ribbon tips
        vp.setZ(k, Math.sin(t * Math.PI) * 0.055);
        if (t > 0.62) vp.setX(k, vp.getX(k) * (1 - (t - 0.62) * 1.45));
      }
      vGeo.computeVertexNormals();
      const v = new THREE.Mesh(vGeo, veilMat);
      if (isCrownTrain) {
        const backA = Math.PI + (i - 6) * 0.42;
        v.position.set(Math.sin(backA) * 0.15, 1.72, Math.cos(backA) * 0.14 - 0.04);
        v.rotation.y = backA;
      } else {
        v.position.set(Math.cos(a) * 0.19, 1.52, Math.sin(a) * 0.16);
        v.rotation.y = -a + Math.PI * 0.5;
      }
      v.userData = { baseAngle: a, phase: i * 0.92, isCrownTrain, baseRotX: isCrownTrain ? 0.12 : 0.04 };
      grp.add(v); veils.push(v);
    }

    // Articulated Shoulders + Flowing Tattered Burial Sleeves + Pale Reaching Forearms & 5-Fingered Hands
    const makeArm = (s) => {
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(s * 0.21, 1.45, 0.04);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.30, 6, 8), shroudMat);
      upperArm.position.set(s * 0.02, -0.15, 0.05);
      upperArm.rotation.x = -0.34;
      upperArm.rotation.z = s * 0.08;

      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.52, 12, 1, true), shroudMat);
      sleeve.position.set(s * 0.02, -0.22, 0.08);
      sleeve.rotation.x = -0.38;
      sleeve.castShadow = true;

      // Hanging tattered sleeve ribbon below elbow
      const cuffGeo = new THREE.PlaneGeometry(0.14, 0.44, 1, 5);
      cuffGeo.translate(0, -0.22, 0);
      const sleeveTail = new THREE.Mesh(cuffGeo, veilMat);
      sleeveTail.position.set(s * 0.03, -0.30, 0.12);
      sleeveTail.rotation.y = s * Math.PI * 0.45;
      sleeveTail.userData = { phase: s * 1.4 + 0.5, baseRotX: 0.08 };
      veils.push(sleeveTail);

      // Articulated Elbow Pivot carrying pale gaunt forearm, wrist & 5 splayed bony fingers
      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(s * 0.035, -0.30, 0.12);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.34, 6, 10), skinMat);
      forearm.position.set(0, -0.08, 0.16);
      forearm.rotation.x = -1.08;
      forearm.castShadow = true;

      const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), skinMat);
      wrist.scale.set(0.9, 0.72, 1.1);
      wrist.position.set(0, -0.155, 0.34);

      const handPivot = new THREE.Group();
      handPivot.position.set(0, -0.155, 0.34);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.022, 0.098), skinMat);
      palm.position.set(0, 0, 0.052);
      handPivot.add(palm);

      const fingerSpecs = [
        { x: -s * 0.032, z: 0.068, len: 0.064, ry: -s * 0.44, rx: 0.14 },
        { x: -s * 0.020, z: 0.104, len: 0.088, ry: -s * 0.09, rx: 0.18 },
        { x: -s * 0.004, z: 0.110, len: 0.098, ry: 0.0, rx: 0.22 },
        { x: s * 0.011, z: 0.105, len: 0.090, ry: s * 0.08, rx: 0.20 },
        { x: s * 0.024, z: 0.094, len: 0.072, ry: s * 0.18, rx: 0.16 },
      ];
      for (const fs of fingerSpecs) {
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0062, fs.len, 5), skinMat);
        finger.rotation.x = Math.PI * 0.5 + fs.rx;
        finger.rotation.z = fs.ry;
        finger.position.set(fs.x, -fs.len * 0.10, fs.z + fs.len * 0.38);
        handPivot.add(finger);
      }

      elbowPivot.add(forearm, wrist, handPivot);
      shoulderPivot.add(upperArm, sleeve, sleeveTail, elbowPivot);
      return { shoulderPivot, elbowPivot, handPivot };
    };
    const leftArmRig = makeArm(-1), rightArmRig = makeArm(1);
    grp.add(leftArmRig.shoulderPivot, rightArmRig.shoulderPivot);

    // Pale Gaunt Head, Curtain of Raven-Black Hair & Crooked Funeral Wreath
    const head = new THREE.Group();
    head.position.set(0, 1.74, 0.06);
    const skullGeo = new THREE.SphereGeometry(0.125, 22, 18);
    skullGeo.scale(0.84, 1.18, 0.92);
    const skull = new THREE.Mesh(skullGeo, makePannochkaFaceMat());
    skull.rotation.y = -Math.PI * 0.5; // Align procedural face center (+X) to +Z!
    head.add(skull);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.136, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), hairMat);
    hairCap.scale.set(0.92, 1.16, 1.05); hairCap.position.set(0, 0.025, -0.02);
    head.add(hairCap);
    const hairStrands = [];
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 0.24 + (i / 11) * Math.PI * 1.52; // Frames sides & back, leaving pale face clear!
      const len = 0.62 + (i % 3) * 0.16;
      const stGeo = new THREE.PlaneGeometry(0.075, len, 1, 4);
      stGeo.translate(0, -len * 0.5, 0);
      const st = new THREE.Mesh(stGeo, hairMat);
      st.position.set(Math.sin(a) * 0.125, 0.06, Math.cos(a) * 0.12);
      st.rotation.y = a;
      st.userData = { phase: i * 0.72 };
      head.add(st); hairStrands.push(st);
    }
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.016, 6, 18), twigMat);
    wreath.rotation.x = Math.PI * 0.5 + 0.14; wreath.rotation.y = 0.12; wreath.position.set(0, 0.11, -0.01);
    head.add(wreath);
    grp.add(head);

    const hoverMist = new THREE.Sprite(makeSoftMistSpriteMat('rgba(175,195,220,0.22)', 0.34));
    hoverMist.position.set(0, 0.05, 0); hoverMist.scale.set(1.5, 0.55, 1);
    grp.add(hoverMist);

    grp.userData = {
      head,
      leftArm: leftArmRig.shoulderPivot,
      rightArm: rightArmRig.shoulderPivot,
      leftElbow: leftArmRig.elbowPivot,
      rightElbow: rightArmRig.elbowPivot,
      leftHand: leftArmRig.handPivot,
      rightHand: rightArmRig.handPivot,
      veils,
      hairStrands,
    };
    grp.visible = false;
    return grp;
  }

  // ENTITY 2 — VIY ("Lift My Eyelids!"): 2.45m tall hunched earth-and-root hulk in damp grave-clay dark linen rags & corroded dark-iron eyelids
  function buildViy(baseShroudMat) {
    const grp = new THREE.Group();
    const earthMat = makeViyEarthMat();
    const graveRagMat = cloneShroudPBR(
      baseShroudMat, 0x3a3732,
      { roughness: 0.97, metalness: 0.04, normalScale: 1.65 },
      () => new THREE.MeshStandardMaterial({ color: 0x3a3732, roughness: 0.97, metalness: 0.04, side: THREE.DoubleSide })
    );
    const graveRagHemMat = cloneShroudPBR(
      baseShroudMat, 0x3a3732,
      { roughness: 0.97, metalness: 0.03, transparent: true, opacity: 0.92, normalScale: 1.55 },
      () => new THREE.MeshStandardMaterial({ color: 0x3a3732, roughness: 0.97, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
    );
    const mossBark = new THREE.MeshStandardMaterial({ color: 0x22291c, roughness: 0.98 });
    const chainMat = new THREE.MeshStandardMaterial({ color: 0x2a1f19, roughness: 0.82, metalness: 0.72 });
    const corrodedIronMat = makeCorrodedIronMat();
    const lidBrowMat = new THREE.MeshStandardMaterial({ color: 0x45423d, roughness: 0.92, metalness: 0.16 });
    const socketVoidMat = new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 0.98, metalness: 0.0 });
    const deadEyeMat = new THREE.MeshStandardMaterial({ color: 0x23211e, roughness: 0.22, metalness: 0.08 });

    // Heavy lumbering root-trunk legs
    const makeLeg = (s) => {
      const piv = new THREE.Group();
      piv.position.set(s * 0.24, 0.96, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.96, 10), earthMat);
      thigh.position.y = -0.48; thigh.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.40), earthMat);
      foot.position.set(0, -0.88, 0.08);
      piv.add(thigh, foot);
      return piv;
    };
    const leftLeg = makeLeg(-1), rightLeg = makeLeg(1);
    grp.add(leftLeg, rightLeg);

    // Articulated Upper Body Pivot at waist (y = 1.02) for stomping forward lean & heavy breathing rise!
    const upperBody = new THREE.Group();
    upperBody.position.set(0, 1.02, 0);
    grp.add(upperBody);

    // Massive hunched earth-encrusted torso
    const torsoPts = [
      new THREE.Vector2(0.42, -0.17), new THREE.Vector2(0.48, 0.23), new THREE.Vector2(0.56, 0.63),
      new THREE.Vector2(0.52, 1.00), new THREE.Vector2(0.30, 1.20), new THREE.Vector2(0.0, 1.24),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 16);
    torsoGeo.scale(1.14, 1.0, 0.88);
    const torso = new THREE.Mesh(torsoGeo, earthMat);
    torso.castShadow = true; torso.receiveShadow = true;
    upperBody.add(torso);

    // Damp Grave-Clay Dark Linen Burial Rags draped over hunched shoulders & waist (monsterShroud 0x3a3732)
    const shoulderGroup = new THREE.Group();
    shoulderGroup.position.set(0, 0.94, 0);
    upperBody.add(shoulderGroup);

    const hump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), mossBark);
    hump.scale.set(1.25, 0.95, 0.92); hump.position.set(0, 0.02, -0.14); hump.castShadow = true;
    shoulderGroup.add(hump);

    // Hunched shoulder burial shroud mantle wrapping broad shoulders & upper back
    const mantleGeo = new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
    mantleGeo.scale(1.18, 0.86, 0.96);
    const mantle = new THREE.Mesh(mantleGeo, graveRagMat);
    mantle.position.set(0, 0.04, -0.04);
    mantle.rotation.x = -0.18;
    mantle.castShadow = true; mantle.receiveShadow = true;
    shoulderGroup.add(mantle);

    // Layered hanging tattered grave-clay rags draped down from hunched shoulders & waist
    const graveRags = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const len = 0.74 + (i % 3) * 0.22;
      const w = 0.24 + (i % 2) * 0.08;
      const rGeo = new THREE.PlaneGeometry(w, len, 2, 5);
      rGeo.translate(0, -len * 0.5, 0);
      const rp = rGeo.attributes.position;
      for (let v = 0; v < rp.count; v++) {
        const t = Math.min(1, Math.abs(rp.getY(v)) / len);
        rp.setZ(v, Math.sin(t * Math.PI) * 0.05);
        if (t > 0.66) rp.setX(v, rp.getX(v) * (1 - (t - 0.66) * 1.35));
      }
      rGeo.computeVertexNormals();
      const rag = new THREE.Mesh(rGeo, graveRagHemMat);
      rag.position.set(Math.sin(a) * 0.52, -0.02, Math.cos(a) * 0.42);
      rag.rotation.y = a;
      rag.userData = { phase: i * 0.85, baseRotX: 0.08 };
      shoulderGroup.add(rag);
      graveRags.push(rag);
    }

    // Lower burial waist shroud strips hanging between legs
    for (let i = 0; i < 5; i++) {
      const a = -0.7 + (i / 4) * 1.4 + (i % 2 === 0 ? 0 : Math.PI);
      const len = 0.64 + (i % 2) * 0.14;
      const wGeo = new THREE.PlaneGeometry(0.24, len, 1, 4);
      wGeo.translate(0, -len * 0.5, 0);
      const wRag = new THREE.Mesh(wGeo, graveRagHemMat);
      wRag.position.set(Math.sin(a) * 0.42, 0.02, Math.cos(a) * 0.34);
      wRag.rotation.y = a;
      wRag.userData = { phase: i * 1.1 + 2.0, baseRotX: 0.05 };
      upperBody.add(wRag);
      graveRags.push(wRag);
    }

    // Gnarled roots erupting through hunched shoulders & back
    const rootCoords = [
      [-0.46, 0.00, -0.05, 0.65, 0.3], [0.48, -0.02, -0.08, -0.62, 0.25],
      [-0.32, 0.19, -0.22, 0.45, -0.5], [0.34, 0.22, -0.20, -0.48, -0.45],
      [-0.42, -0.48, -0.16, 0.72, 0.4], [0.44, -0.54, -0.12, -0.68, 0.35],
    ];
    for (const [rx, ry, rz, rotZ, rotX] of rootCoords) {
      const root = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.56, 6), mossBark);
      root.position.set(rx, ry, rz); root.rotation.set(rotX, 0, rotZ);
      shoulderGroup.add(root);
    }

    // Rusted Iron Burial Chains draped across chest
    for (let i = 0; i < 9; i++) {
      const f = i / 8;
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 10), chainMat);
      link.position.set(-0.42 + f * 0.84, -0.08 - Math.sin(f * Math.PI) * 0.48, 0.40 - Math.abs(f - 0.5) * 0.24);
      link.rotation.y = (i % 2) * Math.PI * 0.5;
      shoulderGroup.add(link);
    }

    // Long heavy gnarled arms draped in damp grave-clay shoulder wraps & dangling chains
    const makeArm = (s) => {
      const piv = new THREE.Group();
      piv.position.set(s * 0.56, -0.08, 0.06);
      const sleeveWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.46, 10, 1, true), graveRagMat);
      sleeveWrap.position.set(s * 0.04, -0.24, 0.04);
      sleeveWrap.rotation.x = -0.16;
      const uArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.58, 6, 10), earthMat);
      uArm.position.set(s * 0.04, -0.34, 0.06); uArm.rotation.x = -0.18; uArm.castShadow = true;
      const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.098, 0.58, 6, 10), mossBark);
      lArm.position.set(s * 0.06, -0.86, 0.20); lArm.rotation.x = -0.34; lArm.castShadow = true;
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.12), corrodedIronMat);
      claw.position.set(s * 0.06, -1.24, 0.32);
      piv.add(sleeveWrap, uArm, lArm, claw);
      for (let c = 0; c < 4; c++) {
        const lk = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 5, 8), chainMat);
        lk.position.set(s * 0.08, -1.12 - c * 0.075, 0.26); lk.rotation.y = (c % 2) * 1.4;
        piv.add(lk);
      }
      return piv;
    };
    const leftArm = makeArm(-1), rightArm = makeArm(1);
    shoulderGroup.add(leftArm, rightArm);

    // Sculpted Heavy Pale-Stone Head (reaches 2.45m tall!) with Corroded Dark-Iron Hanging Eyelids (ZERO glowing cartoon eyes!)
    const head = new THREE.Group();
    head.position.set(0, 0.20, 0.22); // world y = 1.02 + 0.94 + 0.20 = 2.16 (+0.288 = 2.448m!)
    const craniumGeo = new THREE.SphereGeometry(0.24, 18, 16);
    craniumGeo.scale(1.06, 1.20, 0.98);
    const cranium = new THREE.Mesh(craniumGeo, makeViyFaceMat());
    cranium.rotation.y = -Math.PI * 0.5; cranium.castShadow = true;
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.095, 0.17), lidBrowMat);
    brow.position.set(0, 0.105, 0.195);
    // Corroded iron brow brace riveted across forehead
    const browIron = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.032, 0.055), corrodedIronMat);
    browIron.position.set(0, 0.084, 0.268);
    head.add(cranium, brow, browIron);

    const makeEyelidSocket = (s) => {
      // Deep shadowed recessed socket + dead dark wet eyeball (ZERO cartoon glow!)
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.068, 0.044), socketVoidMat);
      sock.position.set(s * 0.096, 0.024, 0.210);
      const deadEye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), deadEyeMat);
      deadEye.position.set(s * 0.096, 0.024, 0.214);
      head.add(sock, deadEye);

      // Heavy corroded dark-iron hanging eyelid pivoted at iron brow hinge — rotates negative X to pry UP & OUTWARD!
      const lidPivot = new THREE.Group();
      lidPivot.position.set(s * 0.096, 0.076, 0.248);

      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), corrodedIronMat);
      hinge.rotation.z = Math.PI * 0.5;
      hinge.position.set(0, 0.0, 0.008);

      // Massive drooping corroded dark-iron hanging eyelid plate reaching below cheekbones
      const lidPlate = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.22, 0.038), corrodedIronMat);
      lidPlate.position.set(0, -0.108, 0.012);
      lidPlate.castShadow = true;

      // Reinforced lower weighted iron flange + forged lift-ring & dangling weight links
      const lowerFlange = new THREE.Mesh(new THREE.BoxGeometry(0.130, 0.034, 0.048), corrodedIronMat);
      lowerFlange.position.set(0, -0.214, 0.016);
      const liftRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 10), chainMat);
      liftRing.position.set(0, -0.244, 0.018);
      const dropLink = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.006, 6, 10), chainMat);
      dropLink.position.set(0, -0.278, 0.018);
      dropLink.rotation.y = Math.PI * 0.5;

      // Forged iron rivets along eyelid edge
      for (const rx of [-0.042, 0, 0.042]) {
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), chainMat);
        rivet.position.set(rx, -0.175, 0.032);
        lidPivot.add(rivet);
      }

      lidPivot.add(hinge, lidPlate, lowerFlange, liftRing, dropLink);
      head.add(lidPivot);
      return { lidPivot };
    };
    const lEye = makeEyelidSocket(-1), rEye = makeEyelidSocket(1);
    shoulderGroup.add(head);

    grp.userData = {
      upperBody, torso, shoulderGroup, graveRags,
      head, leftArm, rightArm, leftLeg, rightLeg,
      leftLid: lEye.lidPivot, rightLid: rEye.lidPivot,
      baseShoulderY: 0.94, baseHeadY: 0.20,
      lidOpen: 0, stompPhase: 0,
    };
    grp.visible = false;
    return grp;
  }

  // Subtle Tall Dark Shrouded Silhouette for Scare #2 (Church Nave Iconostasis Candle-Shadow Pass)
  function buildChurchPassShadow(baseShroudMat) {
    const grp = new THREE.Group();
    const shadowMat = cloneShroudPBR(
      baseShroudMat, 0x101216,
      { roughness: 0.98, metalness: 0.02, transparent: true, opacity: 0.92, normalScale: 1.3 },
      () => new THREE.MeshStandardMaterial({ color: 0x0d0f13, roughness: 0.98, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
    );
    const trailMat = cloneShroudPBR(
      baseShroudMat, 0x0b0d11,
      { roughness: 0.98, metalness: 0.01, transparent: true, opacity: 0.62, depthWrite: false, normalScale: 1.0 },
      () => new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.98, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide })
    );

    const cloakPts = [
      new THREE.Vector2(0.38, 0.02), new THREE.Vector2(0.32, 0.42), new THREE.Vector2(0.24, 0.92),
      new THREE.Vector2(0.22, 1.42), new THREE.Vector2(0.26, 1.72), new THREE.Vector2(0.14, 1.90),
    ];
    const cloakGeo = new THREE.LatheGeometry(cloakPts, 20);
    cloakGeo.scale(1.08, 1.0, 0.78);
    const cloak = new THREE.Mesh(cloakGeo, shadowMat);
    cloak.castShadow = true;
    grp.add(cloak);

    const hoodGeo = new THREE.SphereGeometry(0.175, 16, 12);
    hoodGeo.scale(0.92, 1.24, 1.08);
    const hood = new THREE.Mesh(hoodGeo, shadowMat);
    hood.position.set(0, 2.02, 0.05);
    hood.castShadow = true;
    grp.add(hood);

    const trails = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * 0.55 + (i / 5) * Math.PI * 0.9;
      const len = 1.05 + (i % 3) * 0.18;
      const tGeo = new THREE.PlaneGeometry(0.22, len, 1, 5);
      tGeo.translate(0, -len * 0.5, 0);
      const strip = new THREE.Mesh(tGeo, trailMat);
      strip.position.set(Math.sin(a) * 0.24, 1.56, Math.cos(a) * 0.20);
      strip.rotation.y = a;
      strip.userData = { phase: i * 0.9 };
      grp.add(strip);
      trails.push(strip);
    }

    grp.userData = { trails, hood };
    grp.visible = false;
    return grp;
  }

  // Upgrade existing house stalker ("The Echo") with layered tattered cape strips & cold exhaled breath
  function upgradeEchoStalker(stalker, baseShroudMat) {
    if (!stalker || stalker.userData.gogolUpgraded) return;
    stalker.userData.gogolUpgraded = true;
    const ragMat = cloneShroudPBR(
      baseShroudMat, 0x1b1e24,
      { roughness: 0.96, metalness: 0.02, transparent: true, opacity: 0.88, normalScale: 1.35 },
      () => new THREE.MeshStandardMaterial({
        color: 0x0b0c10, roughness: 0.96, transparent: true, opacity: 0.86, side: THREE.DoubleSide,
      })
    );
    const capeStrips = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * 0.65 + (i / 5) * Math.PI * 0.70; // Draped around shoulders & back
      const len = 1.18 + (i % 3) * 0.16;
      const geo = new THREE.PlaneGeometry(0.24, len, 1, 5);
      geo.translate(0, -len * 0.5, 0);
      const strip = new THREE.Mesh(geo, ragMat);
      strip.position.set(Math.sin(a) * 0.26, 1.66, Math.cos(a) * 0.22);
      strip.rotation.y = a;
      strip.userData = { phase: i * 0.95 };
      stalker.add(strip); capeStrips.push(strip);
    }
    stalker.userData.capeStrips = capeStrips;

    if (stalker.userData.head) {
      const breath = new THREE.Sprite(makeSoftMistSpriteMat('rgba(195,216,238,0.34)', 0.0));
      breath.position.set(0, -0.04, 0.18);
      breath.scale.set(0.32, 0.22, 1);
      stalker.userData.head.add(breath);
      stalker.userData.breathSprite = breath;
    }
  }

  class GogolMonsters {
    constructor(game) {
      this.g = game;
      const baseShroudMat = game && game.house && game.house.mats && game.house.mats.monsterShroud;
      this.pannochka = buildPannochka(baseShroudMat);
      this.viy = buildViy(baseShroudMat);
      this.churchPassShadow = buildChurchPassShadow(baseShroudMat);
      const self = this;
      this.vigil = { get active() { return self.vigilActive; } };
      if (game && game.scene) {
        game.scene.add(this.pannochka, this.viy, this.churchPassShadow);
      }
      if (game && game.house && game.house.stalker) {
        upgradeEchoStalker(game.house.stalker, baseShroudMat);
      }
      this.reset();
    }

    reset() {
      this.vigilActive = false;
      this.vigilElapsed = 0;
      this.vigilDuration = 18.0;
      this.bellCount = 0;
      this.coffinScraped = false;
      this.coffinSlide = 0;
      this.viySpawned = false;
      this.viyZ = -2.25;
      this.viyStompTimer = 0;
      this.pannochkaAngle = Math.PI;
      this.rushTimer = 4.2;
      this.rushPhase = 0; // >0 while lunging at chalk edge
      this.lungeCooldown = 0;
      this.jumpscareTimer = 0;
      this.jumpscareEntity = null;

      // Ambient cemetery / riverbank sighting & spatial horror sound timers
      this.sightingTimer = 14.0;
      this.sightingActive = null; // { mode, timer, startPos, endPos, spotted }
      this.whisperTimer = 19.0;
      this.owlTimer = 24.0;

      this.pannochka.visible = false;
      this.viy.visible = false;
      this.viy.userData.lidOpen = 0;
      if (this.viy.userData.upperBody) {
        this.viy.userData.upperBody.rotation.set(0, 0, 0);
      }
      if (this.churchPassShadow) {
        this.churchPassShadow.visible = false;
      }

      const ch = this.g && this.g.house && this.g.house.church;
      if (ch) {
        ch.vigilCandleDim = 0;
        ch.chalkFlare = 0;
        if (ch.coffinLid && ch.coffinLid.userData && ch.coffinLid.userData.restPos) {
          ch.coffinLid.position.copy(ch.coffinLid.userData.restPos);
          ch.coffinLid.rotation.set(0, ch.coffinLid.userData.restRotY || 0.08, 0);
        }
      }
    }

    _sfx(methodName, fallbackFn, ...args) {
      const a = this.g && this.g.audio;
      if (a && typeof a[methodName] === 'function') {
        try { a[methodName](...args); return; } catch (_) {}
      }
      if (typeof fallbackFn === 'function' && a) {
        try { fallbackFn(a); } catch (_) {}
      }
    }

    // Begins the unforgettable 18-second Hohol Viy Midnight Vigil inside the 1909 Wooden Church!
    startChurchVigil() {
      const g = this.g, h = g.house, ch = h && h.church;
      if (!ch || this.vigilActive) return;
      const flags = g.puzzles && g.puzzles.flags;
      if (flags && flags.churchVigilDone) {
        ch.pullBellRope();
        this._sfx('playChurchBell', (a) => a.playUnlockChime(), ch.bellRopePos);
        g.whisper('The bronze bell rings clearly across the quiet snow. The church is finally at peace.', false);
        return;
      }

      this.vigilActive = true;
      this.vigilElapsed = 0;
      this.bellCount = 1;
      this.coffinScraped = false;
      this.coffinSlide = 0;
      this.viySpawned = false;
      this.viyZ = -2.25;
      this.viyStompTimer = 1.25;
      this.pannochkaAngle = Math.PI;
      this.rushTimer = 4.4;
      this.rushPhase = 0;
      this.lungeCooldown = 0;
      this.sightingActive = null;
      this.pannochka.visible = false;
      this.viy.visible = false;
      this.viy.userData.lidOpen = 0;

      // Boom 1st bronze bell, slam & rattle doors, dim altar candles!
      ch.pullBellRope();
      ch.doorsOpen = false;
      ch.doorRattleTimer = 2.6;
      ch.vigilCandleDim = 0.72;
      g.shakeMag = Math.max(g.shakeMag, 0.30);
      g.glitchFlash = Math.max(g.glitchFlash, 0.72);
      this._sfx('playChurchBell', (a) => a.playHorrorSting(true), ch.bellRopePos);
      this._sfx('playDoorSlam', (a) => a.playFurnaceBang(ch.doorPos), ch.doorPos);

      const chalkDrawn = !!(ch.chalkCircleMesh && ch.chalkCircleMesh.visible) || !!(flags && flags.chalkDrawn);
      if (chalkDrawn) {
        g.whisper('THE BRONZE BELL TOLLS!! STEP INSIDE THE SILVER CHALK CIRCLE & HOLD YOUR NERVE!', true);
      } else {
        g.whisper('THE CHURCH DOORS SLAM SHUT!! NO CHALK CIRCLE IS DRAWN — DRAW SILVER CHALK AT THE LECTERN NOW!!', true);
      }
    }

    _triggerEntityJumpscare(who) {
      const g = this.g;
      this.vigilActive = false;
      this.jumpscareTimer = 0.92;
      this.jumpscareEntity = who === 'viy' ? this.viy : this.pannochka;
      this.jumpscareEntity.visible = true;
      if (who === 'viy') this.viy.userData.lidOpen = 1.0;
      this._sfx('playJumpscare', (a) => a.playHorrorSting(true));
      if (typeof g.releaseLock === 'function') g.releaseLock();
    }

    _animateEntityMeshes(dt, time) {
      // 1. Animate The Pannochka's eerie slow funeral veil flutter, hair curtain & pale reaching articulated forearms
      if (this.pannochka.visible) {
        const u = this.pannochka.userData;
        const rushing = this.rushPhase > 0;
        const veilSpeed = rushing ? 2.15 : 1.35;
        const veilAmp = rushing ? 0.19 : 0.125;
        for (const v of u.veils) {
          const ph = v.userData.phase || 0;
          const baseX = v.userData.baseRotX || 0.04;
          v.rotation.x = baseX + Math.sin(time * veilSpeed + ph) * veilAmp + Math.sin(time * 0.68 + ph * 1.6) * 0.045;
          v.rotation.z = Math.cos(time * (veilSpeed * 0.72) + ph) * (veilAmp * 0.68);
        }
        for (const hs of u.hairStrands) {
          hs.rotation.x = 0.08 + Math.sin(time * 2.1 + hs.userData.phase) * 0.085;
        }

        if (this.vigilActive) {
          // Pale articulated forearms reach slowly & hauntingly toward the Chalk Circle during the Church Vigil!
          const shoulderLift = rushing ? -0.44 : -0.26;
          u.leftArm.rotation.x = shoulderLift + Math.sin(time * 1.45) * 0.085;
          u.rightArm.rotation.x = shoulderLift + Math.sin(time * 1.45 + 1.8) * 0.085;
          u.leftArm.rotation.z = -0.05 + Math.sin(time * 0.9) * 0.04;
          u.rightArm.rotation.z = 0.05 - Math.cos(time * 0.9) * 0.04;
          if (u.leftElbow && u.rightElbow) {
            const reachBend = rushing ? -0.34 : -0.18;
            u.leftElbow.rotation.x = reachBend + Math.sin(time * 1.9 + 0.4) * 0.11;
            u.rightElbow.rotation.x = reachBend + Math.cos(time * 1.75) * 0.11;
            u.leftElbow.rotation.y = 0.08 + Math.sin(time * 1.1) * 0.06;
            u.rightElbow.rotation.y = -0.08 - Math.cos(time * 1.1) * 0.06;
          }
          if (u.leftHand && u.rightHand) {
            u.leftHand.rotation.x = Math.sin(time * 2.6) * 0.14;
            u.rightHand.rotation.x = Math.cos(time * 2.4) * 0.14;
          }
        } else {
          // Languid spectral drift during ambient cemetery mist sightings
          u.leftArm.rotation.x = Math.sin(time * 1.1) * 0.06;
          u.rightArm.rotation.x = Math.cos(time * 1.05) * 0.06;
          if (u.leftElbow && u.rightElbow) {
            u.leftElbow.rotation.x = 0.12 + Math.sin(time * 1.3) * 0.05;
            u.rightElbow.rotation.x = 0.12 + Math.cos(time * 1.2) * 0.05;
          }
        }
        u.head.rotation.z = Math.sin(time * 1.35) * 0.11 + (rushing ? Math.sin(time * 6.5) * 0.04 : 0);
      }

      // 2. Animate Viy's corroded dark-iron eyelids prying open, heavy breathing chest/shoulder rise & stomping forward lean
      if (this.viy.visible) {
        const u = this.viy.userData;
        const lidOpen = THREE.MathUtils.clamp(u.lidOpen, 0, 1);
        const breath = 0.5 + 0.5 * Math.sin(time * (1.28 + lidOpen * 0.65));
        const stride = Math.sin(u.stompPhase);
        const stompImpact = Math.abs(Math.cos(u.stompPhase));

        // Heavy strained breathing chest expansion & hunched shoulder heave
        if (u.torso) {
          u.torso.scale.set(1 + breath * 0.045, 1 + breath * 0.018, 1 + breath * 0.058);
        }
        if (u.shoulderGroup) {
          u.shoulderGroup.position.y = (u.baseShoulderY || 0.94) + breath * 0.042 + stompImpact * 0.018;
        }
        // Menacing stomping forward lean intensifying as his corroded dark-iron eyelids lift during the Vigil!
        if (u.upperBody) {
          const lidLean = lidOpen * 0.24;
          const stompLean = stompImpact * (0.045 + lidOpen * 0.04);
          u.upperBody.rotation.x = 0.06 + lidLean + stompLean;
          u.upperBody.rotation.z = stride * (0.048 + lidOpen * 0.025);
        }
        if (u.head) {
          // Head tilts slightly upward to peer from beneath prying iron lids as torso leans forward
          u.head.rotation.x = -lidOpen * 0.18 + Math.sin(time * 1.5) * 0.03;
          u.head.rotation.z = -stride * 0.035;
        }
        if (u.graveRags) {
          for (const gr of u.graveRags) {
            const ph = gr.userData.phase || 0;
            gr.rotation.x = (gr.userData.baseRotX || 0.06) + Math.sin(time * 1.9 + ph) * 0.075 + stompImpact * 0.04;
            gr.rotation.z = Math.cos(time * 1.4 + ph) * 0.045;
          }
        }

        // Strained metallic twitching as heavy corroded dark-iron hanging eyelids pry up
        const twitch = (Math.sin(time * 27) * Math.sin(time * 7.1)) > 0.66 ? (Math.random() - 0.5) * 0.13 : 0;
        const lift = -lidOpen * 1.22 + twitch;
        u.leftLid.rotation.x = lift;
        u.rightLid.rotation.x = lift * 0.95;

        u.leftLeg.rotation.x = stride * 0.24;
        u.rightLeg.rotation.x = -stride * 0.24;
        u.leftArm.rotation.x = -stride * 0.17 - 0.12 - lidOpen * 0.16;
        u.rightArm.rotation.x = stride * 0.17 - 0.12 - lidOpen * 0.16;
      }

      // 3. Animate Church Nave Silhouette Shadow trailing cloak strips (Scare #2)
      if (this.churchPassShadow && this.churchPassShadow.visible && this.churchPassShadow.userData.trails) {
        for (const tr of this.churchPassShadow.userData.trails) {
          tr.rotation.x = 0.22 + Math.sin(time * 7.5 + tr.userData.phase) * 0.14;
          tr.rotation.z = Math.cos(time * 5.2 + tr.userData.phase) * 0.08;
        }
      }

      // 4. Animate Upgraded Echo ("h.stalker") ragged cape strips & exhaled frozen breath
      const st = this.g && this.g.house && this.g.house.stalker;
      if (st && st.visible && st.userData.gogolUpgraded) {
        if (st.userData.capeStrips) {
          for (const cs of st.userData.capeStrips) {
            cs.rotation.x = 0.10 + Math.sin(time * 3.4 + cs.userData.phase) * 0.11;
          }
        }
        if (st.userData.breathSprite) {
          const br = Math.max(0, Math.sin(time * 1.85));
          st.userData.breathSprite.material.opacity = br * 0.44;
          const sc = 0.26 + br * 0.22;
          st.userData.breathSprite.scale.set(sc * 1.3, sc * 0.85, 1);
        }
      }
    }

    _updateVigil(dt, time) {
      const g = this.g, ch = g.house && g.house.church;
      if (!ch) { this.vigilActive = false; return; }
      const flags = g.puzzles && g.puzzles.flags;
      const cCenter = ch.chalkCenter || ch.lecternPos || new THREE.Vector3(16.0, -0.50, 2.35);
      const distPlayer = Math.hypot(g.pos.x - cCenter.x, g.pos.z - cCenter.z);
      const chalkDrawn = !!(ch.chalkCircleMesh && ch.chalkCircleMesh.visible) || !!(flags && flags.chalkDrawn);
      const inCircle = chalkDrawn && distPlayer <= 1.55;

      this.vigilElapsed += dt;
      const t = this.vigilElapsed;
      this.lungeCooldown = Math.max(0, this.lungeCooldown - dt);

      // Keep slammed church doors shut until banishment (prevent clipping through closed doors)
      if (!ch.doorsOpen && g.pos.x > 11.4 && g.pos.x < 20.6 && g.pos.z > 5.05 && g.pos.z < 6.0) {
        g.pos.z = 5.05;
      }

      // 1.2s: Oak Coffin Lid scrapes violently open & Pannochka rises from the bier!
      if (!this.coffinScraped && t >= 1.2) {
        this.coffinScraped = true;
        this._sfx('playCoffinScrape', (a) => a.playFurnaceBang(ch.coffinPos), ch.coffinPos);
        this.pannochka.visible = true;
        this.pannochka.position.set(16.0, -0.15, -0.8);
        g.shakeMag = Math.max(g.shakeMag, 0.26);
        g.glitchFlash = Math.max(g.glitchFlash, 0.62);
        g.whisper('THE COFFIN LID SCRAPES OPEN!! SHE RISES — DO NOT STEP PAST THE CHALK!!', true);
      }
      if (this.coffinScraped && ch.coffinLid && this.coffinSlide < 1) {
        this.coffinSlide = Math.min(1, this.coffinSlide + dt * 1.15);
        const rp = ch.coffinLid.userData.restPos;
        ch.coffinLid.position.set(rp.x + this.coffinSlide * 0.78, rp.y - this.coffinSlide * 0.22, rp.z - this.coffinSlide * 0.14);
        ch.coffinLid.rotation.set(0, 0.08 + this.coffinSlide * 0.42, -this.coffinSlide * 0.52);
      }

      // 2nd Bell Toll (6.5s) & 3rd Bell Toll (13.0s)
      if (this.bellCount === 1 && t >= 6.5) {
        this.bellCount = 2; ch.pullBellRope();
        this._sfx('playChurchBell', (a) => a.playHorrorSting(true), ch.bellRopePos);
        g.shakeMag = Math.max(g.shakeMag, 0.22);
        g.whisper('SECOND BELL TOLL... KEEP YOUR FLASHLIGHT ON HER & STAY INSIDE THE CHALK!!', true);
      } else if (this.bellCount === 2 && t >= 13.0) {
        this.bellCount = 3; ch.pullBellRope();
        this._sfx('playChurchBell', (a) => a.playHorrorSting(true), ch.bellRopePos);
        g.shakeMag = Math.max(g.shakeMag, 0.28);
        g.whisper('THIRD BELL!! VIY IS PRYING HIS EYELIDS OPEN — HOLD ON FOR FIVE SECONDS!!', true);
      }

      // Pannochka Choreography: circles just outside the Chalk Circle (r = 1.88m) & rushes edge!
      if (this.pannochka.visible) {
        const hoverY = -0.50 + 0.20 + Math.sin(time * 2.4) * 0.075;
        const pFwd = new THREE.Vector3(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
        const toPan = new THREE.Vector3(this.pannochka.position.x - g.pos.x, 0, this.pannochka.position.z - g.pos.z);
        const distToPan = toPan.length();
        const litByLight = g.flashlightOn && distToPan < 7.5 && distToPan > 0.1 && toPan.clone().divideScalar(distToPan).dot(pFwd) > 0.72;

        if (inCircle || t < 3.2) {
          this.pannochkaAngle += dt * (this.rushPhase > 0 ? 0.35 : 0.92);
          this.rushTimer -= dt;
          if (this.rushTimer <= 0 && t > 3.2) {
            this.rushTimer = 4.4; this.rushPhase = 1.65;
            this._sfx('playPannochkaWail', (a) => a.playHorrorSting(false), this.pannochka.position);
          }
          if (this.rushPhase > 0) {
            this.rushPhase = Math.max(0, this.rushPhase - dt);
            if (litByLight) {
              this.rushPhase = 0; ch.chalkFlare = 1.0; g.glitchFlash = Math.max(g.glitchFlash, 0.35);
            } else if (inCircle) {
              g.flashlightFlicker = Math.max(g.flashlightFlicker, 0.75);
              g.beer = Math.max(5, g.beer - 4.2 * dt);
              ch.chalkFlare = Math.max(ch.chalkFlare, 0.45);
            }
          }
          const orbitR = this.rushPhase > 0 ? 1.58 : 1.92;
          const tx = cCenter.x + Math.sin(this.pannochkaAngle) * orbitR;
          const tz = cCenter.z + Math.cos(this.pannochkaAngle) * orbitR;
          this.pannochka.position.x += (tx - this.pannochka.position.x) * Math.min(1, dt * 4.5);
          this.pannochka.position.z += (tz - this.pannochka.position.z) * Math.min(1, dt * 4.5);
          this.pannochka.position.y = hoverY;
        } else {
          // Player stepped OUTSIDE the Chalk Circle (or never drew it) -> Pannochka lunges!
          const dx = g.pos.x - this.pannochka.position.x, dz = g.pos.z - this.pannochka.position.z;
          const d = Math.hypot(dx, dz) || 1;
          const spd = litByLight ? 1.85 : 3.45;
          this.pannochka.position.x += (dx / d) * spd * dt;
          this.pannochka.position.z += (dz / d) * spd * dt;
          this.pannochka.position.y = hoverY;
          if (d < 1.28 && this.lungeCooldown <= 0) {
            this._applyOutsideChalkHit('pannochka', cCenter, chalkDrawn);
          }
        }
        this.pannochka.lookAt(g.pos.x, this.pannochka.position.y, g.pos.z);
      }

      // 5.5s: VIY looms from behind the Coffin & Stomps down the Aisle ("LIFT MY EYELIDS!")
      if (!this.viySpawned && t >= 5.5) {
        this.viySpawned = true;
        this.viy.visible = true;
        this.viyZ = -2.25;
        this.viy.position.set(16.0, -0.50, this.viyZ);
        this.viyStompTimer = 0.25;
        g.shakeMag = Math.max(g.shakeMag, 0.32);
        g.whisper('"ПІДІЙМІТЬ МЕНІ ВІЇ..." — VIY STOMPS DOWN THE NAVE!! STAY INSIDE THE CHALK!!', true);
      }
      if (this.viySpawned && this.viy.visible) {
        const stopZ = inCircle ? 0.65 : Math.min(4.6, g.pos.z - 0.85);
        const moving = this.viyZ < stopZ - 0.05;
        if (moving) {
          this.viyZ += dt * (inCircle ? 0.38 : 0.92);
          this.viy.userData.stompPhase += dt * 3.8;
        }
        const tx = inCircle ? 16.0 : THREE.MathUtils.lerp(this.viy.position.x, g.pos.x, Math.min(1, dt * 1.4));
        this.viy.position.set(tx, -0.50, this.viyZ);
        this.viy.lookAt(g.pos.x, -0.50, g.pos.z);

        // Heavy ground-shaking footstep cadence + prying iron eyelids as dread peaks!
        this.viyStompTimer -= dt;
        if (this.viyStompTimer <= 0) {
          this.viyStompTimer = moving ? 1.25 : 1.85;
          this._sfx('playViyStomp', (a) => a.playSpatialStalkerStep(this.viy.position), this.viy.position);
          g.shakeMag = Math.max(g.shakeMag, 0.24);
          g.flashlightFlicker = Math.max(g.flashlightFlicker, 0.45);
          if (inCircle) ch.chalkFlare = Math.max(ch.chalkFlare, 0.55);
        }
        this.viy.userData.lidOpen = THREE.MathUtils.clamp((t - 8.5) / 8.8, 0, 0.92);

        const dViy = Math.hypot(g.pos.x - this.viy.position.x, g.pos.z - this.viy.position.z);
        if (!inCircle && t > 3.2 && dViy < 1.38 && this.lungeCooldown <= 0) {
          this._applyOutsideChalkHit('viy', cCenter, chalkDrawn);
        }
      }

      // 18.0s: DAWN ROOSTER / FINAL BELL BANISHMENT!
      if (t >= this.vigilDuration) {
        this.vigilActive = false;
        this.pannochka.visible = false;
        this.viy.visible = false;
        ch.vigilCandleDim = 0;
        ch.chalkFlare = 1.65;
        ch.doorsOpen = true;
        ch.pullBellRope();
        g.blackoutFlash = 0.92;
        g.shakeMag = Math.max(g.shakeMag, 0.34);
        this._sfx('playRoosterCrow', (a) => a.playUnlockChime());
        this._sfx('playChurchBell', (a) => a.playUnlockChime(), ch.bellRopePos);
        if (flags) {
          flags.churchVigilDone = true;
          if (typeof g.puzzles.save === 'function') g.puzzles.save(g);
        }
        g.beer = Math.min(100, g.beer + 18);
        if (typeof g.updateObjective === 'function') g.updateObjective();
        g.whisper('THE THIRD BELL & DAWN CROW BANISHED VIY & THE PANNOCHKA!! THE 1909 CHURCH CURSE IS BROKEN!', false);
      }
    }

    _applyOutsideChalkHit(who, cCenter, chalkDrawn) {
      const g = this.g;
      this.lungeCooldown = 1.75;
      this._sfx('playHorrorSting', null, true);
      g.glitchFlash = 1.0;
      g.shakeMag = 0.44;
      g.beer = Math.max(0, g.beer - 28);
      if (g.beer <= 0) {
        this._triggerEntityJumpscare(who);
        return;
      }
      // Shove player back toward the Chalk Circle so they can recover if they still have nerve!
      const bx = cCenter.x - g.pos.x, bz = cCenter.z - g.pos.z;
      const bl = Math.hypot(bx, bz) || 1;
      g.pos.x += (bx / bl) * 0.85;
      g.pos.z += (bz / bl) * 0.85;
      g.whisper(
        chalkDrawn
          ? 'SHE STRUCK YOU OUTSIDE THE LINE!! GET BACK INSIDE THE SILVER CHALK CIRCLE!!'
          : 'NO CHALK CIRCLE TO HOLD THEM BACK!! USE BLESSED SILVER CHALK AT THE LECTERN!!',
        true
      );
    }

    _updateAmbientSightings(dt, time) {
      const g = this.g;
      const flags = g.puzzles && g.puzzles.flags;
      const outdoors = g.floorZone === 'ground' && (g.pos.z > 6.2 || g.pos.x > 8.6);
      const inChurch = g.pos.x > 11.4 && g.pos.x < 20.6 && g.pos.z > -4.6 && g.pos.z < 5.6;

      // Ambient spatial behind-the-ear wind whispers & distant night owls
      if (outdoors || inChurch) {
        this.whisperTimer -= dt;
        if (this.whisperTimer <= 0) {
          this.whisperTimer = 20 + Math.random() * 14;
          this._sfx('playWhisperBehindEar', (a) => a.playTVVoice(0.85), g.camera);
        }
        if (outdoors) {
          this.owlTimer -= dt;
          if (this.owlTimer <= 0) {
            this.owlTimer = 24 + Math.random() * 18;
            const owlPos = new THREE.Vector3(16 + (Math.random() - 0.5) * 18, 7.5, 16 + Math.random() * 8);
            this._sfx('playNightBird', (a) => a.playPhantomSiren(owlPos, 0.08), owlPos);
          }
        }
      }

      // Distant Cemetery Mist & Moonlit Riverbank Pannochka Sightings (atmospheric dread!)
      if (flags && flags.churchVigilDone) {
        if (this.sightingActive) { this.sightingActive = null; this.pannochka.visible = false; }
        return;
      }

      if (this.sightingActive) {
        const s = this.sightingActive;
        s.timer += dt;
        const p = Math.min(1, s.timer / s.dur);
        this.pannochka.position.lerpVectors(s.startPos, s.endPos, p);
        this.pannochka.position.y = -0.68 + 0.22 + Math.sin(time * 2.1) * 0.08;
        this.pannochka.lookAt(g.pos.x, this.pannochka.position.y, g.pos.z);

        const dist = Math.hypot(g.pos.x - this.pannochka.position.x, g.pos.z - this.pannochka.position.z);
        if (!s.spotted && dist < 5.2) {
          s.spotted = true; s.dur = Math.min(s.dur, s.timer + 0.65);
          this._sfx('playHorrorSting', null, false);
          g.glitchFlash = Math.max(g.glitchFlash, 0.45);
          g.whisper('A pale woman in a white funeral shroud just dissolved into the cemetery mist...', true);
        }
        if (s.timer >= s.dur) {
          this.sightingActive = null;
          this.pannochka.visible = false;
          this.sightingTimer = 18 + Math.random() * 14;
        }
        return;
      }

      if (outdoors && !inChurch) {
        this.sightingTimer -= dt;
        if (this.sightingTimer <= 0) {
          const inCemetery = g.pos.x > 8.6;
          const startPos = inCemetery
            ? new THREE.Vector3(11.5, -0.46, 15.6)
            : new THREE.Vector3(4.5, -0.46, 17.8);
          const endPos = inCemetery
            ? new THREE.Vector3(19.2, -0.46, 11.4)
            : new THREE.Vector3(13.5, -0.46, 18.6);
          if (Math.hypot(g.pos.x - startPos.x, g.pos.z - startPos.z) > 5.5) {
            this.sightingActive = { timer: 0, dur: 9.5, startPos, endPos, spotted: false };
            this.pannochka.position.copy(startPos);
            this.pannochka.visible = true;
          } else {
            this.sightingTimer = 6.0;
          }
        }
      }
    }

    update(dt, time) {
      const g = this.g, h = g && g.house;
      if (h && h.church && typeof h.church.update === 'function') {
        h.church.update(dt, time);
      }

      // Active Entity Jumpscare Close-Up
      if (this.jumpscareTimer > 0 && this.jumpscareEntity) {
        this.jumpscareTimer -= dt;
        g.glitchFlash = 1.0; g.shakeMag = 0.48;
        const fwd = new THREE.Vector3(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
        const isViy = this.jumpscareEntity === this.viy;
        this.jumpscareEntity.position.set(g.pos.x + fwd.x * (isViy ? 1.05 : 0.82), g.pos.y - 0.15, g.pos.z + fwd.z * (isViy ? 1.05 : 0.82));
        this.jumpscareEntity.lookAt(g.pos.x, g.pos.y, g.pos.z);
        g.camera.lookAt(this.jumpscareEntity.position.x, this.jumpscareEntity.position.y + (isViy ? 2.15 : 1.72), this.jumpscareEntity.position.z);
        this._animateEntityMeshes(dt, time);
        if (this.jumpscareTimer <= 0 && typeof g.triggerEnding === 'function') {
          g.triggerEnding('caught');
        }
        return;
      }

      if (!g || g.state !== 'playing') {
        this._animateEntityMeshes(dt, time);
        return;
      }

      if (this.vigilActive) {
        this._updateVigil(dt, time);
      } else {
        this._updateAmbientSightings(dt, time);
      }
      this._animateEntityMeshes(dt, time);
    }
  }

  window.ODNUSHKA_GOGOL_MONSTERS = { GogolMonsters };
})();
