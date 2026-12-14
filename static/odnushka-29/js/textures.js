// ODNUSHKA // 29m² — High-Resolution PBR Post-Soviet Textures (Albedo + Bump + Roughness),
// Procedural Nocturnal Apartment PMREM Reflections, and High-Detail Live CRT Broadcast Screen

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

  function addMicroGrain(ctx, w, h, seed, alpha = 0.14) {
    const rand = mulberry32(seed);
    for (let i = 0; i < w * 3.0; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 3.5;
      ctx.fillStyle = rand() > 0.5
        ? `rgba(0,0,0,${alpha * rand()})`
        : `rgba(85,72,50,${alpha * 0.55 * rand()})`;
      ctx.fillRect(x, y, s, s);
    }
  }

  // Procedural Nocturnal Apartment PMREM Environment Map for realistic glossy glass, chrome, tiles & wood!
  function createDarkApartmentEnvMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x06070a);

    // Subtle colored virtual bounce cards representing the CRT TV, streetlamp, ceiling lamp & icy fridge
    const addBounce = (color, pos, scale) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(scale[0], scale[1]),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color), side: THREE.DoubleSide })
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };
    addBounce('#6ea8ff', [0, 0.5, -6], [3.5, 2.2]);  // CRT blue glow
    addBounce('#ff9a3c', [-6, 1.5, 0], [3.2, 4.0]);  // Window sodium streetlamp
    addBounce('#ffd699', [0, 6, 0], [2.4, 2.4]);     // Ceiling warm lamp
    addBounce('#d9f5e8', [6, 0.8, -3], [2.4, 3.6]);  // Kitchen / Minsk glow
    addBounce('#2e1a12', [0, -6, 0], [10, 10]);      // Warm dark parquet floor bounce

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  // 1024px Embossed Peeling Soviet Floral Damask Wallpaper + Bump + Roughness
  function createSovietWallpaperMaterial(aniso, rx = 3.5, ry = 1.4) {
    const size = 1024;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    const rCtx = r.getContext('2d');

    ctx.fillStyle = '#47412e';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#d4d4d4';
    rCtx.fillRect(0, 0, size, size);

    // Vertical wallpaper strip seams with subtle peeling dark edges
    for (let x = 0; x < size; x += 256) {
      ctx.fillStyle = 'rgba(18, 15, 10, 0.45)';
      ctx.fillRect(x, 0, 4, size);
      ctx.fillStyle = 'rgba(112, 102, 74, 0.22)';
      ctx.fillRect(x + 4, 0, 3, size);
      bCtx.fillStyle = '#202020';
      bCtx.fillRect(x, 0, 5, size);
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(x + 5, 0, 3, size);
    }

    // Intricate embossed floral-diamond Soviet pattern
    const step = 128;
    for (let y = 0; y <= size; y += step) {
      for (let x = 0; x <= size; x += step) {
        // Diamond lattice
        ctx.strokeStyle = 'rgba(104, 93, 62, 0.48)';
        ctx.lineWidth = 3;
        bCtx.strokeStyle = '#a8a8a8';
        bCtx.lineWidth = 3;
        for (const tCtx of [ctx, bCtx]) {
          tCtx.beginPath();
          tCtx.moveTo(x, y - 48);
          tCtx.lineTo(x + 48, y);
          tCtx.lineTo(x, y + 48);
          tCtx.lineTo(x - 48, y);
          tCtx.closePath();
          tCtx.stroke();
        }
        // Subtle 4-petal damask rosette in center
        for (let k = 0; k < 4; k++) {
          const ang = (k * Math.PI) / 2;
          const px = x + Math.cos(ang) * 16;
          const py = y + Math.sin(ang) * 16;
          ctx.fillStyle = 'rgba(118, 104, 68, 0.36)';
          ctx.beginPath();
          ctx.ellipse(px, py, 10, 6, ang, 0, Math.PI * 2);
          ctx.fill();
          bCtx.fillStyle = '#bcbcbc';
          bCtx.beginPath();
          bCtx.ellipse(px, py, 9, 5, ang, 0, Math.PI * 2);
          bCtx.fill();
        }
      }
    }

    // Damp ceiling stains & lower yellowing
    const topG = ctx.createLinearGradient(0, 0, 0, 240);
    topG.addColorStop(0, 'rgba(16, 14, 10, 0.68)');
    topG.addColorStop(1, 'rgba(16, 14, 10, 0)');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, size, 240);

    const botG = ctx.createLinearGradient(0, size - 180, 0, size);
    botG.addColorStop(0, 'rgba(12, 10, 8, 0)');
    botG.addColorStop(1, 'rgba(12, 10, 8, 0.62)');
    ctx.fillStyle = botG;
    ctx.fillRect(0, size - 180, size, 180);

    addMicroGrain(ctx, size, size, 101, 0.16);
    addMicroGrain(bCtx, size, size, 102, 0.12);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.018,
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.92,
      metalness: 0.02,
    });
  }

  // 1024×640 Woven Ornate Soviet Wall Carpet (Ковёр) + Wool Weave Bump
  function createWallCarpetMaterial(aniso) {
    const w = 1024, h = 640;
    const c = makeCanvas(w, h);
    const b = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#521515';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, w, h);

    // Ornate layered geometric borders
    const rects = [
      [24, '#b88f42', 18],
      [50, '#1d0a0a', 12],
      [78, '#85221d', 26],
      [104, '#cfa455', 6],
      [122, '#2d0c0c', 8],
    ];
    for (const [inset, col, lw] of rects) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
      bCtx.strokeStyle = '#a0a0a0';
      bCtx.lineWidth = lw * 0.6;
      bCtx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
    }

    // Repeating geometric border stars
    ctx.fillStyle = '#c49b4e';
    for (let x = 44; x < w - 44; x += 36) {
      ctx.fillRect(x, 44, 14, 10);
      ctx.fillRect(x, h - 54, 14, 10);
    }
    for (let y = 44; y < h - 44; y += 36) {
      ctx.fillRect(44, y, 10, 14);
      ctx.fillRect(w - 54, y, 10, 14);
    }

    // Center Medallion with intricate stepped Soviet-Persian geometry
    ctx.save();
    ctx.translate(w / 2, h / 2);
    const drawDiamond = (rx, ry, fill, stroke, lw = 6) => {
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.lineTo(rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(-rx, 0);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    drawDiamond(290, 175, '#2b0b0b', '#c49a4e', 8);
    drawDiamond(220, 130, '#661a18', '#dbb060', 6);
    drawDiamond(140, 82, '#1e0808', '#c49a4e', 5);
    drawDiamond(70, 42, '#7d241c', '#e6be6c', 4);
    drawDiamond(28, 16, '#cfa455', null);
    ctx.restore();

    // Fine horizontal & vertical wool loom ribbing
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, y, w, 1);
      bCtx.fillStyle = y % 6 === 0 ? '#989898' : '#585858';
      bCtx.fillRect(0, y, w, 1.5);
    }
    addMicroGrain(ctx, w, h, 202, 0.12);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      bumpMap: toTex(b, { rx: 1, ry: 1, isColor: false, aniso }),
      bumpScale: 0.025,
      roughness: 0.96,
      metalness: 0.0,
    });
  }

  // 1024px Varnished Scuffed Herringbone Wooden Parquet + Bump + Gloss/Scuff Roughness Map!
  function createParquetFloorMaterial(aniso, rx = 3, ry = 3) {
    const size = 1024;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    const rCtx = r.getContext('2d');

    ctx.fillStyle = '#291a0e';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#585858'; // Semi-glossy old Soviet wood lacquer!
    rCtx.fillRect(0, 0, size, size);

    const rand = mulberry32(303);
    const plankW = 128, plankH = 38;
    for (let y = 0; y < size; y += plankH) {
      const off = ((Math.floor(y / plankH)) % 2) * 64;
      for (let x = -64; x < size + 64; x += plankW) {
        const shade = 30 + Math.floor(rand() * 24);
        ctx.fillStyle = `rgb(${shade + 18}, ${shade + 4}, ${Math.max(8, shade - 10)})`;
        ctx.fillRect(x + off + 2, y + 2, plankW - 4, plankH - 4);

        // Fine wood grain fibers along each plank
        for (let g = 0; g < 6; g++) {
          const gy = y + 4 + rand() * (plankH - 8);
          ctx.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(130,85,40,0.12)';
          ctx.fillRect(x + off + 3, gy, plankW - 6, 1.5);
        }

        // Per-plank lacquer sheen variation (some worn matte, some glossy catching CRT light!)
        const roughVal = 52 + Math.floor(rand() * 90);
        rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
        rCtx.fillRect(x + off + 3, y + 3, plankW - 6, plankH - 6);

        // Deep dark plank bevels
        ctx.strokeStyle = 'rgba(8, 5, 3, 0.85)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + off, y, plankW, plankH);
        bCtx.strokeStyle = '#181818';
        bCtx.lineWidth = 4;
        bCtx.strokeRect(x + off, y, plankW, plankH);
        rCtx.strokeStyle = '#e8e8e8';
        rCtx.lineWidth = 3;
        rCtx.strokeRect(x + off, y, plankW, plankH);
      }
    }
    addMicroGrain(ctx, size, size, 304, 0.14);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.025,
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.85,
      metalness: 0.08,
    });
  }

  // 1024px Glazed Cracked Soviet Ceramic Kitchen Tiles (Slick tile faces vs rough dark grout!)
  function createKitchenTileMaterial(aniso, rx = 2.5, ry = 2) {
    const size = 1024;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    const rCtx = r.getContext('2d');

    ctx.fillStyle = '#202220';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#141414';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#f0f0f0'; // Rough matte grout
    rCtx.fillRect(0, 0, size, size);

    const rand = mulberry32(404);
    const step = 128;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const v = 64 + Math.floor(rand() * 18);
        ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 5})`;
        ctx.fillRect(x + 5, y + 5, step - 10, step - 10);

        // Raised glazed ceramic tile surface
        bCtx.fillStyle = '#c8c8c8';
        bCtx.fillRect(x + 6, y + 6, step - 12, step - 12);

        // Glossy ceramic glaze catching sharp Minsk fridge reflections!
        const rv = 30 + Math.floor(rand() * 34);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 6, y + 6, step - 12, step - 12);

        // Occasional hairline crack on aged tiles
        if (rand() < 0.16) {
          ctx.strokeStyle = 'rgba(18, 16, 14, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + 12, y + 14 + rand() * 40);
          ctx.lineTo(x + step * 0.5, y + step * 0.55);
          ctx.lineTo(x + step - 14, y + step - 16);
          ctx.stroke();
        }
      }
    }
    addMicroGrain(ctx, size, size, 405, 0.14);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      bumpMap: toTex(b, { rx, ry, isColor: false, aniso }),
      bumpScale: 0.03,
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.9,
      metalness: 0.1,
    });
  }

  // Mottled Soviet kitchen/hallway linoleum with scuff roughness
  function createLinoleumMaterial(aniso, rx = 2, ry = 3) {
    const size = 512;
    const c = makeCanvas(size);
    const r = makeCanvas(size);
    const ctx = c.getContext('2d');
    const rCtx = r.getContext('2d');
    ctx.fillStyle = '#2d251b';
    ctx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#707070';
    rCtx.fillRect(0, 0, size, size);
    const rand = mulberry32(505);
    for (let i = 0; i < 3200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(72,60,40,0.34)' : 'rgba(14,11,8,0.45)';
      ctx.fillRect(x, y, 2 + rand() * 6, 2 + rand() * 3);
      rCtx.fillStyle = rand() > 0.5 ? 'rgba(40,40,40,0.3)' : 'rgba(160,160,160,0.3)';
      rCtx.fillRect(x, y, 6 + rand() * 14, 4 + rand() * 8);
    }
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      roughnessMap: toTex(r, { rx, ry, isColor: false, aniso }),
      roughness: 0.8,
      metalness: 0.06,
    });
  }

  // Dark varnished walnut Soviet Stenka wood grain
  function createSovietWoodMaterial(aniso) {
    const size = 512;
    const c = makeCanvas(size);
    const b = makeCanvas(size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');
    ctx.fillStyle = '#24130a';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    const rand = mulberry32(777);
    for (let i = 0; i < 420; i++) {
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(58, 30, 14, 0.35)' : 'rgba(8, 4, 2, 0.45)';
      ctx.fillRect(0, y, size, 1 + rand() * 3);
      bCtx.fillStyle = rand() > 0.5 ? '#909090' : '#6a6a6a';
      bCtx.fillRect(0, y, size, 1.5);
    }
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      bumpMap: toTex(b, { rx: 1, ry: 1, isColor: false, aniso }),
      bumpScale: 0.012,
      roughness: 0.32, // Glossy Soviet polished lacquer!
      metalness: 0.08,
    });
  }

  // Glossy Aged Enamel Minsk-15 Fridge Front (MeshPhysicalMaterial with clearcoat!)
  function createMinskFridgeMaterial(aniso) {
    const w = 512, h = 1024;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#b4b1a3';
    ctx.fillRect(0, 0, w, h);

    // Subtle vintage fridge contour shading + bottom rust edge
    const rust = ctx.createLinearGradient(0, h - 180, 0, h);
    rust.addColorStop(0, 'rgba(72, 42, 22, 0)');
    rust.addColorStop(1, 'rgba(66, 36, 18, 0.48)');
    ctx.fillStyle = rust;
    ctx.fillRect(0, h - 180, w, 180);

    // Chrome badge "МИНСК-15"
    ctx.fillStyle = '#1f2022';
    ctx.fillRect(96, 108, 320, 58);
    ctx.strokeStyle = '#e0ded2';
    ctx.lineWidth = 4;
    ctx.strokeRect(96, 108, 320, 58);
    ctx.fillStyle = '#eceae0';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('МИНСК-15', w / 2, 148);

    // Yellowed sticky note & red circular fridge magnet
    ctx.save();
    ctx.translate(152, 390);
    ctx.rotate(-0.07);
    ctx.fillStyle = '#c4ae54';
    ctx.fillRect(-74, -68, 148, 136);
    ctx.fillStyle = '#241c10';
    ctx.font = 'bold 21px monospace';
    ctx.fillText('COLD BEER', 0, -18);
    ctx.fillText('DO NOT', 0, 14);
    ctx.fillText('DRY OUT', 0, 44);
    ctx.fillStyle = '#992222';
    ctx.beginPath();
    ctx.arc(0, -54, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Vintage 1998 tear-off calendar card on right side
    ctx.fillStyle = '#d6d0be';
    ctx.fillRect(280, 320, 150, 185);
    ctx.fillStyle = '#8c1e1e';
    ctx.fillRect(280, 320, 150, 42);
    ctx.fillStyle = '#fff5e0';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('DEC 1998', 355, 348);
    ctx.fillStyle = '#1c1a16';
    ctx.font = 'bold 64px monospace';
    ctx.fillText('13', 355, 445);

    addMicroGrain(ctx, w, h, 606, 0.11);

    return new THREE.MeshPhysicalMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });
  }

  // Quilted Leatherette Soviet Front Door + Tufted Pillow Bump
  function createFrontDoorMaterial(aniso) {
    const w = 512, h = 1024;
    const c = makeCanvas(w, h);
    const b = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#2b1910';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#b0b0b0';
    bCtx.fillRect(0, 0, w, h);

    const step = 128;
    for (let y = 0; y <= h; y += step) {
      for (let x = 0; x <= w; x += step) {
        // Quilted diagonal crease grooves
        for (const [tCtx, col, lw] of [[ctx, '#110804', 5], [bCtx, '#1a1a1a', 9]]) {
          tCtx.strokeStyle = col;
          tCtx.lineWidth = lw;
          tCtx.beginPath();
          tCtx.moveTo(x, y);
          tCtx.lineTo(x + step, y + step);
          tCtx.moveTo(x + step, y);
          tCtx.lineTo(x, y + step);
          tCtx.stroke();
        }
        // Brass upholstery button
        ctx.fillStyle = '#8f7036';
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      bumpMap: toTex(b, { rx: 1, ry: 1, isColor: false, aniso }),
      bumpScale: 0.045,
      roughness: 0.62,
      metalness: 0.12,
    });
  }

  // Valera's glowing PC monitor showing frozen tank match
  function createPCMonitorMaterial() {
    const w = 512, h = 320;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#091014';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#8c1e1e';
    ctx.fillRect(32, 28, w - 64, 64);
    ctx.fillStyle = '#ffdfc8';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DEFEAT', w / 2, 72);

    ctx.fillStyle = '#6da67b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('PROKHOROVKA // TIER VIII HEAVY', w / 2, 134);
    ctx.fillStyle = '#b4c2b8';
    ctx.font = '18px monospace';
    ctx.fillText('CHAT: "valera uninstall pls"', w / 2, 186);
    ctx.fillStyle = '#e89634';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('GET A COLD ONE FROM MINSK-15', w / 2, 250);

    return new THREE.MeshBasicMaterial({ map: toTex(c, { rx: 1, ry: 1, aniso: 4 }) });
  }

  // High-Detail LIVE PROCEDURAL CRT SCREEN (384×288 with curved glass vignette & phosphor glow!)
  class LiveCRTScreen {
    constructor() {
      this.w = 384;
      this.h = 288;
      this.canvas = makeCanvas(this.w, this.h);
      this.ctx = this.canvas.getContext('2d');
      this.texture = new THREE.CanvasTexture(this.canvas);
      if (THREE.SRGBColorSpace) this.texture.colorSpace = THREE.SRGBColorSpace;
      this.material = new THREE.MeshBasicMaterial({ map: this.texture });

      this.mode = 'broadcast';
      this.subtitle = 'CH-04 // LATE NIGHT';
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
        ctx.fillStyle = '#050608';
        ctx.fillRect(0, 0, w, h);
        this.texture.needsUpdate = true;
        return;
      }

      ctx.fillStyle = this.mode === 'red_alert' ? '#200305' : this.mode === 'camera' ? '#070e09' : '#08121e';
      ctx.fillRect(0, 0, w, h);

      // Fine analog static snow
      const noiseCount = this.mode === 'static' ? 2200 : 480 + Math.floor(horrorLevel * 550);
      for (let i = 0; i < noiseCount; i++) {
        const nx = Math.random() * w;
        const ny = Math.random() * h;
        const v = Math.floor(75 + Math.random() * 180);
        ctx.fillStyle = this.mode === 'red_alert'
          ? `rgba(${v}, 22, 26, 0.55)`
          : `rgba(${v - 18}, ${v}, ${Math.min(255, v + 22)}, 0.42)`;
        ctx.fillRect(nx, ny, 2 + Math.random() * 4, 2);
      }

      if (this.mode === 'broadcast') {
        ctx.fillStyle = 'rgba(130, 185, 240, 0.16)';
        ctx.fillRect(0, 18, w, 32);
        ctx.fillStyle = '#aad8ff';
        ctx.font = 'bold 17px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('RUBIN CH-04  LIVE', 18, 40);

        const wobble = Math.sin(time * 2.4) * 5;
        ctx.fillStyle = '#03060a';
        ctx.beginPath();
        ctx.arc(w / 2 + wobble, 120, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w / 2 + wobble, 212, 74, 54, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Glinting glasses on nocturnal anchor
        ctx.fillStyle = '#d9eeff';
        ctx.fillRect(w / 2 - 19 + wobble, 113, 13, 6);
        ctx.fillRect(w / 2 + 6 + wobble, 113, 13, 6);
      } else if (this.mode === 'eyes') {
        const jx = (Math.random() - 0.5) * (3 + horrorLevel * 5);
        const jy = (Math.random() - 0.5) * (2 + horrorLevel * 4);
        const blinking = Math.sin(time * 0.68) > 0.965;

        for (const side of [-1, 1]) {
          const ex = w / 2 + side * 82 + jx;
          const ey = 128 + jy;
          // Dark orbital shadow around eye
          const og = ctx.createRadialGradient(ex, ey, 16, ex, ey, 68);
          og.addColorStop(0, 'rgba(0,0,0,0.85)');
          og.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(ex, ey, 68, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#edf3fa';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 50, blinking ? 2.5 : 27, 0, 0, Math.PI * 2);
          ctx.fill();

          if (!blinking) {
            const lookX = Math.sin(time * 1.2) * 8;
            ctx.fillStyle = '#090a0e';
            ctx.beginPath();
            ctx.arc(ex + lookX, ey, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ff282e';
            ctx.beginPath();
            ctx.arc(ex + lookX, ey, 4.5, 0, Math.PI * 2);
            ctx.fill();
            // Wet glossy eye catchlight
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ex + lookX - 5, ey - 5, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (this.mode === 'camera') {
        ctx.strokeStyle = 'rgba(130, 230, 155, 0.58)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(14, 14, w - 28, h - 28);

        if (Math.floor(time * 2) % 2 === 0) {
          ctx.fillStyle = '#ff2424';
          ctx.beginPath();
          ctx.arc(36, 36, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#b9f0c4';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('REC  APT-29  01:47  CAM-01', 52, 42);

        // Room silhouette & tall stalking figure standing right behind Valera's sofa!
        ctx.strokeStyle = 'rgba(130, 210, 150, 0.35)';
        ctx.strokeRect(72, 74, 240, 142);
        ctx.fillStyle = 'rgba(85, 130, 95, 0.35)';
        ctx.fillRect(102, 166, 180, 48);
        ctx.fillStyle = '#020403';
        ctx.fillRect(172, 78, 40, 108);
        ctx.beginPath();
        ctx.arc(192, 68, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(184, 65, 4, 4);
        ctx.fillRect(196, 65, 4, 4);
      } else if (this.mode === 'red_alert') {
        ctx.fillStyle = '#ff2832';
        ctx.font = 'bold 28px monospace';
        ctx.textAlign = 'center';
        const msg = Math.floor(time * 3) % 2 === 0 ? 'DO NOT LOOK BACK' : 'OPEN THE FRIDGE';
        ctx.fillText(msg, w / 2 + (Math.random() - 0.5) * 9, 140);
      }

      if (this.subtitle) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.76)';
        ctx.fillRect(0, h - 46, w, 46);
        ctx.fillStyle = this.mode === 'red_alert' ? '#ff444c' : '#e8f4ff';
        ctx.font = 'bold 17px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.subtitle, w / 2, h - 17);
      }

      // Curved CRT tube edge vignette + scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.68)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      this.texture.needsUpdate = true;
    }
  }

  window.ODNUSHKA_TEXTURES = {
    createDarkApartmentEnvMap,
    createSovietWallpaperMaterial,
    createWallCarpetMaterial,
    createParquetFloorMaterial,
    createKitchenTileMaterial,
    createLinoleumMaterial,
    createSovietWoodMaterial,
    createMinskFridgeMaterial,
    createFrontDoorMaterial,
    createPCMonitorMaterial,
    LiveCRTScreen,
  };
})();
