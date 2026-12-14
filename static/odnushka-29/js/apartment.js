// ODNUSHKA // 29m² — Detailed 3D Post-Soviet Apartment, Minsk-15 Fridge, Live CRT TV,
// Beer Bottles, Breaker Switch, Creaking Bathroom Door, and The Static Stalker

(function () {
  'use strict';

  class SkufApartment {
    constructor(scene, maxAniso) {
      this.scene = scene;
      this.colliders = []; // Horizontal AABBs { minX, maxX, minZ, maxZ }
      this.interactables = [];

      const T = window.ODNUSHKA_TEXTURES;
      this.mats = {
        wallpaper: T.createSovietWallpaperMaterial(maxAniso, 4, 1.5),
        carpet: T.createWallCarpetMaterial(maxAniso),
        parquet: T.createParquetFloorMaterial(maxAniso, 3, 3),
        tile: T.createKitchenTileMaterial(maxAniso, 2, 2),
        linoleum: T.createLinoleumMaterial(maxAniso, 2, 3),
        fridgeDoor: T.createMinskFridgeMaterial(maxAniso),
        frontDoor: T.createFrontDoorMaterial(maxAniso),
        pcScreen: T.createPCMonitorMaterial(),
        ceiling: new THREE.MeshStandardMaterial({ color: 0x26241f, roughness: 0.96 }),
        woodDark: new THREE.MeshStandardMaterial({ color: 0x1e110a, roughness: 0.55, metalness: 0.08 }),
        sofaFabric: new THREE.MeshStandardMaterial({ color: 0x38261d, roughness: 0.95 }),
        fridgeWhite: new THREE.MeshStandardMaterial({ color: 0x9b9a8e, roughness: 0.45, metalness: 0.15 }),
        fridgeInside: new THREE.MeshStandardMaterial({ color: 0x8e9a98, roughness: 0.4 }),
        darkMetal: new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.55, metalness: 0.6 }),
        beerGlass: new THREE.MeshStandardMaterial({ color: 0x3b1f08, roughness: 0.18, metalness: 0.12 }),
        beerLabel: new THREE.MeshStandardMaterial({ color: 0xc29338, roughness: 0.6 }),
        beerCap: new THREE.MeshStandardMaterial({ color: 0xd9a738, roughness: 0.3, metalness: 0.8 }),
        plasticDark: new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.65 }),
      };

      this.crt = new T.LiveCRTScreen();

      // Dynamic state
      this.fridgeOpen = false;
      this.fridgeAngle = 0;
      this.lightsOn = true;
      this.lightFlicker = 0;
      this.bathDoorAngle = 0;
      this.bathEyesVisible = false;
      this.doorRattleTimer = 0;
      this.beerBottles = [];

      this._buildStructure();
      this._buildMainRoomFurniture();
      this._buildKitchenAndFridge();
      this._buildEntrywayAndDoors();
      this._buildLightingAndOutside();
      this._buildStalker();
      this._populateBeers(5);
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
      if (collide) {
        this._addCollider(cx - w * 0.5, cx + w * 0.5, cz - d * 0.5, cz + d * 0.5);
      }
      return m;
    }

    _buildStructure() {
      const H = 2.75;
      // Floors: Parquet in Main Room (x: -3.2..1.15), Linoleum in Kitchen/Hallway (x: 1.15..3.4)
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

      // Ceiling
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5.6), this.mats.ceiling);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(0.1, H, 0);
      ceil.receiveShadow = true;
      this.scene.add(ceil);

      // Outer Walls
      // North wall (Main room wallpaper + Kitchen tile)
      this._addBox(-1.025, H / 2, -2.85, 4.35, H, 0.14, this.mats.wallpaper, { castShadow: false });
      this._addBox(2.275, H / 2, -2.85, 2.25, H, 0.14, this.mats.tile, { castShadow: false });

      // South wall
      this._addBox(-1.025, H / 2, 2.85, 4.35, H, 0.14, this.mats.wallpaper, { castShadow: false });
      this._addBox(2.275, H / 2, 2.85, 2.25, H, 0.14, this.mats.wallpaper, { castShadow: false });

      // East wall (Kitchen tile + Hallway wallpaper)
      this._addBox(3.45, H / 2, -1.0, 0.14, H, 3.6, this.mats.tile, { castShadow: false });
      this._addBox(3.45, H / 2, 1.8, 0.14, H, 2.0, this.mats.wallpaper, { castShadow: false });

      // West window wall (-3.25) with framed courtyard window opening
      this._addBox(-3.25, H / 2, -2.0, 0.16, H, 1.6, this.mats.wallpaper, { castShadow: false });
      this._addBox(-3.25, H / 2, 1.9, 0.16, H, 1.8, this.mats.wallpaper, { castShadow: false });
      this._addBox(-3.25, 0.48, -0.1, 0.16, 0.96, 2.2, this.mats.wallpaper, { castShadow: false });
      this._addBox(-3.25, 2.55, -0.1, 0.16, 0.4, 2.2, this.mats.wallpaper, { castShadow: false });
      // Wooden window mullions
      this._addBox(-3.2, 1.65, -0.1, 0.08, 1.4, 0.07, this.mats.woodDark);
      this._addBox(-3.2, 1.95, -0.1, 0.08, 0.07, 2.2, this.mats.woodDark);
      // Windowsill + Soviet cast-iron radiator
      this._addBox(-3.08, 0.96, -0.1, 0.28, 0.06, 2.25, this.mats.fridgeWhite);
      for (let rz = -0.75; rz <= 0.55; rz += 0.16) {
        this._addBox(-3.06, 0.44, rz, 0.14, 0.62, 0.07, this.mats.fridgeWhite);
      }

      // Interior Partition Wall at x = 1.15 with wide doorless archway (z in [-0.15, 1.15])
      // North segment: z in [-2.8, -0.15] -> length 2.65, center z = -1.475
      this._addBox(1.15, H / 2, -1.475, 0.16, H, 2.65, this.mats.wallpaper, { collide: true });
      // South segment: z in [1.15, 2.8] -> length 1.65, center z = 1.975
      this._addBox(1.15, H / 2, 1.975, 0.16, H, 1.65, this.mats.wallpaper, { collide: true });
      // Archway lintel above doorway (y: 2.15..2.75)
      this._addBox(1.15, 2.45, 0.5, 0.18, 0.6, 1.32, this.mats.wallpaper, { collide: false });
    }

    _buildMainRoomFurniture() {
      // 1. Soviet Lacquered Stenka Cabinet + CRT TV (North wall, facing +Z)
      this._addBox(-1.0, 0.42, -2.4, 1.65, 0.84, 0.66, this.mats.woodDark, { collide: true });

      // CRT Television ("Rubin") sitting on cabinet
      this.tvPos = new THREE.Vector3(-1.0, 1.16, -2.32);
      this._addBox(-1.0, 1.16, -2.38, 0.78, 0.62, 0.52, this.mats.plasticDark);
      // Glowing live CRT glass face
      this.crtMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.48), this.crt.material);
      this.crtMesh.position.set(-1.0, 1.18, -2.11);
      this.scene.add(this.crtMesh);
      // Rabbit-ear TV antennas
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.52, 5), this.mats.darkMetal);
      antL.position.set(-1.12, 1.66, -2.35);
      antL.rotation.z = 0.45;
      const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.52, 5), this.mats.darkMetal);
      antR.position.set(-0.88, 1.66, -2.35);
      antR.rotation.z = -0.45;
      this.scene.add(antL, antR);

      // 2. Sagging Fold-Out Sofa (Divan) on South wall facing the TV
      this._addBox(-1.0, 0.32, 2.25, 2.25, 0.44, 0.96, this.mats.sofaFabric, { collide: true });
      this._addBox(-1.0, 0.68, 2.66, 2.25, 0.56, 0.22, this.mats.sofaFabric);
      this._addBox(-2.08, 0.48, 2.25, 0.18, 0.42, 0.96, this.mats.woodDark);
      this._addBox(0.08, 0.48, 2.25, 0.18, 0.42, 0.96, this.mats.woodDark);

      // 3. THE LEGENDARY WALL CARPET (Ковёр) above the sofa!
      this.carpetMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.48), this.mats.carpet);
      this.carpetMesh.position.set(-1.0, 1.68, 2.76);
      this.carpetMesh.rotation.y = Math.PI;
      this.carpetMesh.receiveShadow = true;
      this.scene.add(this.carpetMesh);

      // 4. Skuf Computer Desk & Chair in NW corner
      this._addBox(-2.58, 0.74, -2.25, 1.15, 0.06, 0.72, this.mats.woodDark, { collide: true });
      this._addBox(-3.08, 0.37, -2.25, 0.08, 0.74, 0.66, this.mats.woodDark);
      this._addBox(-2.08, 0.37, -2.25, 0.08, 0.74, 0.66, this.mats.woodDark);
      // Monitor showing frozen Prokhorovka defeat
      this._addBox(-2.62, 1.02, -2.42, 0.54, 0.38, 0.06, this.mats.plasticDark);
      const pcFace = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.33), this.mats.pcScreen);
      pcFace.position.set(-2.62, 1.02, -2.385);
      this.scene.add(pcFace);
      // Desk chair
      this._addBox(-2.55, 0.46, -1.58, 0.52, 0.1, 0.52, this.mats.plasticDark, { collide: true });
      this._addBox(-2.55, 0.84, -1.36, 0.5, 0.68, 0.09, this.mats.plasticDark);
      // Empty mug & scattered empty bottle on desk
      this._addBox(-2.22, 0.82, -2.18, 0.09, 0.11, 0.09, this.mats.fridgeWhite);
    }

    _buildKitchenAndFridge() {
      // 1. ANCIENT MINSK-15 REFRIGERATOR (x = 2.9, z = -1.95, facing -X into kitchen)
      this.fridgePos = new THREE.Vector3(2.85, 0.9, -1.95);
      const fx = 2.95, fz = -1.95;

      // Hollow refrigerator cabinet shell (back, top, bottom, north & south side walls)
      this._addBox(fx + 0.32, 0.92, fz, 0.08, 1.84, 0.82, this.mats.fridgeInside); // Back wall
      this._addBox(fx, 1.8, fz, 0.72, 0.08, 0.82, this.mats.fridgeWhite);         // Top
      this._addBox(fx, 0.06, fz, 0.72, 0.12, 0.82, this.mats.fridgeWhite);        // Bottom
      this._addBox(fx, 0.92, fz - 0.38, 0.72, 1.84, 0.07, this.mats.fridgeWhite); // North side
      this._addBox(fx, 0.92, fz + 0.38, 0.72, 1.84, 0.07, this.mats.fridgeWhite); // South side
      this._addCollider(fx - 0.38, fx + 0.4, fz - 0.44, fz + 0.44);

      // Two interior wire racks for cold beers!
      this._addBox(fx + 0.02, 0.66, fz, 0.56, 0.025, 0.68, this.mats.darkMetal);
      this._addBox(fx + 0.02, 1.16, fz, 0.56, 0.025, 0.68, this.mats.darkMetal);

      // Animated Swinging Fridge Door hinged at north-west edge (fx - 0.36, fz - 0.39)
      this.fridgeDoorPivot = new THREE.Group();
      this.fridgeDoorPivot.position.set(fx - 0.36, 0.92, fz - 0.39);

      const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.82, 0.79), [
        this.mats.fridgeInside, // +X inner face
        this.mats.fridgeDoor,   // -X outer face ("МИНСК-15")
        this.mats.fridgeWhite,
        this.mats.fridgeWhite,
        this.mats.fridgeWhite,
        this.mats.fridgeWhite,
      ]);
      doorSlab.position.set(0, 0, 0.395);
      doorSlab.castShadow = true;
      doorSlab.receiveShadow = true;
      this.fridgeDoorPivot.add(doorSlab);

      // Heavy chrome Soviet pull-handle
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.04), this.mats.darkMetal);
      handle.position.set(-0.06, 0.24, 0.68);
      this.fridgeDoorPivot.add(handle);
      this.scene.add(this.fridgeDoorPivot);

      // Cursed creepy red-eyed jar hidden on bottom fridge shelf (revealed in Act II/III!)
      this.cursedJar = new THREE.Group();
      this.cursedJar.position.set(fx + 0.06, 0.24, fz + 0.14);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 10), this.mats.beerGlass);
      const jEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
      jEyeL.position.set(-0.07, 0.02, -0.024);
      const jEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
      jEyeR.position.set(-0.07, 0.02, 0.024);
      this.cursedJar.add(jar, jEyeL, jEyeR);
      this.cursedJar.visible = false;
      this.scene.add(this.cursedJar);

      // 2. Gas Stove & Boiling Pelmeni Pot on North Kitchen Wall
      this._addBox(1.88, 0.44, -2.42, 0.72, 0.88, 0.68, this.mats.fridgeWhite, { collide: true });
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.18, 12), this.mats.darkMetal);
      pot.position.set(1.88, 0.97, -2.42);
      this.scene.add(pot);

      // Tiny kitchen counter/table against East wall south of fridge
      this._addBox(2.98, 0.42, -0.68, 0.68, 0.84, 1.1, this.mats.woodDark, { collide: true });
    }

    _buildEntrywayAndDoors() {
      // 1. Quilted Leatherette Front Door (South Hallway Wall)
      this.frontDoorPos = new THREE.Vector3(2.25, 1.2, 2.72);
      this.frontDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.15, 0.1), this.mats.frontDoor);
      this.frontDoorMesh.position.set(2.25, 1.08, 2.74);
      this.frontDoorMesh.receiveShadow = true;
      this.scene.add(this.frontDoorMesh);

      // 2. Wall Light Switch / Circuit Breaker beside archway
      this.switchPos = new THREE.Vector3(1.24, 1.38, 1.38);
      this._addBox(1.24, 1.38, 1.38, 0.04, 0.16, 0.11, this.mats.fridgeWhite);
      // Glowing tiny neon indicator dot on switch so you can ALWAYS find it in a pitch-black blackout!
      this.switchPip = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.024, 0.024),
        new THREE.MeshBasicMaterial({ color: 0xff3b18 })
      );
      this.switchPip.position.set(1.24, 1.42, 1.38);
      this.scene.add(this.switchPip);

      // 3. Bathroom Door on East Hallway Wall (creaks ajar in Act II/III with staring eyes!)
      this.bathDoorPivot = new THREE.Group();
      this.bathDoorPivot.position.set(3.34, 1.05, 1.28);
      const bDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.08, 0.78), this.mats.woodDark);
      bDoor.position.set(0, 0, 0.39);
      bDoor.castShadow = true;
      this.bathDoorPivot.add(bDoor);
      this.scene.add(this.bathDoorPivot);

      // Eerie pair of pale eyes watching through the bathroom door crack!
      this.bathEyes = new THREE.Group();
      this.bathEyes.position.set(3.36, 1.58, 1.62);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xdceeff });
      const bEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
      bEyeL.position.set(0, 0, -0.055);
      const bEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
      bEyeR.position.set(0, 0, 0.055);
      this.bathEyes.add(bEyeL, bEyeR);
      this.bathEyes.visible = false;
      this.scene.add(this.bathEyes);
    }

    _buildLightingAndOutside() {
      this.scene.background = new THREE.Color(0x030305);
      this.scene.fog = new THREE.FogExp2(0x040407, 0.065);

      // Low dingy ambient baseline (drops almost to 0 during blackouts!)
      this.ambientLight = new THREE.AmbientLight(0x282622, 0.45);
      this.scene.add(this.ambientLight);

      // 1. Main Room Overhead Bulb (dim warm yellowish Soviet incandescent — flickers & pops out!)
      this.mainBulbLight = new THREE.PointLight(0xffcf88, 4.6, 10, 1.6);
      this.mainBulbLight.position.set(-0.9, 2.52, 0.1);
      this.mainBulbLight.castShadow = true;
      this.mainBulbLight.shadow.mapSize.set(512, 512);
      this.mainBulbLight.shadow.bias = -0.001;
      this.scene.add(this.mainBulbLight);

      this.mainBulbMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffdfaa })
      );
      this.mainBulbMesh.position.set(-0.9, 2.6, 0.1);
      this.scene.add(this.mainBulbMesh);

      // 2. Kitchen Fluorescent Overhead Light (cold greenish tint)
      this.kitchenLight = new THREE.PointLight(0xd4f2d8, 3.2, 7.5, 1.7);
      this.kitchenLight.position.set(2.2, 2.55, -1.0);
      this.scene.add(this.kitchenLight);

      // 3. CRT Television Flickering Blue-White Light (ALWAYS casts shadows across the dark room!)
      this.tvLight = new THREE.PointLight(0x7ab8ff, 4.8, 9.5, 1.6);
      this.tvLight.position.set(-1.0, 1.24, -1.85);
      this.tvLight.castShadow = true;
      this.tvLight.shadow.mapSize.set(512, 512);
      this.tvLight.shadow.bias = -0.001;
      this.scene.add(this.tvLight);

      // 4. Minsk-15 Fridge Interior Light (turns on ONLY when fridge door swings open!)
      this.fridgeLight = new THREE.PointLight(0xfff1c4, 0, 7.5, 1.5);
      this.fridgeLight.position.set(2.72, 1.28, -1.95);
      this.fridgeLight.castShadow = true;
      this.fridgeLight.shadow.mapSize.set(512, 512);
      this.fridgeLight.shadow.bias = -0.001;
      this.scene.add(this.fridgeLight);

      // 5. Distant Amber Sodium Streetlamp shining dimly through courtyard window
      this.streetLight = new THREE.PointLight(0xff8c28, 3.8, 12, 1.5);
      this.streetLight.position.set(-4.6, 2.1, -0.1);
      this.scene.add(this.streetLight);

      // Dark courtyard silhouette apartment block outside window with a few glowing late-night windows
      const extBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 18, 22),
        new THREE.MeshBasicMaterial({ color: 0x050508 })
      );
      extBlock.position.set(-12, 4, 0);
      this.scene.add(extBlock);
      const winPositions = [[-2.5, 2.8], [0.6, 1.2], [2.4, 3.6], [-0.8, -0.5]];
      for (const [wz, wy] of winPositions) {
        const wPane = new THREE.Mesh(
          new THREE.PlaneGeometry(0.9, 1.2),
          new THREE.MeshBasicMaterial({ color: wz === 0.6 ? 0x557799 : 0x8a6d38 })
        );
        wPane.rotation.y = Math.PI / 2;
        wPane.position.set(-11.45, wy, wz);
        this.scene.add(wPane);
      }
    }

    // Build The Static Stalker — tall hunched shadow entity with glowing CRT-static eyes!
    _buildStalker() {
      this.stalker = new THREE.Group();
      const voidMat = new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 0.98 });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.05, 0.24), voidMat);
      torso.position.y = 1.25;
      torso.castShadow = true;
      const legsL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.16), voidMat);
      legsL.position.set(-0.13, 0.47, 0);
      legsL.castShadow = true;
      const legsR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.16), voidMat);
      legsR.position.set(0.13, 0.47, 0);
      legsR.castShadow = true;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.12), voidMat);
      armL.position.set(-0.3, 1.12, 0.08);
      armL.rotation.z = 0.08;
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.12), voidMat);
      armR.position.set(0.3, 1.12, 0.08);
      armR.rotation.z = -0.08;

      // Uncannily tilted head with pale glowing staring eyes
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.26), voidMat);
      head.position.set(0, 1.98, 0.06);
      head.rotation.z = 0.18;
      const sEyeMat = new THREE.MeshBasicMaterial({ color: 0xe8f4ff });
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), sEyeMat);
      eL.position.set(-0.06, 0.02, 0.135);
      const eR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), sEyeMat);
      eR.position.set(0.06, 0.02, 0.135);
      // Tall gaping pale static mouth slit
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: 0x9ab4cc }));
      mouth.position.set(0, -0.09, 0.13);
      head.add(eL, eR, mouth);

      this.stalker.add(torso, legsL, legsR, armL, armR, head);
      this.stalker.visible = false;
      this.stalker.userData = { head, active: false, stalking: false, speed: 1.45 };
      this.scene.add(this.stalker);
    }

    _makeBeerBottleMesh() {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.18, 10), this.mats.beerGlass);
      body.position.y = 0.09;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.032, 0.09, 10), this.mats.beerGlass);
      neck.position.y = 0.22;
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0375, 0.0375, 0.075, 10), this.mats.beerLabel);
      label.position.y = 0.1;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.014, 10), this.mats.beerCap);
      cap.position.y = 0.27;
      grp.add(body, neck, label, cap);
      return grp;
    }

    _populateBeers(count = 5) {
      for (const b of this.beerBottles) this.scene.remove(b.mesh);
      this.beerBottles.length = 0;

      const fx = 2.95, fz = -1.95;
      const slots = [
        [fx - 0.04, 1.18, fz - 0.18],
        [fx - 0.04, 1.18, fz + 0.02],
        [fx - 0.04, 1.18, fz + 0.2],
        [fx - 0.02, 0.68, fz - 0.16],
        [fx - 0.02, 0.68, fz + 0.06],
      ];
      for (let i = 0; i < Math.min(count, slots.length); i++) {
        const mesh = this._makeBeerBottleMesh();
        mesh.position.set(...slots[i]);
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
      this.mainBulbMesh.material.color.setHex(on ? 0xffdfaa : 0x22201d);
      this.switchPip.material.color.setHex(on ? 0x33cc55 : 0xff2218);
    }

    resolvePlayerCollision(pos, radius = 0.34) {
      // Keep inside outer apartment bounds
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

      // Animate Minsk-15 Fridge door swing & harsh cold interior glow
      const targetAngle = this.fridgeOpen ? -Math.PI * 0.58 : 0;
      this.fridgeAngle += (targetAngle - this.fridgeAngle) * Math.min(1, dt * 8.5);
      this.fridgeDoorPivot.rotation.y = this.fridgeAngle;
      const openRatio = Math.abs(this.fridgeAngle) / (Math.PI * 0.58);
      this.fridgeLight.intensity = openRatio * (6.2 + Math.sin(time * 24) * 0.3);

      // Animate Bathroom door crack & peering eyes
      const targetBath = this.bathEyesVisible ? 0.32 : 0.0;
      this.bathDoorAngle += (targetBath - this.bathDoorAngle) * Math.min(1, dt * 4);
      this.bathDoorPivot.rotation.y = this.bathDoorAngle;
      this.bathEyes.visible = this.bathEyesVisible && this.bathDoorAngle > 0.14;

      // Front door violent knock vibration
      if (this.doorRattleTimer > 0) {
        this.doorRattleTimer -= dt;
        this.frontDoorMesh.position.z = 2.74 + Math.sin(time * 60) * 0.018;
      } else {
        this.frontDoorMesh.position.z = 2.74;
      }

      // Main & Kitchen Lighting with eerie horror flicker / blackout support
      let flickerMult = 1.0;
      if (this.lightFlicker > 0) {
        this.lightFlicker = Math.max(0, this.lightFlicker - dt);
        flickerMult = Math.random() > 0.45 ? 1.0 : 0.12;
      }
      if (this.lightsOn) {
        this.mainBulbLight.intensity = 7.4 * flickerMult;
        this.kitchenLight.intensity = (4.6 + Math.sin(time * 42) * 0.14) * flickerMult;
        this.ambientLight.intensity = 0.68 * flickerMult + 0.08;
      } else {
        this.mainBulbLight.intensity = 0;
        this.kitchenLight.intensity = 0;
        this.ambientLight.intensity = 0.06;
      }

      // CRT TV dynamic flicker light (red during red_alert, sickly green in camera mode, icy blue normally)
      if (this.crt.mode === 'off') {
        this.tvLight.intensity = 0;
      } else {
        const tvCol = this.crt.mode === 'red_alert' ? 0xff262e : this.crt.mode === 'camera' ? 0x62cc7e : 0x7cb8ff;
        this.tvLight.color.setHex(tvCol);
        this.tvLight.intensity = 4.6 + Math.sin(time * 19) * 0.45 + (Math.random() - 0.5) * 0.6;
      }

      // Subtle eerie head jitter on Static Stalker
      if (this.stalker.visible) {
        this.stalker.userData.head.rotation.z = 0.18 + Math.sin(time * 9) * 0.08;
      }
    }
  }

  window.ODNUSHKA_APARTMENT = { SkufApartment };
})();
