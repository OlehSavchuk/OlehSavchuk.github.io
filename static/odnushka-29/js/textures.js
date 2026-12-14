// ODNUSHKA // 29m² — Procedural Post-Soviet Apartment Textures & Live CRT Broadcast Screen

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
    for (let i = 0; i < w * 2.2; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 4;
      ctx.fillStyle = rand() > 0.5 ? `rgba(0,0,0,${alpha * rand()})` : `rgba(60,48,30,${alpha * 0.6 * rand()})`;
      ctx.fillRect(x, y, s, s);
    }
  }

  // Yellowed peeling Soviet diamond-floral wallpaper with damp stains
  function createSovietWallpaperMaterial(aniso, rx = 3, ry = 1.5) {
    const size = 512;
    const c = makeCanvas(size);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b3727';
    ctx.fillRect(0, 0, size, size);

    // Subtle vertical wallpaper strip seams
    for (let x = 0; x < size; x += 128) {
      ctx.fillStyle = 'rgba(18, 15, 10, 0.35)';
      ctx.fillRect(x, 0, 3, size);
      ctx.fillStyle = 'rgba(90, 82, 58, 0.16)';
      ctx.fillRect(x + 3, 0, 2, size);
    }

    // Faded vintage diamond lattice & floral motifs
    ctx.strokeStyle = 'rgba(84, 76, 50, 0.42)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let y = 0; y <= size; y += step) {
      for (let x = 0; x <= size; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - 24);
        ctx.lineTo(x + 24, y);
        ctx.lineTo(x, y + 24);
        ctx.lineTo(x - 24, y);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = 'rgba(98, 86, 56, 0.35)';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Damp ceiling leak blotches & yellowed aging gradient
    const topStain = ctx.createLinearGradient(0, 0, 0, 120);
    topStain.addColorStop(0, 'rgba(16, 14, 10, 0.65)');
    topStain.addColorStop(1, 'rgba(16, 14, 10, 0)');
    ctx.fillStyle = topStain;
    ctx.fillRect(0, 0, size, 120);

    const botStain = ctx.createLinearGradient(0, size - 90, 0, size);
    botStain.addColorStop(0, 'rgba(12, 10, 8, 0)');
    botStain.addColorStop(1, 'rgba(12, 10, 8, 0.58)');
    ctx.fillStyle = botStain;
    ctx.fillRect(0, size - 90, size, 90);

    addGrime(ctx, size, size, 101, 0.16);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      roughness: 0.92,
      metalness: 0.02,
    });
  }

  // The iconic Soviet Wall Carpet (Ковёр) hung above the sagging sofa!
  function createWallCarpetMaterial(aniso) {
    const w = 512, h = 320;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // Deep faded Soviet crimson-burgundy wool base
    ctx.fillStyle = '#4a1414';
    ctx.fillRect(0, 0, w, h);

    // Ornate layered borders
    ctx.strokeStyle = '#9c7838';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#1c0b0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = '#7d201c';
    ctx.lineWidth = 14;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.strokeStyle = '#b08b46';
    ctx.lineWidth = 3;
    ctx.strokeRect(54, 54, w - 108, h - 108);

    // Repeating border diamonds
    ctx.fillStyle = '#a8833e';
    for (let x = 24; x < w - 24; x += 22) {
      ctx.fillRect(x, 25, 8, 6);
      ctx.fillRect(x, h - 31, 8, 6);
    }

    // Center medallion (classic geometric carpet centerpiece)
    ctx.save();
    ctx.translate(w / 2, h / 2);
    const drawDiamond = (rx, ry, fill, stroke) => {
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.lineTo(rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(-rx, 0);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 4; ctx.stroke(); }
    };
    drawDiamond(140, 82, '#280a0b', '#b58d46');
    drawDiamond(95, 55, '#591817', '#c49b52');
    drawDiamond(48, 28, '#1a0707', '#b58d46');
    drawDiamond(18, 10, '#a8833e', null);
    ctx.restore();

    // Woven wool texture grain
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, y, w, 1);
    }
    addGrime(ctx, w, h, 202, 0.14);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.96,
      metalness: 0.0,
    });
  }

  // Scuffed Soviet herringbone wooden parquet flooring
  function createParquetFloorMaterial(aniso, rx = 3, ry = 3) {
    const size = 512;
    const c = makeCanvas(size);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#24180e';
    ctx.fillRect(0, 0, size, size);

    const rand = mulberry32(303);
    const plankW = 64, plankH = 22;
    for (let y = 0; y < size; y += plankH) {
      const off = ((y / plankH) % 2) * 32;
      for (let x = -32; x < size + 32; x += plankW) {
        const shade = 26 + Math.floor(rand() * 20);
        ctx.fillStyle = `rgb(${shade + 14}, ${shade + 2}, ${Math.max(6, shade - 10)})`;
        ctx.fillRect(x + off + 1, y + 1, plankW - 2, plankH - 2);
        ctx.strokeStyle = 'rgba(8, 5, 3, 0.72)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + off, y, plankW, plankH);
      }
    }
    addGrime(ctx, size, size, 304, 0.18);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      roughness: 0.72,
      metalness: 0.05,
    });
  }

  // Dingy Soviet ceramic kitchen tiles
  function createKitchenTileMaterial(aniso, rx = 2, ry = 2) {
    const size = 512;
    const c = makeCanvas(size);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#383d38';
    ctx.fillRect(0, 0, size, size);

    const rand = mulberry32(404);
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const v = 52 + Math.floor(rand() * 14);
        ctx.fillStyle = `rgb(${v}, ${v + 5}, ${v + 2})`;
        ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
        ctx.strokeStyle = '#141513';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, step, step);
      }
    }
    addGrime(ctx, size, size, 405, 0.2);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      roughness: 0.55,
      metalness: 0.08,
    });
  }

  // Old Soviet dark brown/ochre linoleum for kitchen & entryway
  function createLinoleumMaterial(aniso, rx = 2, ry = 3) {
    const size = 256;
    const c = makeCanvas(size);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#292219';
    ctx.fillRect(0, 0, size, size);
    const rand = mulberry32(505);
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const v = rand() > 0.5 ? 'rgba(65,54,36,0.35)' : 'rgba(14,11,8,0.45)';
      ctx.fillStyle = v;
      ctx.fillRect(x, y, 2 + rand() * 5, 2 + rand() * 3);
    }
    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx, ry, aniso }),
      roughness: 0.65,
      metalness: 0.05,
    });
  }

  // Aged enamel Minsk-15 Fridge Front with logo badge & faded calendar
  function createMinskFridgeMaterial(aniso) {
    const w = 256, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9e9c8f';
    ctx.fillRect(0, 0, w, h);

    // Slight rust stains along lower corners & door seam
    const rust = ctx.createLinearGradient(0, h - 80, 0, h);
    rust.addColorStop(0, 'rgba(72, 42, 22, 0)');
    rust.addColorStop(1, 'rgba(62, 34, 18, 0.45)');
    ctx.fillStyle = rust;
    ctx.fillRect(0, h - 80, w, 80);

    // Chrome badge "МИНСК-15"
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(46, 54, 164, 30);
    ctx.strokeStyle = '#c8c8be';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 54, 164, 30);
    ctx.fillStyle = '#d8d6c8';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('МИНСК-15', w / 2, 75);

    // Yellowed sticky note & faded magnet
    ctx.fillStyle = '#9c8b44';
    ctx.fillRect(38, 162, 76, 66);
    ctx.fillStyle = '#241e12';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('BEER', 76, 188);
    ctx.fillText('DO NOT', 76, 204);
    ctx.fillText('FORGET', 76, 218);

    addGrime(ctx, w, h, 606, 0.14);

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.42,
      metalness: 0.18,
    });
  }

  // Quilted brown Soviet padded leatherette front door
  function createFrontDoorMaterial(aniso) {
    const w = 256, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#24150e';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#120905';
    ctx.lineWidth = 3;
    const step = 64;
    for (let y = 0; y <= h; y += step) {
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + step, y + step);
        ctx.moveTo(x + step, y);
        ctx.lineTo(x, y + step);
        ctx.stroke();

        // Brass upholster stud
        ctx.fillStyle = '#6b5328';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Peephole ring
    ctx.fillStyle = '#090909';
    ctx.beginPath();
    ctx.arc(w / 2, 160, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8f7236';
    ctx.lineWidth = 3;
    ctx.stroke();

    return new THREE.MeshStandardMaterial({
      map: toTex(c, { rx: 1, ry: 1, aniso }),
      roughness: 0.78,
      metalness: 0.12,
    });
  }

  // Valera's glowing skuf PC monitor texture
  function createPCMonitorMaterial() {
    const w = 256, h = 160;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#090f12';
    ctx.fillRect(0, 0, w, h);

    // Frozen tank defeat screen
    ctx.fillStyle = '#7a1c1c';
    ctx.fillRect(16, 16, w - 32, 34);
    ctx.fillStyle = '#f2c8b0';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DEFEAT', w / 2, 39);

    ctx.fillStyle = '#5e8868';
    ctx.font = '11px monospace';
    ctx.fillText('PROKHOROVKA // TIER VIII', w / 2, 72);
    ctx.fillStyle = '#9aa89e';
    ctx.fillText('TEAMMATE: "uninstall bro"', w / 2, 98);
    ctx.fillStyle = '#d4822a';
    ctx.fillText('GET A COLD ONE FROM MINSK', w / 2, 130);

    const tex = toTex(c, { rx: 1, ry: 1, aniso: 4 });
    return new THREE.MeshBasicMaterial({ map: tex });
  }

  // LIVE PROCEDURAL CRT TELEVISION SCREEN (Updates dynamically with static, eyes, CCTV, horror!)
  class LiveCRTScreen {
    constructor() {
      this.w = 256;
      this.h = 192;
      this.canvas = makeCanvas(this.w, this.h);
      this.ctx = this.canvas.getContext('2d');
      this.texture = new THREE.CanvasTexture(this.canvas);
      if (THREE.SRGBColorSpace) this.texture.colorSpace = THREE.SRGBColorSpace;
      this.material = new THREE.MeshBasicMaterial({ map: this.texture });

      this.mode = 'broadcast'; // 'static' | 'broadcast' | 'eyes' | 'camera' | 'red_alert' | 'off'
      this.subtitle = 'CH-04 // LATE NIGHT';
      this.accentColor = '#8bc4ff';
      this.accum = 0;
      this.blinkTimer = 0;
      this.frame = 0;
    }

    setMode(mode, subtitle = '') {
      this.mode = mode;
      if (subtitle !== undefined) this.subtitle = subtitle;
    }

    update(dt, time, horrorLevel = 0) {
      this.accum += dt;
      // Refresh CRT canvas at ~18 FPS for authentic crusty analog TV vibe & zero perf overhead
      if (this.accum < 0.055) return;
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

      // Base phosphor screen color
      ctx.fillStyle = this.mode === 'red_alert' ? '#1c0305' : this.mode === 'camera' ? '#070b08' : '#081018';
      ctx.fillRect(0, 0, w, h);

      // Analog snow noise speckles
      const noiseCount = this.mode === 'static' ? 1400 : 320 + Math.floor(horrorLevel * 400);
      for (let i = 0; i < noiseCount; i++) {
        const nx = Math.random() * w;
        const ny = Math.random() * h;
        const v = Math.floor(70 + Math.random() * 185);
        ctx.fillStyle = this.mode === 'red_alert'
          ? `rgba(${v}, 20, 25, 0.55)`
          : `rgba(${v - 20}, ${v}, ${Math.min(255, v + 20)}, 0.42)`;
        ctx.fillRect(nx, ny, 2 + Math.random() * 3, 2);
      }

      if (this.mode === 'broadcast') {
        // Distorted late-night silhouette announcer + test bars
        ctx.fillStyle = 'rgba(130, 175, 220, 0.14)';
        ctx.fillRect(0, 14, w, 24);
        ctx.fillStyle = '#9fd0ff';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('RUBIN CH-04  LIVE', 12, 30);

        // Creepy vague silhouette of a late-night host leaning forward
        const wobble = Math.sin(time * 2.5) * 4;
        ctx.fillStyle = '#03060a';
        ctx.beginPath();
        ctx.arc(w / 2 + wobble, 82, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w / 2 + wobble, 142, 48, 36, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Pale glowing glasses / eyes on host
        ctx.fillStyle = '#cfe8ff';
        ctx.fillRect(w / 2 - 12 + wobble, 77, 8, 4);
        ctx.fillRect(w / 2 + 4 + wobble, 77, 8, 4);
      } else if (this.mode === 'eyes') {
        // Giant unblinking hollow monochrome eyes filling the CRT screen!
        const jitterX = (Math.random() - 0.5) * (2 + horrorLevel * 4);
        const jitterY = (Math.random() - 0.5) * (2 + horrorLevel * 3);
        const blinking = Math.sin(time * 0.7) > 0.96;

        for (const side of [-1, 1]) {
          const ex = w / 2 + side * 56 + jitterX;
          const ey = 86 + jitterY;
          ctx.fillStyle = '#e8eef5';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 34, blinking ? 2 : 18, 0, 0, Math.PI * 2);
          ctx.fill();

          if (!blinking) {
            ctx.fillStyle = '#050608';
            ctx.beginPath();
            ctx.arc(ex + Math.sin(time * 1.3) * 5, ey, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ff3838';
            ctx.beginPath();
            ctx.arc(ex + Math.sin(time * 1.3) * 5, ey, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (this.mode === 'camera') {
        // Eerie green/monochrome surveillance feed: "BEHIND YOUR SOFA"
        ctx.strokeStyle = 'rgba(130, 220, 150, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        // Red blinking REC dot
        if (Math.floor(time * 2) % 2 === 0) {
          ctx.fillStyle = '#ff2222';
          ctx.beginPath();
          ctx.arc(24, 24, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#b4e8bf';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('REC  APT-29  03:14', 36, 28);

        // Grainy room perspective lines + tall dark silhouette standing behind sofa!
        ctx.strokeStyle = 'rgba(130, 200, 145, 0.3)';
        ctx.strokeRect(48, 52, 160, 96);
        // Sofa shape
        ctx.fillStyle = 'rgba(90, 130, 100, 0.35)';
        ctx.fillRect(68, 114, 120, 32);
        // Tall looming Stalker standing directly behind the sofa
        ctx.fillStyle = '#020403';
        ctx.fillRect(114, 54, 28, 72);
        ctx.beginPath();
        ctx.arc(128, 48, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(123, 46, 3, 3);
        ctx.fillRect(130, 46, 3, 3);
      } else if (this.mode === 'red_alert') {
        ctx.fillStyle = '#ff2a34';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        const msg = Math.floor(time * 3) % 2 === 0 ? 'DO NOT LOOK BACK' : 'OPEN THE FRIDGE';
        ctx.fillText(msg, w / 2 + (Math.random() - 0.5) * 6, 94);
      }

      // Subtitle bar along bottom of CRT glass
      if (this.subtitle) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(0, h - 34, w, 34);
        ctx.fillStyle = this.mode === 'red_alert' ? '#ff444c' : '#e6f2ff';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.subtitle, w / 2, h - 13);
      }

      // Analog CRT scanlines + rolling horizontal sync bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }
      const barY = (this.frame * 5) % h;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, barY, w, 12);

      this.texture.needsUpdate = true;
    }
  }

  window.ODNUSHKA_TEXTURES = {
    createSovietWallpaperMaterial,
    createWallCarpetMaterial,
    createParquetFloorMaterial,
    createKitchenTileMaterial,
    createLinoleumMaterial,
    createMinskFridgeMaterial,
    createFrontDoorMaterial,
    createPCMonitorMaterial,
    LiveCRTScreen,
  };
})();
