// ODNUSHKA // MIDWEST 1924 — Real 1924 Midwest House Ground Floor:
// Entry Foyer, Living Room / Parlor, Dining Room, Country Kitchen, Back Hall & Operable Front Porch Door

(function () {
  'use strict';

  function addWindowWall(h, x, z, len, H, axis, winCenters, winW, matIn, matOut, addCollider = false) {
    const S = h.scene, M = h.mats, thick = 0.16;
    const isZ = axis === 'z'; // wall runs along X at fixed Z
    const segs = [];
    let cur = -len * 0.5;
    for (const wc of winCenters) {
      segs.push([cur, wc - winW * 0.5]);
      cur = wc + winW * 0.5;
    }
    segs.push([cur, len * 0.5]);

    const addSeg = (a, b, cy, ch, col) => {
      const span = b - a;
      if (span < 0.05) return;
      const mid = (a + b) * 0.5;
      const cx = isZ ? x + mid : x, cz = isZ ? z : z + mid;
      const w = isZ ? span : thick, d = isZ ? thick : span;
      const mats = isZ
        ? [matOut, matOut, matIn, matIn, z > 0 ? matOut : matIn, z > 0 ? matIn : matOut]
        : [x > 0 ? matOut : matIn, x > 0 ? matIn : matOut, matIn, matIn, matOut, matOut];
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, ch, d), mats);
      mesh.position.set(cx, cy, cz); mesh.receiveShadow = true; S.add(mesh);
      if (col) h.addCol('ground', cx - w * 0.5, cx + w * 0.5, cz - d * 0.5, cz + d * 0.5);
    };

    for (const [a, b] of segs) addSeg(a, b, H * 0.5, H, addCollider);
    for (const wc of winCenters) {
      addSeg(wc - winW * 0.5, wc + winW * 0.5, 0.45, 0.9, addCollider);
      addSeg(wc - winW * 0.5, wc + winW * 0.5, H - 0.28, 0.56, false);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.06, H - 1.48), M.frostGlass);
      pane.position.set(isZ ? x + wc : x, 0.9 + (H - 1.46) * 0.5, isZ ? z : z + wc);
      if (!isZ) pane.rotation.y = Math.PI / 2;
      S.add(pane);
      // Crisp wooden window muntin crossbars + exterior sill trim
      const wx = isZ ? x + wc : x, wz = isZ ? z : z + wc, wy = 0.9 + (H - 1.46) * 0.5;
      h.addBox(wx, wy, wz, isZ ? 0.05 : 0.19, H - 1.46, isZ ? 0.19 : 0.05, M.porchTrim, { cast: false });
      h.addBox(wx, wy, wz, isZ ? winW : 0.19, 0.05, isZ ? 0.19 : winW, M.porchTrim, { cast: false });
      h.addBox(wx, 0.91, wz, isZ ? winW + 0.12 : 0.24, 0.07, isZ ? 0.24 : winW + 0.12, M.woodDark, { cast: false });
    }
  }

  window.ODNUSHKA_BUILD_GROUND = function (h, roundedBox, curvedCRT) {
    const H = 2.88;
    const S = h.scene;
    const M = h.mats;

    // 1. GROUND FLOOR PLANES (Oak Foyer/Parlor/Dining/BackHall + Checkered Kitchen, Cellar stairwell cutout x:0.1..1.3, z:-2.4..0.3)
    const addFloor = (x0, x1, z0, z1, mat) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat);
      m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) * 0.5, 0, (z0 + z1) * 0.5);
      m.receiveShadow = true; S.add(m);
    };
    addFloor(-5.2, 0.1, -4.4, 4.0, M.carpet);       // Parlor + West Foyer + West Back Hall (Landlord Carpet!)
    addFloor(0.1, 1.3, 0.3, 4.0, M.carpet);         // South Foyer in front of Basement stairs
    addFloor(0.1, 1.3, -4.4, -2.4, M.carpet);       // North Back Hall behind Basement stairs
    addFloor(1.3, 5.2, 0.2, 4.0, M.carpet);         // East Dining Room
    addFloor(1.3, 5.2, -4.4, 0.2, M.kitchenFloor);  // North-East Country Kitchen (Checkered Vinyl)

    // Ground Floor Ceiling (Attic stairwell cutout x:-1.3..0.0, z:-2.4..0.3)
    const addCeil = (x0, x1, z0, z1) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M.plasterCeil);
      m.rotation.x = Math.PI / 2; m.position.set((x0 + x1) * 0.5, H, (z0 + z1) * 0.5);
      m.receiveShadow = true; S.add(m);
    };
    addCeil(-5.2, -1.3, -4.4, 4.0);
    addCeil(0.0, 5.2, -4.4, 4.0);
    addCeil(-1.3, 0.0, 0.3, 4.0);
    addCeil(-1.3, 0.0, -4.4, -2.4);

    // 2. OUTER PERIMETER WALLS (Interior Wallpaper + Exterior 1924 Clapboard Siding + Multi-Pane Windows!)
    // South Facade (z = 4.04) split around Operable Front Porch Door (x in [-0.62, 0.62]) — colliders keep porch entry at Door!
    addWindowWall(h, -2.91, 4.04, 4.58, H, 'z', [-0.34], 1.95, M.parlorWall, M.clapboard, true);
    addWindowWall(h, 2.91, 4.04, 4.58, H, 'z', [0.34], 1.95, M.parlorWall, M.clapboard, true);
    h.addBox(0, H - 0.34, 4.04, 1.3, 0.68, 0.18, M.clapboard, { cast: false });
    // North, West & East Facades looking straight out into Pine Woods & Moonlit Yard!
    addWindowWall(h, 0, -4.44, 10.56, H, 'z', [0.0, 3.25], 1.45, M.parlorWall, M.clapboard, false);
    addWindowWall(h, -5.24, -0.2, 8.56, H, 'x', [-2.15, 2.15], 1.45, M.parlorWall, M.clapboard, false);
    addWindowWall(h, 5.24, -0.2, 8.56, H, 'x', [2.25], 1.5, M.parlorWall, M.clapboard, false);

    // Operable Hinged Front Porch Storm Door (swings inward on [E] so you can walk out onto the Porch!)
    h.frontDoorPos = new THREE.Vector3(0.0, 1.2, 4.0);
    h.frontDoorPivot = new THREE.Group();
    h.frontDoorPivot.position.set(-0.6, 1.1, 4.04);
    const doorBot = new THREE.Mesh(roundedBox(1.18, 1.08, 0.075, 0.015, 2), M.woodDark);
    doorBot.position.set(0.6, -0.56, 0);
    const doorFrameTop = new THREE.Mesh(roundedBox(1.18, 0.12, 0.075, 0.01, 2), M.woodDark);
    doorFrameTop.position.set(0.6, 1.04, 0);
    for (const sx of [0.06, 1.14]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.075), M.woodDark);
      stile.position.set(sx, 0.48, 0); h.frontDoorPivot.add(stile);
    }
    const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.0), M.frostGlass);
    doorGlass.position.set(0.6, 0.48, 0);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), M.brass);
    knob.position.set(1.06, -0.04, -0.06);
    const knobOut = knob.clone(); knobOut.position.z = 0.06;
    h.frontDoorPivot.add(doorBot, doorFrameTop, doorGlass, knob, knobOut);
    S.add(h.frontDoorPivot);

    // 3. REAL-HOUSE INTERIOR PARTITIONS & CASED ARCHWAYS (Looping Foyer -> Parlor -> Back Hall -> Kitchen -> Dining -> Foyer!)
    for (const wx of [-1.3, 1.3]) {
      h.addBox(wx, H / 2, 3.55, 0.14, H, 0.9, M.parlorWall, { level: 'ground' });
      h.addBox(wx, H / 2, -0.7, 0.14, H, 3.6, M.parlorWall, { level: 'ground' });
      h.addBox(wx, H / 2, -4.25, 0.14, H, 0.35, M.parlorWall, { level: 'ground' });
      h.addBox(wx, H - 0.32, 2.1, 0.18, 0.64, 2.05, M.woodDark); // Foyer cased archway header
      h.addBox(wx, H - 0.32, -3.3, 0.18, 0.64, 1.65, M.woodDark); // Back hall cased archway header
    }
    // Dining Room <-> Country Kitchen cased opening (z = 0.2, wide open x in [1.95, 4.55])
    h.addBox(1.62, H / 2, 0.2, 0.64, H, 0.14, M.parlorWall, { level: 'ground' });
    h.addBox(4.88, H / 2, 0.2, 0.64, H, 0.14, M.parlorWall, { level: 'ground' });
    h.addBox(3.25, H - 0.32, 0.2, 2.66, 0.64, 0.18, M.woodDark);
    // Central Stairwell Oak Divider + Ground-Floor Under-Stair Rear Wall separating North Back Hall!
    h.addBox(0.05, H / 2, -1.05, 0.14, H, 2.8, M.woodDark, { level: 'ground' });
    h.addBox(0.0, H / 2, -2.46, 2.6, H, 0.14, M.parlorWall, { level: 'ground' });
    // Build all Ground-Floor Room Furnishings
    if (window.ODNUSHKA_BUILD_FURNITURE) window.ODNUSHKA_BUILD_FURNITURE(h, roundedBox, curvedCRT);
  };
})();
