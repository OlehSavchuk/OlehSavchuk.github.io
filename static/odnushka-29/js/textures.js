// ODNUSHKA // MIDWEST 1924 — High-Resolution PBR Textures for an Old Midwest House
// (Oak wainscoting, faded parlor wallpaper, wet basement concrete, cinderblock, attic timber,
//  Ukrainian rushnyk, moving boxes, 1980s Whirlpool fridge, and Live Zenith CRT Broadcast)

(function () {
  'use strict';

  function makeCanvas(w, h = w) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function toTex(canvas, { rx = 1, ry = 1, isColor = true, aniso = 8 } = {}) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = aniso;
    if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function addGrime(ctx, w, h, seed, alpha = 0.14) {
    const rand = mulberry32(seed);
    for (let i = 0; i < w * 2.6; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 3.5;
      ctx.fillStyle = rand() > 0.5
        ? `rgba(0,0,0,${alpha * rand()})`
        : `rgba(75,62,44,${alpha * 0.5 * rand()})`;
      ctx.fillRect(x, y, s, s);
    }
  }

  // Nocturnal Midwest Old-House PMREM Environment Map (dark chilly night + TV blue + fireplace amber)
  function createDarkHouseEnvMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x040508);

    const addBounce = (color, pos, scale) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(scale[0], scale[1]),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color), side: THREE.DoubleSide })
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };
    addBounce('#5b94e8', [-4, 0.5, -5], [3.0, 2.2]); // Zenith CRT blue
    addBounce('#7098c2', [-6, 1.8, 2], [3.5, 4.0]);  // Cold Midwest moonlight through frost window
    addBounce('#d98434', [0, 5.5, 0], [2.0, 2.0]);   // Dim old house warm bulb
    addBounce('#c9e6d8', [6, 0.8, -3], [2.4, 3.2]);  // Whirlpool fridge glow
    addBounce('#1a120c', [0, -6, 0], [10, 10]);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  // "Landlord Special" Flat Roller-Painted Cool-Grey Walls over Old 1924 Plaster + Painted-Over Baseboard!
  function createMidwestParlorWallMaterial(aniso, rx = 3.5, ry = 1.0) {
    const size = 1024;
    const c = makeCanvas(size), b = makeCanvas(size);
    const ctx = c.getContext('2d'), bCtx = b.getContext('2d');
    const rand = mulberry32(119);

    // Flat matte "landlord grey" latex coat
    ctx.fillStyle = '#6c7076';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#7e7e7e';
    bCtx.fillRect(0, 0, size, size);

    // Subtle uneven paint-roller bands & bumpy painted-over plaster stipple
    for (let x = 0; x < size; x += 96) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(18,22,26,0.032)';
      ctx.fillRect(x, 0, 72, size);
    }
    for (let i = 0; i < 6500; i++) {
      const px = rand() * size, py = rand() * size, s = 1 + rand() * 3;
      const v = 106 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.16)`;
      ctx.fillRect(px, py, s, s);
      const bv = 112 + Math.floor(rand() * 34);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(px, py, s, s);
    }

    // Subtle painted-over plaster crack & ceiling shadow gradient
    ctx.strokeStyle = 'rgba(34,36,40,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(310, 40); ctx.lineTo(324, 210); ctx.lineTo(314, 390); ctx.stroke();
    const topStain = ctx.createLinearGradient(0, 0, 0, 150);
    topStain.addColorStop(0, 'rgba(18, 20, 24, 0.45)');
    topStain.addColorStop(1, 'rgba(18, 20, 24, 0)');
    ctx.fillStyle = topStain; ctx.fillRect(0, 0, size, 150);

    // Landlord-painted thick gloss-white/pale-grey baseboard at bottom (with painted-over trim seam!)
    const baseY = Math.floor(size * 0.91);
    ctx.fillStyle = '#8b8f94'; ctx.fillRect(0, baseY, size, size - baseY);
    ctx.fillStyle = '#4c5056'; ctx.fillRect(0, baseY - 4, size, 5);
    ctx.fillStyle = '#9ea2a8'; ctx.fillRect(0, baseY + 6, size, 8);
    bCtx.fillStyle = '#d8d8d8'; bCtx.fillRect(0, baseY, size, size - baseY);

    addGrime(ctx, size, size, 111, 0.08);
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.016,
      roughness: 0.91,
      metalness: 0.02,
    });
  }

  // "Landlord Special" Low-Pile Rental Apartment Carpet (Taupe-Grey Weave, Vacuum Lines & Worn Footpaths)
  function createLandlordCarpetMaterial(aniso, rx = 5, ry = 5) {
    const size = 512;
    const c = makeCanvas(size), b = makeCanvas(size);
    const ctx = c.getContext('2d'), bCtx = b.getContext('2d');
    const rand = mulberry32(227);

    ctx.fillStyle = '#625e57';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, size, size);

    // Subtle alternating vacuum stripes
    for (let x = 0; x < size; x += 128) {
      ctx.fillStyle = (x / 128) % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(x, 0, 128, size);
    }
    // Dense low-pile Berber carpet tuft fibers (speckled beige/grey/charcoal loops)
    for (let y = 0; y < size; y += 3) {
      for (let x = 0; x < size; x += 3) {
        const n = rand();
        const shade = n < 0.25 ? 74 : n < 0.72 ? 98 : 118;
        const warm = Math.floor((rand() - 0.35) * 10);
        ctx.fillStyle = `rgb(${shade + warm},${shade + warm - 2},${shade - 6})`;
        ctx.fillRect(x, y, 2, 2);
        const bv = 70 + Math.floor(rand() * 115);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x, y, 2, 2);
      }
    }
    // Subtle worn dark rental-carpet traffic smudges
    for (let i = 0; i < 18; i++) {
      const px = rand() * size, py = rand() * size, pr = 35 + rand() * 85;
      const g = ctx.createRadialGradient(px, py, 4, px, py, pr);
      g.addColorStop(0, 'rgba(30,28,24,0.16)'); g.addColorStop(1, 'rgba(30,28,24,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.022,
      roughness: 0.98,
      metalness: 0.0,
    });
  }

  // Old Creaking Midwest Dark Oak Plank Floorboards + Glossy/Worn Roughness Map
  function createOakFloorMaterial(aniso, rx = 4, ry = 4) {
    const size = 1024;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    const rCtx = r.getContext('2d');

    ctx.fillStyle = '#26170d';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#686868';
    rCtx.fillRect(0, 0, size, size);

    const rand = mulberry32(222);
    const plankW = 256, plankH = 44;
    for (let y = 0; y < size; y += plankH) {
      const off = Math.floor(rand() * 180);
      for (let x = -256; x < size + 256; x += plankW) {
        const s = 26 + Math.floor(rand() * 22);
        ctx.fillStyle = `rgb(${s + 18}, ${s + 4}, ${Math.max(6, s - 10)})`;
        ctx.fillRect(x + off + 2, y + 2, plankW - 4, plankH - 4);
        for (let g = 0; g < 6; g++) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(120,76,38,0.12)';
          ctx.fillRect(x + off + 3, y + 4 + rand() * (plankH - 8), plankW - 6, 1.5);
        }
        const rv = 48 + Math.floor(rand() * 92);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + off + 3, y + 3, plankW - 6, plankH - 6);

        ctx.strokeStyle = '#090503';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + off, y, plankW, plankH);
        bCtx.strokeStyle = '#181818';
        bCtx.lineWidth = 4;
        bCtx.strokeRect(x + off, y, plankW, plankH);
      }
    }
    addGrime(ctx, size, size, 223, 0.14);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.025,
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.85,
      metalness: 0.06,
    });
  }

  // Worn Midwest Country Kitchen Checkered Vinyl Floor
  function createKitchenCheckeredMaterial(aniso, rx = 3.5, ry = 4) {
    const size = 512;
    const c = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const rCtx = r.getContext('2d');
    const step = 64;
    const rand = mulberry32(333);

    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const light = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = light ? '#6d6858' : '#262b26';
        ctx.fillRect(x, y, step, step);
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, step, step);
        const rv = light ? 60 + Math.floor(rand() * 45) : 45 + Math.floor(rand() * 35);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
    addGrime(ctx, size, size, 334, 0.18);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.78,
      metalness: 0.06,
    });
  }

  // Damp Poured-Concrete Basement Floor with Glossy Dark Water Puddles!
  function createBasementFloorMaterial(aniso, rx = 3, ry = 3) {
    const size = 1024;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    const rCtx = r.getContext('2d');

    ctx.fillStyle = '#252628';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#7c7c7c';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#d8d8d8'; // Rough dry concrete
    rCtx.fillRect(0, 0, size, size);

    const rand = mulberry32(444);
    // Damp puddle blotches (darker albedo + super low roughness = glossy wet sheen under flashlight!)
    for (let i = 0; i < 16; i++) {
      const px = rand() * size, py = rand() * size, pr = 60 + rand() * 140;
      const g1 = ctx.createRadialGradient(px, py, 10, px, py, pr);
      g1.addColorStop(0, 'rgba(8, 10, 12, 0.58)');
      g1.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = g1;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();

      const g2 = rCtx.createRadialGradient(px, py, 8, px, py, pr * 0.85);
      g2.addColorStop(0, 'rgba(18, 18, 18, 0.95)'); // Mirror-wet puddle!
      g2.addColorStop(1, 'rgba(216, 216, 216, 0)');
      rCtx.fillStyle = g2;
      rCtx.beginPath(); rCtx.arc(px, py, pr * 0.85, 0, Math.PI * 2); rCtx.fill();
    }

    // Cracks in concrete slab
    ctx.strokeStyle = 'rgba(5,5,6,0.75)';
    ctx.lineWidth = 2.5;
    bCtx.strokeStyle = '#101010';
    bCtx.lineWidth = 4;
    for (let k = 0; k < 7; k++) {
      let cx = rand() * size, cy = rand() * size;
      ctx.beginPath(); bCtx.beginPath();
      ctx.moveTo(cx, cy); bCtx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rand() - 0.5) * 140;
        cy += (rand() - 0.5) * 140;
        ctx.lineTo(cx, cy); bCtx.lineTo(cx, cy);
      }
      ctx.stroke(); bCtx.stroke();
    }
    addGrime(ctx, size, size, 445, 0.2);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.035,
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.92,
      metalness: 0.08,
    });
  }

  // Damp Cinderblock Basement Foundation Walls
  function createCinderblockMaterial(aniso, rx = 4, ry = 2) {
    const size = 512;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#2d2f30';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#909090';
    bCtx.fillRect(0, 0, size, size);

    const rand = mulberry32(555);
    const bw = 128, bh = 64;
    for (let y = 0; y < size; y += bh) {
      const off = ((y / bh) % 2) * 64;
      for (let x = -64; x < size + 64; x += bw) {
        const v = 38 + Math.floor(rand() * 14);
        ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 3})`;
        ctx.fillRect(x + off + 3, y + 3, bw - 6, bh - 6);
        ctx.strokeStyle = '#121314';
        ctx.lineWidth = 4;
        ctx.strokeRect(x + off, y, bw, bh);
        bCtx.strokeStyle = '#181818';
        bCtx.lineWidth = 6;
        bCtx.strokeRect(x + off, y, bw, bh);
      }
    }
    // Mineral moisture streaks weeping down basement blocks
    for (let i = 0; i < 12; i++) {
      const mx = rand() * size;
      const g = ctx.createLinearGradient(mx, 0, mx, size * 0.7);
      g.addColorStop(0, 'rgba(10,12,10,0.52)');
      g.addColorStop(1, 'rgba(10,12,10,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx, 0, 14 + rand() * 24, size * 0.7);
    }
    addGrime(ctx, size, size, 556, 0.22);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.05,
      roughness: 0.94,
      metalness: 0.02,
    });
  }

  // Raw Aged Dusty Attic Timber Planks & Roof Sheathing
  function createAtticTimberMaterial(aniso, rx = 3, ry = 3) {
    const size = 512;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#312316';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = mulberry32(666);
    for (let y = 0; y < size; y += 64) {
      const s = 34 + Math.floor(rand() * 18);
      ctx.fillStyle = `rgb(${s + 14}, ${s + 2}, ${Math.max(8, s - 12)})`;
      ctx.fillRect(0, y + 2, size, 60);
      ctx.fillStyle = '#0e0905';
      ctx.fillRect(0, y, size, 3);
      bCtx.fillStyle = '#181818';
      bCtx.fillRect(0, y, size, 4);
      for (let g = 0; g < 8; g++) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(0, y + 5 + rand() * 52, size, 1.5);
      }
    }
    addGrime(ctx, size, size, 667, 0.16);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.032,
      roughness: 0.93,
      metalness: 0.02,
    });
  }

  // Embroidered Ukrainian Rushnyk (traditional woven white linen with red & black geometric cross-stitch)
  function createRushnykMaterial(aniso) {
    const w = 512, h = 256;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c4baa6';
    ctx.fillRect(0, 0, w, h);

    // Traditional geometric red & black cross-stitch bands on both ends
    const drawBand = (bx) => {
      ctx.fillStyle = '#8c161b';
      ctx.fillRect(bx, 0, 12, h);
      ctx.fillRect(bx + 76, 0, 12, h);
      ctx.fillStyle = '#1a1414';
      ctx.fillRect(bx + 16, 0, 6, h);
      ctx.fillRect(bx + 66, 0, 6, h);

      for (let y = 24; y < h - 16; y += 36) {
        ctx.fillStyle = '#99181e';
        ctx.beginPath();
        ctx.moveTo(bx + 44, y - 14);
        ctx.lineTo(bx + 60, y);
        ctx.lineTo(bx + 44, y + 14);
        ctx.lineTo(bx + 28, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1a1414';
        ctx.fillRect(bx + 40, y - 4, 8, 8);
      }
    };
    drawBand(28);
    drawBand(w - 116);
    addGrime(ctx, w, h, 701, 0.08);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.95,
      side: THREE.DoubleSide,
    });
  }

  // Cardboard Moving Box with hand-written Sharpie label ("KHARKIV 2022" / "КНИГИ / BOOKS" / "WINTER")
  function createMovingBoxMaterial(aniso, labelText = 'KHARKIV 2022') {
    const size = 256;
    const c = makeCanvas(size);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6c5439';
    ctx.fillRect(0, 0, size, size);
    // Packing tape seam across center
    ctx.fillStyle = 'rgba(186, 166, 122, 0.55)';
    ctx.fillRect(0, 114, size, 28);
    ctx.strokeStyle = '#3b2b1a';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, size - 8, size - 8);

    // Handwritten Sharpie marker label
    ctx.fillStyle = '#151412';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(labelText, size / 2, 84);
    ctx.font = '16px monospace';
    ctx.fillText('FRAGILE', size / 2, 185);
    addGrime(ctx, size, size, labelText.length * 73, 0.14);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.94,
    });
  }

  // 1980s Beige American Whirlpool Top-Freezer Fridge with Ukrainian Magnets & Reminder Note!
  function createWhirlpoolFridgeMaterial(aniso) {
    const w = 512, h = 1024;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // Classic 1980s Midwest almond/harvest-beige enamel
    ctx.fillStyle = '#bfb69e';
    ctx.fillRect(0, 0, w, h);

    // Freezer seam divider near top
    ctx.fillStyle = '#24211c';
    ctx.fillRect(0, 300, w, 12);

    // Brushed chrome Whirlpool badge
    ctx.fillStyle = '#202224';
    ctx.fillRect(140, 124, 232, 46);
    ctx.strokeStyle = '#dedad0';
    ctx.lineWidth = 3;
    ctx.strokeRect(140, 124, 232, 46);
    ctx.fillStyle = '#eeeae0';
    ctx.font = 'italic bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Whirlpool', w / 2, 155);

    // Little blue-and-yellow magnet & handwritten note ("COLD LAGER — STAY CALM")
    ctx.save();
    ctx.translate(155, 465);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#d6c87a';
    ctx.fillRect(-82, -74, 164, 148);
    ctx.fillStyle = '#1f1a12';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('COLD LAGER', 0, -18);
    ctx.fillText('BREATHING', 0, 14);
    ctx.fillText('DON\'T PANIC', 0, 46);
    // Blue-and-yellow Ukrainian flag magnet holding note!
    ctx.fillStyle = '#1c5fb8';
    ctx.fillRect(-20, -68, 40, 13);
    ctx.fillStyle = '#e5bc22';
    ctx.fillRect(-20, -55, 40, 13);
    ctx.restore();

    // Midwest local clinic / emergency number slip
    ctx.fillStyle = '#d9d6cc';
    ctx.fillRect(284, 385, 160, 135);
    ctx.fillStyle = '#26344a';
    ctx.fillRect(284, 385, 160, 32);
    ctx.fillStyle = '#eef2f8';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('COUNTY LINE', 364, 406);
    ctx.fillStyle = '#222';
    ctx.font = '14px monospace';
    ctx.fillText('WINTER STORM', 364, 444);
    ctx.fillText('BREAKER:', 364, 474);
    ctx.fillText('IN BASEMENT', 364, 496);

    addGrime(ctx, w, h, 808, 0.1);

    return new THREE.MeshPhysicalMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.28,
      metalness: 0.1,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });
  }

  // Dark Varnished Oak Wood for cabinets, stair banisters, TV shell, fireplace mantel
  function createDarkOakMaterial(aniso) {
    const size = 512;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    ctx.fillStyle = '#26160b';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    const rand = mulberry32(909);
    for (let i = 0; i < 420; i++) {
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(64,34,16,0.34)' : 'rgba(8,4,2,0.42)';
      ctx.fillRect(0, y, size, 1 + rand() * 3);
      bCtx.fillStyle = rand() > 0.5 ? '#909090' : '#686868';
      bCtx.fillRect(0, y, size, 1.5);
    }
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      bumpMap: toTex(b, { rx: 1, ry: 1, isColor: false, aniso }),
      bumpScale: 0.015,
      roughness: 0.36,
      metalness: 0.06,
    });
  }

  // Red Aged Brick Fireplace Masonry
  function createBrickMaterial(aniso) {
    const size = 512;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    ctx.fillStyle = '#292522';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#1c1c1c';
    bCtx.fillRect(0, 0, size, size);
    const rand = mulberry32(919);
    const bw = 96, bh = 38;
    for (let y = 0; y < size; y += bh) {
      const off = ((y / bh) % 2) * 48;
      for (let x = -48; x < size + 48; x += bw) {
        const r = 68 + Math.floor(rand() * 28);
        ctx.fillStyle = `rgb(${r}, ${Math.floor(r * 0.42)}, ${Math.floor(r * 0.32)})`;
        ctx.fillRect(x + off + 4, y + 4, bw - 8, bh - 8);
        bCtx.fillStyle = '#b4b4b4';
        bCtx.fillRect(x + off + 4, y + 4, bw - 8, bh - 8);
      }
    }
    addGrime(ctx, size, size, 920, 0.18);
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1.4, ry: 1.8, aniso }),
      bumpMap: toTex(b, { rx: 1.4, ry: 1.8, isColor: false, aniso }),
      bumpScale: 0.045,
      roughness: 0.92,
    });
  }

  // LIVE ZENITH 1989 CRT TELEVISION SCREEN (Midwest Weather Alert -> Staring Eyes -> Attic CCTV -> Red Siren!)
  class LiveCRTScreen {
    constructor() {
      this.w = 384;
      this.h = 288;
      this.canvas = makeCanvas(this.w, this.h);
      this.ctx = this.canvas.getContext('2d');
      this.texture = new THREE.CanvasTexture(this.canvas);
      if (THREE.SRGBColorSpace) this.texture.colorSpace = THREE.SRGBColorSpace;
      this.material = new THREE.MeshBasicMaterial({ map: this.texture });

      this.mode = 'broadcast'; // 'broadcast' | 'eyes' | 'attic_cam' | 'red_alert' | 'off'
      this.subtitle = 'NWS MIDWEST // SNOW ADVISORY';
      this.accum = 0;
      this.frame = 0;
    }

    setMode(mode, subtitle = '') {
      this.mode = mode;
      if (subtitle !== undefined) this.subtitle = subtitle;
    }

    update(dt, time, horrorLevel = 0) {
      this.accum += dt;
      if (this.accum < 0.05) return;
      this.accum = 0;
      this.frame++;

      const ctx = this.ctx;
      const w = this.w, h = this.h;

      if (this.mode === 'off') {
        ctx.fillStyle = '#040507';
        ctx.fillRect(0, 0, w, h);
        this.texture.needsUpdate = true;
        return;
      }

      ctx.fillStyle = this.mode === 'red_alert' ? '#220205' : this.mode === 'attic_cam' ? '#070f09' : '#081424';
      ctx.fillRect(0, 0, w, h);

      const noiseCount = 460 + Math.floor(horrorLevel * 650);
      for (let i = 0; i < noiseCount; i++) {
        const nx = Math.random() * w, ny = Math.random() * h;
        const v = Math.floor(70 + Math.random() * 185);
        ctx.fillStyle = this.mode === 'red_alert'
          ? `rgba(${v}, 18, 22, 0.56)`
          : `rgba(${v - 15}, ${v}, ${Math.min(255, v + 22)}, 0.4)`;
        ctx.fillRect(nx, ny, 2 + Math.random() * 4, 2);
      }

      if (this.mode === 'broadcast') {
        ctx.fillStyle = '#183868';
        ctx.fillRect(0, 14, w, 34);
        ctx.fillStyle = '#d4eaff';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('LOCAL 07 // MIDWEST WEATHER', 16, 36);

        // Creepy silhouette newsman leaning close to camera
        const wob = Math.sin(time * 2.2) * 5;
        ctx.fillStyle = '#03060b';
        ctx.beginPath(); ctx.arc(w / 2 + wob, 122, 36, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(w / 2 + wob, 214, 76, 54, 0, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d4ecff';
        ctx.fillRect(w / 2 - 18 + wob, 114, 12, 5);
        ctx.fillRect(w / 2 + 6 + wob, 114, 12, 5);
      } else if (this.mode === 'eyes') {
        const jx = (Math.random() - 0.5) * (3 + horrorLevel * 6);
        const jy = (Math.random() - 0.5) * (2 + horrorLevel * 5);
        const blinking = Math.sin(time * 0.65) > 0.968;
        for (const side of [-1, 1]) {
          const ex = w / 2 + side * 82 + jx;
          const ey = 126 + jy;
          const og = ctx.createRadialGradient(ex, ey, 16, ex, ey, 68);
          og.addColorStop(0, 'rgba(0,0,0,0.9)');
          og.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = og;
          ctx.beginPath(); ctx.arc(ex, ey, 68, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#eff5fc';
          ctx.beginPath(); ctx.ellipse(ex, ey, 50, blinking ? 2 : 26, 0, 0, Math.PI * 2); ctx.fill();
          if (!blinking) {
            const lx = Math.sin(time * 1.1) * 9;
            ctx.fillStyle = '#07080b';
            ctx.beginPath(); ctx.arc(ex + lx, ey, 14, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ff2028';
            ctx.beginPath(); ctx.arc(ex + lx, ey, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(ex + lx - 5, ey - 5, 2.4, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (this.mode === 'attic_cam') {
        ctx.strokeStyle = 'rgba(130, 235, 160, 0.58)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        if (Math.floor(time * 2) % 2 === 0) {
          ctx.fillStyle = '#ff2222';
          ctx.beginPath(); ctx.arc(36, 36, 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#bbf2c8';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('REC // ATTIC RAFTERS // 03:14', 52, 42);

        // Pitched A-frame attic rafters silhouette + moving boxes + tall standing figure!
        ctx.strokeStyle = 'rgba(130, 215, 150, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, 220); ctx.lineTo(w / 2, 58); ctx.lineTo(w - 40, 220);
        ctx.stroke();

        // Stacked moving boxes
        ctx.fillStyle = 'rgba(85, 130, 95, 0.42)';
        ctx.fillRect(72, 168, 56, 48);
        ctx.fillRect(256, 174, 52, 42);

        // Tall hunched horror silhouette staring straight into camera
        ctx.fillStyle = '#020403';
        ctx.fillRect(172, 92, 40, 124);
        ctx.beginPath(); ctx.arc(192, 82, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(184, 79, 4, 4);
        ctx.fillRect(196, 79, 4, 4);
      } else if (this.mode === 'red_alert') {
        ctx.fillStyle = '#ff2832';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'center';
        const msg = Math.floor(time * 3) % 2 === 0 ? 'AIR RAID // IT FOLLOWED YOU' : 'CHECK THE ATTIC';
        ctx.fillText(msg, w / 2 + (Math.random() - 0.5) * 9, 136);
      }

      if (this.subtitle) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillRect(0, h - 46, w, 46);
        ctx.fillStyle = this.mode === 'red_alert' ? '#ff444c' : '#e8f4ff';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.subtitle, w / 2, h - 17);
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      this.texture.needsUpdate = true;
    }
  }

  // Exterior 1924 Midwest Weathered Horizontal Clapboard Timber Siding
  function createClapboardSidingMaterial(aniso, rx = 3, ry = 2) {
    const size = 512, c = makeCanvas(size), b = makeCanvas(size);
    const ctx = c.getContext('2d'), bCtx = b.getContext('2d');
    const rand = mulberry32(901);
    const rows = 10, rh = size / rows;
    for (let i = 0; i < rows; i++) {
      const y = i * rh, shade = 74 + Math.floor(rand() * 14);
      const g = ctx.createLinearGradient(0, y, 0, y + rh);
      g.addColorStop(0, `rgb(${shade + 8},${shade + 12},${shade + 15})`);
      g.addColorStop(0.86, `rgb(${shade - 6},${shade - 2},${shade + 2})`);
      g.addColorStop(1, '#1a1f24');
      ctx.fillStyle = g; ctx.fillRect(0, y, size, rh);
      const bg = bCtx.createLinearGradient(0, y, 0, y + rh);
      bg.addColorStop(0, '#c8c8c8'); bg.addColorStop(0.88, '#707070'); bg.addColorStop(1, '#181818');
      bCtx.fillStyle = bg; bCtx.fillRect(0, y, size, rh);
    }
    addGrime(ctx, size, size, 902, 0.22);
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.032, roughness: 0.86, metalness: 0.04,
    });
  }

  // Weathered Frosted Timber Porch Deck Planks
  function createPorchPlankMaterial(aniso, rx = 4, ry = 2) {
    const size = 512, c = makeCanvas(size), b = makeCanvas(size);
    const ctx = c.getContext('2d'), bCtx = b.getContext('2d');
    const rand = mulberry32(911);
    const planks = 8, ph = size / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph, base = 54 + Math.floor(rand() * 16);
      ctx.fillStyle = `rgb(${base + 6},${base + 2},${base - 4})`;
      ctx.fillRect(0, y, size, ph - 3);
      ctx.fillStyle = 'rgba(195,212,232,0.16)';
      ctx.fillRect(0, y + ph - 9, size, 6); // Frost dust along plank cracks
      ctx.fillStyle = '#0e0c0a'; ctx.fillRect(0, y + ph - 3, size, 3);
      bCtx.fillStyle = '#a0a0a0'; bCtx.fillRect(0, y, size, ph - 3);
      bCtx.fillStyle = '#141414'; bCtx.fillRect(0, y + ph - 3, size, 3);
    }
    addGrime(ctx, size, size, 912, 0.16);
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.024, roughness: 0.88, metalness: 0.03,
    });
  }

  // Moonlit Snow-Dusted Midwest Forest Floor Terrain
  function createSnowGroundMaterial(aniso, rx = 14, ry = 14) {
    const size = 512, c = makeCanvas(size), b = makeCanvas(size);
    const ctx = c.getContext('2d'), bCtx = b.getContext('2d');
    ctx.fillStyle = '#6f8096'; ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, size, size);
    const rand = mulberry32(921);
    for (let i = 0; i < 420; i++) {
      const x = rand() * size, y = rand() * size, r = 6 + rand() * 34;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      const darkPatch = rand() < 0.32;
      g.addColorStop(0, darkPatch ? 'rgba(26,34,42,0.42)' : 'rgba(196,214,234,0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      bCtx.fillStyle = darkPatch ? 'rgba(60,60,60,0.2)' : 'rgba(210,210,210,0.2)';
      bCtx.beginPath(); bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2); bCtx.fill();
    }
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.04, roughness: 0.92, metalness: 0.02,
    });
  }

  // Custom Animated Moonlit Dark Winter River Shader (Silvery Moon Reflections + Icy Banks + Fog)
  function createMoonlitRiverMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMoonDir: { value: new THREE.Vector3(-0.28, 0.42, 0.86).normalize() },
        uFogColor: { value: new THREE.Color(0x04070f) },
        uFogDensity: { value: 0.022 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uMoonDir;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying vec3 vWorldPos;
        varying vec2 vUv;
        void main() {
          vec2 p = vWorldPos.xz;
          float t = uTime;
          float w1 = sin(p.x * 1.4 + t * 1.35 + sin(p.y * 0.7) * 1.5);
          float w2 = cos(p.y * 2.1 - t * 1.05 + p.x * 0.6);
          float w3 = sin((p.x - p.y) * 3.4 + t * 2.1);
          vec3 N = normalize(vec3((w1 + w3 * 0.5) * 0.075, 1.0, (w2 - w3 * 0.5) * 0.075));
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
          vec3 deepCol = vec3(0.014, 0.024, 0.042);
          vec3 skyRefl = vec3(0.09, 0.15, 0.25);
          vec3 col = mix(deepCol, skyRefl, fresnel * 0.82);

          vec3 H = normalize(uMoonDir + V);
          float moonSpec = pow(max(dot(N, H), 0.0), 96.0) * 2.15;
          float moonShimmer = pow(max(dot(N, H), 0.0), 16.0) * 0.34;
          col += vec3(0.76, 0.88, 1.0) * (moonSpec + moonShimmer);

          // Warm amber porch lantern reflection dancing across near-bank dark river ripples!
          vec3 porchDir = normalize(vec3(0.0, 2.2, 5.1) - vWorldPos);
          vec3 Hp = normalize(porchDir + V);
          float porchSpec = pow(max(dot(N, Hp), 0.0), 28.0) * exp(-length(vWorldPos.xz - vec2(0.0, 5.1)) * 0.08);
          col += vec3(1.0, 0.62, 0.24) * porchSpec * 0.85;

          float bankIce = smoothstep(0.39, 0.495, abs(vUv.y - 0.5));
          col = mix(col, vec3(0.32, 0.40, 0.50), bankIce * 0.58);

          float dist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  const _texLoader = new THREE.TextureLoader();
  const _pbrTexCache = new Map();

  function loadImgTex(url, { rx = 1, ry = 1, isColor = true, aniso = 8, clamp = false } = {}) {
    const key = `${url}|${rx}|${ry}|${isColor}|${clamp}`;
    if (_pbrTexCache.has(key)) return _pbrTexCache.get(key);
    const tex = _texLoader.load(url);
    tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = aniso;
    if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    _pbrTexCache.set(key, tex);
    return tex;
  }

  function createPhotorealPBR(baseName, {
    rx = 1, ry = 1, aniso = 8, normalScale = 1.0,
    roughness = 0.92, metalness = 0.04, color = 0xffffff,
    clamp = false, side = THREE.FrontSide, emissive = 0x000000, emissiveIntensity = 0,
  } = {}) {
    const map = loadImgTex(`assets/textures/${baseName}.jpg`, { rx, ry, isColor: true, aniso, clamp });
    const normalMap = loadImgTex(`assets/textures/${baseName}_normal.jpg`, { rx, ry, isColor: false, aniso, clamp });
    const roughnessMap = loadImgTex(`assets/textures/${baseName}_rough.jpg`, { rx, ry, isColor: false, aniso, clamp });
    return new THREE.MeshStandardMaterial({
      color, map, normalMap,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      roughnessMap, roughness, metalness, side,
      emissive: new THREE.Color(emissive), emissiveIntensity,
    });
  }

  function createIconostasisMaterial(aniso = 8) {
    return createPhotorealPBR('orthodox_iconostasis', {
      rx: 1, ry: 1, aniso, normalScale: 0.9, roughness: 0.72, metalness: 0.24, clamp: true,
      emissive: 0x1a1208, emissiveIntensity: 0.22,
    });
  }

  function createCrateredMoonMaterial(aniso = 8) {
    const map = loadImgTex('assets/textures/cratered_full_moon.jpg', { rx: 1, ry: 1, isColor: true, aniso, clamp: true });
    return new THREE.MeshBasicMaterial({ map, color: new THREE.Color('#f4f8ff').multiplyScalar(1.35), fog: false });
  }

  function createPineBarkMaterial(aniso = 8, rx = 1, ry = 2.5) {
    return createPhotorealPBR('pine_bark', { rx, ry, aniso, normalScale: 1.45, roughness: 0.95, metalness: 0.02, color: 0x9c9288 });
  }

  function createVintageRugMaterial(aniso = 8) {
    return createPhotorealPBR('vintage_persian_rug', { rx: 1, ry: 1, aniso, normalScale: 0.85, roughness: 0.96, metalness: 0.0, color: 0xd4c8bc, clamp: true });
  }

  function createSofaFabricMaterial(aniso = 8, rx = 3, ry = 2) {
    return createPhotorealPBR('vintage_floral_fabric', { rx, ry, aniso, normalScale: 1.15, roughness: 0.95, metalness: 0.01, color: 0xb8b2ac });
  }

  function createKharkivPhotoMaterial(aniso = 8) {
    return createPhotorealPBR('kharkiv_family_photo', {
      rx: 1, ry: 1, aniso, normalScale: 0.35, roughness: 0.42, metalness: 0.04, color: 0xede6dc, clamp: true,
      emissive: 0x120e0a, emissiveIntensity: 0.14,
    });
  }

  function createMonsterShroudMaterial(aniso = 8, rx = 2, ry = 3) {
    return createPhotorealPBR('monster_shroud_cloth', {
      rx, ry, aniso, normalScale: 1.55, roughness: 0.96, metalness: 0.02, color: 0x484b52, side: THREE.DoubleSide,
    });
  }

  window.ODNUSHKA_TEXTURES = {
    createDarkHouseEnvMap,
    createPhotorealPBR,
    createIconostasisMaterial,
    createCrateredMoonMaterial,
    createPineBarkMaterial,
    createVintageRugMaterial,
    createSofaFabricMaterial,
    createKharkivPhotoMaterial,
    createMonsterShroudMaterial,
    createMidwestParlorWallMaterial: (aniso, rx = 3.5, ry = 1.0) => createPhotorealPBR('landlord_grey_wall', { rx, ry, aniso, normalScale: 0.72, roughness: 0.94, metalness: 0.02, color: 0xcbd0d6 }),
    createLandlordCarpetMaterial: (aniso, rx = 5, ry = 5) => createPhotorealPBR('rental_carpet', { rx, ry, aniso, normalScale: 0.95, roughness: 0.98, metalness: 0.0, color: 0xc2bcb2 }),
    createOakFloorMaterial: (aniso, rx = 3, ry = 3) => createPhotorealPBR('dark_oak_wood', { rx, ry, aniso, normalScale: 1.1, roughness: 0.76, metalness: 0.06, color: 0xbca894 }),
    createKitchenCheckeredMaterial: (aniso, rx = 2.5, ry = 3.0) => createPhotorealPBR('kitchen_checkered_tile', { rx, ry, aniso, normalScale: 0.88, roughness: 0.72, metalness: 0.06, color: 0xbbb4a6 }),
    createBasementFloorMaterial: (aniso, rx = 3.5, ry = 3.5) => createPhotorealPBR('basement_wet_concrete', { rx, ry, aniso, normalScale: 1.05, roughness: 0.85, metalness: 0.06, color: 0x9aa2aa }),
    createCinderblockMaterial: (aniso, rx = 4, ry = 2) => createPhotorealPBR('cemetery_mossy_stone', { rx, ry, aniso, normalScale: 1.25, roughness: 0.92, metalness: 0.04, color: 0xa2a8ae }),
    createAtticTimberMaterial: (aniso, rx = 3, ry = 3) => createPhotorealPBR('church_aged_timber', { rx, ry, aniso, normalScale: 1.15, roughness: 0.92, metalness: 0.04, color: 0xc4b8aa }),
    createRushnykMaterial: (aniso) => createPhotorealPBR('ukrainian_rushnyk', { rx: 1, ry: 1, aniso, normalScale: 0.65, roughness: 0.94, metalness: 0.0, clamp: true }),
    createMovingBoxMaterial,
    createWhirlpoolFridgeMaterial,
    createDarkOakMaterial: (aniso, rx = 1.6, ry = 1.6) => createPhotorealPBR('dark_oak_wood', { rx, ry, aniso, normalScale: 1.0, roughness: 0.68, metalness: 0.06, color: 0x9a8470 }),
    createBrickMaterial: (aniso) => createPhotorealPBR('brick_fireplace', { rx: 2, ry: 3, aniso, normalScale: 1.35, roughness: 0.94, metalness: 0.03, color: 0xd0c2b8 }),
    createClapboardSidingMaterial: (aniso, rx = 3, ry = 2) => createPhotorealPBR('clapboard_siding', { rx, ry, aniso, normalScale: 1.1, roughness: 0.88, metalness: 0.03, color: 0xbac2ca }),
    createPorchPlankMaterial: (aniso, rx = 4, ry = 2) => createPhotorealPBR('church_aged_timber', { rx, ry, aniso, normalScale: 1.05, roughness: 0.9, metalness: 0.03, color: 0x9ea0a2 }),
    createSnowGroundMaterial: (aniso, rx = 18, ry = 18) => createPhotorealPBR('snow_forest_floor', { rx, ry, aniso, normalScale: 0.85, roughness: 0.92, metalness: 0.02, color: 0xb6c8dc }),
    createMoonlitRiverMaterial,
    LiveCRTScreen,
  };
})();
