// COUNTY LINE // 1924 — 1909 Weathered Wooden Church (Hohol's Viy), Cemetery & Family Crypt
// Shared world coordinates: snow y = -0.68, church floor y = -0.50, yard east edge x = 8.4

(function () {
  'use strict';

  const SNOW_Y = -0.68;
  const CHURCH_Y = -0.50;

  function makeRng(seed) {
    let s = seed | 0;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createChurchMaterials(M) {
    const rng = makeRng(1909);

    // 1. Weathered Mossy Limestone / Grave Granite
    const stoneTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4e5256';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        const shade = 52 + Math.floor(rng() * 52);
        ctx.fillStyle = `rgba(${shade},${shade + 4},${shade + 6},0.28)`;
        ctx.fillRect(rng() * w, rng() * h, 4 + rng() * 18, 4 + rng() * 16);
      }
      for (let i = 0; i < 55; i++) {
        ctx.fillStyle = `rgba(38,54,36,${0.18 + rng() * 0.22})`;
        ctx.beginPath();
        ctx.arc(rng() * w, rng() * h, 5 + rng() * 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(18,20,22,0.52)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 14; i++) {
        const sx = rng() * w, sy = rng() * h;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (rng() - 0.5) * 44, sy + 18 + rng() * 34);
        ctx.stroke();
      }
    }, 1, 1);

    // 2. Weathered 1909 Dark Tarred Village Church Timber
    const timberTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#241c17';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        const tone = 28 + Math.floor(rng() * 18);
        ctx.fillStyle = `rgb(${tone + 10},${tone + 2},${tone - 4})`;
        ctx.fillRect(0, y, w, 30);
        ctx.fillStyle = 'rgba(10,8,6,0.75)';
        ctx.fillRect(0, y + 29, w, 3);
        for (let g = 0; g < 18; g++) {
          ctx.fillStyle = `rgba(14,10,8,${0.18 + rng() * 0.25})`;
          ctx.fillRect(0, y + rng() * 28, w, 1 + rng() * 2);
        }
      }
      // Subtle frost-silvered weathering streaks
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = 'rgba(135,148,162,0.06)';
        ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 60, 2);
      }
    }, 3, 2);

    // 3. Archaic Dark Tarnished Gold-Leaf Iconostasis Canvas (solemn Byzantine silhouettes, zero cartoons!)
    const iconTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#18110c';
      ctx.fillRect(0, 0, w, h);
      // Tarnished gold-leaf frame bands & pillars
      const goldGrad = ctx.createLinearGradient(0, 0, 0, h);
      goldGrad.addColorStop(0, '#5c441c'); goldGrad.addColorStop(0.5, '#8f6c28'); goldGrad.addColorStop(1, '#4a3414');
      ctx.strokeStyle = goldGrad; ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#6e5220';
      ctx.fillRect(0, 108, w, 8);
      // 7 solemn archaic icon bays across upper & lower tiers
      const bays = 7, bw = (w - 24) / bays;
      for (let tier = 0; tier < 2; tier++) {
        const y0 = tier === 0 ? 18 : 124;
        const bh = tier === 0 ? 84 : 114;
        for (let i = 0; i < bays; i++) {
          const x0 = 12 + i * bw;
          ctx.fillStyle = i === 3 && tier === 1 ? '#26180c' : '#14100d';
          ctx.fillRect(x0 + 4, y0, bw - 8, bh);
          ctx.strokeStyle = '#7e5d22'; ctx.lineWidth = 2.5;
          ctx.strokeRect(x0 + 4, y0, bw - 8, bh);
          const cx = x0 + bw * 0.5;
          // Tarnished gold nimbus halo (etched concentric rings)
          const hy = y0 + bh * 0.30, hr = tier === 0 ? 13 : 16;
          const hg = ctx.createRadialGradient(cx, hy, 2, cx, hy, hr);
          hg.addColorStop(0, 'rgba(196,154,66,0.72)');
          hg.addColorStop(0.75, 'rgba(138,102,38,0.45)');
          hg.addColorStop(1, 'rgba(70,48,18,0)');
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, hy, hr, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(218,176,84,0.55)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, hy, hr - 2, 0, Math.PI * 2); ctx.stroke();
          // Austere soot-darkened Byzantine robe silhouette & shadowed visage
          ctx.fillStyle = i % 2 === 0 ? '#3a1816' : '#1d2734';
          ctx.beginPath();
          ctx.moveTo(cx - bw * 0.28, y0 + bh - 3);
          ctx.quadraticCurveTo(cx - bw * 0.24, y0 + bh * 0.48, cx, y0 + bh * 0.44);
          ctx.quadraticCurveTo(cx + bw * 0.24, y0 + bh * 0.48, cx + bw * 0.28, y0 + bh - 3);
          ctx.fill();
          ctx.fillStyle = '#5c4632';
          ctx.beginPath(); ctx.ellipse(cx, hy + 2, hr * 0.44, hr * 0.58, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(16,10,8,0.62)';
          ctx.fillRect(cx - hr * 0.32, hy - 1, hr * 0.64, 3);
        }
      }
    }, 1, 1);

    // 4. Hand-Drawn Dusty Silver Chalk Circle Texture (UV-aligned to RingGeometry(1.38, 1.50): r in 117..128px)
    const chalkTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = 128, cy = 128;
      // Soft chalk-dust base band spanning the ring width
      ctx.strokeStyle = 'rgba(218,236,252,0.58)';
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(cx, cy, 122.5, 0, Math.PI * 2); ctx.stroke();
      for (let pass = 0; pass < 3; pass++) {
        ctx.strokeStyle = pass === 0 ? 'rgba(235,245,255,0.78)' : 'rgba(255,255,255,0.96)';
        ctx.lineWidth = 7 - pass * 1.8;
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const a = (i / 96) * Math.PI * 2;
          const r = 122.5 + Math.sin(a * 9 + pass * 1.7) * 1.9 + (rng() - 0.5) * 1.4;
          const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      // Crumbly silver-chalk speckles across the ring
      for (let i = 0; i < 280; i++) {
        const a = rng() * Math.PI * 2, r = 117 + rng() * 11;
        ctx.fillStyle = `rgba(244,250,255,${0.32 + rng() * 0.62})`;
        ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2);
      }
    }, 1, 1);

    // 5. Wrought-Iron Cemetery Arch Plaque ("ЦВИНТАР • 1909")
    const signTex = makeCanvasTex(256, 64, (ctx, w, h) => {
      ctx.fillStyle = '#181412'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4e3524'; ctx.lineWidth = 4; ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = '#a89a84'; ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('ЦВИНТАР • 1909', w * 0.5, h * 0.53);
    }, 1, 1);

    // 6. Drifting Graveyard Mist Radial Sprite
    const mistTex = makeCanvasTex(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(155,180,210,0.28)');
      g.addColorStop(0.5, 'rgba(98,122,155,0.11)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    }, 1, 1);

    const T = window.ODNUSHKA_TEXTURES;
    const usePBR = !!(T && T.createPhotorealPBR);
    return {
      stone: usePBR ? T.createPhotorealPBR('cemetery_mossy_stone', { rx: 2, ry: 2, normalScale: 1.3, roughness: 0.92, color: 0xaab0b6 }) : new THREE.MeshStandardMaterial({ map: stoneTex, bumpMap: stoneTex, bumpScale: 0.035, roughness: 0.94, metalness: 0.04 }),
      darkStone: usePBR ? T.createPhotorealPBR('cemetery_mossy_stone', { rx: 2.5, ry: 2.5, normalScale: 1.4, roughness: 0.95, color: 0x747a80 }) : new THREE.MeshStandardMaterial({ color: 0x6c7278, map: stoneTex, bumpMap: stoneTex, bumpScale: 0.045, roughness: 0.96 }),
      timber: usePBR ? T.createPhotorealPBR('church_aged_timber', { rx: 3, ry: 2, normalScale: 1.25, roughness: 0.92, color: 0xc2b6a8 }) : new THREE.MeshStandardMaterial({ map: timberTex, bumpMap: timberTex, bumpScale: 0.04, roughness: 0.92, metalness: 0.04 }),
      floorTimber: usePBR ? T.createPhotorealPBR('church_aged_timber', { rx: 4, ry: 4, normalScale: 1.1, roughness: 0.88, color: 0x8e7c6c }) : new THREE.MeshStandardMaterial({ color: 0x766454, map: timberTex, bumpMap: timberTex, bumpScale: 0.025, roughness: 0.88 }),
      shingle: usePBR ? T.createPhotorealPBR('church_aged_timber', { rx: 5, ry: 3, normalScale: 1.1, roughness: 0.94, color: 0x363a40 }) : new THREE.MeshStandardMaterial({ color: 0x1a1c20, map: timberTex, roughness: 0.94, metalness: 0.08 }),
      iron: new THREE.MeshStandardMaterial({ color: 0x1c1918, roughness: 0.72, metalness: 0.68 }),
      rust: M.rustMetal || new THREE.MeshStandardMaterial({ color: 0x3b261c, roughness: 0.86, metalness: 0.48 }),
      brass: M.brass || new THREE.MeshStandardMaterial({ color: 0xa6823c, roughness: 0.32, metalness: 0.85 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xcfa442, roughness: 0.34, metalness: 0.88, emissive: 0x241804, emissiveIntensity: 0.25 }),
      dome: new THREE.MeshStandardMaterial({ color: 0x1d2d2b, roughness: 0.42, metalness: 0.74 }),
      snow: usePBR ? T.createPhotorealPBR('snow_forest_floor', { rx: 3, ry: 3, normalScale: 0.8, roughness: 0.92, color: 0xc2d4e6 }) : new THREE.MeshStandardMaterial({ color: 0xc2d4e6, roughness: 0.92 }),
      pathStone: usePBR ? T.createPhotorealPBR('cemetery_mossy_stone', { rx: 4, ry: 4, normalScale: 1.0, roughness: 0.94, color: 0x666d76 }) : new THREE.MeshStandardMaterial({ color: 0x4b525a, roughness: 0.95 }),
      velvet: new THREE.MeshStandardMaterial({ color: 0x261014, roughness: 0.96 }),
      iconostasis: usePBR && T.createIconostasisMaterial ? T.createIconostasisMaterial(8) : new THREE.MeshStandardMaterial({ map: iconTex, roughness: 0.62, metalness: 0.28 }),
      sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.76, metalness: 0.4 }),
      chalkRing: new THREE.MeshBasicMaterial({ map: chalkTex, color: 0xeaf4ff, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide }),
      mistSprite: new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
      lampGlass: new THREE.MeshStandardMaterial({ color: 0xa81214, emissive: 0x72080a, emissiveIntensity: 0.9, roughness: 0.25, transparent: true, opacity: 0.82 }),
      wax: new THREE.MeshStandardMaterial({ color: 0xd9c28a, roughness: 0.68 }),
      parchment: new THREE.MeshStandardMaterial({ color: 0xe4d6b5, emissive: 0x3d311a, emissiveIntensity: 0.42, roughness: 0.86 }),
      silverChalk: new THREE.MeshStandardMaterial({ color: 0xf0f6ff, emissive: 0x8eb8e8, emissiveIntensity: 0.62, roughness: 0.42 }),
      frostedGlass: new THREE.MeshStandardMaterial({ color: 0x7ea2cc, emissive: 0x223652, emissiveIntensity: 0.45, roughness: 0.55, transparent: true, opacity: 0.48, side: THREE.DoubleSide }),
      godRay: new THREE.MeshBasicMaterial({ color: 0x8db6e6, transparent: true, opacity: 0.065, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    };
  }

  function buildOrthodoxCross(height, mat, thick = 0.085) {
    const grp = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(thick, height, thick), mat);
    post.position.y = height * 0.5;
    post.castShadow = true; post.receiveShadow = true;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(height * 0.24, thick * 0.85, thick * 0.92), mat);
    topBar.position.y = height * 0.86; topBar.castShadow = true;
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(height * 0.52, thick, thick), mat);
    midBar.position.y = height * 0.68; midBar.castShadow = true;
    const footBar = new THREE.Mesh(new THREE.BoxGeometry(height * 0.30, thick * 0.85, thick * 0.92), mat);
    footBar.position.y = height * 0.34;
    footBar.rotation.z = -0.34;
    footBar.castShadow = true;
    grp.add(post, topBar, midBar, footBar);
    return grp;
  }

  function buildCemeteryFenceAndGate(h, C, roundedBox) {
    const S = h.scene;
    const rng = makeRng(190902);
    const picketGeo = new THREE.CylinderGeometry(0.015, 0.018, 1.38, 6);
    const spearGeo = new THREE.ConeGeometry(0.032, 0.13, 4);

    // Snow-dusted stone path from yard (x=7.4) through Cemetery Gate -> Central Aisle -> Church Steps & Crypt
    const addPathStones = (x0, z0, x1, z1, count) => {
      for (let i = 0; i <= count; i++) {
        const t = i / Math.max(1, count);
        const px = x0 + (x1 - x0) * t + (rng() - 0.5) * 0.24;
        const pz = z0 + (z1 - z0) * t + (rng() - 0.5) * 0.24;
        const st = new THREE.Mesh(
          new THREE.BoxGeometry(0.62 + rng() * 0.34, 0.05, 0.48 + rng() * 0.26),
          C.pathStone
        );
        st.position.set(px, SNOW_Y + 0.012, pz);
        st.rotation.y = (rng() - 0.5) * 0.35;
        st.receiveShadow = true;
        S.add(st);
      }
    };
    addPathStones(7.4, 9.2, 16.0, 9.2, 11);
    addPathStones(16.0, 9.1, 16.0, 6.25, 4);
    addPathStones(16.2, 9.8, 18.6, 14.4, 7);

    const addStonePillar = (px, pz, tall = false) => {
      const ph = tall ? 2.38 : 1.72;
      const pw = tall ? 0.44 : 0.34;
      const p = new THREE.Mesh(roundedBox(pw, ph + 0.3, pw, 0.02, 2), C.stone);
      p.position.set(px, SNOW_Y + (ph - 0.3) * 0.5, pz);
      p.castShadow = true; p.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(pw * 0.82, 0.22, 4), C.darkStone);
      cap.position.set(px, SNOW_Y + ph + 0.08, pz);
      cap.rotation.y = Math.PI * 0.25;
      const snowCap = new THREE.Mesh(new THREE.BoxGeometry(pw * 0.9, 0.05, pw * 0.9), C.snow);
      snowCap.position.set(px, SNOW_Y + ph + 0.01, pz);
      S.add(p, cap, snowCap);
    };

    const addFenceRun = (x1, z1, x2, z2) => {
      const dx = x2 - x1, dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const isX = Math.abs(dx) >= Math.abs(dz);
      // Low mossy stone foundation curb extending down into snow
      h.addBox(cx, SNOW_Y + 0.02, cz, isX ? len : 0.24, 0.52, isX ? 0.24 : len, C.darkStone, { cast: false });
      // Bottom & top rusted horizontal iron rails
      for (const ry of [SNOW_Y + 0.42, SNOW_Y + 1.44]) {
        h.addBox(cx, ry, cz, isX ? len : 0.05, 0.05, isX ? 0.05 : len, C.rust, { cast: false });
      }
      // Vertical wrought-iron pickets with gothic spearheads
      const nPick = Math.max(2, Math.floor(len / 0.26));
      for (let i = 1; i < nPick; i++) {
        const f = i / nPick;
        const px = x1 + dx * f, pz = z1 + dz * f;
        const bar = new THREE.Mesh(picketGeo, i % 3 === 0 ? C.rust : C.iron);
        bar.position.set(px, SNOW_Y + 0.94, pz);
        bar.rotation.z = (rng() - 0.5) * 0.04;
        const tip = new THREE.Mesh(spearGeo, C.iron);
        tip.position.set(px, SNOW_Y + 1.66, pz);
        S.add(bar, tip);
      }
      // Intermediate stone pillars every ~4.2m
      const nSeg = Math.max(1, Math.round(len / 4.2));
      for (let s = 1; s < nSeg; s++) {
        addStonePillar(x1 + dx * (s / nSeg), z1 + dz * (s / nSeg), false);
      }
      const pad = 0.22;
      h.addCol('ground', Math.min(x1, x2) - pad, Math.max(x1, x2) + pad, Math.min(z1, z2) - pad, Math.max(z1, z2) + pad);
    };

    // Perimeter corners & gate/path openings: x in [9.6, 22.4], z in [6.6, 17.6]
    addFenceRun(9.6, 6.6, 9.6, 7.9);    // West-North (leaves gate opening z in [7.9, 10.5])
    addFenceRun(9.6, 10.5, 9.6, 17.6);  // West-South
    addFenceRun(9.6, 17.6, 22.4, 17.6); // South
    addFenceRun(22.4, 6.6, 22.4, 17.6); // East
    addFenceRun(9.6, 6.6, 14.4, 6.6);   // North-West (leaves church path opening x in [14.4, 17.6])
    addFenceRun(17.6, 6.6, 22.4, 6.6);  // North-East

    for (const [px, pz, tall] of [
      [9.6, 6.6, false], [22.4, 6.6, false], [9.6, 17.6, false], [22.4, 17.6, false],
      [14.4, 6.6, true], [17.6, 6.6, true], [9.6, 7.9, true], [9.6, 10.5, true],
    ]) {
      addStonePillar(px, pz, tall);
    }

    // Arched Gothic Iron Sign Overhead spanning Gate z in [7.9, 10.5] at x = 9.6
    const archGrp = new THREE.Group();
    archGrp.position.set(9.6, SNOW_Y + 2.38, 9.2);
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI, a1 = ((i + 1) / 12) * Math.PI;
      const z0 = -Math.cos(a0) * 1.32, y0 = Math.sin(a0) * 0.76;
      const z1 = -Math.cos(a1) * 1.32, y1 = Math.sin(a1) * 0.76;
      const segLen = Math.hypot(z1 - z0, y1 - y0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, segLen + 0.02), C.rust);
      bar.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      bar.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
      archGrp.add(bar);
    }
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 1.56), C.sign);
    plaque.position.set(0, 0.42, 0);
    const archCross = buildOrthodoxCross(0.68, C.iron, 0.04);
    archCross.position.set(0, 0.74, 0);
    archCross.rotation.y = Math.PI * 0.5;
    archGrp.add(plaque, archCross);
    S.add(archGrp);

    // Operable Hinged Wrought-Iron Cemetery Gate (pivots at (9.6, -0.68, 7.9), swings inward +Y)
    const gatePivot = new THREE.Group();
    gatePivot.position.set(9.6, SNOW_Y, 7.9);
    const gateW = 2.48;
    for (const ry of [0.28, 1.56]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, gateW), C.rust);
      rail.position.set(0, ry, gateW * 0.5); gatePivot.add(rail);
    }
    for (const gz of [0.04, gateW - 0.04]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.82, 0.065), C.iron);
      stile.position.set(0, 0.96, gz); gatePivot.add(stile);
    }
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, Math.hypot(gateW, 1.24)), C.rust);
    diag.position.set(0, 0.92, gateW * 0.5);
    diag.rotation.x = -Math.atan2(1.24, gateW);
    gatePivot.add(diag);
    for (let i = 1; i <= 9; i++) {
      const gz = (i / 10) * gateW;
      const hMod = Math.sin((i / 10) * Math.PI) * 0.28;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.48 + hMod, 6), C.iron);
      bar.position.set(0, 0.95 + hMod * 0.5, gz);
      const tip = new THREE.Mesh(spearGeo, C.rust);
      tip.position.set(0, 1.72 + hMod, gz);
      gatePivot.add(bar, tip);
    }
    const latch = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 12), C.brass);
    latch.rotation.y = Math.PI * 0.5; latch.position.set(-0.04, 1.02, gateW - 0.16);
    gatePivot.add(latch);
    S.add(gatePivot);

    h.church.gatePivot = gatePivot;
    h.church.gatePos = new THREE.Vector3(9.6, 0.2, 9.2);
    h.church.gateOpen = false;
    h.church.gateAngle = 0;
  }

  function buildGravesLampadkasAndCrypt(h, C, roundedBox) {
    const S = h.scene;
    const rng = makeRng(183509);
    const moundGeo = new THREE.SphereGeometry(0.45, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5);

    // 30 deterministic grave coordinates keeping gate swing, central aisle, church path & crypt clear!
    const graveSpots = [
      // NW corner (past open gate swing)
      [12.9, 7.45], [13.8, 7.65],
      // NE quadrant (east of north church path, north of crypt)
      [18.2, 7.45], [19.4, 7.40], [20.6, 7.55], [21.55, 7.65],
      [18.3, 8.85], [19.6, 8.75], [20.9, 8.95],
      [18.5, 10.35], [19.9, 10.45], [21.3, 10.60], [20.5, 11.75],
      // SW quadrant (south of main aisle)
      [10.55, 11.35], [11.85, 11.25], [13.25, 11.45], [14.35, 11.55],
      [10.65, 13.05], [12.15, 12.95], [13.55, 13.25],
      [10.75, 14.85], [12.35, 14.75], [13.85, 15.05],
      [11.05, 16.55], [12.95, 16.45],
      // South-Central quadrant (between SW graves and crypt path)
      [15.35, 12.65], [16.85, 12.85], [15.15, 14.55], [16.75, 14.75],
      [15.45, 16.45], [17.35, 16.55],
    ];

    graveSpots.forEach(([gx, gz], idx) => {
      const x = gx + (rng() - 0.5) * 0.22;
      const z = gz + (rng() - 0.5) * 0.22;
      const g = new THREE.Group();
      g.position.set(x, SNOW_Y, z);
      g.rotation.y = (rng() - 0.5) * 0.45;

      // Snow-covered sunken grave mound
      const mound = new THREE.Mesh(moundGeo, C.snow);
      mound.scale.set(0.75, 0.24, 1.35);
      mound.position.set(0, -0.02, 0.36);
      mound.receiveShadow = true;
      g.add(mound);

      const kind = idx % 3;
      const mon = new THREE.Group();
      mon.rotation.z = (rng() - 0.5) * 0.24;
      mon.rotation.x = (rng() - 0.5) * 0.16;

      if (kind === 0) {
        // Traditional Three-Bar Eastern Orthodox Cross (timber or mossy stone)
        const crossH = 1.25 + rng() * 0.48;
        const cMat = idx % 2 === 0 ? C.timber : C.stone;
        mon.add(buildOrthodoxCross(crossH, cMat, 0.08));
      } else if (kind === 1) {
        // Weathered Arched Granite Headstone with plinth & snow dusting
        const hw = 0.54 + rng() * 0.16, hh = 0.92 + rng() * 0.38;
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.16, 0.18, 0.28), C.darkStone);
        plinth.position.y = 0.07; plinth.receiveShadow = true;
        const slab = new THREE.Mesh(roundedBox(hw, hh, 0.14, 0.03, 2), C.stone);
        slab.position.y = 0.14 + hh * 0.5; slab.castShadow = true; slab.receiveShadow = true;
        const arch = new THREE.Mesh(new THREE.CylinderGeometry(hw * 0.48, hw * 0.48, 0.14, 12, 1, false, Math.PI * 0.5, Math.PI), C.stone);
        arch.rotation.x = Math.PI * 0.5;
        arch.position.y = 0.14 + hh;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.8, 0.04, 0.12), C.snow);
        cap.position.y = 0.14 + hh + hw * 0.46;
        mon.add(plinth, slab, arch, cap);
      } else {
        // Weathered Cossack Flared Stone Cross on Stepped Base
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.34), C.darkStone);
        base.position.y = 0.12;
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.14), C.stone);
        shaft.position.y = 0.78; shaft.castShadow = true;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.20, 0.14), C.stone);
        arm.position.y = 1.02; arm.castShadow = true;
        mon.add(base, shaft, arm);
      }
      g.add(mon);
      S.add(g);
      h.addCol('ground', x - 0.22, x + 0.22, z - 0.22, z + 0.22);
    });

    // 6 Flickering Crimson Glass Lampadka Vigil Candles casting eerie red pools on snow!
    const lampCoords = [
      [10.85, 10.95], [14.15, 7.35], [18.10, 7.65],
      [13.45, 13.75], [16.35, 15.10], [18.55, 13.55],
    ];
    lampCoords.forEach(([lx, lz], idx) => {
      const grp = new THREE.Group();
      grp.position.set(lx, SNOW_Y, lz);
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 10), C.rust);
      saucer.position.y = 0.015;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.15, 10), C.lampGlass);
      glass.position.y = 0.105;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.055, 8), C.iron);
      cap.position.y = 0.21;
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xff6a28 })
      );
      flame.scale.set(0.8, 1.5, 0.8);
      flame.position.y = 0.11;
      const light = new THREE.PointLight(0xff2816, 1.95, 5.4, 1.75);
      light.position.set(lx, SNOW_Y + 0.24, lz);
      grp.add(saucer, glass, cap, flame);
      S.add(grp, light);
      h.church.candleLights.push({ light, flame, baseInt: 1.95, phase: idx * 1.9 + 0.4, isLampadka: true });
    });

    // 14 Low-Lying Drifting Graveyard Mist Sprites
    for (let i = 0; i < 14; i++) {
      const mx = 10.2 + rng() * 11.4;
      const mz = 7.1 + rng() * 9.8;
      const sp = new THREE.Sprite(C.mistSprite);
      sp.position.set(mx, SNOW_Y + 0.32 + rng() * 0.38, mz);
      sp.scale.set(3.2 + rng() * 2.8, 1.15 + rng() * 0.65, 1);
      sp.userData = { baseX: mx, baseZ: mz, phase: rng() * Math.PI * 2, speed: 0.16 + rng() * 0.14 };
      S.add(sp);
      h.church.graveMist.push(sp);
    }

    // Mossy Stone Family Crypt ("Склеп") at x = 20.4, z = 14.5, y = -0.68 (opens West!)
    const cx = 20.2, cz = 14.5;
    // Stone floor & heavy East / North / South crypt walls
    h.addBox(cx, SNOW_Y - 0.10, cz, 3.2, 0.26, 3.1, C.darkStone, { cast: false });
    h.addBox(21.65, SNOW_Y + 1.25, cz, 0.34, 2.55, 3.1, C.stone, { level: 'ground' });
    h.addBox(cx, SNOW_Y + 1.25, 13.06, 3.1, 2.55, 0.32, C.stone, { level: 'ground' });
    h.addBox(cx, SNOW_Y + 1.25, 15.94, 3.1, 2.55, 0.32, C.stone, { level: 'ground' });
    // West Stone Entry Archway Pillars (wide 1.66m clear portal z in [13.67, 15.33])
    h.addBox(18.74, SNOW_Y + 1.25, 13.34, 0.44, 2.55, 0.66, C.darkStone, { level: 'ground' });
    h.addBox(18.74, SNOW_Y + 1.25, 15.66, 0.44, 2.55, 0.66, C.darkStone, { level: 'ground' });
    h.addBox(18.74, SNOW_Y + 2.34, cz, 0.46, 0.46, 2.95, C.darkStone);
    // Slanted pitched mossy stone crypt roof + snow dusting + stone Orthodox cross on peak
    for (const s of [-1, 1]) {
      const rSlab = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 1.92), C.stone);
      rSlab.position.set(cx, SNOW_Y + 2.86, cz + s * 0.84);
      rSlab.rotation.x = s * 0.38; rSlab.castShadow = true; rSlab.receiveShadow = true;
      const rSnow = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.06, 1.82), C.snow);
      rSnow.position.set(cx, SNOW_Y + 2.95, cz + s * 0.84);
      rSnow.rotation.x = s * 0.38;
      S.add(rSlab, rSnow);
    }
    const cryptCross = buildOrthodoxCross(0.76, C.darkStone, 0.07);
    cryptCross.position.set(18.74, SNOW_Y + 3.16, cz);
    cryptCross.rotation.y = Math.PI * 0.5;
    S.add(cryptCross);

    // Recessed Dark Stone Altar Ledge inside Crypt (top surface y = -0.18, reaches x = 19.28..21.48)
    h.addBox(20.38, SNOW_Y + 0.25, cz, 2.20, 0.50, 2.28, C.darkStone, { level: 'ground' });

    // Collectible Blessed Silver Chalk at exact coordinate (19.4, -0.15, 14.5)
    const chalkGrp = new THREE.Group();
    chalkGrp.position.set(19.4, -0.15, 14.5);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.018, 14), C.brass);
    tray.position.y = -0.022;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.15, 10), C.silverChalk);
    stick.rotation.z = Math.PI * 0.5; stick.rotation.y = 0.32;
    const stick2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.09, 10), C.silverChalk);
    stick2.rotation.z = Math.PI * 0.5; stick2.rotation.y = -0.45; stick2.position.set(0.01, 0, 0.035);
    chalkGrp.add(tray, stick, stick2);
    S.add(chalkGrp);

    // Torn Pages of Viy (1835) doc_gogol_viy at exact coordinate (19.4, -0.15, 15.1)
    const viyDoc = new THREE.Group();
    viyDoc.position.set(19.4, -0.165, 15.1);
    const pg1 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.31), C.parchment);
    pg1.rotation.x = -Math.PI * 0.5; pg1.rotation.z = 0.16;
    const pg2 = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), C.parchment);
    pg2.rotation.x = -Math.PI * 0.5; pg2.rotation.z = -0.22; pg2.position.set(0.03, 0.005, -0.02);
    viyDoc.add(pg1, pg2);
    S.add(viyDoc);

    h.church.cryptPos = new THREE.Vector3(19.4, 0.2, 14.5);
    h.church.chalkMesh = chalkGrp;
    h.church.viyDocMesh = viyDoc;
    h.church.viyDocPos = new THREE.Vector3(19.4, -0.15, 15.1);
  }

  function buildChurchShellAndCupola(h, C, roundedBox) {
    const S = h.scene;
    const CX = 16.0, CZ = 0.5, WALL_H = 4.6, WALL_CY = CHURCH_Y + WALL_H * 0.5;

    // 1. Stone Foundation Skirt, Timber Floor (top at y = -0.50) & Two Wide Wooden Entry Steps (z = 5.5..6.4)
    h.addBox(CX, CHURCH_Y - 0.36, CZ, 9.2, 0.68, 10.2, C.darkStone, { cast: false });
    h.addBox(CX, CHURCH_Y - 0.05, CZ, 9.0, 0.10, 10.0, C.floorTimber, { cast: false });
    // Two wide steps bridging y = -0.68 -> -0.50 across x in [14.6, 17.4]
    h.addBox(CX, -0.56, 5.74, 2.8, 0.12, 0.48, C.timber);
    h.addBox(CX, -0.64, 6.18, 2.9, 0.10, 0.44, C.timber);
    // Entry porch canopy posts & small gabled canopy roof over Church doors
    for (const sx of [14.62, 17.38]) {
      h.addBox(sx, CHURCH_Y + 1.4, 6.32, 0.16, 3.0, 0.16, C.timber);
    }
    for (const s of [-1, 1]) {
      const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.10, 1.32), C.shingle);
      cRoof.position.set(CX + s * 0.78, CHURCH_Y + 3.22, 6.02);
      cRoof.rotation.z = -s * 0.36;
      S.add(cRoof);
    }
    const entryCross = buildOrthodoxCross(0.54, C.gold, 0.036);
    entryCross.position.set(CX, CHURCH_Y + 3.52, 6.56);
    S.add(entryCross);

    // 2. North Back Wall (z = -4.5) & South Front Wall (z = 5.5, wide door opening x in [14.9, 17.1])
    h.addBox(CX, WALL_CY, -4.5, 9.0, WALL_H, 0.26, C.timber, { level: 'ground' });
    h.addBox(13.2, WALL_CY, 5.5, 3.4, WALL_H, 0.26, C.timber, { level: 'ground' });
    h.addBox(18.8, WALL_CY, 5.5, 3.4, WALL_H, 0.26, C.timber, { level: 'ground' });
    h.addBox(CX, 3.125, 5.5, 2.2, 1.95, 0.24, C.timber); // Transom header above doors
    // Heavy timber door frame surround
    h.addBox(14.88, CHURCH_Y + 1.35, 5.5, 0.12, 2.72, 0.34, C.iron);
    h.addBox(17.12, CHURCH_Y + 1.35, 5.5, 0.12, 2.72, 0.34, C.iron);
    h.addBox(CX, 2.18, 5.5, 2.38, 0.14, 0.36, C.iron);

    // 3. West (x = 11.5) & East (x = 20.5) Walls Pierced by 6 Tall Narrow Frosted Gothic Windows
    const winZs = [-2.2, 0.5, 3.2];
    const pierSpans = [[-4.5, -2.63], [-1.77, 0.07], [0.93, 2.77], [3.63, 5.5]];
    const rayGeo = new THREE.PlaneGeometry(0.84, 4.4);
    for (const side of [-1, 1]) {
      const wx = side < 0 ? 11.5 : 20.5;
      // Lower wainscot & upper frieze bands spanning full depth
      h.addBox(wx, CHURCH_Y + 0.575, CZ, 0.24, 1.15, 10.0, C.timber);
      h.addBox(wx, 3.625, CZ, 0.24, 0.95, 10.0, C.timber);
      // Solid piers between windows
      for (const [z0, z1] of pierSpans) {
        h.addBox(wx, 1.90, (z0 + z1) * 0.5, 0.24, 2.50, z1 - z0, C.timber);
      }
      // Tall frosted gothic lancet windows + subtle moonlit shafts cutting across floorboards
      for (const wz of winZs) {
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.48), C.frostedGlass);
        glass.position.set(wx, 1.90, wz);
        glass.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        S.add(glass);
        // Dark gothic vertical mullion & crossbars
        h.addBox(wx, 1.90, wz, 0.06, 2.48, 0.05, C.iron, { cast: false });
        for (const my of [1.35, 2.15, 2.75]) {
          h.addBox(wx, my, wz, 0.06, 0.05, 0.86, C.iron, { cast: false });
        }
        // Subtle diagonal moonlight beam slanting from gothic window down onto nave floorboards
        const ray = new THREE.Mesh(rayGeo, C.godRay);
        ray.position.set(wx - side * 1.15, 1.15, wz);
        ray.rotation.order = 'ZYX';
        ray.rotation.y = Math.PI * 0.5;
        ray.rotation.z = -side * 0.58;
        S.add(ray);
      }
      // Exterior vertical corner pilasters
      for (const pz of [-4.52, 5.52]) {
        h.addBox(wx + side * 0.06, WALL_CY, pz, 0.26, WALL_H + 0.1, 0.26, C.timber);
      }
      h.addCol('ground', wx - 0.18, wx + 0.18, -4.6, 5.6);
    }

    // 4. Triangular Timber Gables, Interior Rafters & Pitched Snow-Dusted Roof (y = 4.05 -> 6.30)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-4.58, 0); gableShape.lineTo(4.58, 0); gableShape.lineTo(0, 2.25); gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false });
    for (const gz of [-4.61, 5.39]) {
      const gMesh = new THREE.Mesh(gableGeo, C.timber);
      gMesh.position.set(CX, 4.08, gz); gMesh.castShadow = true;
      S.add(gMesh);
    }
    // Exposed interior roof tie-beams & pitched roof slabs
    for (const tz of [-2.6, -0.5, 1.6, 3.7]) {
      h.addBox(CX, 3.96, tz, 8.75, 0.18, 0.18, C.timber, { cast: false });
    }
    const slopeAng = Math.atan2(2.25, 4.95);
    const slopeLen = Math.hypot(4.95, 2.25);
    for (const s of [-1, 1]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, 10.95), C.shingle);
      slab.position.set(CX + s * 2.475, 5.175, CZ);
      slab.rotation.z = -s * slopeAng;
      slab.castShadow = true; slab.receiveShadow = true;
      const snowRoof = new THREE.Mesh(new THREE.BoxGeometry(slopeLen * 0.96, 0.07, 10.7), C.snow);
      snowRoof.position.set(CX + s * 2.475, 5.28, CZ);
      snowRoof.rotation.z = -s * slopeAng;
      S.add(slab, snowRoof);
    }
    h.addBox(CX, 6.30, CZ, 0.24, 0.24, 11.0, C.timber);

    // 5. Sculpted LatheGeometry Dark Onion Dome Cupola & Golden Orthodox Cross at (16.0, 6.8, 0.5)
    const cupola = new THREE.Group();
    cupola.position.set(CX, 6.8, CZ);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.96, 1.25, 8), C.timber);
    drum.position.y = -0.15; drum.castShadow = true;
    const drumCornice = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.92, 0.16, 8), C.iron);
    drumCornice.position.y = 0.46;
    const domePts = [
      new THREE.Vector2(0.84, 0.0), new THREE.Vector2(1.12, 0.34), new THREE.Vector2(1.20, 0.72),
      new THREE.Vector2(1.04, 1.12), new THREE.Vector2(0.68, 1.48), new THREE.Vector2(0.32, 1.78),
      new THREE.Vector2(0.12, 2.02), new THREE.Vector2(0.03, 2.18), new THREE.Vector2(0.0, 2.22),
    ];
    const onionDome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 24), C.dome);
    onionDome.position.y = 0.52; onionDome.castShadow = true;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), C.gold);
    orb.position.y = 2.76;
    const cupolaCross = buildOrthodoxCross(1.48, C.gold, 0.065);
    cupolaCross.position.y = 2.82;
    cupola.add(drum, drumCornice, onionDome, orb, cupolaCross);
    S.add(cupola);

    // 6. Operable Double Timber Church Doors with Iron Strap Hinges (hinged at x = 14.92 & 17.08, z = 5.5)
    const buildDoorLeaf = (dir) => {
      const piv = new THREE.Group();
      const slab = new THREE.Mesh(roundedBox(1.06, 2.62, 0.09, 0.015, 2), C.timber);
      slab.position.set(dir * 0.53, 1.31, 0);
      slab.castShadow = true; slab.receiveShadow = true;
      piv.add(slab);
      for (const hy of [0.48, 1.32, 2.14]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.065, 0.115), C.iron);
        strap.position.set(dir * 0.40, hy, 0);
        piv.add(strap);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 14), C.brass);
      ring.position.set(dir * 0.90, 1.15, 0.065);
      const ringIn = ring.clone(); ringIn.position.z = -0.065;
      piv.add(ring, ringIn);
      return piv;
    };
    const doorLeftPivot = buildDoorLeaf(1);
    doorLeftPivot.position.set(14.92, CHURCH_Y, 5.5);
    const doorRightPivot = buildDoorLeaf(-1);
    doorRightPivot.position.set(17.08, CHURCH_Y, 5.5);
    S.add(doorLeftPivot, doorRightPivot);

    h.church.doorLeftPivot = doorLeftPivot;
    h.church.doorRightPivot = doorRightPivot;
    h.church.doorPos = new THREE.Vector3(16.0, 0.8, 5.5);
    h.church.doorsOpen = false;
    h.church.doorAngle = 0;
    h.church.doorRattleTimer = 0;
  }

  function buildChurchInteriorNave(h, C, roundedBox) {
    const S = h.scene;
    const CX = 16.0;

    // 1. 6 Weathered Oak Pews flanking the wide central aisle (x in [13.78, 18.22] kept wide open!)
    for (const px of [12.83, 19.17]) {
      for (const pz of [0.15, 1.55, 2.95]) {
        h.addBox(px, CHURCH_Y + 0.44, pz, 1.90, 0.06, 0.42, C.timber);
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.54, 0.055), C.timber);
        back.position.set(px, CHURCH_Y + 0.72, pz + 0.20);
        back.rotation.x = 0.12; back.castShadow = true; S.add(back);
        for (const ex of [-0.88, 0.88]) {
          h.addBox(px + ex, CHURCH_Y + 0.48, pz + 0.03, 0.08, 0.96, 0.48, C.timber);
        }
        h.addCol('ground', px - 0.95, px + 0.95, pz - 0.25, pz + 0.28);
      }
    }

    // 2. Tarnished Gold-Leaf Iconostasis ("Іконостас") along North Altar (z = -3.95)
    const iconWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.65, 0.24), C.timber);
    iconWall.position.set(CX, CHURCH_Y + 1.825, -3.95);
    iconWall.receiveShadow = true; S.add(iconWall);
    const iconFace = new THREE.Mesh(new THREE.PlaneGeometry(7.55, 3.40), C.iconostasis);
    iconFace.position.set(CX, CHURCH_Y + 1.84, -3.825); S.add(iconFace);
    for (const gx of [12.25, 13.5, 14.8, 17.2, 18.5, 19.75]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 3.55, 10), C.gold);
      col.position.set(gx, CHURCH_Y + 1.8, -3.79); S.add(col);
    }
    const altarCross = buildOrthodoxCross(0.88, C.gold, 0.048);
    altarCross.position.set(CX, CHURCH_Y + 3.64, -3.86); S.add(altarCross);
    h.addCol('ground', 12.0, 20.0, -4.45, -3.65);

    // 3. Two Brass Beeswax Candle Stands ("Свічники") with Warm Flickering Flames
    const standPts = [
      new THREE.Vector2(0.24, 0), new THREE.Vector2(0.18, 0.1), new THREE.Vector2(0.055, 0.22),
      new THREE.Vector2(0.045, 0.85), new THREE.Vector2(0.12, 0.98), new THREE.Vector2(0.28, 1.08),
      new THREE.Vector2(0.26, 1.14), new THREE.Vector2(0.0, 1.12),
    ];
    const standGeo = new THREE.LatheGeometry(standPts, 16);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });
    [14.0, 18.0].forEach((sx, sIdx) => {
      const grp = new THREE.Group();
      grp.position.set(sx, CHURCH_Y, -3.22);
      const base = new THREE.Mesh(standGeo, C.brass); base.castShadow = true; grp.add(base);
      const flames = [];
      for (let c = 0; c < 7; c++) {
        const a = (c / 6) * Math.PI * 2, r = c === 0 ? 0 : 0.15;
        const ch = 0.22 + (c % 3) * 0.07;
        const taper = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, ch, 8), C.wax);
        taper.position.set(Math.cos(a) * r, 1.12 + ch * 0.5, Math.sin(a) * r);
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), flameMat);
        fl.scale.set(0.7, 1.65, 0.7);
        fl.position.set(Math.cos(a) * r, 1.13 + ch, Math.sin(a) * r);
        grp.add(taper, fl); flames.push(fl);
      }
      const light = new THREE.PointLight(0xffa942, 4.2, 10.8, 1.55);
      light.position.set(sx, CHURCH_Y + 1.48, -3.22);
      S.add(grp, light);
      h.addCol('ground', sx - 0.28, sx + 0.28, -3.50, -2.94);
      h.church.candleLights.push({ light, flames, baseInt: 4.2, phase: sIdx * 2.7, isChurchCandle: true });
    });

    // 4. Hanging Brass Censer Chandelier ("Панікадило") slowly swaying from the rafters
    const censerPivot = new THREE.Group();
    censerPivot.position.set(CX, 4.02, 0.85);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.65, 8), C.iron);
    chain.position.y = -0.825;
    const tierA = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 24), C.brass);
    tierA.rotation.x = Math.PI * 0.5; tierA.position.y = -1.66;
    const tierB = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 8, 18), C.brass);
    tierB.rotation.x = Math.PI * 0.5; tierB.position.y = -1.38;
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), C.brass);
    bowl.scale.set(1, 0.65, 1); bowl.position.y = -1.78;
    censerPivot.add(chain, tierA, tierB, bowl);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), C.brass);
      strut.position.set(Math.cos(a) * 0.34, -1.52, Math.sin(a) * 0.34);
      strut.rotation.z = Math.cos(a) * 0.72; strut.rotation.x = -Math.sin(a) * 0.72;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.14, 8), C.wax);
      cup.position.set(Math.cos(a) * 0.68, -1.58, Math.sin(a) * 0.68);
      censerPivot.add(strut, cup);
    }
    S.add(censerPivot);
    h.church.censerPivot = censerPivot;

    // 5. Raised Wooden Bier & Open Hexagonal Oak Coffin (Hohol's Viy!) at (16.0, -0.50, -0.8)
    h.addBox(CX, CHURCH_Y + 0.12, -0.8, 1.62, 0.24, 2.66, C.timber);
    h.addBox(CX, CHURCH_Y + 0.43, -0.8, 1.24, 0.38, 2.38, C.velvet);
    h.addCol('ground', 15.18, 16.82, -2.14, 0.54);
    const cofY = CHURCH_Y + 0.62; // top of bier = +0.12
    // Hollow Open Oak Coffin sides + dark lining interior
    h.addBox(CX, cofY + 0.05, -0.8, 0.80, 0.10, 2.12, C.timber);
    h.addBox(CX, cofY + 0.11, -0.8, 0.68, 0.04, 1.98, C.velvet, { cast: false });
    h.addBox(CX - 0.38, cofY + 0.26, -0.8, 0.08, 0.46, 2.12, C.timber);
    h.addBox(CX + 0.38, cofY + 0.26, -0.8, 0.08, 0.46, 2.12, C.timber);
    h.addBox(CX, cofY + 0.26, -1.84, 0.84, 0.46, 0.08, C.timber);
    h.addBox(CX, cofY + 0.26, 0.24, 0.84, 0.46, 0.08, C.timber);
    // Slightly askew Oak Coffin Lid (scrapes dramatically aside during Midnight Vigil!)
    const coffinLid = new THREE.Group();
    coffinLid.position.set(CX + 0.06, cofY + 0.51, -0.80);
    coffinLid.rotation.y = 0.08;
    const lidMain = new THREE.Mesh(roundedBox(0.86, 0.07, 2.16, 0.015, 2), C.timber);
    lidMain.castShadow = true; lidMain.receiveShadow = true;
    const lidTop = new THREE.Mesh(roundedBox(0.62, 0.06, 1.88, 0.015, 2), C.timber);
    lidTop.position.y = 0.055;
    const lidCross = buildOrthodoxCross(0.74, C.brass, 0.032);
    lidCross.rotation.x = Math.PI * 0.5; lidCross.position.set(0, 0.095, -0.35);
    coffinLid.add(lidMain, lidTop, lidCross);
    coffinLid.userData = { restPos: coffinLid.position.clone(), restRotY: 0.08 };
    S.add(coffinLid);
    h.church.coffinLid = coffinLid;
    h.church.coffinPos = new THREE.Vector3(CX, 0.5, -0.8);

    // 6. Wooden Reading Lectern ("Аналой") & Protective Chalk Circle ("Крейдяне Коло") at (16.0, -0.50, 2.35)
    const lect = new THREE.Group();
    lect.position.set(CX, CHURCH_Y, 2.18);
    const lPed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.02, 0.14), C.timber); lPed.position.y = 0.52;
    const lFoot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.42), C.timber); lFoot.position.y = 0.04;
    const lDesk = new THREE.Mesh(roundedBox(0.54, 0.05, 0.42, 0.01, 2), C.timber);
    lDesk.position.set(0, 1.04, 0); lDesk.rotation.x = 0.34;
    const psalter = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.26), C.parchment);
    psalter.position.set(0, 1.08, 0.01); psalter.rotation.x = 0.34;
    lect.add(lPed, lFoot, lDesk, psalter); S.add(lect);
    h.addCol('ground', CX - 0.18, CX + 0.18, 2.00, 2.32);
    h.church.lecternPos = new THREE.Vector3(CX, 0.45, 2.35);
    h.church.chalkCenter = new THREE.Vector3(CX, CHURCH_Y, 2.35);

    // Procedural Protective Chalk Ring (RingGeometry(1.38, 1.50, 48) at y = -0.485, hidden until drawn!)
    const chalkRing = new THREE.Mesh(new THREE.RingGeometry(1.38, 1.50, 48), C.chalkRing);
    chalkRing.rotation.x = -Math.PI * 0.5;
    chalkRing.position.set(CX, -0.485, 2.35);
    chalkRing.visible = false;
    // Protective rising chalk spark motes along circumference (automatically shown with chalkRing!)
    const spN = 36, spArr = new Float32Array(spN * 3), spAng = new Float32Array(spN);
    for (let i = 0; i < spN; i++) {
      const a = (i / spN) * Math.PI * 2; spAng[i] = a;
      spArr[i * 3] = Math.cos(a) * 1.44;
      spArr[i * 3 + 1] = Math.sin(a) * 1.44;
      spArr[i * 3 + 2] = (i / spN) * 0.72; // local +Z becomes world +Y after rotation.x = -PI/2!
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spArr, 3));
    const chalkSparks = new THREE.Points(
      spGeo,
      new THREE.PointsMaterial({ color: 0xe6f4ff, size: 0.055, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    chalkRing.add(chalkSparks);
    S.add(chalkRing);

    const chalkRingLight = new THREE.PointLight(0xd4ecff, 0, 5.6, 1.7);
    chalkRingLight.position.set(CX, -0.10, 2.35);
    S.add(chalkRingLight);
    h.church.chalkCircleMesh = chalkRing;
    h.church.chalkRingLight = chalkRingLight;
    h.church.chalkSparks = chalkSparks;
    h.church._sparkAngles = spAng;

    // 7. Hanging Braided Church Bell Rope at (12.6, 0.9, 4.35)
    const bellPivot = new THREE.Group();
    bellPivot.position.set(12.6, 4.05, 4.35);
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x7b6a4e, roughness: 0.96 });
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 3.45, 8), ropeMat);
    rope.position.y = -1.725;
    const sally = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.42, 10), C.velvet);
    sally.position.y = -3.05;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), ropeMat);
    knot.position.y = -3.46;
    bellPivot.add(rope, sally, knot);
    S.add(bellPivot);
    h.church.bellRopePivot = bellPivot;
    h.church.bellRopePos = new THREE.Vector3(12.6, 0.9, 4.35);
    h.church.bellPullTimer = 0;

    // Subtle cool moonlight fill inside the dark wooden nave (non-shadow!)
    const naveMoon = new THREE.PointLight(0x7ca6dc, 1.85, 13.5, 1.5);
    naveMoon.position.set(CX, 2.85, 0.8);
    S.add(naveMoon);
    h.church.naveMoonLight = naveMoon;
  }

  window.ODNUSHKA_BUILD_CHURCH_CEMETERY = function (h, roundedBox) {
    const rb = roundedBox || ((w, hh, d) => new THREE.BoxGeometry(w, hh, d));
    const C = createChurchMaterials(h.mats || {});

    h.church = {
      candleLights: [],
      graveMist: [],
      vigilCandleDim: 0,
      chalkFlare: 0,
      _lastTime: -1,
      pullBellRope() { this.bellPullTimer = 1.4; },
    };

    buildCemeteryFenceAndGate(h, C, rb);
    buildGravesLampadkasAndCrypt(h, C, rb);
    buildChurchShellAndCupola(h, C, rb);
    buildChurchInteriorNave(h, C, rb);

    // Unified per-frame animation for Gate, Doors, Lampadkas, Candles, Censer, Chalk Sparks & Grave Mist
    h.church.update = function (dt, time) {
      if (this._lastTime === time) return;
      this._lastTime = time;

      // 1. Creaking Iron Cemetery Gate smooth swing
      const gTgt = this.gateOpen ? Math.PI * 0.54 : 0;
      this.gateAngle += (gTgt - this.gateAngle) * Math.min(1, dt * 5.2);
      if (this.gatePivot) this.gatePivot.rotation.y = this.gateAngle;

      // 2. Double Timber Church Doors swing + Vigil rattle
      const dTgt = this.doorsOpen ? Math.PI * 0.52 : 0;
      this.doorAngle += (dTgt - this.doorAngle) * Math.min(1, dt * 6.5);
      let rattle = 0;
      if (this.doorRattleTimer > 0) {
        this.doorRattleTimer = Math.max(0, this.doorRattleTimer - dt);
        rattle = Math.sin(time * 58) * 0.032 * Math.min(1, this.doorRattleTimer);
      }
      if (this.doorLeftPivot) this.doorLeftPivot.rotation.y = this.doorAngle + rattle;
      if (this.doorRightPivot) this.doorRightPivot.rotation.y = -this.doorAngle - rattle;

      // 3. Flickering Lampadkas & Church Beeswax Candle Stands
      const dimMult = 1 - THREE.MathUtils.clamp(this.vigilCandleDim, 0, 0.92);
      for (const cl of this.candleLights) {
        const flk = Math.sin(time * 11.3 + cl.phase) * 0.16 + Math.sin(time * 23.7 + cl.phase * 1.7) * 0.08;
        const mult = cl.isChurchCandle ? dimMult : 1.0;
        cl.light.intensity = Math.max(0.05, cl.baseInt * (1 + flk) * mult);
        if (cl.flame) cl.flame.scale.y = 1.45 + flk * 0.8;
        if (cl.flames) {
          for (let i = 0; i < cl.flames.length; i++) {
            cl.flames[i].scale.y = (1.5 + Math.sin(time * 15 + i * 1.3) * 0.25) * Math.max(0.25, mult);
          }
        }
      }

      // 4. Swaying Hanging Brass Censer Chandelier & Bell Rope Pull
      const draftAmp = 0.055 + this.vigilCandleDim * 0.16;
      if (this.censerPivot) {
        this.censerPivot.rotation.z = Math.sin(time * 1.15) * draftAmp;
        this.censerPivot.rotation.x = Math.cos(time * 0.88) * (draftAmp * 0.65);
      }
      if (this.bellRopePivot) {
        if (this.bellPullTimer > 0) {
          this.bellPullTimer = Math.max(0, this.bellPullTimer - dt);
          const yank = Math.sin(this.bellPullTimer * 7.5) * 0.22 * (this.bellPullTimer / 1.4);
          this.bellRopePivot.position.y = 4.05 - Math.abs(yank);
          this.bellRopePivot.rotation.z = yank * 0.65;
        } else {
          this.bellRopePivot.position.y = 4.05;
          this.bellRopePivot.rotation.z = Math.sin(time * 0.95) * 0.025;
        }
      }

      // 5. Protective Silver Chalk Circle subtle pulse, barrier flare & rising spark motes
      this.chalkFlare = Math.max(0, this.chalkFlare - dt * 1.8);
      if (this.chalkCircleMesh && this.chalkCircleMesh.visible) {
        const pulse = 0.85 + Math.sin(time * 3.1) * 0.12 + this.chalkFlare * 0.45;
        this.chalkCircleMesh.material.opacity = Math.min(1, 0.88 + this.chalkFlare * 0.12);
        this.chalkRingLight.intensity = 1.85 * pulse + this.chalkFlare * 4.5;
        const posArr = this.chalkSparks.geometry.attributes.position.array;
        const angs = this._sparkAngles;
        for (let i = 0; i < angs.length; i++) {
          let hVal = posArr[i * 3 + 2] + dt * (0.28 + this.chalkFlare * 0.95);
          if (hVal > 0.78) hVal -= 0.78;
          const a = angs[i] + time * 0.16;
          posArr[i * 3] = Math.cos(a) * 1.44;
          posArr[i * 3 + 1] = Math.sin(a) * 1.44;
          posArr[i * 3 + 2] = hVal;
        }
        this.chalkSparks.geometry.attributes.position.needsUpdate = true;
      } else if (this.chalkRingLight) {
        this.chalkRingLight.intensity = 0;
      }

      // 6. Drifting Graveyard Mist Sprites across snow
      for (const sp of this.graveMist) {
        const u = sp.userData;
        sp.position.x = u.baseX + Math.sin(time * u.speed + u.phase) * 0.85;
        sp.position.z = u.baseZ + Math.cos(time * u.speed * 0.7 + u.phase) * 0.55;
      }
    };
  };
})();
