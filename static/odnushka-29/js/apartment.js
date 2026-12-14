// ODNUSHKA // 29m² — High-Polygon Sculpted 3D Post-Soviet Apartment
// Features LatheGeometry beer bottles/pots/lamps, curved-glass Rubin CRT TV, beveled Minsk-15 fridge
// with wire-rod racks, sculpted sofa/office chair, draped curtains & carpet, volumetric light, and articulated Stalker.

(function () {
  'use strict';

  // Helper: rounded-rectangle ExtrudeGeometry centered around origin
  function makeRoundedBoxGeo(w, h, d, radius = 0.04, bevelSegs = 4) {
    const r = Math.min(radius, w * 0.4, h * 0.4);
    const hw = w * 0.5 - r;
    const hh = h * 0.5 - r;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hh - r);
    shape.lineTo(hw, -hh - r);
    shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
    shape.lineTo(hw + r, hh);
    shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
    shape.lineTo(-hw, hh + r);
    shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
    shape.lineTo(-hw - r, -hh);
    shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

    const depth = Math.max(0.01, d - r * 2);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r * 0.85,
      bevelSegments: bevelSegs,
      curveSegments: 8,
    });
    geo.center();
    return geo;
  }

  // Helper: gently domed convex CRT cathode-ray glass surface
  function makeCurvedCRTGeo(w, h, bulge = 0.036) {
    const geo = new THREE.PlaneGeometry(w, h, 18, 14);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (w * 0.5);
      const ny = pos.getY(i) / (h * 0.5);
      const dome = Math.max(0, 1 - (nx * nx * 0.65 + ny * ny * 0.65));
      pos.setZ(i, dome * bulge);
    }
    geo.computeVertexNormals();
    return geo;
  }

  class SkufApartment {
    constructor(scene, maxAniso) {
      this.scene = scene;
      this.colliders = [];

      const T = window.ODNUSHKA_TEXTURES;
      this.mats = {
        wallpaper: T.createSovietWallpaperMaterial(maxAniso, 3.5, 1.4),
        carpet: T.createWallCarpetMaterial(maxAniso),
        parquet: T.createParquetFloorMaterial(maxAniso, 3, 3),
        tile: T.createKitchenTileMaterial(maxAniso, 2.5, 2),
        linoleum: T.createLinoleumMaterial(maxAniso, 2, 3),
        woodDark: T.createSovietWoodMaterial(maxAniso),
        fridgeDoor: T.createMinskFridgeMaterial(maxAniso),
        frontDoor: T.createFrontDoorMaterial(maxAniso),
        pcScreen: T.createPCMonitorMaterial(),

        ceiling: new THREE.MeshStandardMaterial({ color: 0x2c2a24, roughness: 0.95 }),
        baseboard: new THREE.MeshStandardMaterial({ color: 0x1a1008, roughness: 0.55 }),
        sofaFabric: new THREE.MeshStandardMaterial({ color: 0x452d22, roughness: 0.92 }),
        pillowFabric: new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.94 }),
        blanketFabric: new THREE.MeshStandardMaterial({ color: 0x2a3338, roughness: 0.96, side: THREE.DoubleSide }),
        curtainTulle: new THREE.MeshStandardMaterial({
          color: 0xbcb394,
          roughness: 0.9,
          transparent: true,
          opacity: 0.58,
          side: THREE.DoubleSide,
        }),
        fridgeEnamel: new THREE.MeshPhysicalMaterial({
          color: 0xb2afa2,
          roughness: 0.28,
          metalness: 0.1,
          clearcoat: 0.65,
          clearcoatRoughness: 0.25,
        }),
        fridgeInside: new THREE.MeshStandardMaterial({ color: 0x9aa8a6, roughness: 0.35 }),
        chrome: new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.2, metalness: 0.92 }),
        brass: new THREE.MeshStandardMaterial({ color: 0xa6823c, roughness: 0.32, metalness: 0.85 }),
        darkMetal: new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.45, metalness: 0.72 }),
        enamelPot: new THREE.MeshPhysicalMaterial({
          color: 0x3b483f,
          roughness: 0.24,
          metalness: 0.15,
          clearcoat: 0.7,
        }),
        leatherSeat: new THREE.MeshStandardMaterial({ color: 0x181617, roughness: 0.52, metalness: 0.08 }),
        plasticDark: new THREE.MeshStandardMaterial({ color: 0x151518, roughness: 0.48, metalness: 0.1 }),
        rubberSeal: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.9 }),
        frostIce: new THREE.MeshPhysicalMaterial({ color: 0xdcebf5, roughness: 0.35, transmission: 0.25 }),
        // High-gloss translucent amber glass beer bottle!
        beerGlass: new THREE.MeshPhysicalMaterial({
          color: 0x592b08,
          roughness: 0.1,
          metalness: 0.05,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          reflectivity: 0.95,
        }),
        beerLabel: new THREE.MeshStandardMaterial({ color: 0xd6a648, roughness: 0.55 }),
        beerCap: new THREE.MeshStandardMaterial({ color: 0xe3b444, roughness: 0.24, metalness: 0.88 }),
        ceramicMug: new THREE.MeshPhysicalMaterial({ color: 0xb8b2a2, roughness: 0.22, clearcoat: 0.75 }),
        lampShade: new THREE.MeshStandardMaterial({
          color: 0xb89c68,
          roughness: 0.85,
          emissive: new THREE.Color('#6b481c'),
          emissiveIntensity: 0.45,
          side: THREE.DoubleSide,
        }),
      };

      this.crt = new T.LiveCRTScreen();

      // Dynamic apartment state
      this.fridgeOpen = false;
      this.fridgeAngle = 0;
      this.lightsOn = true;
      this.lightFlicker = 0;
      this.bathDoorAngle = 0;
      this.bathEyesVisible = false;
      this.doorRattleTimer = 0;
      this.beerBottles = [];
      this.steamPuffs = [];

      // Pre-build reusable high-poly LatheGeometry for beer bottles (28 radial segments!)
      this._initBottleGeometries();

      this._buildStructure();
      this._buildMainRoomFurniture();
      this._buildKitchenAndFridge();
      this._buildEntrywayAndDoors();
      this._buildLightingAndAtmosphere();
      this._buildStalker();
      this._populateBeers(5);
    }

    _initBottleGeometries() {
      // Smooth curved 14-point profile for realistic Soviet dark lager glass bottle
      const pts = [
        new THREE.Vector2(0.0, 0.008),
        new THREE.Vector2(0.032, 0.0),
        new THREE.Vector2(0.039, 0.012),
        new THREE.Vector2(0.04, 0.135),
        new THREE.Vector2(0.037, 0.16),
        new THREE.Vector2(0.025, 0.195),
        new THREE.Vector2(0.017, 0.225),
        new THREE.Vector2(0.0155, 0.265),
        new THREE.Vector2(0.0185, 0.272),
        new THREE.Vector2(0.0155, 0.28),
        new THREE.Vector2(0.011, 0.28),
      ];
      this.bottleBodyGeo = new THREE.LatheGeometry(pts, 28);
      this.bottleLabelGeo = new THREE.CylinderGeometry(0.0408, 0.0408, 0.072, 28, 1, true);
      this.bottleNeckFoilGeo = new THREE.CylinderGeometry(0.0168, 0.022, 0.045, 24, 1, true);
      this.bottleCapGeo = new THREE.CylinderGeometry(0.0185, 0.0195, 0.014, 24);
    }

    _addCollider(minX, maxX, minZ, maxZ) {
      this.colliders.push({ minX, maxX, minZ, maxZ });
    }

    _addBox(cx, cy, cz, w, h, d, mat, { collide = false, castShadow = true, receiveShadow = true } = {}) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(cx, cy, cz);
      m.castShadow = castShadow;
      m.receiveShadow = receiveShadow;
      this.scene.add(m);
      if (collide) this._addCollider(cx - w * 0.5, cx + w * 0.5, cz - d * 0.5, cz + d * 0.5);
      return m;
    }

    _buildStructure() {
      const H = 2.75;

      // Floors: Varnished Parquet in Main Room, Mottled Linoleum in Kitchen & Hallway
      const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 5.6), this.mats.parquet);
      mainFloor.rotation.x = -Math.PI / 2;
      mainFloor.position.set(-1.025, 0, 0);
      mainFloor.receiveShadow = true;
      this.scene.add(mainFloor);

      const kitFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 5.6), this.mats.linoleum);
      kitFloor.rotation.x = -Math.PI / 2;
      kitFloor.position.set(2.275, 0, 0);
      kitFloor.receiveShadow = true;
      this.scene.add(kitFloor);

      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5.6), this.mats.ceiling);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(0.1, H, 0);
      ceil.receiveShadow = true;
      this.scene.add(ceil);

      // Outer Walls
      this._addBox(-1.025, H / 2, -2.85, 4.35, H, 0.14, this.mats.wallpaper, { castShadow: false });
      this._addBox(2.275, H / 2, -2.85, 2.25, H, 0.14, this.mats.tile, { castShadow: false });
      this._addBox(-1.025, H / 2, 2.85, 4.35, H, 0.14, this.mats.wallpaper, { castShadow: false });
      this._addBox(2.275, H / 2, 2.85, 2.25, H, 0.14, this.mats.wallpaper, { castShadow: false });
      this._addBox(3.45, H / 2, -1.0, 0.14, H, 3.6, this.mats.tile, { castShadow: false });
      this._addBox(3.45, H / 2, 1.8, 0.14, H, 2.0, this.mats.wallpaper, { castShadow: false });

      // Wooden Baseboards & Ceiling Crown Molding for crisp architectural depth
      this._addBox(-1.025, 0.05, -2.76, 4.35, 0.1, 0.04, this.mats.baseboard, { castShadow: false });
      this._addBox(-1.025, 0.05, 2.76, 4.35, 0.1, 0.04, this.mats.baseboard, { castShadow: false });
      this._addBox(-1.025, H - 0.04, -2.76, 4.35, 0.08, 0.05, this.mats.ceiling, { castShadow: false });
      this._addBox(-1.025, H - 0.04, 2.76, 4.35, 0.08, 0.05, this.mats.ceiling, { castShadow: false });

      // West Window Wall with Multi-Pane Wood Frame, Curtain Rod, Draped Tulle Curtains & Cast-Iron Radiator
      this._addBox(-3.25, H / 2, -2.0, 0.16, H, 1.6, this.mats.wallpaper, { castShadow: false });
      this._addBox(-3.25, H / 2, 1.9, 0.16, H, 1.8, this.mats.wallpaper, { castShadow: false });
      this._addBox(-3.25, 0.48, -0.1, 0.16, 0.96, 2.2, this.mats.wallpaper, { castShadow: false });
      this._addBox(-3.25, 2.55, -0.1, 0.16, 0.4, 2.2, this.mats.wallpaper, { castShadow: false });
      // Window frame & mullions
      this._addBox(-3.2, 1.65, -0.1, 0.09, 1.42, 0.06, this.mats.woodDark);
      this._addBox(-3.2, 1.96, -0.1, 0.09, 0.06, 2.22, this.mats.woodDark);
      this._addBox(-3.2, 0.98, -0.1, 0.1, 0.06, 2.22, this.mats.woodDark);
      this._addBox(-3.2, 2.34, -0.1, 0.1, 0.06, 2.22, this.mats.woodDark);

      // Rounded beveled windowsill
      const sill = new THREE.Mesh(makeRoundedBoxGeo(0.28, 0.06, 2.32, 0.015, 3), this.mats.fridgeEnamel);
      sill.position.set(-3.08, 0.95, -0.1);
      sill.castShadow = true;
      sill.receiveShadow = true;
      this.scene.add(sill);

      // Curtain rod + High-Poly Pleated Flowing Tulle Curtains!
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.65, 16), this.mats.brass);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(-3.0, 2.48, -0.1);
      this.scene.add(rod);

      for (const side of [-1, 1]) {
        const cGeo = new THREE.PlaneGeometry(0.68, 2.22, 20, 14);
        const cp = cGeo.attributes.position;
        for (let i = 0; i < cp.count; i++) {
          const x = cp.getX(i);
          const y = cp.getY(i);
          const pleat = Math.sin(x * 26 + side) * 0.042 + Math.sin(y * 2.5) * 0.015;
          cp.setZ(i, pleat);
        }
        cGeo.computeVertexNormals();
        const curtain = new THREE.Mesh(cGeo, this.mats.curtainTulle);
        curtain.rotation.y = Math.PI / 2;
        curtain.position.set(-2.96, 1.36, -0.1 + side * 0.92);
        this.scene.add(curtain);
      }

      // High-Poly Cast-Iron Ribbed Soviet Radiator (11 rounded beveled ribs + floor-to-ceiling heating pipe!)
      const ribGeo = makeRoundedBoxGeo(0.14, 0.58, 0.055, 0.018, 3);
      for (let i = 0; i < 11; i++) {
        const rib = new THREE.Mesh(ribGeo, this.mats.fridgeEnamel);
        rib.position.set(-3.06, 0.44, -0.78 + i * 0.135);
        rib.castShadow = true;
        rib.receiveShadow = true;
        this.scene.add(rib);
      }
      const heatPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, H, 14), this.mats.fridgeEnamel);
      heatPipe.position.set(-3.08, H / 2, 0.85);
      this.scene.add(heatPipe);

      // Interior Partition Wall (x = 1.15) with Wooden Archway Casing (doorway z in [-0.15, 1.15])
      this._addBox(1.15, H / 2, -1.475, 0.16, H, 2.65, this.mats.wallpaper, { collide: true });
      this._addBox(1.15, H / 2, 1.975, 0.16, H, 1.65, this.mats.wallpaper, { collide: true });
      this._addBox(1.15, 2.45, 0.5, 0.18, 0.6, 1.32, this.mats.wallpaper, { collide: false });
      // Archway wooden trim jambs
      this._addBox(1.15, 1.08, -0.14, 0.21, 2.16, 0.06, this.mats.woodDark);
      this._addBox(1.15, 1.08, 1.14, 0.21, 2.16, 0.06, this.mats.woodDark);
      this._addBox(1.15, 2.15, 0.5, 0.21, 0.07, 1.36, this.mats.woodDark);
    }

    _buildMainRoomFurniture() {
      // ================================================================
      // 1. SOVIET STENKA CABINET & HIGH-POLY CURVED RUBIN CRT TELEVISION
      // ================================================================
      const cab = new THREE.Mesh(makeRoundedBoxGeo(1.7, 0.84, 0.66, 0.018, 3), this.mats.woodDark);
      cab.position.set(-1.0, 0.42, -2.4);
      cab.castShadow = true;
      cab.receiveShadow = true;
      this.scene.add(cab);
      this._addCollider(-1.86, -0.14, -2.74, -2.05);

      // Raised beveled cabinet cupboard doors & brass handles
      for (const ox of [-0.42, 0.42]) {
        const doorPanel = new THREE.Mesh(makeRoundedBoxGeo(0.74, 0.66, 0.03, 0.01, 2), this.mats.woodDark);
        doorPanel.position.set(-1.0 + ox, 0.42, -2.06);
        this.scene.add(doorPanel);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 12), this.mats.brass);
        knob.position.set(-1.0 + ox * 0.22, 0.46, -2.03);
        this.scene.add(knob);
      }

      // Stack of 3 VHS cassettes beside TV
      for (let i = 0; i < 3; i++) {
        const vhs = new THREE.Mesh(makeRoundedBoxGeo(0.19, 0.028, 0.11, 0.005, 2), this.mats.plasticDark);
        vhs.position.set(-0.34, 0.855 + i * 0.029, -2.3);
        vhs.rotation.y = (i - 1) * 0.14;
        vhs.castShadow = true;
        this.scene.add(vhs);
      }

      // HIGH-POLY RUBIN CRT TV (Beveled walnut shell + recessed curved CRT glass + knobs + cord!)
      this.tvPos = new THREE.Vector3(-1.0, 1.16, -2.32);
      const tvGroup = new THREE.Group();
      tvGroup.position.set(-1.0, 1.18, -2.36);

      // Beveled wood/bakelite outer casing + tapered rear tube housing
      const tvBody = new THREE.Mesh(makeRoundedBoxGeo(0.84, 0.62, 0.44, 0.032, 5), this.mats.woodDark);
      tvBody.castShadow = true;
      tvBody.receiveShadow = true;
      tvGroup.add(tvBody);

      const tvBack = new THREE.Mesh(makeRoundedBoxGeo(0.56, 0.44, 0.24, 0.04, 4), this.mats.plasticDark);
      tvBack.position.set(0, 0, -0.24);
      tvGroup.add(tvBack);

      // Dark recessed front bezel frame
      const bezel = new THREE.Mesh(makeRoundedBoxGeo(0.76, 0.54, 0.06, 0.02, 4), this.mats.plasticDark);
      bezel.position.set(0, 0, 0.21);
      tvGroup.add(bezel);

      // CONVEX CURVED CATHODE-RAY GLASS SCREEN (18×14 mesh dome!)
      this.crtMesh = new THREE.Mesh(makeCurvedCRTGeo(0.56, 0.44, 0.034), this.crt.material);
      this.crtMesh.position.set(-0.06, 0.0, 0.242);
      tvGroup.add(this.crtMesh);

      // Right-hand rotary channel dials, speaker louver slats & glowing red LED jewel
      for (let i = 0; i < 2; i++) {
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.03, 24), this.mats.chrome);
        dial.rotation.x = Math.PI / 2;
        dial.position.set(0.295, 0.14 - i * 0.1, 0.24);
        tvGroup.add(dial);
        const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.034, 20), this.mats.plasticDark);
        dialCap.rotation.x = Math.PI / 2;
        dialCap.position.set(0.295, 0.14 - i * 0.1, 0.242);
        tvGroup.add(dialCap);
      }
      // Speaker grill slats
      for (let s = 0; s < 6; s++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.008, 0.012), this.mats.darkMetal);
        slat.position.set(0.295, -0.05 - s * 0.024, 0.242);
        tvGroup.add(slat);
      }
      // Power LED dot
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2820 }));
      led.position.set(0.295, -0.21, 0.244);
      tvGroup.add(led);

      // Telescopic chrome rabbit-ear antennas with ball tips
      for (const side of [-1, 1]) {
        const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.04, 16), this.mats.plasticDark);
        antBase.position.set(side * 0.06, 0.32, -0.05);
        tvGroup.add(antBase);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.56, 12), this.mats.chrome);
        ant.position.set(side * 0.18, 0.54, -0.05);
        ant.rotation.z = -side * 0.44;
        tvGroup.add(ant);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), this.mats.chrome);
        tip.position.set(side * 0.3, 0.79, -0.05);
        tvGroup.add(tip);
      }
      this.scene.add(tvGroup);

      // Snaking black CRT power cord curving into the wall socket!
      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.0, 1.05, -2.65),
        new THREE.Vector3(-0.72, 0.88, -2.74),
        new THREE.Vector3(-0.4, 0.45, -2.74),
        new THREE.Vector3(-0.08, 0.36, -2.76),
      ]);
      const cord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 24, 0.008, 8, false), this.mats.rubberSeal);
      this.scene.add(cord);

      // ================================================================
      // 2. HIGH-POLY SAGGING FOLD-OUT SOFA (DIVAN) + PILLOW + WALL CARPET
      // ================================================================
      const sofaGroup = new THREE.Group();
      sofaGroup.position.set(-1.0, 0, 2.22);

      // Lower wooden plinth
      const sofaBase = new THREE.Mesh(makeRoundedBoxGeo(2.22, 0.22, 0.94, 0.02, 3), this.mats.woodDark);
      sofaBase.position.y = 0.14;
      sofaBase.castShadow = true;
      sofaBase.receiveShadow = true;
      sofaGroup.add(sofaBase);

      // 3 Plump beveled seat cushions (center cushion slightly sagged from years of Valera!)
      for (let i = -1; i <= 1; i++) {
        const cush = new THREE.Mesh(makeRoundedBoxGeo(0.68, 0.19, 0.86, 0.055, 5), this.mats.sofaFabric);
        cush.position.set(i * 0.69, i === 0 ? 0.32 : 0.35, -0.02);
        cush.scale.y = i === 0 ? 0.88 : 1.0;
        cush.castShadow = true;
        cush.receiveShadow = true;
        sofaGroup.add(cush);

        const backCush = new THREE.Mesh(makeRoundedBoxGeo(0.68, 0.52, 0.2, 0.055, 5), this.mats.sofaFabric);
        backCush.position.set(i * 0.69, 0.68, 0.38);
        backCush.rotation.x = 0.14;
        backCush.castShadow = true;
        backCush.receiveShadow = true;
        sofaGroup.add(backCush);
      }

      // Rolled rounded armrests
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(makeRoundedBoxGeo(0.18, 0.44, 0.96, 0.06, 5), this.mats.sofaFabric);
        arm.position.set(side * 1.12, 0.44, 0.02);
        arm.castShadow = true;
        arm.receiveShadow = true;
        sofaGroup.add(arm);
      }

      // Rumpled throw pillow tossed on left corner
      const pillowGeo = new THREE.SphereGeometry(0.24, 20, 16);
      pillowGeo.scale(1.25, 0.72, 0.6);
      const pillow = new THREE.Mesh(pillowGeo, this.mats.pillowFabric);
      pillow.position.set(-0.75, 0.56, 0.14);
      pillow.rotation.set(-0.25, 0.42, 0.18);
      pillow.castShadow = true;
      sofaGroup.add(pillow);

      this.scene.add(sofaGroup);
      this._addCollider(-2.22, 0.22, 1.72, 2.75);

      // Subdivided Organic Draped Soviet Wall Carpet (Ковёр) + Brass Hanging Rod
      const carpGeo = new THREE.PlaneGeometry(2.38, 1.5, 24, 16);
      const cp = carpGeo.attributes.position;
      for (let i = 0; i < cp.count; i++) {
        const x = cp.getX(i), y = cp.getY(i);
        cp.setZ(i, Math.sin(x * 4.2) * 0.012 + Math.cos(y * 3.5) * 0.008);
      }
      carpGeo.computeVertexNormals();
      this.carpetMesh = new THREE.Mesh(carpGeo, this.mats.carpet);
      this.carpetMesh.position.set(-1.0, 1.68, 2.75);
      this.carpetMesh.rotation.y = Math.PI;
      this.carpetMesh.receiveShadow = true;
      this.scene.add(this.carpetMesh);

      const carpRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.52, 12), this.mats.brass);
      carpRod.rotation.z = Math.PI / 2;
      carpRod.position.set(-1.0, 2.45, 2.74);
      this.scene.add(carpRod);

      // ================================================================
      // 3. SKUF COMPUTER DESK & HIGH-POLY ERGONOMIC OFFICE CHAIR
      // ================================================================
      const deskTop = new THREE.Mesh(makeRoundedBoxGeo(1.18, 0.055, 0.72, 0.012, 3), this.mats.woodDark);
      deskTop.position.set(-2.58, 0.74, -2.25);
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      this.scene.add(deskTop);
      this._addBox(-3.08, 0.37, -2.25, 0.07, 0.72, 0.66, this.mats.woodDark);
      this._addBox(-2.08, 0.37, -2.25, 0.07, 0.72, 0.66, this.mats.woodDark);
      this._addCollider(-3.18, -1.98, -2.65, -1.85);

      // Beveled PC Monitor + Stand + Mechanical Keyboard + Mouse
      const monFrame = new THREE.Mesh(makeRoundedBoxGeo(0.56, 0.38, 0.06, 0.016, 4), this.mats.plasticDark);
      monFrame.position.set(-2.62, 1.04, -2.42);
      monFrame.castShadow = true;
      this.scene.add(monFrame);
      const pcFace = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.32), this.mats.pcScreen);
      pcFace.position.set(-2.62, 1.04, -2.385);
      this.scene.add(pcFace);
      const monNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.14, 16), this.mats.plasticDark);
      monNeck.position.set(-2.62, 0.82, -2.44);
      const monFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.02, 24), this.mats.plasticDark);
      monFoot.position.set(-2.62, 0.77, -2.42);
      this.scene.add(monNeck, monFoot);

      // Keyboard + Mouse
      const kb = new THREE.Mesh(makeRoundedBoxGeo(0.42, 0.026, 0.15, 0.008, 2), this.mats.plasticDark);
      kb.position.set(-2.62, 0.78, -2.14);
      kb.rotation.x = 0.08;
      this.scene.add(kb);
      const mouseGeo = new THREE.SphereGeometry(0.045, 16, 12);
      mouseGeo.scale(0.85, 0.55, 1.35);
      const mouse = new THREE.Mesh(mouseGeo, this.mats.plasticDark);
      mouse.position.set(-2.28, 0.78, -2.12);
      this.scene.add(mouse);

      // High-Poly Lathe-Turned Ceramic Coffee Mug with curved handle!
      const mugPts = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.042, 0), new THREE.Vector2(0.045, 0.095),
        new THREE.Vector2(0.04, 0.1), new THREE.Vector2(0.037, 0.09), new THREE.Vector2(0.036, 0.015), new THREE.Vector2(0, 0.015),
      ];
      const mug = new THREE.Mesh(new THREE.LatheGeometry(mugPts, 24), this.mats.ceramicMug);
      mug.position.set(-2.18, 0.77, -2.26);
      mug.castShadow = true;
      const mugHdlCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.04, 0.075, 0), new THREE.Vector3(0.072, 0.068, 0),
        new THREE.Vector3(0.072, 0.03, 0), new THREE.Vector3(0.04, 0.025, 0),
      ]);
      mug.add(new THREE.Mesh(new THREE.TubeGeometry(mugHdlCurve, 16, 0.007, 8, false), this.mats.ceramicMug));
      this.scene.add(mug);

      // High-Poly Swivel Skuf Office Chair (5-spoke caster base, piston, contoured seat, curved armrests!)
      const chair = new THREE.Group();
      chair.position.set(-2.56, 0, -1.52);
      chair.rotation.y = 0.24;

      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.38, 16), this.mats.darkMetal);
      piston.position.y = 0.24;
      chair.add(piston);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.028, 0.28), this.mats.darkMetal);
        spoke.position.set(Math.sin(a) * 0.14, 0.07, Math.cos(a) * 0.14);
        spoke.rotation.y = a;
        chair.add(spoke);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.024, 14), this.mats.rubberSeal);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(Math.sin(a) * 0.27, 0.026, Math.cos(a) * 0.27);
        chair.add(wheel);
      }
      const seat = new THREE.Mesh(makeRoundedBoxGeo(0.52, 0.09, 0.5, 0.035, 4), this.mats.leatherSeat);
      seat.position.y = 0.46;
      seat.castShadow = true;
      chair.add(seat);
      const back = new THREE.Mesh(makeRoundedBoxGeo(0.48, 0.66, 0.09, 0.038, 4), this.mats.leatherSeat);
      back.position.set(0, 0.82, 0.22);
      back.rotation.x = 0.14;
      back.castShadow = true;
      chair.add(back);
      for (const side of [-1, 1]) {
        const armCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.26, 0.46, 0.14),
          new THREE.Vector3(side * 0.29, 0.62, 0.12),
          new THREE.Vector3(side * 0.29, 0.63, -0.14),
          new THREE.Vector3(side * 0.25, 0.46, -0.14),
        ]);
        chair.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 20, 0.018, 10, false), this.mats.plasticDark));
      }
      this.scene.add(chair);
      this._addCollider(-2.86, -2.26, -1.82, -1.22);
    }

    _buildKitchenAndFridge() {
      // ================================================================
      // 1. HIGH-POLY CURVED MINSK-15 REFRIGERATOR WITH WIRE RACKS & FROST
      // ================================================================
      this.fridgePos = new THREE.Vector3(2.85, 0.9, -1.95);
      const fx = 2.95, fz = -1.95;

      // Hollow outer enamel body with smooth beveled top cap
      this._addBox(fx + 0.32, 0.92, fz, 0.08, 1.84, 0.82, this.mats.fridgeInside);
      const fTop = new THREE.Mesh(makeRoundedBoxGeo(0.74, 0.1, 0.84, 0.035, 4), this.mats.fridgeEnamel);
      fTop.position.set(fx, 1.81, fz);
      fTop.castShadow = true;
      fTop.receiveShadow = true;
      this.scene.add(fTop);

      this._addBox(fx, 0.06, fz, 0.72, 0.12, 0.82, this.mats.fridgeEnamel);
      this._addBox(fx, 0.92, fz - 0.38, 0.72, 1.82, 0.07, this.mats.fridgeEnamel);
      this._addBox(fx, 0.92, fz + 0.38, 0.72, 1.82, 0.07, this.mats.fridgeEnamel);
      this._addCollider(fx - 0.38, fx + 0.4, fz - 0.44, fz + 0.44);

      // Upper freezer compartment box + sculpted glacial frost buildup!
      this._addBox(fx + 0.06, 1.56, fz, 0.56, 0.34, 0.68, this.mats.fridgeEnamel);
      for (let i = 0; i < 6; i++) {
        const frost = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.02, 1), this.mats.frostIce);
        frost.position.set(fx - 0.16, 1.42 + (i % 2) * 0.05, fz - 0.24 + i * 0.095);
        frost.scale.set(0.6, 0.45, 1.1);
        this.scene.add(frost);
      }

      // TRUE WIRE-ROD CHROME SHELVES (10 individual tubular steel bars per rack!)
      const rodGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.68, 8);
      rodGeo.rotateX(Math.PI / 2);
      for (const sy of [0.66, 1.14]) {
        const frontBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 10), this.mats.chrome);
        frontBar.rotation.x = Math.PI / 2;
        frontBar.position.set(fx - 0.25, sy, fz);
        this.scene.add(frontBar);
        for (let r = 0; r < 9; r++) {
          const bar = new THREE.Mesh(rodGeo, this.mats.chrome);
          bar.position.set(fx - 0.22 + r * 0.058, sy, fz);
          this.scene.add(bar);
        }
      }

      // Animated Swinging Beveled Fridge Door + Rubber Seal Gasket + Curved Soviet Chrome Lever Handle!
      this.fridgeDoorPivot = new THREE.Group();
      this.fridgeDoorPivot.position.set(fx - 0.36, 0.92, fz - 0.39);

      const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.82, 0.79), [
        this.mats.fridgeInside,
        this.mats.fridgeDoor,
        this.mats.fridgeEnamel,
        this.mats.fridgeEnamel,
        this.mats.fridgeEnamel,
        this.mats.fridgeEnamel,
      ]);
      doorSlab.position.set(0, 0, 0.395);
      doorSlab.castShadow = true;
      doorSlab.receiveShadow = true;
      this.fridgeDoorPivot.add(doorSlab);

      // 4 thin perimeter rubber gasket strips framing the white interior door (not a solid block!)
      const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.035, 0.74), this.mats.rubberSeal);
      gTop.position.set(0.044, 0.87, 0.395);
      const gBot = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.035, 0.74), this.mats.rubberSeal);
      gBot.position.set(0.044, -0.87, 0.395);
      const gL = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.76, 0.035), this.mats.rubberSeal);
      gL.position.set(0.044, 0, 0.04);
      const gR = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.76, 0.035), this.mats.rubberSeal);
      gR.position.set(0.044, 0, 0.75);
      this.fridgeDoorPivot.add(gTop, gBot, gL, gR);

      // Sculpted Curved Soviet Chrome Lever Handle (TubeGeometry!)
      const hdlCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 0.38, 0.69),
        new THREE.Vector3(-0.12, 0.34, 0.69),
        new THREE.Vector3(-0.13, 0.16, 0.69),
        new THREE.Vector3(-0.04, 0.12, 0.69),
      ]);
      const hdl = new THREE.Mesh(new THREE.TubeGeometry(hdlCurve, 20, 0.015, 12, false), this.mats.chrome);
      hdl.castShadow = true;
      this.fridgeDoorPivot.add(hdl);

      // Door inner condiment tray rail
      const doorTray = new THREE.Mesh(makeRoundedBoxGeo(0.11, 0.07, 0.62, 0.01, 2), this.mats.fridgeEnamel);
      doorTray.position.set(0.09, -0.18, 0.395);
      this.fridgeDoorPivot.add(doorTray);

      this.scene.add(this.fridgeDoorPivot);

      // High-Poly Lathe-Turned Cursed Mason Jar with Staring Eyes (revealed in Act II/III!)
      this.cursedJar = new THREE.Group();
      this.cursedJar.position.set(fx + 0.04, 0.13, fz + 0.15);
      const jarPts = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.072, 0), new THREE.Vector2(0.082, 0.02),
        new THREE.Vector2(0.082, 0.16), new THREE.Vector2(0.062, 0.19), new THREE.Vector2(0.065, 0.21),
      ];
      const jarBody = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 24), this.mats.beerGlass);
      const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.025, 24), this.mats.brass);
      jarLid.position.y = 0.215;
      const whiteEye = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.15 });
      const redPupil = new THREE.MeshBasicMaterial({ color: 0xff1e24 });
      for (const ez of [-0.026, 0.026]) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 14), whiteEye);
        orb.position.set(-0.068, 0.11, ez);
        const pup = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), redPupil);
        pup.position.set(-0.086, 0.11, ez);
        this.cursedJar.add(orb, pup);
      }
      this.cursedJar.add(jarBody, jarLid);
      this.cursedJar.visible = false;
      this.scene.add(this.cursedJar);

      // ================================================================
      // 2. HIGH-POLY SOVIET GAS STOVE + LATHE-TURNED STEAMING PELMENI POT
      // ================================================================
      const stove = new THREE.Mesh(makeRoundedBoxGeo(0.72, 0.88, 0.68, 0.02, 3), this.mats.fridgeEnamel);
      stove.position.set(1.88, 0.44, -2.42);
      stove.castShadow = true;
      stove.receiveShadow = true;
      this.scene.add(stove);
      this._addCollider(1.5, 2.26, -2.78, -2.06);

      // Oven door window + chrome oven handle + 4 rotary gas knobs
      const ovenGlass = new THREE.Mesh(makeRoundedBoxGeo(0.5, 0.34, 0.03, 0.015, 2), this.mats.plasticDark);
      ovenGlass.position.set(1.88, 0.44, -2.08);
      this.scene.add(ovenGlass);
      const ovenBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.48, 14), this.mats.chrome);
      ovenBar.rotation.z = Math.PI / 2;
      ovenBar.position.set(1.88, 0.66, -2.04);
      this.scene.add(ovenBar);
      for (let k = 0; k < 4; k++) {
        const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.026, 16), this.mats.plasticDark);
        kn.rotation.x = Math.PI / 2;
        kn.position.set(1.64 + k * 0.16, 0.81, -2.07);
        this.scene.add(kn);
      }

      // Faint blue glowing gas burner ring under the pelmeni pot!
      const gasFlame = new THREE.Mesh(
        new THREE.TorusGeometry(0.088, 0.008, 8, 28),
        new THREE.MeshBasicMaterial({ color: new THREE.Color('#2888ff').multiplyScalar(2.4) })
      );
      gasFlame.rotation.x = Math.PI / 2;
      gasFlame.position.set(1.88, 0.895, -2.38);
      this.scene.add(gasFlame);

      // High-Poly Lathe-Turned Enameled Pelmeni Pot with curved handles & ajar lid
      const potPts = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.115, 0), new THREE.Vector2(0.145, 0.035),
        new THREE.Vector2(0.148, 0.165), new THREE.Vector2(0.158, 0.18), new THREE.Vector2(0.14, 0.182),
      ];
      const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 28), this.mats.enamelPot);
      pot.position.set(1.88, 0.895, -2.38);
      pot.castShadow = true;
      for (const side of [-1, 1]) {
        const ph = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 8, 16, Math.PI), this.mats.chrome);
        ph.position.set(side * 0.15, 0.135, 0);
        ph.rotation.z = side * -Math.PI / 2;
        pot.add(ph);
      }
      // Slightly tilted pot lid
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.018, 28), this.mats.enamelPot);
      lid.position.set(0.025, 0.19, 0.015);
      lid.rotation.z = -0.14;
      const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), this.mats.plasticDark);
      lidKnob.position.y = 0.022;
      lid.add(lidKnob);
      pot.add(lid);
      this.scene.add(pot);

      // Soft feathered radial-gradient sprite texture for organic steam & dust motes
      const puffCanvas = document.createElement('canvas');
      puffCanvas.width = 64;
      puffCanvas.height = 64;
      const pCtx = puffCanvas.getContext('2d');
      const pGrad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      pGrad.addColorStop(0.0, 'rgba(255,255,255,0.9)');
      pGrad.addColorStop(0.45, 'rgba(235,240,245,0.35)');
      pGrad.addColorStop(1.0, 'rgba(220,230,240,0.0)');
      pCtx.fillStyle = pGrad;
      pCtx.fillRect(0, 0, 64, 64);
      this.softSpriteTex = new THREE.CanvasTexture(puffCanvas);

      // Soft translucent rising steam wisps from pelmeni pot (Sprite — zero hard polygon edges!)
      for (let i = 0; i < 6; i++) {
        const sMat = new THREE.SpriteMaterial({
          map: this.softSpriteTex,
          color: 0xd8e0e4,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        });
        const puff = new THREE.Sprite(sMat);
        puff.position.set(1.88, 1.12 + i * 0.12, -2.38);
        puff.scale.setScalar(0.18);
        this.scene.add(puff);
        this.steamPuffs.push({ mesh: puff, phase: i / 6 });
      }

      // Kitchen counter/table with wooden cutting board
      const kCounter = new THREE.Mesh(makeRoundedBoxGeo(0.68, 0.84, 1.1, 0.018, 3), this.mats.woodDark);
      kCounter.position.set(2.98, 0.42, -0.68);
      kCounter.castShadow = true;
      kCounter.receiveShadow = true;
      this.scene.add(kCounter);
      this._addCollider(2.62, 3.35, -1.25, -0.1);
    }

    _buildEntrywayAndDoors() {
      // 1. Quilted Leatherette Front Door + Brass Peephole Cylinder + Curved Door Lever
      this.frontDoorPos = new THREE.Vector3(2.25, 1.2, 2.72);
      this.frontDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.04, 2.15, 0.1), this.mats.frontDoor);
      this.frontDoorMesh.position.set(2.25, 1.08, 2.74);
      this.frontDoorMesh.receiveShadow = true;
      this.scene.add(this.frontDoorMesh);

      const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.04, 20), this.mats.brass);
      peep.rotation.x = Math.PI / 2;
      peep.position.set(0, 0.46, -0.05);
      this.frontDoorMesh.add(peep);

      const lockPlate = new THREE.Mesh(makeRoundedBoxGeo(0.07, 0.22, 0.025, 0.008, 2), this.mats.brass);
      lockPlate.position.set(-0.38, -0.05, -0.055);
      this.frontDoorMesh.add(lockPlate);
      const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.13, 12), this.mats.brass);
      lever.rotation.z = Math.PI / 2;
      lever.position.set(-0.32, -0.08, -0.09);
      this.frontDoorMesh.add(lever);

      // 2. Soviet Wall Breaker / Light Switch Box beside archway
      this.switchPos = new THREE.Vector3(1.24, 1.38, 1.38);
      const swBox = new THREE.Mesh(makeRoundedBoxGeo(0.045, 0.16, 0.11, 0.008, 2), this.mats.fridgeEnamel);
      swBox.position.copy(this.switchPos);
      this.scene.add(swBox);
      this.switchPip = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x33dd55 })
      );
      this.switchPip.position.set(1.26, 1.43, 1.38);
      this.scene.add(this.switchPip);

      // 3. Panelled Wooden Bathroom Door (creaks ajar in Act II/III with staring eyes!)
      this.bathDoorPivot = new THREE.Group();
      this.bathDoorPivot.position.set(3.34, 1.05, 1.28);
      const bDoor = new THREE.Mesh(makeRoundedBoxGeo(0.075, 2.08, 0.78, 0.012, 3), this.mats.woodDark);
      bDoor.position.set(0, 0, 0.39);
      bDoor.castShadow = true;
      const bKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), this.mats.brass);
      bKnob.position.set(-0.06, -0.06, 0.66);
      this.bathDoorPivot.add(bDoor, bKnob);
      this.scene.add(this.bathDoorPivot);

      this.bathEyes = new THREE.Group();
      this.bathEyes.position.set(3.36, 1.58, 1.62);
      const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#dceeff').multiplyScalar(2.2) });
      const bEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), eyeMat);
      bEyeL.position.set(0, 0, -0.055);
      const bEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), eyeMat);
      bEyeR.position.set(0, 0, 0.055);
      this.bathEyes.add(bEyeL, bEyeR);
      this.bathEyes.visible = false;
      this.scene.add(this.bathEyes);
    }

    _buildLightingAndAtmosphere() {
      this.scene.background = new THREE.Color(0x030306);
      this.scene.fog = new THREE.FogExp2(0x040408, 0.055);

      this.ambientLight = new THREE.AmbientLight(0x2c2a26, 0.65);
      this.scene.add(this.ambientLight);

      // 1. High-Poly Hanging Soviet Ceiling Lampshade (LatheGeometry!) + Tungsten Filament Bulb
      const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 10), this.mats.rubberSeal);
      lampCord.position.set(-0.9, 2.58, 0.1);
      this.scene.add(lampCord);

      const shadePts = [
        new THREE.Vector2(0.04, 0.22), new THREE.Vector2(0.11, 0.18),
        new THREE.Vector2(0.21, 0.08), new THREE.Vector2(0.26, 0.0),
      ];
      this.lampShadeMesh = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 32), this.mats.lampShade);
      this.lampShadeMesh.position.set(-0.9, 2.26, 0.1);
      this.lampShadeMesh.castShadow = true;
      this.scene.add(this.lampShadeMesh);

      this.mainBulbMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 16, 14),
        new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe0aa').multiplyScalar(2.4) })
      );
      this.mainBulbMesh.position.set(-0.9, 2.34, 0.1);
      this.scene.add(this.mainBulbMesh);

      this.mainBulbLight = new THREE.PointLight(0xffcf88, 7.2, 11, 1.55);
      this.mainBulbLight.position.set(-0.9, 2.26, 0.1);
      this.mainBulbLight.castShadow = true;
      this.mainBulbLight.shadow.mapSize.set(1024, 1024);
      this.mainBulbLight.shadow.bias = -0.0006;
      this.mainBulbLight.shadow.normalBias = 0.025;
      this.scene.add(this.mainBulbLight);

      // 2. Kitchen Fluorescent Fixture
      const kTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.9, 14),
        new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8f5de').multiplyScalar(1.8) })
      );
      kTube.rotation.x = Math.PI / 2;
      kTube.position.set(2.2, 2.68, -1.0);
      this.kTubeMesh = kTube;
      this.scene.add(kTube);

      this.kitchenLight = new THREE.PointLight(0xd4f2d8, 4.4, 8.0, 1.65);
      this.kitchenLight.position.set(2.2, 2.52, -1.0);
      this.scene.add(this.kitchenLight);

      // 3. CRT Television Shadow-Casting Phosphor Glow (1024×1024!)
      this.tvLight = new THREE.PointLight(0x7ab8ff, 5.2, 10.0, 1.55);
      this.tvLight.position.set(-1.0, 1.24, -1.85);
      this.tvLight.castShadow = true;
      this.tvLight.shadow.mapSize.set(1024, 1024);
      this.tvLight.shadow.bias = -0.0006;
      this.tvLight.shadow.normalBias = 0.025;
      this.scene.add(this.tvLight);

      // 4. Minsk-15 Fridge Interior Light (1024×1024 shadows!)
      this.fridgeLight = new THREE.PointLight(0xfff1c4, 0, 8.0, 1.5);
      this.fridgeLight.position.set(2.74, 1.26, -1.95);
      this.fridgeLight.castShadow = true;
      this.fridgeLight.shadow.mapSize.set(1024, 1024);
      this.fridgeLight.shadow.bias = -0.0006;
      this.fridgeLight.shadow.normalBias = 0.02;
      this.scene.add(this.fridgeLight);

      // 5. Distant Amber Sodium Streetlamp + Soft Feathered Volumetric Window Light Shaft!
      this.streetLight = new THREE.PointLight(0xff8c28, 4.4, 13, 1.45);
      this.streetLight.position.set(-4.6, 2.1, -0.1);
      this.scene.add(this.streetLight);

      const shaftCanvas = document.createElement('canvas');
      shaftCanvas.width = 128;
      shaftCanvas.height = 128;
      const sCtx = shaftCanvas.getContext('2d');
      const sGrad = sCtx.createRadialGradient(24, 64, 4, 64, 64, 64);
      sGrad.addColorStop(0.0, 'rgba(255, 165, 70, 0.55)');
      sGrad.addColorStop(0.45, 'rgba(255, 140, 48, 0.18)');
      sGrad.addColorStop(1.0, 'rgba(255, 120, 30, 0.0)');
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 128, 128);
      const shaftTex = new THREE.CanvasTexture(shaftCanvas);

      const shaftMat = new THREE.MeshBasicMaterial({
        map: shaftTex,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.9), shaftMat);
      shaft.position.set(-2.15, 1.32, -0.1);
      shaft.rotation.z = -0.45;
      shaft.rotation.x = 0.22;
      this.scene.add(shaft);

      // Courtyard silhouette Soviet panel block outside the window
      const extBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 18, 22),
        new THREE.MeshBasicMaterial({ color: 0x050508 })
      );
      extBlock.position.set(-12, 4, 0);
      this.scene.add(extBlock);
      for (const [wz, wy] of [[-2.5, 2.8], [0.6, 1.2], [2.4, 3.6], [-0.8, -0.5]]) {
        const wPane = new THREE.Mesh(
          new THREE.PlaneGeometry(0.92, 1.24),
          new THREE.MeshBasicMaterial({ color: wz === 0.6 ? 0x6692bb : 0x9c7a3c })
        );
        wPane.rotation.y = Math.PI / 2;
        wPane.position.set(-11.45, wy, wz);
        this.scene.add(wPane);
      }

      // Floating soft circular dust motes drifting gently through the apartment!
      const dustCount = 95;
      const dPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dPos[i * 3] = -3.0 + Math.random() * 6.0;
        dPos[i * 3 + 1] = 0.3 + Math.random() * 2.2;
        dPos[i * 3 + 2] = -2.5 + Math.random() * 5.0;
      }
      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      this.dustPoints = new THREE.Points(
        dGeo,
        new THREE.PointsMaterial({
          size: 0.032,
          map: this.softSpriteTex,
          color: 0xe6d4b2,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.scene.add(this.dustPoints);
    }

    // HIGH-POLY SCULPTED ANATOMICAL STATIC STALKER (Capsules, ribcage, clawed hands, hollow skull!)
    _buildStalker() {
      this.stalker = new THREE.Group();
      const fleshVoid = new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.88, metalness: 0.08 });
      const shroudMat = new THREE.MeshStandardMaterial({ color: 0x030305, roughness: 0.96, side: THREE.DoubleSide });

      // Hunched gaunt torso & curved skeletal ribs
      const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.18, 10, 18), fleshVoid);
      pelvis.position.y = 0.98;
      const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.44, 12, 20), fleshVoid);
      chest.position.set(0, 1.44, 0.04);
      chest.rotation.x = 0.16;
      chest.castShadow = true;
      this.stalker.add(pelvis, chest);

      for (let r = 0; r < 4; r++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.17 - r * 0.012, 0.018, 8, 20), fleshVoid);
        rib.rotation.x = Math.PI / 2 + 0.15;
        rib.position.set(0, 1.55 - r * 0.085, 0.05);
        this.stalker.add(rib);
      }

      // Elongated spindly legs with knee joints
      for (const side of [-1, 1]) {
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.42, 8, 14), fleshVoid);
        thigh.position.set(side * 0.13, 0.72, 0);
        thigh.castShadow = true;
        const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.44, 8, 14), fleshVoid);
        shin.position.set(side * 0.14, 0.25, -0.02);
        shin.castShadow = true;
        this.stalker.add(thigh, shin);

        // Shoulders, bony elongated arms & splayed multi-fingered clawed hands!
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), fleshVoid);
        shoulder.position.set(side * 0.26, 1.66, 0.04);
        const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.44, 8, 14), fleshVoid);
        upperArm.position.set(side * 0.31, 1.4, 0.08);
        upperArm.rotation.z = side * 0.12;
        upperArm.rotation.x = -0.18;
        upperArm.castShadow = true;
        const foreArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.48, 8, 14), fleshVoid);
        foreArm.position.set(side * 0.33, 0.96, 0.18);
        foreArm.rotation.x = -0.32;
        foreArm.castShadow = true;

        // 4 Long splayed skeletal fingers per hand
        for (let f = 0; f < 4; f++) {
          const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.14, 6, 8), fleshVoid);
          finger.position.set(side * (0.31 + (f - 1.5) * 0.022), 0.66, 0.25 + (f % 2) * 0.02);
          finger.rotation.x = -0.45;
          this.stalker.add(finger);
        }
        this.stalker.add(shoulder, upperArm, foreArm);
      }

      // Elongated curved neck & smooth eerie ovoid skull with hollow sockets and pinprick glowing eyes!
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 8, 14), fleshVoid);
      neck.position.set(0, 1.78, 0.09);
      neck.rotation.x = 0.28;
      this.stalker.add(neck);

      const head = new THREE.Group();
      head.position.set(0, 1.98, 0.14);
      head.rotation.z = 0.2;
      const skullGeo = new THREE.SphereGeometry(0.155, 24, 18);
      skullGeo.scale(0.86, 1.24, 0.94);
      const skull = new THREE.Mesh(skullGeo, fleshVoid);
      skull.castShadow = true;
      head.add(skull);

      const sEyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#eaf6ff').multiplyScalar(2.6) });
      for (const side of [-1, 1]) {
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), sEyeMat);
        pupil.position.set(side * 0.052, 0.02, 0.132);
        head.add(pupil);
      }
      const mouth = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.024, 0.08, 6, 10),
        new THREE.MeshBasicMaterial({ color: 0x9ab8d4 })
      );
      mouth.position.set(0, -0.09, 0.125);
      head.add(mouth);
      this.stalker.add(head);

      // Tattered draped back shroud
      for (const ox of [-0.14, 0, 0.14]) {
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.35, 4, 8), shroudMat);
        strip.position.set(ox, 1.05, -0.14);
        strip.rotation.x = 0.08;
        this.stalker.add(strip);
      }

      this.stalker.visible = false;
      this.stalker.userData = { head, active: false, stalking: false };
      this.scene.add(this.stalker);
    }

    // High-Poly Lathe-Turned Glossy Amber Glass Beer Bottle!
    _makeBeerBottleMesh() {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(this.bottleBodyGeo, this.mats.beerGlass);
      body.castShadow = true;
      const label = new THREE.Mesh(this.bottleLabelGeo, this.mats.beerLabel);
      label.position.y = 0.092;
      const foil = new THREE.Mesh(this.bottleNeckFoilGeo, this.mats.beerCap);
      foil.position.y = 0.242;
      const cap = new THREE.Mesh(this.bottleCapGeo, this.mats.beerCap);
      cap.position.y = 0.283;
      grp.add(body, label, foil, cap);
      return grp;
    }

    _populateBeers(count = 5) {
      for (const b of this.beerBottles) this.scene.remove(b.mesh);
      this.beerBottles.length = 0;

      const fx = 2.95, fz = -1.95;
      const slots = [
        [fx - 0.06, 1.148, fz - 0.19],
        [fx - 0.05, 1.148, fz + 0.01],
        [fx - 0.06, 1.148, fz + 0.21],
        [fx - 0.03, 0.668, fz - 0.16],
        [fx - 0.03, 0.668, fz + 0.07],
      ];
      for (let i = 0; i < Math.min(count, slots.length); i++) {
        const mesh = this._makeBeerBottleMesh();
        mesh.position.set(...slots[i]);
        mesh.rotation.y = i * 0.9;
        this.scene.add(mesh);
        this.beerBottles.push({ mesh, taken: false });
      }
    }

    getAvailableBeerCount() {
      return this.beerBottles.filter((b) => !b.taken).length;
    }

    takeBeerFromFridge() {
      const next = this.beerBottles.find((b) => !b.taken);
      if (!next) return false;
      next.taken = true;
      next.mesh.visible = false;
      return true;
    }

    mysteriouslyRestockFridge(count = 4) {
      this._populateBeers(count);
    }

    setLights(on) {
      this.lightsOn = on;
      this.mainBulbMesh.material.color.set(on ? new THREE.Color('#ffe0aa').multiplyScalar(2.4) : new THREE.Color('#1a1816'));
      this.kTubeMesh.material.color.set(on ? new THREE.Color('#d8f5de').multiplyScalar(1.8) : new THREE.Color('#181a18'));
      this.mats.lampShade.emissiveIntensity = on ? 0.45 : 0.0;
      this.switchPip.material.color.setHex(on ? 0x33dd55 : 0xff2218);
    }

    resolvePlayerCollision(pos, radius = 0.34) {
      pos.x = THREE.MathUtils.clamp(pos.x, -3.14 + radius, 3.34 - radius);
      pos.z = THREE.MathUtils.clamp(pos.z, -2.74 + radius, 2.72 - radius);

      for (const b of this.colliders) {
        if (
          pos.x + radius > b.minX &&
          pos.x - radius < b.maxX &&
          pos.z + radius > b.minZ &&
          pos.z - radius < b.maxZ
        ) {
          const pL = b.minX - (pos.x + radius);
          const pR = b.maxX - (pos.x - radius);
          const pB = b.minZ - (pos.z + radius);
          const pF = b.maxZ - (pos.z - radius);
          const dx = Math.abs(pL) < Math.abs(pR) ? pL : pR;
          const dz = Math.abs(pB) < Math.abs(pF) ? pB : pF;
          if (Math.abs(dx) < Math.abs(dz)) pos.x += dx;
          else pos.z += dz;
        }
      }
    }

    update(dt, time, horrorLevel = 0) {
      this.crt.update(dt, time, horrorLevel);

      // Animate Minsk-15 Fridge Door & balanced cold interior glow (preserves glossy brown amber bottle highlights!)
      const targetAngle = this.fridgeOpen ? -Math.PI * 0.58 : 0;
      this.fridgeAngle += (targetAngle - this.fridgeAngle) * Math.min(1, dt * 8.5);
      this.fridgeDoorPivot.rotation.y = this.fridgeAngle;
      const openRatio = Math.abs(this.fridgeAngle) / (Math.PI * 0.58);
      this.fridgeLight.intensity = openRatio * (3.6 + Math.sin(time * 24) * 0.18);

      // Animate Bathroom Door crack & peering eyes
      const targetBath = this.bathEyesVisible ? 0.32 : 0.0;
      this.bathDoorAngle += (targetBath - this.bathDoorAngle) * Math.min(1, dt * 4);
      this.bathDoorPivot.rotation.y = this.bathDoorAngle;
      this.bathEyes.visible = this.bathEyesVisible && this.bathDoorAngle > 0.14;

      // Front door knock vibration
      this.frontDoorMesh.position.z = this.doorRattleTimer > 0
        ? 2.74 + Math.sin(time * 60) * 0.018
        : 2.74;
      if (this.doorRattleTimer > 0) this.doorRattleTimer -= dt;

      // Overhead lighting
      let flickerMult = 1.0;
      if (this.lightFlicker > 0) {
        this.lightFlicker = Math.max(0, this.lightFlicker - dt);
        flickerMult = Math.random() > 0.45 ? 1.0 : 0.12;
      }
      if (this.lightsOn) {
        this.mainBulbLight.intensity = 7.4 * flickerMult;
        this.kitchenLight.intensity = (4.6 + Math.sin(time * 42) * 0.14) * flickerMult;
        this.ambientLight.intensity = 0.65 * flickerMult + 0.08;
      } else {
        this.mainBulbLight.intensity = 0;
        this.kitchenLight.intensity = 0;
        this.ambientLight.intensity = 0.07;
      }

      // CRT TV dynamic flicker light
      if (this.crt.mode === 'off') {
        this.tvLight.intensity = 0;
      } else {
        const tvCol = this.crt.mode === 'red_alert' ? 0xff262e : this.crt.mode === 'camera' ? 0x66d482 : 0x7cb8ff;
        this.tvLight.color.setHex(tvCol);
        this.tvLight.intensity = 5.2 + Math.sin(time * 19) * 0.45 + (Math.random() - 0.5) * 0.55;
      }

      // Rising soft steam wisps above the pelmeni pot
      for (const sp of this.steamPuffs) {
        const t = (time * 0.38 + sp.phase) % 1;
        sp.mesh.position.set(1.88 + Math.sin(time * 1.5 + sp.phase * 6) * 0.04, 1.12 + t * 0.65, -2.38);
        const s = 0.14 + t * 0.24;
        sp.mesh.scale.setScalar(s);
        sp.mesh.material.opacity = Math.sin(t * Math.PI) * 0.18;
      }

      // Slow drifting dust motes
      const dArr = this.dustPoints.geometry.attributes.position.array;
      for (let i = 0; i < dArr.length; i += 3) {
        dArr[i + 1] += Math.sin(time * 0.6 + i) * 0.02 * dt;
        dArr[i] += Math.cos(time * 0.4 + i) * 0.015 * dt;
      }
      this.dustPoints.geometry.attributes.position.needsUpdate = true;

      if (this.stalker.visible) {
        this.stalker.userData.head.rotation.z = 0.2 + Math.sin(time * 9) * 0.09;
      }
    }
  }

  window.ODNUSHKA_APARTMENT = { SkufApartment };
})();
