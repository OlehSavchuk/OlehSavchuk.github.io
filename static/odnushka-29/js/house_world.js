// ODNUSHKA // MIDWEST 1924 — Covered Timber Front Porch, Moonlit Sky, Winding River & Pine Woods

(function () {
  'use strict';

  function riverCenterZ(x) {
    return 15.8 + Math.sin(x * 0.085) * 3.8 + x * 0.08;
  }

  function buildPorchAndExterior(h, roundedBox) {
    const S = h.scene;
    const M = h.mats;

    // 1. COVERED FRONT TIMBER PORCH (x: -5.2..5.2, z: 4.0..6.45, deck y = -0.04)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.14, 2.55), M.porchPlank);
    deck.position.set(0, -0.09, 5.22);
    deck.receiveShadow = true; deck.castShadow = true;
    S.add(deck);
    // Stone porch foundation skirt & front wooden steps down to snowy yard
    h.addBox(0, -0.45, 5.2, 10.4, 0.62, 2.35, M.cinderblock, { cast: false });
    for (let s = 0; s < 3; s++) {
      h.addBox(0, -0.16 - s * 0.17, 6.62 + s * 0.3, 2.25, 0.12, 0.32, M.porchPlank);
    }

    // Porch Trim Columns, Balustrade Railings & Pitched Porch Roof Overhang
    const trimMat = M.porchTrim;
    for (const cx of [-5.02, -3.0, -1.05, 1.05, 3.0, 5.02]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.66, 0.16), trimMat);
      col.position.set(cx, 1.28, 6.38); col.castShadow = true; col.receiveShadow = true;
      S.add(col);
      h.addBox(cx, 0.06, 6.38, 0.22, 0.18, 0.22, trimMat);
      h.addBox(cx, 2.58, 6.38, 0.22, 0.14, 0.22, trimMat);
    }
    // Front railings (West & East of front steps) + Side railings (West & East)
    for (const [rx, rw] of [[-3.05, 3.92], [3.05, 3.92]]) {
      h.addBox(rx, 0.88, 6.38, rw, 0.07, 0.09, trimMat);
      h.addBox(rx, 0.12, 6.38, rw, 0.07, 0.09, trimMat);
      for (let bx = rx - rw * 0.46; bx <= rx + rw * 0.46; bx += 0.28) {
        h.addBox(bx, 0.5, 6.38, 0.04, 0.72, 0.04, trimMat);
      }
    }
    for (const sx of [-5.02, 5.02]) {
      h.addBox(sx, 0.88, 5.2, 0.09, 0.07, 2.38, trimMat);
      h.addBox(sx, 0.12, 5.2, 0.09, 0.07, 2.38, trimMat);
      for (let bz = 4.25; bz <= 6.15; bz += 0.28) {
        h.addBox(sx, 0.5, bz, 0.04, 0.72, 0.04, trimMat);
      }
    }
    // Pitched Porch Roof & Fascia Beam
    h.addBox(0, 2.68, 6.38, 10.6, 0.22, 0.2, trimMat);
    const pRoof = new THREE.Mesh(new THREE.BoxGeometry(10.85, 0.14, 2.95), M.atticTimber);
    pRoof.position.set(0, 2.86, 5.32); pRoof.rotation.x = 0.15; pRoof.castShadow = true;
    S.add(pRoof);

    // Creaking Wooden Porch Rocking Chair (West Porch!)
    h.rockingChair = new THREE.Group();
    h.rockingChair.position.set(-3.1, -0.02, 5.25);
    h.rockingChair.rotation.y = 0.42;
    const rcSeat = new THREE.Mesh(roundedBox(0.58, 0.06, 0.54, 0.015, 2), M.woodDark);
    rcSeat.position.y = 0.46;
    const rcBack = new THREE.Mesh(roundedBox(0.56, 0.68, 0.05, 0.015, 2), M.woodDark);
    rcBack.position.set(0, 0.82, -0.25); rcBack.rotation.x = -0.14;
    h.rockingChair.add(rcSeat, rcBack);
    for (const s of [-0.25, 0.25]) {
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), M.woodDark);
      legF.position.set(s, 0.24, 0.2);
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), M.woodDark);
      legB.position.set(s, 0.24, -0.2);
      const runner = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.82), M.woodDark);
      runner.position.set(s, 0.04, 0);
      h.rockingChair.add(legF, legB, runner);
    }
    S.add(h.rockingChair);
    h.addCol('ground', -3.52, -2.68, 4.82, 5.68);

    // Hanging Brass Porch Lantern with frosted glass housing right over the Front Door
    const lChain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), M.darkMetal);
    lChain.position.set(0, 2.66, 5.1);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.13, 10), M.darkMetal);
    lCap.position.set(0, 2.45, 5.1);
    const lCage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.085, 0.24, 6, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xffdfb0, roughness: 0.32, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    lCage.position.set(0, 2.31, 5.1);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.04, 8), M.darkMetal);
    lBase.position.set(0, 2.18, 5.1);
    h.porchBulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcf84').multiplyScalar(2.4) })
    );
    h.porchBulbMesh.position.set(0, 2.33, 5.1);
    S.add(lChain, lCap, lCage, lBase, h.porchBulbMesh);

    // Translucent Winter Icicles along Front Porch Eaves + Snow Drifts along Step Edges
    const iceMat = new THREE.MeshPhysicalMaterial({ color: 0xd4ecff, roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.68 });
    const icicleGeo = new THREE.ConeGeometry(0.018, 0.24, 6);
    icicleGeo.rotateX(Math.PI);
    const icicleCount = 26;
    const icicles = new THREE.InstancedMesh(icicleGeo, iceMat, icicleCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < icicleCount; i++) {
      const ix = -5.1 + (i / (icicleCount - 1)) * 10.2;
      const len = 0.55 + ((i * 37) % 11) * 0.095;
      dummy.position.set(ix, 2.57 - len * 0.11, 6.49);
      dummy.scale.set(0.75 + (i % 3) * 0.25, len, 0.75 + (i % 3) * 0.25);
      dummy.updateMatrix();
      icicles.setMatrixAt(i, dummy.matrix);
    }
    icicles.instanceMatrix.needsUpdate = true;
    S.add(icicles);

    const driftMat = new THREE.MeshStandardMaterial({ color: 0xaec2d8, roughness: 0.94 });
    for (const dx of [-1.45, 1.45]) {
      const dr = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), driftMat);
      dr.scale.set(1.25, 0.28, 1.45);
      dr.position.set(dx, -0.64, 6.82);
      dr.receiveShadow = true;
      S.add(dr);
    }

    // Exterior Clapboard Corner Trim + Brick Chimney rising up West Wall past Roof!
    for (const [cx, cz] of [[-5.26, 4.06], [5.26, 4.06], [-5.26, -4.46], [5.26, -4.46]]) {
      h.addBox(cx, 2.2, cz, 0.16, 4.6, 0.16, trimMat, { cast: false });
    }
    h.addBox(-5.6, 3.4, -0.2, 0.65, 6.8, 1.45, M.brick, { cast: true });
  }

  function makeRadialSpriteMat(innerCol, outerCol, opacity) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, innerCol); g.addColorStop(0.45, outerCol); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    return new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  }

  function buildWoodsMoonAndRiver(h) {
    const S = h.scene;
    const M = h.mats;

    // 1. PHOTOREAL CRATERED FULL MOON + DUAL ATMOSPHERIC HALO + SILVERY MOONLIGHT
    const moonPos = new THREE.Vector3(-7.5, 13.8, 42.0);
    if (M.crateredMoon && M.crateredMoon.map) {
      const moonSpriteMat = new THREE.SpriteMaterial({
        map: M.crateredMoon.map,
        color: new THREE.Color('#eef6ff'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      const moonDisc = new THREE.Sprite(moonSpriteMat);
      moonDisc.position.copy(moonPos);
      moonDisc.scale.set(7.4, 7.4, 1);
      S.add(moonDisc);
    } else {
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(2.45, 24, 20),
        new THREE.MeshBasicMaterial({ color: new THREE.Color('#eef6ff').multiplyScalar(1.9), fog: false })
      );
      moonMesh.position.copy(moonPos);
      S.add(moonMesh);
    }

    const innerHalo = new THREE.Sprite(makeRadialSpriteMat('rgba(210,232,255,0.48)', 'rgba(110,152,212,0.16)', 0.92));
    innerHalo.position.copy(moonPos);
    innerHalo.scale.set(16.5, 16.5, 1);
    innerHalo.material.fog = false;
    S.add(innerHalo);

    const outerHalo = new THREE.Sprite(makeRadialSpriteMat('rgba(115,154,210,0.22)', 'rgba(42,68,118,0.06)', 0.78));
    outerHalo.position.copy(moonPos);
    outerHalo.scale.set(32.0, 32.0, 1);
    outerHalo.material.fog = false;
    S.add(outerHalo);

    // Faint winter starfield overhead
    const starCount = 240, stPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.42;
      const r = 46;
      stPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      stPos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) + 6;
      stPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const stGeo = new THREE.BufferGeometry();
    stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
    S.add(new THREE.Points(stGeo, new THREE.PointsMaterial({ color: 0xc8dcf8, size: 0.16, fog: false })));

    h.moonLight = new THREE.DirectionalLight(0x88b2e8, 1.55);
    h.moonLight.position.set(-10, 22, 34);
    h.moonLight.castShadow = true;
    h.moonLight.shadow.mapSize.set(1024, 1024);
    h.moonLight.shadow.camera.left = -22; h.moonLight.shadow.camera.right = 22;
    h.moonLight.shadow.camera.top = 22; h.moonLight.shadow.camera.bottom = -22;
    h.moonLight.shadow.camera.near = 2; h.moonLight.shadow.camera.far = 68;
    h.moonLight.shadow.bias = -0.0008;
    S.add(h.moonLight);

    // 2. ROLLING SNOWY MIDWEST FOREST TERRAIN WITH CARVED WINDING RIVER CHANNEL
    const tGeo = new THREE.PlaneGeometry(116, 116, 68, 68);
    tGeo.rotateX(-Math.PI / 2);
    const tp = tGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const x = tp.getX(i), z = tp.getZ(i);
      const rz = riverCenterZ(x);
      const dRiv = Math.abs(z - rz);
      const houseDist = Math.hypot(x * 0.85, (z - 0.5) * 0.9);
      let y = -0.68;
      // Gentle wooded hills away from house & river
      if (houseDist > 8.5) {
        y += Math.min(1, (houseDist - 8.5) / 14) * (0.9 + Math.sin(x * 0.12) * 0.65 + Math.cos(z * 0.11) * 0.55);
      }
      // Carve crisp riverbed channel down to y = -1.75
      if (dRiv < 6.2) {
        const k = Math.cos((dRiv / 6.2) * Math.PI * 0.5);
        y = THREE.MathUtils.lerp(y, -1.75, k * k);
      }
      // Keep Orthodox Cemetery & 1909 Timber Church clearing smoothly level at y = -0.68!
      if (x > 7.2 && x < 24.5 && z > -6.5 && z < 18.4 && dRiv >= 5.4) {
        y = -0.68;
      }
      // Excavate terrain underneath house basement footprint so snow NEVER cuts through basement!
      if (Math.abs(x) < 5.6 && z > -4.8 && z < 4.3) {
        y = -3.6;
      }
      tp.setY(i, y);
    }
    tGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(tGeo, M.snowGround);
    terrain.receiveShadow = true;
    S.add(terrain);

    // 3. SHIMMERING WINDING MOONLIT WINTER RIVER + OLD WOODEN RIVERBANK DOCK
    const rGeo = new THREE.PlaneGeometry(92, 9.2, 56, 4);
    rGeo.rotateX(-Math.PI / 2);
    const rp = rGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const x = rp.getX(i), zOff = rp.getZ(i);
      rp.setZ(i, riverCenterZ(x) + zOff);
      rp.setY(i, -0.96);
    }
    rGeo.computeVertexNormals();
    h.riverMesh = new THREE.Mesh(rGeo, M.riverWater);
    S.add(h.riverMesh);

    // Weathered Wooden River Dock jutting out onto the snowy near bank (visible straight from the Porch!)
    const dockZ = riverCenterZ(-1.8) - 4.4;
    for (let p = 0; p < 7; p++) {
      h.addBox(-1.8, -0.74, dockZ + p * 0.42, 1.55, 0.08, 0.34, M.porchPlank, { cast: false });
    }
    for (const [dx, dz] of [[-2.5, dockZ], [-1.1, dockZ], [-2.5, dockZ + 2.5], [-1.1, dockZ + 2.5]]) {
      h.addBox(dx, -0.75, dz, 0.14, 1.45, 0.14, M.woodDark, { cast: false });
    }

    // 4. MULTI-BRANCH DROOPING SNOW-LADEN PINE WOODS + GNARLED WINTER BIRCHES (InstancedMesh for 60 FPS!)
    const trunkMat = M.pineBark || new THREE.MeshStandardMaterial({ color: 0x201814, roughness: 0.96 });
    const birchMat = new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.88, metalness: 0.02 });
    const pineDarkMat = new THREE.MeshStandardMaterial({ color: 0x0b1815, roughness: 0.93 });
    const pineBlueMat = new THREE.MeshStandardMaterial({ color: 0x122220, roughness: 0.90 });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0x8ea4be, roughness: 0.90, metalness: 0.02 });

    const trunkGeo = new THREE.CylinderGeometry(0.09, 0.27, 7.6, 8);
    trunkGeo.translate(0, 3.8, 0);
    const boughGeo = new THREE.ConeGeometry(0.46, 1.85, 5);
    boughGeo.rotateX(Math.PI * 0.5);
    boughGeo.scale(1.0, 0.34, 1.0);
    boughGeo.translate(0, 0, 0.92);
    const snowGeo = new THREE.ConeGeometry(0.36, 1.55, 5);
    snowGeo.rotateX(Math.PI * 0.5);
    snowGeo.scale(0.95, 0.16, 0.95);
    snowGeo.translate(0, 0.11, 0.86);
    const crownGeo = new THREE.ConeGeometry(0.55, 1.75, 6);
    crownGeo.translate(0, 7.85, 0);

    const birchTrunkGeo = new THREE.CylinderGeometry(0.06, 0.18, 6.4, 7);
    birchTrunkGeo.translate(0, 3.2, 0);
    const birchLimbGeo = new THREE.CylinderGeometry(0.02, 0.065, 2.3, 5);
    birchLimbGeo.translate(0, 1.15, 0);

    let seed = 1924;
    const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    const whorls = [
      { y: 2.15, count: 6, scale: 1.24, droop: 0.34 },
      { y: 3.45, count: 6, scale: 1.04, droop: 0.30 },
      { y: 4.75, count: 5, scale: 0.84, droop: 0.26 },
      { y: 5.95, count: 5, scale: 0.62, droop: 0.22 },
      { y: 6.95, count: 4, scale: 0.40, droop: 0.16 },
    ];

    const matsTrunk = [], matsBirchT = [], matsBirchL = [], matsBoughDark = [], matsBoughBlue = [], matsSnow = [], matsCrownDark = [], matsCrownBlue = [];
    const treeRoot = new THREE.Object3D();
    const partObj = new THREE.Object3D();
    const worldMat = new THREE.Matrix4();

    for (let i = 0; i < 92; i++) {
      const ang = (i / 92) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const rad = 11.4 + rng() * 28.0;
      const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad + 2.5;
      if (Math.abs(tx) < 8.6 && tz > -8.0 && tz < 10.2) continue;
      if (Math.abs(tx) < 4.5 && tz > 6.5 && tz < 23.0) continue;
      if (tx > 7.4 && tx < 24.5 && tz > -6.8 && tz < 19.2) continue;
      if (Math.abs(tz - riverCenterZ(tx)) < 5.2) continue;

      const sc = 0.82 + rng() * 0.72;
      const ty = -0.68 + Math.min(1, Math.max(0, (Math.hypot(tx, tz) - 10) / 14)) * 0.7;
      treeRoot.position.set(tx, ty, tz);
      treeRoot.rotation.set((rng() - 0.5) * 0.08, rng() * Math.PI * 2, (rng() - 0.5) * 0.08);
      treeRoot.scale.setScalar(sc);
      treeRoot.updateMatrix();

      if (i % 7 === 0) {
        matsBirchT.push(treeRoot.matrix.clone());
        for (let b = 0; b < 4; b++) {
          partObj.position.set(0, 2.6 + b * 0.85, 0);
          partObj.rotation.set(0, b * 1.7 + rng() * 0.5, 0.45 + rng() * 0.35);
          partObj.scale.setScalar(0.95 - b * 0.14);
          partObj.updateMatrix();
          worldMat.multiplyMatrices(treeRoot.matrix, partObj.matrix);
          matsBirchL.push(worldMat.clone());
        }
      } else {
        matsTrunk.push(treeRoot.matrix.clone());
        const isBlue = rng() < 0.48;
        const bList = isBlue ? matsBoughBlue : matsBoughDark;
        const cList = isBlue ? matsCrownBlue : matsCrownDark;
        const hasSnow = rng() < 0.72;
        for (let w = 0; w < whorls.length; w++) {
          const wh = whorls[w];
          const twist = w * 0.58 + rng() * 0.35;
          for (let b = 0; b < wh.count; b++) {
            const ba = twist + (b / wh.count) * Math.PI * 2 + (rng() - 0.5) * 0.18;
            partObj.position.set(0, wh.y + (rng() - 0.5) * 0.18, 0);
            partObj.rotation.order = 'YXZ';
            partObj.rotation.set(wh.droop + (rng() - 0.5) * 0.08, ba, 0);
            partObj.scale.setScalar(wh.scale * (0.9 + rng() * 0.22));
            partObj.updateMatrix();
            worldMat.multiplyMatrices(treeRoot.matrix, partObj.matrix);
            bList.push(worldMat.clone());
            if (hasSnow && (w <= 3) && (b % 2 === 0 || w === 0)) {
              matsSnow.push(worldMat.clone());
            }
          }
        }
        cList.push(treeRoot.matrix.clone());
      }
    }

    const addInstanced = (geo, mat, list) => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      for (let k = 0; k < list.length; k++) im.setMatrixAt(k, list[k]);
      im.instanceMatrix.needsUpdate = true;
      S.add(im);
    };
    addInstanced(trunkGeo, trunkMat, matsTrunk);
    addInstanced(birchTrunkGeo, birchMat, matsBirchT);
    addInstanced(birchLimbGeo, birchMat, matsBirchL);
    addInstanced(boughGeo, pineDarkMat, matsBoughDark);
    addInstanced(boughGeo, pineBlueMat, matsBoughBlue);
    addInstanced(snowGeo, snowCapMat, matsSnow);
    addInstanced(crownGeo, pineDarkMat, matsCrownDark);
    addInstanced(crownGeo, pineBlueMat, matsCrownBlue);

    // 4B. RIVERBANK BOULDERS (Instanced), FALLEN MOSSY PINE LOGS & WEATHERED SPLIT-RAIL YARD FENCE
    const boulderGeo = new THREE.DodecahedronGeometry(0.65, 1);
    const matsBoulders = [];
    for (let i = 0; i < 18; i++) {
      const bx = -24 + i * 2.75 + (rng() - 0.5) * 1.4;
      const side = i % 2 === 0 ? -1 : 1;
      const bz = riverCenterZ(bx) + side * (4.4 + rng() * 1.2);
      if (bx > -3.4 && bx < -0.2 && side < 0) continue;
      partObj.position.set(bx, -0.82, bz);
      partObj.rotation.set(rng() * 1.2, rng() * 3.1, rng() * 0.8);
      partObj.scale.set(0.8 + rng() * 1.1, 0.45 + rng() * 0.45, 0.75 + rng() * 0.9);
      partObj.updateMatrix();
      matsBoulders.push(partObj.matrix.clone());
    }
    addInstanced(boulderGeo, M.cinderblock, matsBoulders);

    const logGeo = new THREE.CylinderGeometry(0.18, 0.24, 3.8, 8);
    logGeo.rotateZ(Math.PI * 0.5);
    for (const [lx, lz, ry] of [[-11.2, 6.2, 0.35], [-10.8, 12.2, -0.4], [6.4, -7.8, 0.22], [-8.8, -7.6, -0.28], [4.2, 13.8, 0.55]]) {
      const log = new THREE.Mesh(logGeo, trunkMat);
      log.position.set(lx, -0.54, lz);
      log.rotation.y = ry;
      log.receiveShadow = true;
      S.add(log);
    }

    // Weathered Split-Rail Wooden Fence along West Yard Boundary (x = -9.35, z: 6.4..11.2) — clear of Shed & Dock!
    for (let fz = 6.5; fz <= 11.1; fz += 1.5) {
      h.addBox(-9.35, -0.18, fz, 0.13, 1.12, 0.13, M.woodDark, { cast: false });
    }
    for (const ry of [-0.02, -0.34]) {
      h.addBox(-9.35, ry, 8.8, 0.08, 0.09, 4.75, M.porchPlank, { cast: false });
    }
    // Short split-rail accent East of Front Yard leading cleanly toward Cemetery Iron Gate (leaves x=9.6 gate wide open!)
    for (const fx of [5.4, 7.2, 8.8]) {
      h.addBox(fx, -0.18, 6.55, 0.13, 1.12, 0.13, M.woodDark, { cast: false });
    }
    for (const ry of [-0.02, -0.34]) {
      h.addBox(7.1, ry, 6.55, 3.55, 0.09, 0.08, M.porchPlank, { cast: false });
    }

    // 5. SOFT DRIFTING RIVER MIST OVER THE MOONLIT WATER
    h.riverMist = [];
    const mistMat = makeRadialSpriteMat('rgba(145,175,212,0.22)', 'rgba(95,125,165,0.08)', 0.52);
    for (let i = 0; i < 14; i++) {
      const mx = -22 + i * 3.4 + (rng() - 0.5) * 2;
      const sp = new THREE.Sprite(mistMat);
      sp.position.set(mx, -0.35 + rng() * 0.45, riverCenterZ(mx) + (rng() - 0.5) * 3.0);
      sp.scale.set(6.5 + rng() * 4.5, 2.2 + rng() * 1.1, 1);
      sp.userData = { baseX: mx, speed: 0.35 + rng() * 0.25 };
      S.add(sp);
      h.riverMist.push(sp);
    }
  }

  window.ODNUSHKA_BUILD_WORLD = { buildPorchAndExterior, buildWoodsMoonAndRiver, riverCenterZ };
})();
