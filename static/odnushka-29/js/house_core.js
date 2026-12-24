// ODNUSHKA // MIDWEST 1924 — 3-Floor Old Midwest House Core, Materials & Stair Physics
// Floors: Basement (y = -3.1), Ground Floor (y = 0.0), Attic (y = +3.05)

(function () {
  'use strict';

  const BASEMENT_Y = -3.1;
  const GROUND_Y = 0.0;
  const ATTIC_Y = 3.05;

  function makeRoundedBoxGeo(w, h, d, radius = 0.035, bevelSegs = 4) {
    const r = Math.min(radius, w * 0.4, h * 0.4);
    const hw = w * 0.5 - r, hh = h * 0.5 - r;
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
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, d - r * 2),
      bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.85,
      bevelSegments: bevelSegs, curveSegments: 8,
    });
    geo.center();
    return geo;
  }

  function makeCurvedCRTGeo(w, h, bulge = 0.036) {
    const geo = new THREE.PlaneGeometry(w, h, 18, 14);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (w * 0.5), ny = pos.getY(i) / (h * 0.5);
      pos.setZ(i, Math.max(0, 1 - (nx * nx * 0.65 + ny * ny * 0.65)) * bulge);
    }
    geo.computeVertexNormals();
    return geo;
  }

  class MidwestHouse {
    constructor(scene, maxAniso) {
      this.scene = scene;
      this.colliders = { basement: [], ground: [], attic: [] };
      const T = window.ODNUSHKA_TEXTURES;

      this.mats = {
        parlorWall: T.createMidwestParlorWallMaterial(maxAniso, 3.5, 1.0),
        carpet: T.createLandlordCarpetMaterial(maxAniso, 6, 6),
        oakFloor: T.createOakFloorMaterial(maxAniso, 4, 4),
        kitchenFloor: T.createKitchenCheckeredMaterial(maxAniso, 3.5, 4),
        basementFloor: T.createBasementFloorMaterial(maxAniso, 3, 3),
        cinderblock: T.createCinderblockMaterial(maxAniso, 4, 2),
        atticTimber: T.createAtticTimberMaterial(maxAniso, 3, 3),
        rushnyk: T.createRushnykMaterial(maxAniso),
        boxKharkiv: T.createMovingBoxMaterial(maxAniso, 'KHARKIV 2022'),
        boxBooks: T.createMovingBoxMaterial(maxAniso, 'BOOKS / КНИГИ'),
        boxWinter: T.createMovingBoxMaterial(maxAniso, 'WINTER COATS'),
        fridgeDoor: T.createWhirlpoolFridgeMaterial(maxAniso),
        woodDark: T.createDarkOakMaterial(maxAniso),
        brick: T.createBrickMaterial(maxAniso),
        clapboard: T.createClapboardSidingMaterial(maxAniso, 3, 2),
        porchPlank: T.createPorchPlankMaterial(maxAniso, 4, 2),
        snowGround: T.createSnowGroundMaterial(maxAniso, 16, 16),
        riverWater: T.createMoonlitRiverMaterial(),
        crateredMoon: T.createCrateredMoonMaterial(maxAniso),
        pineBark: T.createPineBarkMaterial(maxAniso, 1, 2.5),
        vintageRug: T.createVintageRugMaterial(maxAniso),
        kharkivPhoto: T.createKharkivPhotoMaterial(maxAniso),
        monsterShroud: T.createMonsterShroudMaterial(maxAniso, 2, 3),
        porchTrim: new THREE.MeshStandardMaterial({ color: 0xb2b8be, roughness: 0.72 }),

        plasterCeil: new THREE.MeshStandardMaterial({ color: 0x5c6066, roughness: 0.96 }),
        creamCabinet: new THREE.MeshStandardMaterial({ color: 0x7a7465, roughness: 0.55 }),
        sofaFabric: T.createSofaFabricMaterial(maxAniso, 3, 2),
        pillowFabric: new THREE.MeshStandardMaterial({ color: 0x5c3626, roughness: 0.94 }),
        fridgeEnamel: new THREE.MeshPhysicalMaterial({ color: 0xbcb39a, roughness: 0.28, clearcoat: 0.65 }),
        fridgeInside: new THREE.MeshStandardMaterial({ color: 0x9aa8a6, roughness: 0.35 }),
        chrome: new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.2, metalness: 0.92 }),
        brass: new THREE.MeshStandardMaterial({ color: 0xa6823c, roughness: 0.32, metalness: 0.85 }),
        darkMetal: new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.48, metalness: 0.72 }),
        rustMetal: new THREE.MeshStandardMaterial({ color: 0x36241c, roughness: 0.84, metalness: 0.45 }),
        plasticDark: new THREE.MeshStandardMaterial({ color: 0x151518, roughness: 0.48 }),
        rubberSeal: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.9 }),
        frostIce: new THREE.MeshPhysicalMaterial({ color: 0xdcebf5, roughness: 0.35 }),
        beerGlass: new THREE.MeshPhysicalMaterial({ color: 0x592b08, roughness: 0.1, clearcoat: 1.0, reflectivity: 0.95 }),
        beerLabel: new THREE.MeshStandardMaterial({ color: 0xd8a846, roughness: 0.55 }),
        beerCap: new THREE.MeshStandardMaterial({ color: 0xe3b444, roughness: 0.24, metalness: 0.88 }),
        blueYellowA: new THREE.MeshStandardMaterial({ color: 0x1e5cb3, roughness: 0.75 }),
        blueYellowB: new THREE.MeshStandardMaterial({ color: 0xdcb424, roughness: 0.75 }),
        curtain: new THREE.MeshStandardMaterial({ color: 0xb4ac94, roughness: 0.9, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
        lampShade: new THREE.MeshStandardMaterial({ color: 0xb89a64, roughness: 0.85, emissive: new THREE.Color('#6b461a'), emissiveIntensity: 0.45, side: THREE.DoubleSide }),
        frostGlass: new THREE.MeshPhysicalMaterial({ color: 0xa4c0dc, roughness: 0.55, metalness: 0.0, transparent: true, opacity: 0.22, side: THREE.DoubleSide }),
      };

      this.crt = new T.LiveCRTScreen();
      this.fridgeOpen = false;
      this.fridgeAngle = 0;
      this.frontDoorOpen = false;
      this.frontDoorAngle = 0;
      this.lightsOn = true;
      this.radioActive = false;
      this.porchShadowVisible = false;
      this.doorRattleTimer = 0;
      this.beerBottles = [];
      this.snowFlakes = null;

      this._initSharedGeos();
      if (window.ODNUSHKA_BUILD_WORLD) {
        window.ODNUSHKA_BUILD_WORLD.buildPorchAndExterior(this, makeRoundedBoxGeo);
        window.ODNUSHKA_BUILD_WORLD.buildWoodsMoonAndRiver(this);
      }
      if (window.ODNUSHKA_BUILD_GROUND) window.ODNUSHKA_BUILD_GROUND(this, makeRoundedBoxGeo, makeCurvedCRTGeo);
      if (window.ODNUSHKA_BUILD_CELLAR_ATTIC) window.ODNUSHKA_BUILD_CELLAR_ATTIC(this, makeRoundedBoxGeo);
      if (window.ODNUSHKA_BUILD_CHURCH_CEMETERY) window.ODNUSHKA_BUILD_CHURCH_CEMETERY(this, makeRoundedBoxGeo);
      if (window.ODNUSHKA_BUILD_PUZZLE_PROPS) window.ODNUSHKA_BUILD_PUZZLE_PROPS(this, makeRoundedBoxGeo);
      this._populateBeers(5);
    }

    _initSharedGeos() {
      const pts = [
        new THREE.Vector2(0, 0.008), new THREE.Vector2(0.032, 0), new THREE.Vector2(0.039, 0.012),
        new THREE.Vector2(0.04, 0.135), new THREE.Vector2(0.037, 0.16), new THREE.Vector2(0.025, 0.195),
        new THREE.Vector2(0.017, 0.225), new THREE.Vector2(0.0155, 0.265), new THREE.Vector2(0.0185, 0.272),
        new THREE.Vector2(0.0155, 0.28), new THREE.Vector2(0.011, 0.28),
      ];
      this.bottleBodyGeo = new THREE.LatheGeometry(pts, 28);
      this.bottleLabelGeo = new THREE.CylinderGeometry(0.0408, 0.0408, 0.072, 28, 1, true);
      this.bottleCapGeo = new THREE.CylinderGeometry(0.0185, 0.0195, 0.014, 24);
    }

    addCol(level, minX, maxX, minZ, maxZ) {
      this.colliders[level].push({ minX, maxX, minZ, maxZ });
    }

    addBox(cx, cy, cz, w, h, d, mat, { level = null, cast = true, recv = true } = {}) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(cx, cy, cz);
      m.castShadow = cast;
      m.receiveShadow = recv;
      this.scene.add(m);
      if (level) this.addCol(level, cx - w * 0.5, cx + w * 0.5, cz - d * 0.5, cz + d * 0.5);
      return m;
    }

    makeBeerBottleMesh() {
      const grp = new THREE.Group();
      const b = new THREE.Mesh(this.bottleBodyGeo, this.mats.beerGlass);
      b.castShadow = true;
      const lbl = new THREE.Mesh(this.bottleLabelGeo, this.mats.beerLabel);
      lbl.position.y = 0.092;
      const cap = new THREE.Mesh(this.bottleCapGeo, this.mats.beerCap);
      cap.position.y = 0.283;
      grp.add(b, lbl, cap);
      return grp;
    }

    _populateBeers(count = 5) {
      for (const b of this.beerBottles) this.scene.remove(b.mesh);
      this.beerBottles.length = 0;
      const fx = 4.78, fz = -2.55;
      const slots = [
        [fx - 0.06, 1.15, fz - 0.19], [fx - 0.05, 1.15, fz + 0.01], [fx - 0.06, 1.15, fz + 0.2],
        [fx - 0.03, 0.67, fz - 0.16], [fx - 0.03, 0.67, fz + 0.08],
      ];
      for (let i = 0; i < Math.min(count, slots.length); i++) {
        const mesh = this.makeBeerBottleMesh();
        mesh.position.set(...slots[i]);
        mesh.rotation.y = i * 0.85;
        this.scene.add(mesh);
        this.beerBottles.push({ mesh, taken: false });
      }
    }

    getAvailableBeerCount() { return this.beerBottles.filter((b) => !b.taken).length; }
    takeBeerFromFridge() {
      const n = this.beerBottles.find((b) => !b.taken);
      if (!n) return false;
      n.taken = true; n.mesh.visible = false; return true;
    }
    mysteriouslyRestockFridge(count = 4) { this._populateBeers(count); }

    getFloorZone(pos) {
      if (pos.y < -1.45) return 'basement';
      if (pos.y > 1.45) return 'attic';
      return 'ground';
    }

    // Rock-solid 3-Floor + Walkable Porch + Snowy Yard + River Dock + Orthodox Cemetery + 1909 Timber Church Physics!
    resolvePlayerMovement(pos, radius = 0.32, flags = null) {
      const levelGuess = this.getFloorZone(pos);
      if (levelGuess === 'ground' && (pos.z > 6.32 || pos.x > 7.8)) {
        // Walkable Snowy Front Yard, River Dock, Orthodox Cemetery (x:9.6..22.4, z:6.6..17.6), and 1909 Church (x:11.5..20.5, z:-4.5..5.5)!
        const inEastGrounds = pos.x > 7.8;
        const onDock = pos.x >= -2.55 && pos.x <= -1.05 && pos.z > 10.3;
        const inChurch = pos.x >= 11.4 && pos.x <= 20.6 && pos.z <= 5.55 && pos.z >= -4.6;
        const onChurchSteps = pos.x >= 14.5 && pos.x <= 17.5 && pos.z > 5.5 && pos.z <= 6.5;

        const maxYardZ = inEastGrounds ? 17.5 - radius : (onDock ? 12.75 : 11.15);
        const minYardZ = inEastGrounds ? (pos.x >= 11.2 && pos.x <= 20.8 ? -4.4 + radius : 6.5) : 6.2;
        pos.x = THREE.MathUtils.clamp(pos.x, -9.4, 22.3 - radius);
        pos.z = THREE.MathUtils.clamp(pos.z, minYardZ, maxYardZ);

        // Smooth Front Porch Steps ramp (x in [-1.08, 1.08], z: 6.26 -> 7.55)
        if (!inEastGrounds && pos.z <= 7.55) {
          pos.x = THREE.MathUtils.clamp(pos.x, -1.02 + radius, 1.02 - radius);
          const t = THREE.MathUtils.clamp((pos.z - 6.26) / (7.55 - 6.26), 0, 1);
          pos.y = -0.02 + t * (-0.68 - -0.02);
          return { level: 'ground', surface: 'oak', onStairs: true };
        }
        // Smooth Church Entry Steps ramp (z: 6.5 -> 5.5, y: -0.68 -> -0.50)
        if (onChurchSteps) {
          const t = THREE.MathUtils.clamp((6.5 - pos.z) / 1.0, 0, 1);
          pos.y = -0.68 + t * (-0.50 - -0.68);
        } else {
          pos.y = inChurch ? -0.50 : onDock ? -0.64 : -0.68;
        }

        // Solid outdoor colliders (Shed, Mailbox, Cemetery Fences/Crosses/Crypt, Church Walls & Pews)
        for (const b of this.colliders.ground) {
          if (b.maxX < 7.6 && b.minZ < 6.4) continue;
          if (pos.x + radius > b.minX && pos.x - radius < b.maxX && pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
            const pL = b.minX - (pos.x + radius), pR = b.maxX - (pos.x - radius);
            const pB = b.minZ - (pos.z + radius), pF = b.maxZ - (pos.z - radius);
            const dx = Math.abs(pL) < Math.abs(pR) ? pL : pR;
            const dz = Math.abs(pB) < Math.abs(pF) ? pB : pF;
            if (Math.abs(dx) < Math.abs(dz)) pos.x += dx; else pos.z += dz;
          }
        }
        // Closed Yard Shed door blocker until padlock 7408 is unlocked
        if (!flags || !flags.shedUnlocked) {
          if (pos.x + radius > -8.9 && pos.x - radius < -6.5 && pos.z + radius > 7.5 && pos.z - radius < 9.9) {
            pos.x = -6.5 + radius;
          }
        }
        // Closed Cemetery Iron Gate (x = 9.6, z in [7.8, 10.6]) until opened with [E]
        if (this.church && !this.church.gateOpen) {
          if (pos.x + radius > 9.48 && pos.x - radius < 9.74 && pos.z + radius > 7.8 && pos.z - radius < 10.6) {
            pos.x = pos.x < 9.6 ? 9.48 - radius : 9.74 + radius;
          }
        }
        // Closed 1909 Church Double Doors (x in [14.6, 17.4], z = 5.5) until opened with [E]
        if (this.church && !this.church.doorsOpen) {
          if (pos.x + radius > 14.6 && pos.x - radius < 17.4 && pos.z + radius > 5.38 && pos.z - radius < 5.66) {
            pos.z = pos.z < 5.52 ? 5.38 - radius : 5.66 + radius;
          }
        }
        return { level: 'ground', surface: (inChurch || onChurchSteps || onDock) ? 'oak' : 'snow', onStairs: false };
      }

      const onPorch = levelGuess === 'ground' && pos.z > 3.98;
      const maxX = onPorch ? 4.92 - radius : 5.12 - radius;
      const inStepsLane = Math.abs(pos.x) <= 0.72;
      const maxZ = levelGuess === 'ground' ? (inStepsLane ? 7.6 : 6.26 - radius) : 3.92 - radius;
      pos.x = THREE.MathUtils.clamp(pos.x, -maxX, maxX);
      pos.z = THREE.MathUtils.clamp(pos.z, -4.34 + radius, maxZ);

      // Gate Attic & Basement stairs on Ground Floor until unlocked by puzzles!
      const atticOpen = !flags || flags.atticUnlocked;
      const cellarOpen = !flags || flags.cellarUnlocked;
      if (levelGuess === 'ground' && pos.z > 0.0 && pos.z < 0.72) {
        if (!atticOpen && pos.x >= -1.28 && pos.x <= 0.02 && pos.z - radius < 0.36) pos.z = 0.36 + radius;
        if (!cellarOpen && pos.x >= 0.08 && pos.x <= 1.32 && pos.z - radius < 0.36) pos.z = 0.36 + radius;
      }

      // Smooth transitions on Attic Stairs (West slot: x in [-1.25, -0.04], z in [-2.4, 0.3])
      const inAtticStairs = atticOpen && pos.x >= -1.25 && pos.x <= -0.04 && pos.z >= -2.44 && pos.z <= 0.34 && pos.y > -0.6;
      // Smooth transitions on Basement Stairs (East slot: x in [0.14, 1.28], z in [-2.4, 0.3])
      const inBasementStairs = cellarOpen && pos.x >= 0.14 && pos.x <= 1.28 && pos.z >= -2.44 && pos.z <= 0.34 && pos.y < 0.6;

      if (inAtticStairs) {
        const t = THREE.MathUtils.clamp((0.3 - pos.z) / (0.3 - -2.4), 0, 1);
        pos.y = GROUND_Y + t * (ATTIC_Y - GROUND_Y);
        pos.x = THREE.MathUtils.clamp(pos.x, -1.2 + radius, -0.04 - radius);
        return { level: t > 0.5 ? 'attic' : 'ground', surface: 'oak', onStairs: true };
      }
      if (inBasementStairs) {
        const t = THREE.MathUtils.clamp((0.3 - pos.z) / (0.3 - -2.4), 0, 1);
        pos.y = GROUND_Y + t * (BASEMENT_Y - GROUND_Y);
        pos.x = THREE.MathUtils.clamp(pos.x, 0.14 + radius, 1.24 - radius);
        return { level: t > 0.5 ? 'basement' : 'ground', surface: 'oak', onStairs: true };
      }

      const level = this.getFloorZone(pos);
      pos.y = level === 'basement' ? BASEMENT_Y : level === 'attic' ? ATTIC_Y : (pos.z > 4.02 ? -0.02 : GROUND_Y);
      if (level === 'attic') pos.x = THREE.MathUtils.clamp(pos.x, -4.35, 4.35);

      const cols = this.colliders[level];
      for (let i = 0; i < cols.length; i++) {
        const b = cols[i];
        if (pos.x + radius > b.minX && pos.x - radius < b.maxX && pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
          const pL = b.minX - (pos.x + radius), pR = b.maxX - (pos.x - radius);
          const pB = b.minZ - (pos.z + radius), pF = b.maxZ - (pos.z - radius);
          const dx = Math.abs(pL) < Math.abs(pR) ? pL : pR;
          const dz = Math.abs(pB) < Math.abs(pF) ? pB : pF;
          if (Math.abs(dx) < Math.abs(dz)) pos.x += dx; else pos.z += dz;
        }
      }
      // Solid Front Storm Door blocker when closed (walk right out onto porch when opened!)
      if (level === 'ground' && !this.frontDoorOpen) {
        if (pos.x + radius > -0.68 && pos.x - radius < 0.68 && pos.z + radius > 3.92 && pos.z - radius < 4.16) {
          pos.z = pos.z < 4.04 ? 3.92 - radius : 4.16 + radius;
        }
      }

      const surface = level === 'basement' ? 'concrete'
        : level === 'attic' ? 'attic'
        : pos.z > 4.0 ? 'oak'
        : (pos.x > 1.3 && pos.z < 0.2) ? 'vinyl' : 'carpet';
      return { level, surface, onStairs: false };
    }
  }

  window.ODNUSHKA_HOUSE = { MidwestHouse, BASEMENT_Y, GROUND_Y, ATTIC_Y };
})();
