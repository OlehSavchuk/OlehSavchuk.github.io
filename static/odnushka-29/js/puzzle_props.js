// COUNTY LINE // 1924 — 3D Physical Puzzle Props, Locked Gates, Shed, Mailbox, Dock Lantern & Pickups

(function () {
  'use strict';

  window.ODNUSHKA_BUILD_PUZZLE_PROPS = function (h, roundedBox) {
    const S = h.scene, M = h.mats;
    h.props = {};

    const paperMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc4, emissive: 0x3b321c, emissiveIntensity: 0.45, roughness: 0.85 });
    const brassGlow = new THREE.MeshStandardMaterial({ color: 0xd9a84a, emissive: 0x422a08, emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.3 });

    // 1. DINING ROOM GRANDFATHER CLOCK (x = 4.78, z = 3.25) -> Opens at 02:45 for Cellar Key!
    const clk = new THREE.Group(); clk.position.set(4.78, 0, 3.25); clk.rotation.y = -Math.PI / 2;
    const cBase = new THREE.Mesh(roundedBox(0.56, 2.08, 0.38, 0.02, 2), M.woodDark); cBase.position.y = 1.04; cBase.castShadow = true;
    const cFace = new THREE.Mesh(new THREE.CircleGeometry(0.18, 22), paperMat); cFace.position.set(0, 1.68, 0.2);
    const cPend = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), brassGlow);
    cPend.rotation.x = Math.PI / 2; cPend.position.set(0, 0.72, 0.2);
    clk.add(cBase, cFace, cPend); S.add(clk);
    h.addCol('ground', 4.5, 5.1, 2.9, 3.6);
    h.props.clockPos = new THREE.Vector3(4.62, 1.35, 3.25);

    // 2. PARLOR VCR DECK beneath Zenith CRT TV (-3.3, 0.86, -3.72)
    const vcr = new THREE.Mesh(roundedBox(0.46, 0.09, 0.34, 0.01, 2), M.plasticDark);
    vcr.position.set(-3.3, 0.87, -3.65); S.add(vcr);
    const vcrLed = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.03), new THREE.MeshBasicMaterial({ color: 0x38ff88 }));
    vcrLed.position.set(-3.18, 0.87, -3.475); S.add(vcrLed);
    h.props.vcrPos = new THREE.Vector3(-3.3, 0.9, -3.55);

    // 3. HIDDEN WALL SAFE behind the Fireplace Embroidered Ukrainian Rushnyk!
    const safeDoor = new THREE.Mesh(roundedBox(0.12, 0.44, 0.44, 0.012, 2), M.darkMetal);
    safeDoor.position.set(-4.56, 1.72, -0.2); S.add(safeDoor);
    const safeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 16), M.chrome);
    safeDial.rotation.z = Math.PI / 2; safeDial.position.set(-4.48, 1.72, -0.2); S.add(safeDial);
    safeDoor.visible = false; safeDial.visible = false;
    h.props.safeMeshes = [safeDoor, safeDial];
    h.props.safePos = new THREE.Vector3(-4.5, 1.65, -0.2);

    // 4. LOCKED BASEMENT CELLAR DOOR (East stairs) & CHAINED ATTIC BARRIER (West stairs)
    h.props.cellarDoorMesh = new THREE.Group();
    const cSlab = new THREE.Mesh(roundedBox(1.16, 2.25, 0.08, 0.015, 2), M.woodDark);
    cSlab.position.set(0.7, 1.12, 0.34);
    const cLock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.09), brassGlow);
    cLock.position.set(0.26, 1.06, 0.38);
    h.props.cellarDoorMesh.add(cSlab, cLock); S.add(h.props.cellarDoorMesh);
    h.props.cellarDoorPos = new THREE.Vector3(0.7, 1.15, 0.38);

    h.props.atticChainMesh = new THREE.Group();
    for (const cy of [0.85, 1.32]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.18, 10), M.rustMetal);
      bar.rotation.z = Math.PI / 2; bar.position.set(-0.64, cy, 0.34);
      h.props.atticChainMesh.add(bar);
    }
    const aTag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.04), brassGlow);
    aTag.position.set(-0.64, 1.08, 0.36); h.props.atticChainMesh.add(aTag); S.add(h.props.atticChainMesh);
    h.props.atticChainPos = new THREE.Vector3(-0.64, 1.15, 0.38);

    // 5. BASEMENT GAS FURNACE 4-VALVE MANIFOLD + COLD LAGER RESTOCK CRATE!
    for (let v = 0; v < 4; v++) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 8, 16), brassGlow);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(-3.2, -2.02 + (v % 2) * 0.28, 1.02 + Math.floor(v / 2) * 0.72);
      S.add(wheel);
    }
    h.props.valvesPos = new THREE.Vector3(-3.15, -1.95, 1.4);
    // Basement Beer Crate (so player can always restock cold lagers during a 2-hour playthrough!)
    h.addBox(3.1, -2.86, 2.3, 0.62, 0.46, 0.44, M.woodDark, { level: 'basement' });
    for (let bi = 0; bi < 3; bi++) {
      const bm = h.makeBeerBottleMesh(); bm.position.set(2.92 + bi * 0.16, -2.63, 2.3); S.add(bm);
    }
    h.props.beerCratePos = new THREE.Vector3(3.1, -2.6, 2.3);

    // 6. SNOWY FRONT YARD: PADLOCKED WOODEN TOOL SHED + COUNTY LINE MAILBOX + RIVER DOCK LANTERN!
    const sx = -7.8, sy = -0.68, sz = 8.7;
    h.addBox(sx - 1.18, sy + 1.15, sz, 0.14, 2.3, 2.4, M.clapboard, { level: 'ground' });
    h.addBox(sx, sy + 1.15, sz - 1.18, 2.4, 2.3, 0.14, M.clapboard, { level: 'ground' });
    h.addBox(sx, sy + 1.15, sz + 1.18, 2.4, 2.3, 0.14, M.clapboard, { level: 'ground' });
    h.addBox(sx, sy + 2.38, sz, 2.75, 0.16, 2.75, M.atticTimber);
    h.addBox(sx - 0.55, sy + 0.85, sz, 0.9, 0.08, 2.1, M.woodDark); // Interior shelf
    h.props.shedDoorPivot = new THREE.Group(); h.props.shedDoorPivot.position.set(sx + 1.18, sy + 1.1, sz - 0.55);
    const sDoor = new THREE.Mesh(roundedBox(0.08, 2.1, 1.12, 0.015, 2), M.woodDark); sDoor.position.set(0, 0, 0.56);
    const sPad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), brassGlow); sPad.position.set(0.06, -0.05, 0.98);
    h.props.shedDoorPivot.add(sDoor, sPad); S.add(h.props.shedDoorPivot);
    h.props.shedDoorPos = new THREE.Vector3(sx + 1.24, sy + 1.15, sz);

    // County Line Road Mailbox at (6.2, -0.68, 9.1)
    h.addBox(6.2, sy + 0.56, 9.1, 0.12, 1.15, 0.12, M.woodDark, { level: 'ground' });
    const mBox = new THREE.Mesh(roundedBox(0.32, 0.28, 0.52, 0.04, 3), M.darkMetal);
    mBox.position.set(6.2, sy + 1.22, 9.1); S.add(mBox);
    const mFlag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.08), new THREE.MeshStandardMaterial({ color: 0xcc2222 }));
    mFlag.position.set(6.38, sy + 1.32, 9.15); S.add(mFlag);
    h.props.mailboxPos = new THREE.Vector3(6.2, sy + 1.22, 9.1);

    // Wooden River Dock Mooring Post Carving + Kerosene Signal Lantern at (-1.15, -0.08, 12.7)
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.34, 12), brassGlow);
    lBase.position.set(-1.15, -0.45, 12.65); S.add(lBase);
    h.props.dockLanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.18, 12),
      new THREE.MeshBasicMaterial({ color: 0x33221a })
    );
    h.props.dockLanternGlass.position.set(-1.15, -0.44, 12.65); S.add(h.props.dockLanternGlass);
    h.props.dockLanternLight = new THREE.PointLight(0xff381c, 0, 14, 1.4);
    h.props.dockLanternLight.position.set(-1.15, -0.25, 12.65); S.add(h.props.dockLanternLight);
    h.props.dockLanternPos = new THREE.Vector3(-1.15, -0.4, 12.65);
    h.props.dockCarvingPos = new THREE.Vector3(-2.5, -0.2, 12.65);

    // Place all glowing clue papers & world pickup meshes + sync helper!
    buildPickupsAndSync(h, paperMat, brassGlow);
  };

  function buildPickupsAndSync(h, paperMat, brassGlow) {
    const S = h.scene;
    h.docSpots = [
      { id: 'doc_lease', pos: new THREE.Vector3(-0.92, 0.82, 3.55), flat: true, label: '[E] READ LANDLORD LEASE NOTICE' },
      { id: 'doc_fridge_note', pos: new THREE.Vector3(4.36, 1.48, -2.55), flat: false, rotY: -Math.PI / 2, label: '[E] READ WHIRLPOOL MAGNET NOTE' },
      { id: 'doc_utility_bill', pos: new THREE.Vector3(2.45, 0.94, -3.96), flat: true, label: '[E] READ MIDWEST UTILITY OUTAGE LOG' },
      { id: 'doc_porch_slip', pos: new THREE.Vector3(-3.08, 0.48, 5.24), flat: true, label: '[E] READ PORCH DELIVERY SLIP' },
      { id: 'doc_wiring_chart', pos: new THREE.Vector3(0.05, -1.65, -2.44), flat: false, rotY: Math.PI, label: '[E] READ 200A BREAKER SCHEMATIC' },
      { id: 'doc_furnace_manual', pos: new THREE.Vector3(-3.2, -1.45, 1.82), flat: false, rotY: Math.PI / 2, label: '[E] READ FURNACE VALVE TAG' },
      { id: 'doc_mailbox_mail', pos: h.props.mailboxPos.clone(), skipMesh: true, label: '[E] CHECK COUNTY LINE MAILBOX' },
      { id: 'doc_dock_carving', pos: h.props.dockCarvingPos.clone(), skipMesh: true, label: '[E] INSPECT CARVED DOCK PILING' },
      { id: 'doc_previous_tenant', pos: new THREE.Vector3(-8.2, 0.21, 9.25), flat: true, reqFlag: 'shedUnlocked', label: '[E] READ 1998 TENANT CONFESSION' },
      { id: 'doc_radio_log', pos: new THREE.Vector3(-3.1, 3.76, 1.9), flat: true, label: '[E] READ SHORTWAVE FREQUENCY LOG' },
    ];
    for (const d of h.docSpots) {
      if (d.skipMesh) continue;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), paperMat);
      p.position.copy(d.pos);
      if (d.flat) p.rotation.x = -Math.PI / 2;
      else p.rotation.y = d.rotY || 0;
      S.add(p);
    }

    // Collectible World Item Pickups
    const makeFuse = (hex) => new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 12), new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.35, roughness: 0.35 }));
    const makeTape = () => new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.12), new THREE.MeshStandardMaterial({ color: 0x181a20, emissive: 0x1a2838, emissiveIntensity: 0.4 }));

    h.pickupSpots = [
      { id: 'fuse_blue', pos: new THREE.Vector3(4.56, 0.96, -1.05), mesh: makeFuse(0x3a88ff), label: '[E] TAKE 10A BLUE CERAMIC FUSE' },
      { id: 'fuse_amber', pos: new THREE.Vector3(-2.92, 0.5, 5.26), mesh: makeFuse(0xffa428), label: '[E] TAKE 15A AMBER CERAMIC FUSE' },
      { id: 'vhs_tape_1', pos: new THREE.Vector3(-2.55, -2.92, 2.05), mesh: makeTape(), reqFlag: 'breakerSolved', label: '[E] TAKE VHS TAPE #1 ("WINTER 98")' },
      { id: 'bolt_cutters', pos: new THREE.Vector3(-8.25, 0.22, 8.2), mesh: new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.14), brassGlow), reqFlag: 'shedUnlocked', label: '[E] TAKE HEAVY BOLT CUTTERS' },
      { id: 'kerosene_can', pos: new THREE.Vector3(-8.2, 0.32, 8.7), mesh: new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.16), new THREE.MeshStandardMaterial({ color: 0xb82218, roughness: 0.5 })), reqFlag: 'shedUnlocked', label: '[E] TAKE RED KEROSENE CAN' },
      { id: 'vhs_tape_2', pos: new THREE.Vector3(-8.22, 0.21, 9.0), mesh: makeTape(), reqFlag: 'shedUnlocked', label: '[E] TAKE VHS TAPE #2 ("RIVERBANK")' },
    ];
    for (const pk of h.pickupSpots) {
      pk.mesh.position.copy(pk.pos);
      S.add(pk.mesh);
    }

    h.props.trunkPos = new THREE.Vector3(-2.45, 3.28, 0.65);

    h.syncPuzzleProps = function (st) {
      if (!st) return;
      this.props.cellarDoorMesh.visible = !st.flags.cellarUnlocked;
      this.props.atticChainMesh.visible = !st.flags.atticUnlocked;
      this.props.shedDoorPivot.rotation.y = st.flags.shedUnlocked ? -Math.PI * 0.56 : 0;
      for (const sm of this.props.safeMeshes) sm.visible = !!st.flags.safeRevealed;
      if (this.rushnykMesh) this.rushnykMesh.position.z = st.flags.safeRevealed ? 0.52 : -0.2;
      this.props.dockLanternLight.intensity = st.flags.dockSignaled ? 7.5 : 0;
      this.props.dockLanternGlass.material.color.setHex(st.flags.dockSignaled ? 0xff3b18 : 0x33221a);
      for (const pk of this.pickupSpots) {
        const flagOk = !pk.reqFlag || st.flags[pk.reqFlag];
        pk.mesh.visible = flagOk && !st.hasCollected(pk.id);
      }
      if (this.church) {
        if (this.church.chalkMesh) this.church.chalkMesh.visible = !st.hasCollected('silver_chalk');
        if (this.church.chalkCircleMesh) this.church.chalkCircleMesh.visible = !!st.flags.chalkDrawn;
        if (this.church.chalkRingLight) this.church.chalkRingLight.intensity = st.flags.chalkDrawn ? 2.4 : 0;
      }
    };
  }
})();
