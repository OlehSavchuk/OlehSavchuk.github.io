// ODNUSHKA // MIDWEST 1924 — Ground Floor Furnishings:
// Entry Foyer, Parlor (Zenith TV, Fireplace + Rushnyk, Sofa, Lamp), Dining Room & Country Kitchen

(function () {
  'use strict';

  window.ODNUSHKA_BUILD_FURNITURE = function (h, roundedBox, curvedCRT) {
    const S = h.scene, M = h.mats;

    // 1. ENTRY FOYER: Coat Rack, Boot Mat & Entry Console Table
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.02, 0.65), M.sofaFabric);
    mat.position.set(0, 0.01, 3.45); mat.receiveShadow = true; S.add(mat);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.78, 10), M.woodDark);
    pole.position.set(0.95, 0.89, 3.55); S.add(pole);
    const coat = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.58, 6, 10), M.plasticDark);
    coat.position.set(0.92, 1.24, 3.52); S.add(coat);
    h.addBox(-0.92, 0.4, 3.58, 0.55, 0.8, 0.36, M.woodDark, { level: 'ground' });

    // 2. LIVING ROOM / PARLOR: Zenith CRT TV, Fireplace w/ Ukrainian Rushnyk, Sofa, Coffee Table & Floor Lamp
    const credenza = new THREE.Mesh(roundedBox(1.75, 0.82, 0.64, 0.02, 3), M.woodDark);
    credenza.position.set(-3.3, 0.41, -3.92); credenza.castShadow = true; credenza.receiveShadow = true; S.add(credenza);
    h.addCol('ground', -4.2, -2.4, -4.28, -3.55);

    h.tvPos = new THREE.Vector3(-3.3, 1.15, -3.86);
    const tvGrp = new THREE.Group(); tvGrp.position.set(-3.3, 1.14, -3.88);
    const tvShell = new THREE.Mesh(roundedBox(0.86, 0.62, 0.44, 0.032, 4), M.woodDark); tvShell.castShadow = true;
    const tvBez = new THREE.Mesh(roundedBox(0.78, 0.54, 0.06, 0.02, 3), M.plasticDark); tvBez.position.z = 0.21;
    h.crtMesh = new THREE.Mesh(curvedCRT(0.57, 0.44, 0.035), h.crt.material);
    h.crtMesh.position.set(-0.06, 0, 0.242);
    for (let i = 0; i < 2; i++) {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.03, 18), M.chrome);
      dial.rotation.x = Math.PI / 2; dial.position.set(0.3, 0.14 - i * 0.1, 0.24); tvGrp.add(dial);
    }
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2820 }));
    led.position.set(0.3, -0.2, 0.244);
    tvGrp.add(tvShell, tvBez, h.crtMesh, led); S.add(tvGrp);

    // Red Brick Fireplace with Dying Embers & Embroidered Ukrainian Rushnyk!
    h.addBox(-4.88, 1.44, -0.2, 0.58, 2.88, 1.65, M.brick, { level: 'ground' });
    const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.92), M.plasticDark);
    firebox.position.set(-4.62, 0.38, -0.2); S.add(firebox);
    const embers = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.08, 0.62),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff4a12').multiplyScalar(1.8) })
    );
    embers.position.set(-4.64, 0.08, -0.2); S.add(embers);
    const mantel = new THREE.Mesh(roundedBox(0.72, 0.1, 1.88, 0.018, 3), M.woodDark);
    mantel.position.set(-4.82, 1.38, -0.2); S.add(mantel);
    const rushnyk = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.44), M.rushnyk);
    rushnyk.rotation.y = Math.PI / 2; rushnyk.position.set(-4.56, 1.72, -0.2); S.add(rushnyk);
    h.rushnykMesh = rushnyk;

    // Sagging Thrift Sofa, Coffee Table & Shaded Floor Lamp
    const sofa = new THREE.Group(); sofa.position.set(-3.3, 0, 1.9);
    for (let i = -1; i <= 1; i++) {
      const seat = new THREE.Mesh(roundedBox(0.68, 0.2, 0.86, 0.05, 4), M.sofaFabric);
      seat.position.set(i * 0.69, 0.34, 0); seat.castShadow = true; seat.receiveShadow = true;
      const back = new THREE.Mesh(roundedBox(0.68, 0.54, 0.22, 0.05, 4), M.sofaFabric);
      back.position.set(i * 0.69, 0.68, 0.38); back.castShadow = true;
      sofa.add(seat, back);
    }
    S.add(sofa); h.addCol('ground', -4.42, -2.18, 1.4, 2.42);

    const cTable = new THREE.Mesh(roundedBox(1.15, 0.06, 0.64, 0.015, 2), M.woodDark);
    cTable.position.set(-3.3, 0.44, 0.38); cTable.castShadow = true; S.add(cTable);
    h.addCol('ground', -3.9, -2.7, 0.04, 0.72);
    const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.55, 10), M.brass);
    lampStand.position.set(-4.6, 0.78, 2.95); S.add(lampStand);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.34, 16, 1, true), M.lampShade);
    lampShade.position.set(-4.6, 1.58, 2.95); S.add(lampShade);

    // 3. DINING ROOM: Oak Dining Table + 4 Wooden Chairs + Brass Chandelier
    const dTop = new THREE.Mesh(roundedBox(1.65, 0.07, 1.05, 0.02, 3), M.woodDark);
    dTop.position.set(3.25, 0.78, 2.08); dTop.castShadow = true; dTop.receiveShadow = true; S.add(dTop);
    for (const [lx, lz] of [[-0.72, -0.42], [0.72, -0.42], [-0.72, 0.42], [0.72, 0.42]]) {
      h.addBox(3.25 + lx, 0.38, 2.08 + lz, 0.07, 0.76, 0.07, M.woodDark);
    }
    h.addCol('ground', 2.38, 4.12, 1.48, 2.68);
    for (const [cx, cz, rot] of [[2.8, 1.38, 0], [3.7, 1.38, 0], [2.8, 2.78, Math.PI], [3.7, 2.78, Math.PI]]) {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = rot;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), M.woodDark); st.position.y = 0.46;
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.05), M.woodDark); bk.position.set(0, 0.74, -0.19);
      ch.add(st, bk); S.add(ch);
    }
    // Hanging brass dining chandelier
    const chRod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 8), M.brass);
    chRod.position.set(3.25, 2.58, 2.08); S.add(chRod);
    const chRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 20), M.brass);
    chRing.rotation.x = Math.PI / 2; chRing.position.set(3.25, 2.26, 2.08); S.add(chRing);

    // 4. COUNTRY KITCHEN: 1980s Beige Whirlpool Fridge, Cabinets, Sink & Gas Range
    h.fridgePos = new THREE.Vector3(4.68, 0.9, -2.55);
    const fx = 4.78, fz = -2.55;
    h.addBox(fx + 0.32, 0.92, fz, 0.08, 1.84, 0.82, M.fridgeInside);
    const fTop = new THREE.Mesh(roundedBox(0.74, 0.1, 0.84, 0.032, 4), M.fridgeEnamel);
    fTop.position.set(fx, 1.81, fz); S.add(fTop);
    h.addBox(fx, 0.06, fz, 0.72, 0.12, 0.82, M.fridgeEnamel);
    h.addBox(fx, 0.92, fz - 0.38, 0.72, 1.82, 0.07, M.fridgeEnamel);
    h.addBox(fx, 0.92, fz + 0.38, 0.72, 1.82, 0.07, M.fridgeEnamel);
    h.addBox(fx + 0.06, 1.56, fz, 0.56, 0.34, 0.68, M.fridgeEnamel);
    h.addCol('ground', fx - 0.38, fx + 0.4, fz - 0.44, fz + 0.44);

    const rodGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.68, 8); rodGeo.rotateX(Math.PI / 2);
    for (const sy of [0.66, 1.14]) {
      for (let r = 0; r < 9; r++) {
        const bar = new THREE.Mesh(rodGeo, M.chrome); bar.position.set(fx - 0.22 + r * 0.058, sy, fz); S.add(bar);
      }
    }
    h.fridgeDoorPivot = new THREE.Group(); h.fridgeDoorPivot.position.set(fx - 0.36, 0.92, fz - 0.39);
    const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.82, 0.79), [
      M.fridgeInside, M.fridgeDoor, M.fridgeEnamel, M.fridgeEnamel, M.fridgeEnamel, M.fridgeEnamel,
    ]);
    doorSlab.position.set(0, 0, 0.395); doorSlab.castShadow = true;
    const hdl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.38, 0.69), new THREE.Vector3(-0.12, 0.34, 0.69),
      new THREE.Vector3(-0.13, 0.14, 0.69), new THREE.Vector3(-0.04, 0.1, 0.69),
    ]), 16, 0.015, 10, false), M.chrome);
    h.fridgeDoorPivot.add(doorSlab, hdl); S.add(h.fridgeDoorPivot);

    h.cursedJar = new THREE.Group(); h.cursedJar.position.set(fx + 0.04, 0.22, fz + 0.15);
    const jOrb = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.19, 16), M.beerGlass);
    const jEyeMat = new THREE.MeshBasicMaterial({ color: 0xff2026 });
    for (const ez of [-0.025, 0.025]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), jEyeMat); e.position.set(-0.075, 0.02, ez); h.cursedJar.add(e);
    }
    h.cursedJar.add(jOrb); h.cursedJar.visible = false; S.add(h.cursedJar);

    // Kitchen North Counter + Sink under Window + East Vintage 4-Burner Gas Stove
    h.addBox(3.15, 0.44, -4.02, 2.8, 0.88, 0.72, M.creamCabinet, { level: 'ground' });
    h.addBox(3.15, 0.9, -4.02, 2.86, 0.06, 0.76, M.woodDark);
    h.addBox(3.25, 0.94, -4.02, 0.68, 0.03, 0.46, M.chrome); // Stainless sink basin
    h.addBox(4.78, 0.44, -0.78, 0.74, 0.88, 0.96, M.creamCabinet, { level: 'ground' });
    for (const [bx, bz] of [[4.62, -0.96], [4.92, -0.96], [4.62, -0.6], [4.92, -0.6]]) {
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 6, 14), M.darkMetal);
      b.rotation.x = Math.PI / 2; b.position.set(bx, 0.9, bz); S.add(b);
    }
  };
})();
