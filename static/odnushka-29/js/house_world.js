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

    // Hanging Brass Porch Lantern right over the Front Door
    const lChain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), M.darkMetal);
    lChain.position.set(0, 2.66, 5.1);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 10), M.darkMetal);
    lCap.position.set(0, 2.44, 5.1);
    h.porchBulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcf84').multiplyScalar(2.4) })
    );
    h.porchBulbMesh.position.set(0, 2.34, 5.1);
    S.add(lChain, lCap, h.porchBulbMesh);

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

    // 1. MOONLIT NIGHT SKY + LUMINOUS FULL MOON + LUNAR HALO + SILVERY MOONLIGHT
    const moonPos = new THREE.Vector3(-7.5, 13.8, 42.0);
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.45, 24, 20),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#eef6ff').multiplyScalar(1.9), fog: false })
    );
    moonMesh.position.copy(moonPos);
    S.add(moonMesh);

    const halo = new THREE.Sprite(makeRadialSpriteMat('rgba(205,228,255,0.62)', 'rgba(92,135,198,0.18)', 0.9));
    halo.position.copy(moonPos);
    halo.scale.set(17, 17, 1);
    halo.material.fog = false;
    S.add(halo);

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

    // 4. DENSE MIDWEST PINE WOODS SURROUNDING HOUSE & FAR RIVERBANK
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x201814, roughness: 0.96 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x0d1b18, roughness: 0.92 });
    const snowPineMat = new THREE.MeshStandardMaterial({ color: 0x162626, roughness: 0.88 });
    const tGeoCyl = new THREE.CylinderGeometry(0.14, 0.24, 2.4, 7);
    const c1 = new THREE.ConeGeometry(1.75, 3.2, 8);
    const c2 = new THREE.ConeGeometry(1.38, 2.9, 8);
    const c3 = new THREE.ConeGeometry(0.92, 2.4, 8);

    let seed = 1924;
    const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 86; i++) {
      const ang = (i / 86) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const rad = 11.5 + rng() * 28.0;
      const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad + 2.5;
      // Keep house yard, front river sightline corridor, and river water channel open!
      if (Math.abs(tx) < 8.4 && tz > -7.8 && tz < 9.5) continue;
      if (Math.abs(tx) < 4.2 && tz > 6.5 && tz < 22.5) continue;
      if (Math.abs(tz - riverCenterZ(tx)) < 5.3) continue;

      const tree = new THREE.Group();
      const sc = 0.85 + rng() * 0.72;
      const ty = -0.68 + Math.min(1, Math.max(0, (Math.hypot(tx, tz) - 10) / 14)) * 0.7;
      tree.position.set(tx, ty, tz);
      tree.scale.setScalar(sc);
      const tr = new THREE.Mesh(tGeoCyl, trunkMat); tr.position.y = 1.2;
      const pM = rng() < 0.45 ? snowPineMat : pineMat;
      const tier1 = new THREE.Mesh(c1, pM); tier1.position.y = 3.1;
      const tier2 = new THREE.Mesh(c2, pM); tier2.position.y = 5.0;
      const tier3 = new THREE.Mesh(c3, pM); tier3.position.y = 6.7;
      tree.add(tr, tier1, tier2, tier3);
      S.add(tree);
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
