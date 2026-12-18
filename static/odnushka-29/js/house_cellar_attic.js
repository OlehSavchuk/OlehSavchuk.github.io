// ODNUSHKA // MIDWEST 1924 — Basement, Attic, Twin Oak Staircases, Furnace, 200A Breaker & Immigrant Moving Boxes

(function () {
  'use strict';

  window.ODNUSHKA_BUILD_CELLAR_ATTIC = function (h, roundedBox) {
    const S = h.scene, M = h.mats;
    const BY = -3.1, AY = 3.05;

    // 1. TWIN WOODEN STAIRCASES (13 treads spanning z: +0.30 -> -2.40, leaving huge 2.0m North landing!)
    const steps = 13;
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const z = 0.3 - t * 2.7;
      // Basement step (East: x = 0.7, y: 0 -> -3.1)
      h.addBox(0.7, -t * 3.1 - 0.08, z, 1.12, 0.16, 0.24, M.woodDark, { cast: false });
      // Attic step (West: x = -0.64, y: 0 -> +3.05)
      h.addBox(-0.64, t * 3.05 - 0.08, z, 1.12, 0.16, 0.24, M.woodDark, { cast: true });
    }

    // 2. THE BASEMENT (x: -5.2..5.2, z: -4.4..4.0, y = -3.1m — damp concrete floor, SOLID wood subfloor ceiling, joists!)
    const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 8.4), M.basementFloor);
    bFloor.rotation.x = -Math.PI / 2; bFloor.position.set(0, BY, -0.2); bFloor.receiveShadow = true; S.add(bFloor);

    // Opaque Basement Subfloor Ceiling facing DOWNWARD (-Y) at y = -0.05 (leaving ONLY Basement stairwell x:0.1..1.3, z:-2.4..0.3 open!)
    const addBaseCeil = (x0, x1, z0, z1) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M.atticTimber);
      m.rotation.x = Math.PI / 2; m.position.set((x0 + x1) * 0.5, -0.05, (z0 + z1) * 0.5);
      m.receiveShadow = true; S.add(m);
    };
    addBaseCeil(-5.25, 0.1, -4.45, 4.05);
    addBaseCeil(1.3, 5.25, -4.45, 4.05);
    addBaseCeil(0.1, 1.3, 0.3, 4.05);
    addBaseCeil(0.1, 1.3, -4.45, -2.4);

    // Basement Cinderblock Foundation Walls (height 3.1m from -3.1 to 0.0)
    h.addBox(0, BY + 1.55, -4.48, 10.6, 3.1, 0.2, M.cinderblock, { cast: false });
    h.addBox(0, BY + 1.55, 4.08, 10.6, 3.1, 0.2, M.cinderblock, { cast: false });
    h.addBox(-5.28, BY + 1.55, -0.2, 0.2, 3.1, 8.6, M.cinderblock, { cast: false });
    h.addBox(5.28, BY + 1.55, -0.2, 0.2, 3.1, 8.6, M.cinderblock, { cast: false });

    // Exposed wooden basement ceiling joists + steel support columns
    for (let jz = -4.0; jz <= 3.6; jz += 0.95) {
      if (jz > -2.5 && jz < 0.35) continue;
      h.addBox(0, -0.18, jz, 10.2, 0.18, 0.1, M.atticTimber, { cast: false });
    }
    for (const [px, pz] of [[-2.1, 0.8], [2.6, 0.8], [-2.1, -2.2], [2.6, -2.2]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.0, 14), M.rustMetal);
      col.position.set(px, BY + 1.5, pz); col.castShadow = true; S.add(col);
      h.addCol('basement', px - 0.16, px + 0.16, pz - 0.16, pz + 0.16);
    }
    // Enclose Basement stair shaft (West under-attic + East & South shaft walls -> enter cleanly from North landing z < -2.4!)
    h.addBox(-0.6, BY + 1.55, -1.05, 1.38, 3.1, 2.78, M.cinderblock, { level: 'basement' });
    h.addBox(1.34, BY + 1.55, -1.05, 0.14, 3.1, 2.78, M.cinderblock, { level: 'basement' });
    h.addBox(0.7, BY + 1.55, 0.34, 1.36, 3.1, 0.14, M.cinderblock, { level: 'basement' });

    // Rattling Midwest Gas Furnace with glowing orange pilot flame & ductwork!
    h.furnacePos = new THREE.Vector3(-3.8, BY + 1.0, 1.4);
    const fBody = new THREE.Mesh(roundedBox(1.1, 1.85, 1.25, 0.03, 3), M.rustMetal);
    fBody.position.set(-3.8, BY + 0.92, 1.4); fBody.castShadow = true; fBody.receiveShadow = true; S.add(fBody);
    h.addCol('basement', -4.42, -3.18, 0.72, 2.08);
    h.addBox(-3.8, BY + 2.4, 1.4, 0.65, 1.2, 0.72, M.chrome);
    h.furnaceFlame = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff5510').multiplyScalar(2.6) })
    );
    h.furnaceFlame.rotation.y = Math.PI / 2; h.furnaceFlame.position.set(-3.23, BY + 0.65, 1.4); S.add(h.furnaceFlame);

    // 200A MAIN ELECTRICAL BREAKER BOX on South-West Basement Wall!
    h.breakerPos = new THREE.Vector3(-5.06, BY + 1.5, 2.85);
    const bBox = new THREE.Mesh(roundedBox(0.14, 0.58, 0.42, 0.015, 2), M.darkMetal);
    bBox.position.copy(h.breakerPos); S.add(bBox);
    h.breakerPip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), new THREE.MeshBasicMaterial({ color: 0x33dd55 }));
    h.breakerPip.position.set(-4.98, BY + 1.66, 2.85); S.add(h.breakerPip);

    // 3. THE ATTIC (x: -5.2..5.2, z: -4.4..4.0, y = +3.05m — Steep Pitched A-Frame Timber Rafters!)
    const addAtticFloor = (x0, x1, z0, z1) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M.atticTimber);
      m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) * 0.5, AY, (z0 + z1) * 0.5);
      m.receiveShadow = true; S.add(m);
    };
    addAtticFloor(-5.2, -1.3, -4.4, 4.0);
    addAtticFloor(0.0, 5.2, -4.4, 4.0);
    addAtticFloor(-1.3, 0.0, 0.3, 4.0);
    addAtticFloor(-1.3, 0.0, -4.4, -2.4);

    // Safety guard rails around Attic Stairwell opening (enter cleanly from spacious 2.0m North landing z < -2.4!)
    h.addBox(-1.3, AY + 0.5, -1.05, 0.1, 1.0, 2.78, M.woodDark, { level: 'attic' });
    h.addBox(0.02, AY + 0.5, -1.05, 0.1, 1.0, 2.78, M.woodDark, { level: 'attic' });
    h.addBox(-0.64, AY + 0.5, 0.34, 1.38, 1.0, 0.1, M.woodDark, { level: 'attic' });

    // Attic Knee Walls (Clapboard Outside / Timber Inside) + Steep Pitched A-Frame Roof & Exposed Rafters!
    h.addBox(-5.24, AY + 0.72, -0.2, 0.16, 1.44, 8.56, M.clapboard, { cast: false });
    h.addBox(5.24, AY + 0.72, -0.2, 0.16, 1.44, 8.56, M.clapboard, { cast: false });
    const slopeLen = Math.hypot(5.35, 1.72);
    const slopeAng = Math.atan2(1.72, 5.35);
    for (const side of [-1, 1]) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.65, 0.16, 8.9), M.atticTimber);
      roof.position.set(side * 2.65, AY + 1.44 + 0.86, -0.2);
      roof.rotation.z = -side * slopeAng;
      roof.receiveShadow = true; roof.castShadow = true; S.add(roof);
      for (let rz = -3.8; rz <= 3.4; rz += 1.44) {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, 0.11), M.woodDark);
        rafter.position.set(side * 2.62, AY + 1.44 + 0.76, rz);
        rafter.rotation.z = -side * slopeAng; S.add(rafter);
      }
    }
    // True Triangular Gable End Walls (North solid, South w/ Window Overlooking Moonlit River & Full Moon!)
    const makeGableWall = (zPos, withWin) => {
      const sh = new THREE.Shape();
      sh.moveTo(-5.26, 0); sh.lineTo(5.26, 0); sh.lineTo(5.26, 1.44);
      sh.lineTo(0, 3.18); sh.lineTo(-5.26, 1.44); sh.closePath();
      if (withWin) {
        const hole = new THREE.Path();
        hole.moveTo(-0.82, 0.96); hole.lineTo(0.82, 0.96);
        hole.lineTo(0.82, 2.38); hole.lineTo(-0.82, 2.38); hole.closePath();
        sh.holes.push(hole);
      }
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false });
      const m = new THREE.Mesh(g, M.clapboard);
      m.position.set(0, AY, zPos - 0.08); m.receiveShadow = true; S.add(m);
    };
    makeGableWall(-4.44, false);
    makeGableWall(4.04, true);
    const gablePane = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.4), M.frostGlass);
    gablePane.position.set(0, AY + 1.67, 4.04); S.add(gablePane);
    h.addBox(0, AY + 1.67, 4.04, 0.06, 1.44, 0.19, M.porchTrim, { cast: false });
    h.addBox(0, AY + 1.67, 4.04, 1.66, 0.06, 0.19, M.porchTrim, { cast: false });

    // Stacked Ukrainian Immigrant Moving Boxes & Blue-Yellow Ribbon Suitcase!
    const boxes = [
      [-3.1, AY + 0.35, 1.9, 0.72, 0.7, 0.72, M.boxKharkiv],
      [-3.05, AY + 0.98, 1.92, 0.56, 0.56, 0.56, M.boxBooks],
      [-3.8, AY + 0.32, 0.95, 0.68, 0.64, 0.64, M.boxWinter],
      [2.8, AY + 0.34, -0.9, 0.7, 0.68, 0.7, M.boxKharkiv],
      [3.55, AY + 0.32, -0.5, 0.64, 0.64, 0.64, M.boxBooks],
    ];
    for (const [bx, by, bz, bw, bh, bd, mat] of boxes) h.addBox(bx, by, bz, bw, bh, bd, mat, { level: 'attic' });
    const suit = new THREE.Mesh(roundedBox(0.68, 0.24, 0.44, 0.03, 3), M.woodDark);
    suit.position.set(-2.5, AY + 0.13, 0.65); suit.rotation.y = 0.4; S.add(suit);
    h.addBox(-2.5, AY + 0.26, 0.65, 0.12, 0.02, 0.46, M.blueYellowA);
    h.addBox(-2.38, AY + 0.26, 0.65, 0.12, 0.02, 0.46, M.blueYellowB);

    // CURSED SHORTWAVE RADIO on crate in South-East Attic (Act III Climax!)
    h.addBox(3.1, AY + 0.38, 2.4, 0.85, 0.76, 0.75, M.boxWinter, { level: 'attic' });
    h.radioPos = new THREE.Vector3(3.1, AY + 0.92, 2.4);
    const radioBox = new THREE.Mesh(roundedBox(0.46, 0.28, 0.24, 0.02, 3), M.plasticDark);
    radioBox.position.copy(h.radioPos); radioBox.rotation.y = -0.6; S.add(radioBox);
    h.radioDial = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.08), new THREE.MeshBasicMaterial({ color: 0x332211 }));
    h.radioDial.position.set(3.02, AY + 0.95, 2.29); h.radioDial.rotation.y = Math.PI - 0.6; S.add(h.radioDial);
  };
})();
