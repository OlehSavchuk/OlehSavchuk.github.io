// ODNUSHKA // MIDWEST 1924 — Real 1924 Midwest House Ground Floor:
// Entry Foyer, Living Room / Parlor, Dining Room, Country Kitchen, Back Hall, Operable Front Porch Door,
// Physical 3D Baseboards & Crown Molding, Cast-Iron Steam Radiators, Wall Switches & Foyer Brass Plaque / Coat Rack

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

  function buildHouseNumberPlaqueMat() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 128);
    g.addColorStop(0, '#5a431b'); g.addColorStop(0.5, '#9d7933'); g.addColorStop(1, '#4b3614');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#241a0a'; ctx.fillRect(10, 10, 236, 108);
    ctx.strokeStyle = '#c8a04b'; ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 228, 100);
    ctx.fillStyle = '#e0bc66';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('1924', 128, 58);
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillStyle = '#bfa054';
    ctx.fillText('COUNTY LINE RD', 128, 98);
    for (const [rx, ry] of [[24, 24], [232, 24], [24, 104], [232, 104]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.82 });
  }

  function buildScarfMat() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5e1d20'; ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = '#b48a3e'; ctx.fillRect(0, 16, 64, 8); ctx.fillRect(0, 96, 64, 8);
    ctx.fillStyle = '#1e2736'; ctx.fillRect(0, 44, 64, 16); ctx.fillRect(0, 74, 64, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < 128; y += 3) ctx.fillRect(0, y, 64, 1);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, side: THREE.DoubleSide });
  }

  function buildArchitecturalTrimAndDetails(h, H, roundedBox) {
    const S = h.scene, M = h.mats;
    const trimMat = M.porchTrim;

    // 1. PHYSICAL 3D BASEBOARDS (h = 0.12, d = 0.025) & STEPPED CEILING CROWN MOLDING
    const addTrimRun = (axis, fixedCoord, a, b, normalSign, { base = true, crown = true } = {}) => {
      const span = b - a;
      if (span < 0.08) return;
      const mid = (a + b) * 0.5;
      const isZ = axis === 'z'; // wall runs along X at fixed Z
      const makeStrip = (cy, ch, cd, mat) => {
        const w = isZ ? span : cd, d = isZ ? cd : span;
        const cx = isZ ? mid : fixedCoord + normalSign * (cd * 0.5);
        const cz = isZ ? fixedCoord + normalSign * (cd * 0.5) : mid;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, ch, d), mat);
        m.position.set(cx, cy, cz);
        m.receiveShadow = true;
        S.add(m);
      };
      if (base) {
        makeStrip(0.06, 0.12, 0.025, trimMat);          // Primary painted wooden baseboard
        makeStrip(0.126, 0.016, 0.032, trimMat);        // Crisp top cap lip
      }
      if (crown) {
        makeStrip(H - 0.052, 0.084, 0.024, trimMat);    // Upper wall frieze
        makeStrip(H - 0.018, 0.036, 0.052, trimMat);    // Stepped ceiling cornice overhang
      }
    };

    // West Outer Perimeter Wall (inner face x = -5.16, split cleanly around brick fireplace z in [-1.03, 0.63])
    addTrimRun('x', -5.16, -4.36, -1.03, 1);
    addTrimRun('x', -5.16, 0.63, 3.96, 1);

    // East Outer Perimeter Wall (inner face x = +5.16, split at Dining/Kitchen partition z = 0.2)
    addTrimRun('x', 5.16, 0.27, 3.96, -1);
    addTrimRun('x', 5.16, -4.36, 0.13, -1);

    // North Outer Perimeter Wall (inner face z = -4.36, split by Hall partitions at x = +-1.3)
    addTrimRun('z', -4.36, -5.16, -1.37, 1);
    addTrimRun('z', -4.36, -1.23, 1.23, 1);
    addTrimRun('z', -4.36, 1.37, 5.16, 1, { base: false, crown: true }); // Kitchen counter covers floor

    // South Outer Perimeter Wall (inner face z = +3.96, keeping Front Door x in [-0.62, 0.62] clean!)
    addTrimRun('z', 3.96, -5.16, -1.37, -1);
    addTrimRun('z', 3.96, -1.23, -0.64, -1, { base: true, crown: false });
    addTrimRun('z', 3.96, 0.64, 1.23, -1, { base: true, crown: false });
    addTrimRun('z', 3.96, -1.23, 1.23, -1, { base: false, crown: true }); // Continuous Foyer crown above door
    addTrimRun('z', 3.96, 1.37, 5.16, -1);

    // Interior Front Door Casing Trim (keeps door opening [-0.60, 0.60] 100% unobstructed!)
    h.addBox(-0.655, 1.11, 3.948, 0.075, 2.22, 0.026, trimMat, { cast: false });
    h.addBox(0.655, 1.11, 3.948, 0.075, 2.22, 0.026, trimMat, { cast: false });
    h.addBox(0, 2.255, 3.944, 1.44, 0.085, 0.034, trimMat, { cast: false });

    // Major Interior Partition Baseboards & Crown (leaving all archways & stair openings clean!)
    // West partition Parlor side (x = -1.37, facing -X)
    addTrimRun('x', -1.37, 3.10, 3.96, -1);
    addTrimRun('x', -1.37, -2.50, 1.10, -1);
    addTrimRun('x', -1.37, -4.36, -4.08, -1);
    addTrimRun('x', -1.37, 1.10, 3.10, -1, { base: false, crown: true });
    addTrimRun('x', -1.37, -4.08, -2.50, -1, { base: false, crown: true });
    // West partition Foyer side (x = -1.23, facing +X — stays clear of Attic stairs z in [-2.4, 0.3]!)
    addTrimRun('x', -1.23, 3.10, 3.96, 1);
    addTrimRun('x', -1.23, 0.36, 1.10, 1);
    addTrimRun('x', -1.23, 1.10, 3.10, 1, { base: false, crown: true });
    // East partition Dining/Kitchen side (x = +1.37, facing +X)
    addTrimRun('x', 1.37, 3.10, 3.96, 1);
    addTrimRun('x', 1.37, 0.27, 1.10, 1);
    addTrimRun('x', 1.37, -2.50, 0.13, 1);
    addTrimRun('x', 1.37, 1.10, 3.10, 1, { base: false, crown: true });
    addTrimRun('x', 1.37, -4.08, -2.50, 1, { base: false, crown: true });
    // East partition Foyer side (x = +1.23, facing -X — stays clear of Cellar stairs z in [-2.4, 0.3]!)
    addTrimRun('x', 1.23, 3.10, 3.96, -1);
    addTrimRun('x', 1.23, 0.36, 1.10, -1);
    addTrimRun('x', 1.23, 1.10, 3.10, -1, { base: false, crown: true });
    // North Back Hall rear wall (z = -2.53, facing -Z) & Dining/Kitchen partition nibs (z = 0.2)
    addTrimRun('z', -2.53, -1.23, 1.23, -1);
    addTrimRun('z', 0.27, 1.37, 1.94, 1);
    addTrimRun('z', 0.27, 4.56, 5.16, 1);
    addTrimRun('z', 0.27, 1.94, 4.56, 1, { base: false, crown: true });
    addTrimRun('z', 0.13, 1.37, 1.94, -1);
    addTrimRun('z', 0.13, 4.56, 5.16, -1);
    addTrimRun('z', 0.13, 1.94, 4.56, -1, { base: false, crown: true });

    // 2. TWO AUTHENTIC CAST-IRON RIBBED STEAM RADIATORS (West Parlor Window & East Dining Window)
    const radIronMat = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.54, metalness: 0.68 });
    const valveRedMat = new THREE.MeshStandardMaterial({ color: 0x6a221d, roughness: 0.55, metalness: 0.35 });
    const finTubeGeo = new THREE.CapsuleGeometry(0.023, 0.49, 4, 8);
    const finWebGeo = new THREE.BoxGeometry(0.022, 0.49, 0.082);
    const radFootGeo = new THREE.CylinderGeometry(0.022, 0.028, 0.075, 8);
    const manifoldGeo = new THREE.CylinderGeometry(0.021, 0.021, 0.94, 10);
    manifoldGeo.rotateZ(Math.PI / 2);
    const wheelRingGeo = new THREE.TorusGeometry(0.036, 0.0075, 6, 12);
    wheelRingGeo.rotateX(Math.PI / 2);
    const wheelSpokeGeo = new THREE.CylinderGeometry(0.0038, 0.0038, 0.068, 6);
    wheelSpokeGeo.rotateZ(Math.PI / 2);

    const addSteamRadiator = (rx, rz, rotY) => {
      const grp = new THREE.Group();
      grp.position.set(rx, 0, rz);
      grp.rotation.y = rotY;
      // 11 vertical cast-iron ribbed fin sections batched into 2 InstancedMeshes for 60 FPS!
      const finCount = 11, spacing = 0.088;
      const startX = -((finCount - 1) * spacing) * 0.5;
      const tubesInst = new THREE.InstancedMesh(finTubeGeo, radIronMat, finCount * 2);
      tubesInst.castShadow = true; tubesInst.receiveShadow = true;
      const websInst = new THREE.InstancedMesh(finWebGeo, radIronMat, finCount);
      websInst.receiveShadow = true;
      const mtx = new THREE.Matrix4();
      for (let i = 0; i < finCount; i++) {
        const fx = startX + i * spacing;
        mtx.makeTranslation(fx, 0.355, 0.038); tubesInst.setMatrixAt(i * 2, mtx);
        mtx.makeTranslation(fx, 0.355, -0.038); tubesInst.setMatrixAt(i * 2 + 1, mtx);
        mtx.makeTranslation(fx, 0.355, 0); websInst.setMatrixAt(i, mtx);
      }
      tubesInst.instanceMatrix.needsUpdate = true;
      websInst.instanceMatrix.needsUpdate = true;
      grp.add(tubesInst, websInst);
      // 4 sculpted feet + upper/lower horizontal manifold rods
      for (const [fx, fz] of [[startX, -0.038], [startX, 0.038], [-startX, -0.038], [-startX, 0.038]]) {
        const foot = new THREE.Mesh(radFootGeo, radIronMat);
        foot.position.set(fx, 0.038, fz); grp.add(foot);
      }
      for (const my of [0.145, 0.565]) {
        const man = new THREE.Mesh(manifoldGeo, radIronMat);
        man.position.set(0, my, 0); grp.add(man);
      }
      // Brass intake valve body, handwheel & vertical floor steam supply pipe w/ floor flange
      const vx = -startX + 0.075;
      const union = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.09, 8), M.brass);
      union.rotation.z = Math.PI / 2; union.position.set(vx - 0.035, 0.145, 0);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.155, 10), M.brass);
      pipe.position.set(vx, 0.078, 0);
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.012, 12), M.brass);
      flange.position.set(vx, 0.006, 0);
      const vStem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.095, 8), M.brass);
      vStem.position.set(vx, 0.19, 0);
      const wheel = new THREE.Mesh(wheelRingGeo, valveRedMat);
      wheel.position.set(vx, 0.238, 0);
      const sp1 = new THREE.Mesh(wheelSpokeGeo, M.brass); sp1.position.set(vx, 0.238, 0);
      const sp2 = new THREE.Mesh(wheelSpokeGeo, M.brass); sp2.rotation.y = Math.PI / 2; sp2.position.set(vx, 0.238, 0);
      // Opposite-end chrome/brass steam air bleeder vent whistle
      const bleeder = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.042, 4, 8), M.chrome);
      bleeder.position.set(startX - 0.045, 0.44, 0);
      const bleederStub = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.038, 6), M.brass);
      bleederStub.rotation.z = Math.PI / 2; bleederStub.position.set(startX - 0.024, 0.42, 0);
      grp.add(union, pipe, flange, vStem, wheel, sp1, sp2, bleeder, bleederStub);
      S.add(grp);
    };

    // Tucked tightly against outer walls under North-West Parlor window & East Dining window (zero collision blockage!)
    addSteamRadiator(-5.04, -2.35, Math.PI / 2);
    addSteamRadiator(5.04, 2.05, -Math.PI / 2);

    // 3. WALL LIGHT-SWITCH PLATES BESIDE FOYER / PARLOR / DINING / KITCHEN DOORWAYS
    const switchPlateGeo = new THREE.BoxGeometry(0.072, 0.116, 0.009);
    const switchToggleGeo = new THREE.BoxGeometry(0.012, 0.026, 0.022);
    const screwGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.012, 6);
    screwGeo.rotateX(Math.PI / 2);
    const switchPlateMat = new THREE.MeshStandardMaterial({ color: 0xc2b9a4, roughness: 0.42, metalness: 0.15 });
    const addLightSwitch = (sx, sy, sz, rotY) => {
      const sw = new THREE.Group();
      sw.position.set(sx, sy, sz); sw.rotation.y = rotY;
      const plate = new THREE.Mesh(switchPlateGeo, switchPlateMat);
      const toggle = new THREE.Mesh(switchToggleGeo, M.plasticDark);
      toggle.position.set(0, 0.004, 0.01); toggle.rotation.x = -0.32;
      const scTop = new THREE.Mesh(screwGeo, M.brass); scTop.position.set(0, 0.04, 0.002);
      const scBot = new THREE.Mesh(screwGeo, M.brass); scBot.position.set(0, -0.04, 0.002);
      sw.add(plate, toggle, scTop, scBot);
      S.add(sw);
    };
    addLightSwitch(-1.226, 1.24, 3.24, Math.PI / 2);  // Entry Foyer beside Parlor archway
    addLightSwitch(-1.374, 1.24, 0.92, -Math.PI / 2); // Parlor beside Foyer archway
    addLightSwitch(1.374, 1.24, 0.92, Math.PI / 2);   // Dining Room beside Foyer archway
    addLightSwitch(1.80, 1.24, 0.126, Math.PI);       // Kitchen beside Dining archway

    // 4. ENTRY FOYER BRASS HOUSE-NUMBER PLAQUE ("1924") & WALL COAT-HOOK RACK w/ WINTER SCARF & COAT
    const plaqueMat = buildHouseNumberPlaqueMat();
    // Exterior brass address plaque right beside the Front Porch Door (visible on the porch!)
    const extPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.016), plaqueMat);
    extPlaque.position.set(0.92, 1.56, 4.128); S.add(extPlaque);
    // Matching interior Entry Foyer brass house-number / key plaque beside the front door frame
    const intPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.014), plaqueMat);
    intPlaque.position.set(0.92, 1.56, 3.952); intPlaque.rotation.y = Math.PI; S.add(intPlaque);

    // Entry Foyer Wall-Mounted Carved Oak Coat-Hook Rack on West Foyer Wall (above console table, clear of front door swing!)
    const rackGrp = new THREE.Group();
    rackGrp.position.set(-1.218, 1.62, 3.56);
    rackGrp.rotation.y = Math.PI / 2;
    const rackBoard = new THREE.Mesh(roundedBox(0.60, 0.11, 0.026, 0.008, 2), M.woodDark);
    rackBoard.castShadow = true;
    rackGrp.add(rackBoard);
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.0, 0.01),
      new THREE.Vector3(0, -0.025, 0.048),
      new THREE.Vector3(0, 0.006, 0.068),
    ]);
    const hookGeo = new THREE.TubeGeometry(hookCurve, 10, 0.006, 6, false);
    const hookTipGeo = new THREE.SphereGeometry(0.011, 8, 6);
    for (let hi = 0; hi < 4; hi++) {
      const hx = -0.21 + hi * 0.14;
      const hook = new THREE.Mesh(hookGeo, M.brass);
      hook.position.set(hx, -0.01, 0.006);
      const tip = new THREE.Mesh(hookTipGeo, M.brass);
      tip.position.set(hx, -0.004, 0.074);
      rackGrp.add(hook, tip);
    }
    // Hanging knit winter scarf draped down cleanly from hook #2 (well above doc_lease at y=0.82!)
    const scarfMat = buildScarfMat();
    const scarfLoop = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.016, 8, 14), scarfMat);
    scarfLoop.position.set(-0.07, -0.018, 0.06); scarfLoop.rotation.y = Math.PI / 2;
    const scarfTailA = new THREE.Mesh(roundedBox(0.088, 0.44, 0.022, 0.008, 2), scarfMat);
    scarfTailA.position.set(-0.095, -0.24, 0.068); scarfTailA.rotation.z = -0.05; scarfTailA.castShadow = true;
    const scarfTailB = new THREE.Mesh(roundedBox(0.082, 0.36, 0.02, 0.008, 2), scarfMat);
    scarfTailB.position.set(-0.048, -0.20, 0.054); scarfTailB.rotation.z = 0.06; scarfTailB.castShadow = true;
    // Hanging heavy wool winter coat silhouette on outer rear hook #4 (clear of door & lease doc!)
    const coatWoolMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.94 });
    const hangCoat = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.135, 0.62, 12), coatWoolMat);
    hangCoat.scale.set(1.0, 1.0, 0.48);
    hangCoat.position.set(0.21, -0.34, 0.078); hangCoat.castShadow = true;
    const coatCollar = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 6, 12), coatWoolMat);
    coatCollar.rotation.x = Math.PI / 2; coatCollar.position.set(0.21, -0.03, 0.068);
    rackGrp.add(scarfLoop, scarfTailA, scarfTailB, hangCoat, coatCollar);
    S.add(rackGrp);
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

    // 4. Physical 3D Architectural Trim, Cast-Iron Radiators, Wall Switches & Foyer Details
    buildArchitecturalTrimAndDetails(h, H, roundedBox);

    // 5. Build all Ground-Floor Room Furnishings
    if (window.ODNUSHKA_BUILD_FURNITURE) window.ODNUSHKA_BUILD_FURNITURE(h, roundedBox, curvedCRT);
  };
})();
