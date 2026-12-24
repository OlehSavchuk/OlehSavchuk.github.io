// ODNUSHKA // MIDWEST 1924 — Ground Floor Furnishings:
// Entry Foyer, Parlor (Zenith TV, Fireplace + Rushnyk + Kharkiv Photo, Tufted Sofa, Persian Rug, Lamp),
// Dining Room (Oak Table, Slatted Chairs, 5-Arm Brass Chandelier) & Country Kitchen (Cabinetry, Apron Sink, Fridge, Stove)

(function () {
  'use strict';

  function makeCanvasTex(w, h, drawFn, { repeatX = 1, repeatY = 1, clamp = true } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildFolkPillowMat() {
    const tex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#5c1d1a';
      ctx.fillRect(0, 0, w, h);
      // Horizontal woven ochre & cream folk bands
      const bands = [
        { y: 18, h: 10, c: '#a87a34' }, { y: 32, h: 4, c: '#1c1412' },
        { y: 56, h: 16, c: '#7a2520' }, { y: 92, h: 4, c: '#1c1412' },
        { y: 100, h: 10, c: '#a87a34' },
      ];
      for (const b of bands) { ctx.fillStyle = b.c; ctx.fillRect(0, b.y, w, b.h); }
      // Geometric folk diamonds across center
      ctx.strokeStyle = '#cfb06e'; ctx.lineWidth = 2.5;
      for (let x = 8; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x + 12, 48); ctx.lineTo(x + 22, 64);
        ctx.lineTo(x + 12, 80); ctx.lineTo(x + 2, 64);
        ctx.closePath(); ctx.stroke();
        ctx.fillStyle = '#1d1413';
        ctx.fillRect(x + 10, 62, 4, 4);
      }
      // Subtle linen weave crosshatch
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let i = 0; i < w; i += 4) { ctx.fillRect(i, 0, 1, h); ctx.fillRect(0, i, w, 1); }
    }, { clamp: false });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.94, metalness: 0.0 });
  }

  function buildPlaidBlanketMat() {
    const tex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#253528'; // Deep winter pine green
      ctx.fillRect(0, 0, w, h);
      // Burgundy wide tartan bars
      ctx.fillStyle = 'rgba(110, 32, 28, 0.72)';
      ctx.fillRect(0, 22, w, 26); ctx.fillRect(0, 86, w, 26);
      ctx.fillRect(22, 0, 26, h); ctx.fillRect(86, 0, 26, h);
      // Charcoal intersecting stripes
      ctx.fillStyle = 'rgba(18, 20, 22, 0.65)';
      ctx.fillRect(0, 56, w, 12); ctx.fillRect(56, 0, 12, h);
      // Fine ochre gold overcheck threads
      ctx.fillStyle = 'rgba(202, 152, 62, 0.85)';
      ctx.fillRect(0, 34, w, 2); ctx.fillRect(0, 98, w, 2);
      ctx.fillRect(34, 0, 2, h); ctx.fillRect(98, 0, 2, h);
      ctx.fillStyle = 'rgba(220, 208, 184, 0.25)';
      for (let i = 0; i < w; i += 3) { ctx.fillRect(i, 0, 1, h); }
    }, { repeatX: 2, repeatY: 2, clamp: false });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide });
  }

  function buildRugFringeMat() {
    const tex = makeCanvasTex(64, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        const shade = 168 + ((y * 17) % 34);
        const len = w * (0.76 + ((y * 13) % 22) * 0.01);
        ctx.fillStyle = `rgb(${shade}, ${shade - 12}, ${shade - 34})`;
        ctx.fillRect(0, y, len, 2);
      }
      // Subtle knotted hem binding along inner edge
      ctx.fillStyle = '#5c3c28';
      ctx.fillRect(0, 0, 6, h);
    }, { clamp: true });
    return new THREE.MeshStandardMaterial({
      map: tex, alphaTest: 0.35, transparent: true, roughness: 0.96, side: THREE.DoubleSide,
    });
  }

  function buildBrassNameplateMat() {
    const tex = makeCanvasTex(256, 64, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#7c5d26'); g.addColorStop(0.5, '#b89242'); g.addColorStop(1, '#6a4e1e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#3c2a0d'; ctx.lineWidth = 4;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#241806';
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('KHARKIV \u2022 2021', w / 2, h / 2 + 1);
      // Corner rivets
      for (const [rx, ry] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) {
        ctx.beginPath(); ctx.arc(rx, ry, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }, { clamp: true });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.82 });
  }

  function buildDishTowelMat() {
    const tex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#cfc5b0';
      ctx.fillRect(0, 0, w, h);
      // Vintage faded crimson & navy ticking stripes
      ctx.fillStyle = '#7e2a26';
      ctx.fillRect(14, 0, 8, h); ctx.fillRect(w - 22, 0, 8, h);
      ctx.fillStyle = '#2c3d52';
      ctx.fillRect(26, 0, 3, h); ctx.fillRect(w - 29, 0, 3, h);
      ctx.fillStyle = 'rgba(80, 68, 52, 0.14)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
      for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 1, h);
    }, { clamp: true });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide });
  }

  function buildGroceryNoteMat() {
    const tex = makeCanvasTex(160, 200, (ctx, w, h) => {
      ctx.fillStyle = '#e5dac0';
      ctx.fillRect(0, 0, w, h);
      // Lined notepad horizontal blue lines + pink margin
      ctx.strokeStyle = 'rgba(90, 130, 175, 0.35)'; ctx.lineWidth = 1;
      for (let y = 34; y < h - 10; y += 20) {
        ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(w - 8, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(175, 70, 70, 0.38)';
      ctx.beginPath(); ctx.moveTo(26, 8); ctx.lineTo(26, h - 8); ctx.stroke();
      // Handwritten ballpoint grocery items
      ctx.fillStyle = '#1f2b42';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('GROCERIES', 34, 24);
      ctx.font = 'italic 13px Georgia, serif';
      const lines = ['- Milk & eggs', '- Rye bread', '- Matches', '- Candles', '- Salt (2lb)', 'Call Mama!'];
      lines.forEach((line, idx) => ctx.fillText(line, 32, 50 + idx * 20));
      // Subtle crumpled shadow corner
      ctx.fillStyle = 'rgba(40, 32, 18, 0.14)';
      ctx.fillRect(0, h - 14, w, 14);
    }, { clamp: true });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, side: THREE.DoubleSide });
  }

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

    // 2. LIVING ROOM / PARLOR: Zenith CRT TV, Fireplace w/ Ukrainian Rushnyk & Framed Kharkiv Photo,
    //    Sculpted Tufted Sofa, Soviet/Persian Rug, Coffee Table & Floor Lamp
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

    // Red Brick Fireplace with Dying Embers, Embroidered Ukrainian Rushnyk & Framed Antique Kharkiv Photo!
    h.addBox(-4.88, 1.44, -0.2, 0.58, 2.88, 1.65, M.brick, { level: 'ground' });
    const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.92), M.plasticDark);
    firebox.position.set(-4.62, 0.38, -0.2); S.add(firebox);
    const embers = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.08, 0.62),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff4a12').multiplyScalar(1.8) })
    );
    embers.position.set(-4.64, 0.08, -0.2); S.add(embers);
    const mantel = new THREE.Mesh(roundedBox(0.72, 0.1, 1.88, 0.018, 3), M.woodDark);
    mantel.position.set(-4.82, 1.38, -0.2); mantel.castShadow = true; mantel.receiveShadow = true; S.add(mantel);
    const rushnyk = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.44), M.rushnyk);
    rushnyk.rotation.y = Math.PI / 2; rushnyk.position.set(-4.56, 1.72, -0.2); S.add(rushnyk);
    h.rushnykMesh = rushnyk;

    // Sculpted Dark-Oak Beveled Picture Frame w/ Antique Sepia Kharkiv Photo & Brass Nameplate above Rushnyk!
    const photoMount = new THREE.Group();
    photoMount.position.set(-4.56, 2.34, -0.2);
    photoMount.rotation.y = Math.PI / 2;
    const photoTilt = new THREE.Group();
    photoTilt.rotation.x = 0.085; // Gently tilted down toward the parlor!
    const pw = 0.56, ph = 0.42, rail = 0.048, depth = 0.036;
    const frameBacking = new THREE.Mesh(new THREE.BoxGeometry(pw + rail * 1.6, ph + rail * 1.6, 0.014), M.plasticDark);
    frameBacking.position.z = -0.01;
    // Beveled dark oak outer frame rails (top, bottom, left, right)
    const hRailGeo = roundedBox(pw + rail * 2 - 0.016, rail - 0.014, depth, 0.01, 2);
    const vRailGeo = roundedBox(rail - 0.014, ph + 0.004, depth, 0.01, 2);
    const topRail = new THREE.Mesh(hRailGeo, M.woodDark); topRail.position.set(0, (ph + rail) * 0.5 + 0.004, 0.008);
    const botRail = new THREE.Mesh(hRailGeo, M.woodDark); botRail.position.set(0, -(ph + rail) * 0.5 - 0.004, 0.008);
    const leftRail = new THREE.Mesh(vRailGeo, M.woodDark); leftRail.position.set(-(pw + rail) * 0.5 - 0.004, 0, 0.008);
    const rightRail = new THREE.Mesh(vRailGeo, M.woodDark); rightRail.position.set((pw + rail) * 0.5 + 0.004, 0, 0.008);
    topRail.castShadow = botRail.castShadow = leftRail.castShadow = rightRail.castShadow = true;
    // Inner antique gilt brass fillet trim surrounding photo
    const giltHGeo = new THREE.BoxGeometry(pw + 0.016, 0.012, 0.018);
    const giltVGeo = new THREE.BoxGeometry(0.012, ph + 0.016, 0.018);
    const gTop = new THREE.Mesh(giltHGeo, M.brass); gTop.position.set(0, ph * 0.5 + 0.004, 0.012);
    const gBot = new THREE.Mesh(giltHGeo, M.brass); gBot.position.set(0, -ph * 0.5 - 0.004, 0.012);
    const gL = new THREE.Mesh(giltVGeo, M.brass); gL.position.set(-pw * 0.5 - 0.004, 0, 0.012);
    const gR = new THREE.Mesh(giltVGeo, M.brass); gR.position.set(pw * 0.5 + 0.004, 0, 0.012);
    // High-res Kharkiv avenue winter photo plane (exact 4:3 matching 640x480)
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), M.kharkivPhoto);
    photoPlane.position.z = 0.014;
    photoTilt.add(frameBacking, topRail, botRail, leftRail, rightRail, gTop, gBot, gL, gR, photoPlane);
    // Brass hanging wire & nail above the frame on the chimney brick
    const wireGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 0.24, 6);
    for (const side of [-1, 1]) {
      const wire = new THREE.Mesh(wireGeo, M.brass);
      wire.position.set(side * 0.10, ph * 0.5 + 0.08, -0.022);
      wire.rotation.z = side * 0.92;
      photoMount.add(wire);
    }
    const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.022, 10), M.brass);
    nail.rotation.x = Math.PI / 2; nail.position.set(0, ph * 0.5 + 0.145, -0.024);
    // Tiny engraved brass nameplate directly below the frame (cleanly above rushnyk!)
    const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.042, 0.012), buildBrassNameplateMat());
    nameplate.position.set(0, -ph * 0.5 - rail - 0.05, -0.022);
    photoMount.add(photoTilt, nail, nameplate);
    S.add(photoMount);

    // High-Res Soviet/Persian Parlor Rug (M.vintageRug) with Combed Tasseled Fringe Strips!
    const rugEdgeMat = new THREE.MeshStandardMaterial({ color: 0x3a1816, roughness: 0.96 });
    const rugPad = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.011, 1.92), rugEdgeMat);
    rugPad.position.set(-3.3, 0.006, 0.42); rugPad.receiveShadow = true; S.add(rugPad);
    const rugTop = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.92), M.vintageRug);
    rugTop.rotation.x = -Math.PI / 2;
    rugTop.position.set(-3.3, 0.0125, 0.42); rugTop.receiveShadow = true; S.add(rugTop);
    const fringeMat = buildRugFringeMat();
    const fringeGeo = new THREE.PlaneGeometry(0.115, 1.90);
    for (const dir of [-1, 1]) {
      const fringe = new THREE.Mesh(fringeGeo, fringeMat);
      fringe.rotation.x = -Math.PI / 2;
      if (dir < 0) fringe.rotation.z = Math.PI;
      fringe.position.set(-3.3 + dir * (2.56 * 0.5 + 0.052), 0.0122, 0.42);
      fringe.receiveShadow = true;
      S.add(fringe);
    }

    // Draped Sheer Curtains flanking Parlor & Dining Windows + Mantel Candles on Brass Saucers
    for (const [cx, cz, rotY] of [[-5.1, -3.15, Math.PI / 2], [-5.1, -1.55, Math.PI / 2], [-5.1, 1.15, Math.PI / 2], [-5.1, 2.75, Math.PI / 2], [-4.28, 3.9, 0], [-2.22, 3.9, 0], [2.22, 3.9, 0], [4.28, 3.9, 0]]) {
      const curt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 2.1, 10, 1, true, 0, Math.PI), M.curtain);
      curt.position.set(cx, 1.55, cz); curt.rotation.y = rotY; S.add(curt);
    }
    const candleWaxMat = new THREE.MeshStandardMaterial({ color: 0xdfd0a8, roughness: 0.7 });
    const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffaa38').multiplyScalar(2.4) });
    const saucerGeo = new THREE.CylinderGeometry(0.056, 0.042, 0.014, 14);
    for (const [cz, ch] of [[-0.74, 0.15], [0.36, 0.12]]) {
      const saucer = new THREE.Mesh(saucerGeo, M.brass);
      saucer.position.set(-4.52, 1.437, cz); S.add(saucer);
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.026, ch, 10), candleWaxMat);
      candle.position.set(-4.52, 1.44 + ch * 0.5, cz); S.add(candle);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), flameMat);
      flame.scale.set(0.78, 1.35, 0.78);
      flame.position.set(-4.52, 1.455 + ch, cz); S.add(flame);
    }

    // SCULPTED TUFTED PARLOR SOFA (Beveled Seat Cushions, Tufted Backrest Dimples, Rolled Arms, Tapered Oak Feet, Pillows & Plaid Throw)
    const sofa = new THREE.Group(); sofa.position.set(-3.3, 0, 1.9);
    const tuftDarkMat = new THREE.MeshStandardMaterial({ color: 0x241d1a, roughness: 0.96 });
    const sofaLegGeo = new THREE.CylinderGeometry(0.032, 0.018, 0.15, 12);
    const ferruleGeo = new THREE.CylinderGeometry(0.02, 0.018, 0.032, 10);
    for (const [lx, lz] of [[-0.98, -0.35], [0.98, -0.35], [-0.98, 0.35], [0.98, 0.35], [0, -0.35], [0, 0.35]]) {
      const leg = new THREE.Mesh(sofaLegGeo, M.woodDark);
      leg.position.set(lx, 0.075, lz); leg.castShadow = true; sofa.add(leg);
      const fer = new THREE.Mesh(ferruleGeo, M.brass);
      fer.position.set(lx, 0.016, lz); sofa.add(fer);
    }
    // Upholstered base deck & carved walnut bottom trim rail
    const sofaDeck = new THREE.Mesh(roundedBox(2.08, 0.17, 0.86, 0.03, 3), M.sofaFabric);
    sofaDeck.position.set(0, 0.225, 0.01); sofaDeck.castShadow = true; sofaDeck.receiveShadow = true;
    const frontWoodTrim = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.034, 0.028), M.woodDark);
    frontWoodTrim.position.set(0, 0.152, -0.418);
    // Solid upholstered rear backframe & carved oak top crest rail
    const backShell = new THREE.Mesh(roundedBox(1.98, 0.62, 0.16, 0.036, 4), M.sofaFabric);
    backShell.position.set(0, 0.66, 0.38); backShell.castShadow = true; backShell.receiveShadow = true;
    const crestRail = new THREE.Mesh(roundedBox(1.94, 0.042, 0.065, 0.012, 2), M.woodDark);
    crestRail.position.set(0, 1.005, 0.39);
    sofa.add(sofaDeck, frontWoodTrim, backShell, crestRail);

    // 3 Deeply Beveled Seat Cushions + 3 Sculpted Tufted Backrest Cushions w/ Instanced Button Dimples
    const seatGeo = roundedBox(0.56, 0.145, 0.78, 0.046, 5);
    const backGeo = roundedBox(0.555, 0.445, 0.21, 0.046, 5);
    const btnGeo = new THREE.CylinderGeometry(0.02, 0.014, 0.022, 10);
    btnGeo.rotateX(Math.PI / 2);
    const dimpleRingGeo = new THREE.TorusGeometry(0.024, 0.008, 6, 12);
    const tuftOffsets = [[-0.145, 0.105], [0.145, 0.105], [0, 0.0], [-0.145, -0.105], [0.145, -0.105]];
    const dimplesInst = new THREE.InstancedMesh(dimpleRingGeo, tuftDarkMat, tuftOffsets.length * 3);
    const btnsInst = new THREE.InstancedMesh(btnGeo, tuftDarkMat, tuftOffsets.length * 3);
    const dummyObj = new THREE.Object3D();
    let tuftIdx = 0;
    for (let i = -1; i <= 1; i++) {
      const seat = new THREE.Mesh(seatGeo, M.sofaFabric);
      seat.position.set(i * 0.635, i === 0 ? 0.376 : 0.386, -0.04);
      if (i === 0) seat.rotation.x = 0.018;
      seat.castShadow = true; seat.receiveShadow = true;
      sofa.add(seat);

      const backGrp = new THREE.Group();
      backGrp.position.set(i * 0.635, 0.685, 0.285);
      backGrp.rotation.x = 0.14;
      const backMesh = new THREE.Mesh(backGeo, M.sofaFabric);
      backMesh.castShadow = true; backMesh.receiveShadow = true;
      backGrp.add(backMesh);
      sofa.add(backGrp);

      // 5 diamond-tufted recessed button dimples per backrest cushion (instanced in sofa space)
      backGrp.updateMatrix();
      for (const [bx, by] of tuftOffsets) {
        dummyObj.position.set(bx, by, -0.102); dummyObj.rotation.set(0, 0, 0); dummyObj.updateMatrix();
        dimplesInst.setMatrixAt(tuftIdx, backGrp.matrix.clone().multiply(dummyObj.matrix));
        dummyObj.position.set(bx, by, -0.106); dummyObj.updateMatrix();
        btnsInst.setMatrixAt(tuftIdx, backGrp.matrix.clone().multiply(dummyObj.matrix));
        tuftIdx++;
      }
    }
    dimplesInst.instanceMatrix.needsUpdate = true;
    btnsInst.instanceMatrix.needsUpdate = true;
    sofa.add(dimplesInst, btnsInst);

    // Curved Cylindrical Rolled Armrests + Carved Walnut Scroll Front Medallions & Instanced Brass Studs
    const armSideGeo = roundedBox(0.16, 0.41, 0.85, 0.036, 3);
    const armRollGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.90, 18);
    armRollGeo.rotateX(Math.PI / 2);
    const armCapGeo = new THREE.CylinderGeometry(0.086, 0.086, 0.022, 16);
    armCapGeo.rotateX(Math.PI / 2);
    const tackGeo = new THREE.SphereGeometry(0.007, 6, 6);
    const tacksInst = new THREE.InstancedMesh(tackGeo, M.brass, 14);
    let tackIdx = 0;
    for (const side of [-1, 1]) {
      const armSide = new THREE.Mesh(armSideGeo, M.sofaFabric);
      armSide.position.set(side * 1.00, 0.425, 0.01);
      armSide.castShadow = true; armSide.receiveShadow = true;
      const armRoll = new THREE.Mesh(armRollGeo, M.sofaFabric);
      armRoll.position.set(side * 1.035, 0.615, 0.01);
      armRoll.castShadow = true; armRoll.receiveShadow = true;
      const armCap = new THREE.Mesh(armCapGeo, M.woodDark);
      armCap.position.set(side * 1.035, 0.615, -0.442);
      sofa.add(armSide, armRoll, armCap);
      // Decorative brass upholstery tacks circling the scroll front
      for (let t = 0; t < 7; t++) {
        const ang = (t / 7) * Math.PI * 2;
        dummyObj.position.set(side * 1.035 + Math.cos(ang) * 0.098, 0.615 + Math.sin(ang) * 0.098, -0.448);
        dummyObj.rotation.set(0, 0, 0); dummyObj.updateMatrix();
        tacksInst.setMatrixAt(tackIdx++, dummyObj.matrix);
      }
    }
    tacksInst.instanceMatrix.needsUpdate = true;
    sofa.add(tacksInst);

    // 2 Angled Throw Pillows (Left: Crimson/Ochre Folk Weave, Right: Muted Charcoal Wool)
    const folkPillow = new THREE.Mesh(roundedBox(0.36, 0.34, 0.13, 0.06, 4), buildFolkPillowMat());
    folkPillow.position.set(-0.74, 0.585, 0.09);
    folkPillow.rotation.set(-0.24, 0.46, -0.14);
    folkPillow.castShadow = true; folkPillow.receiveShadow = true;
    const charcoalMat = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.95 });
    const charcoalPillow = new THREE.Mesh(roundedBox(0.34, 0.32, 0.12, 0.055, 4), charcoalMat);
    charcoalPillow.position.set(0.73, 0.575, 0.10);
    charcoalPillow.rotation.set(-0.26, -0.44, 0.12);
    charcoalPillow.castShadow = true; charcoalPillow.receiveShadow = true;
    sofa.add(folkPillow, charcoalPillow);

    // Draped Folded Plaid Throw Blanket over the Right Rolled Armrest (facing entryway!)
    const plaidMat = buildPlaidBlanketMat();
    const throwGrp = new THREE.Group();
    const armSaddleGeo = new THREE.CylinderGeometry(0.124, 0.124, 0.46, 16, 1, true, Math.PI * 0.48, Math.PI * 1.04);
    armSaddleGeo.rotateX(Math.PI / 2);
    const armSaddle = new THREE.Mesh(armSaddleGeo, plaidMat);
    armSaddle.position.set(1.035, 0.615, -0.04); armSaddle.castShadow = true;
    const outerDrape = new THREE.Mesh(roundedBox(0.024, 0.38, 0.46, 0.008, 2), plaidMat);
    outerDrape.position.set(1.16, 0.43, -0.04); outerDrape.rotation.z = 0.055; outerDrape.castShadow = true;
    const innerDrape = new THREE.Mesh(roundedBox(0.024, 0.18, 0.44, 0.008, 2), plaidMat);
    innerDrape.position.set(0.915, 0.54, -0.04); innerDrape.rotation.z = -0.08;
    const foldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.46), M.curtain);
    foldTrim.position.set(1.172, 0.235, -0.04);
    throwGrp.add(armSaddle, outerDrape, innerDrape, foldTrim);
    sofa.add(throwGrp);

    S.add(sofa); h.addCol('ground', -4.42, -2.18, 1.4, 2.42);

    // Coffee Table (grounded with 4 tapered oak legs + lower shelf) & Shaded Floor Lamp
    const cTable = new THREE.Mesh(roundedBox(1.15, 0.055, 0.64, 0.015, 2), M.woodDark);
    cTable.position.set(-3.3, 0.44, 0.38); cTable.castShadow = true; cTable.receiveShadow = true; S.add(cTable);
    const cLegGeo = new THREE.CylinderGeometry(0.024, 0.016, 0.43, 10);
    for (const [lx, lz] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) {
      const cLeg = new THREE.Mesh(cLegGeo, M.woodDark);
      cLeg.position.set(-3.3 + lx, 0.215, 0.38 + lz); cLeg.castShadow = true; S.add(cLeg);
    }
    const cShelf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.024, 0.46), M.woodDark);
    cShelf.position.set(-3.3, 0.14, 0.38); cShelf.receiveShadow = true; S.add(cShelf);
    h.addCol('ground', -3.9, -2.7, 0.04, 0.72);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.165, 0.045, 16), M.brass);
    lampBase.position.set(-4.6, 0.022, 2.95); S.add(lampBase);
    const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.55, 10), M.brass);
    lampStand.position.set(-4.6, 0.78, 2.95); S.add(lampStand);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.34, 16, 1, true), M.lampShade);
    lampShade.position.set(-4.6, 1.58, 2.95); S.add(lampShade);

    // 3. DINING ROOM: Oak Dining Table + 4 Grounded Slatted Chairs + Ornate 5-Arm Curved Brass Chandelier
    const dTop = new THREE.Mesh(roundedBox(1.65, 0.07, 1.05, 0.02, 3), M.woodDark);
    dTop.position.set(3.25, 0.78, 2.08); dTop.castShadow = true; dTop.receiveShadow = true; S.add(dTop);
    for (const [lx, lz] of [[-0.72, -0.42], [0.72, -0.42], [-0.72, 0.42], [0.72, 0.42]]) {
      h.addBox(3.25 + lx, 0.38, 2.08 + lz, 0.07, 0.76, 0.07, M.woodDark);
    }
    h.addCol('ground', 2.38, 4.12, 1.48, 2.68);
    const chairSeatGeo = roundedBox(0.42, 0.048, 0.42, 0.012, 2);
    const chairLegGeo = new THREE.BoxGeometry(0.04, 0.46, 0.04);
    const chairPostGeo = new THREE.BoxGeometry(0.04, 0.56, 0.04);
    const chairSlatGeo = new THREE.BoxGeometry(0.026, 0.46, 0.02);
    const chairCrestGeo = roundedBox(0.42, 0.07, 0.046, 0.01, 2);
    for (const [cx, cz, rot] of [[2.8, 1.38, 0], [3.7, 1.38, 0], [2.8, 2.78, Math.PI], [3.7, 2.78, Math.PI]]) {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = rot;
      const st = new THREE.Mesh(chairSeatGeo, M.woodDark); st.position.y = 0.46; st.castShadow = true; ch.add(st);
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
        const leg = new THREE.Mesh(chairLegGeo, M.woodDark);
        leg.position.set(lx, 0.23, lz); ch.add(leg);
      }
      for (const bx of [-0.17, 0.17]) {
        const post = new THREE.Mesh(chairPostGeo, M.woodDark);
        post.position.set(bx, 0.74, -0.17); ch.add(post);
      }
      for (const sx of [-0.08, 0, 0.08]) {
        const slat = new THREE.Mesh(chairSlatGeo, M.woodDark);
        slat.position.set(sx, 0.72, -0.17); ch.add(slat);
      }
      const crest = new THREE.Mesh(chairCrestGeo, M.woodDark);
      crest.position.set(0, 1.00, -0.17); ch.add(crest);
      S.add(ch);
    }

    // ORNATE 5-ARM CURVED BRASS DINING ROOM CHANDELIER (Synchronized w/ h.diningLight & setLights!)
    const chan = new THREE.Group();
    chan.position.set(3.25, 2.88, 2.08);
    // Plaster ceiling medallion + turned brass ceiling canopy
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.02, 24), M.porchTrim);
    medallion.position.y = -0.01;
    const canopyPts = [
      new THREE.Vector2(0.125, 0), new THREE.Vector2(0.115, -0.022),
      new THREE.Vector2(0.072, -0.045), new THREE.Vector2(0.036, -0.072),
      new THREE.Vector2(0.024, -0.088), new THREE.Vector2(0.0, -0.088),
    ];
    const canopy = new THREE.Mesh(new THREE.LatheGeometry(canopyPts, 18), M.brass);
    // Central chain rod & decorative brass chain links
    const chRod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.44, 8), M.brass);
    chRod.position.y = -0.30;
    const linkGeo = new THREE.TorusGeometry(0.019, 0.005, 6, 12);
    for (let li = 0; li < 7; li++) {
      const link = new THREE.Mesh(linkGeo, M.brass);
      link.position.y = -0.12 - li * 0.048;
      link.rotation.y = (li % 2) * (Math.PI / 2);
      chan.add(link);
    }
    // Central turned brass spindle hub & acorn bottom finial
    const hubPts = [
      new THREE.Vector2(0.0, -0.46), new THREE.Vector2(0.032, -0.47),
      new THREE.Vector2(0.052, -0.52), new THREE.Vector2(0.034, -0.57),
      new THREE.Vector2(0.076, -0.66), new THREE.Vector2(0.072, -0.74),
      new THREE.Vector2(0.042, -0.79), new THREE.Vector2(0.026, -0.84),
      new THREE.Vector2(0.034, -0.875), new THREE.Vector2(0.014, -0.915),
      new THREE.Vector2(0.0, -0.925),
    ];
    const chHub = new THREE.Mesh(new THREE.LatheGeometry(hubPts, 20), M.brass);
    chan.add(medallion, canopy, chRod, chHub);

    // 5 Curved S-Scroll Brass Arms + Frosted Glass Tulip Shades + Glowing Candle-Filament Bulbs
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.062, -0.70, 0),
      new THREE.Vector3(0.16, -0.79, 0),
      new THREE.Vector3(0.28, -0.77, 0),
      new THREE.Vector3(0.365, -0.66, 0),
    ]);
    const armTubeGeo = new THREE.TubeGeometry(armCurve, 18, 0.0095, 8, false);
    const bobecheGeo = new THREE.CylinderGeometry(0.05, 0.025, 0.018, 14);
    const socketGeo = new THREE.CylinderGeometry(0.017, 0.021, 0.048, 12);
    const tulipPts = [
      new THREE.Vector2(0.024, 0.0), new THREE.Vector2(0.046, 0.022),
      new THREE.Vector2(0.058, 0.062), new THREE.Vector2(0.066, 0.102),
      new THREE.Vector2(0.082, 0.132),
    ];
    const tulipGeo = new THREE.LatheGeometry(tulipPts, 16);
    const tulipShadeMat = new THREE.MeshStandardMaterial({
      color: 0xf4e8d2, roughness: 0.36, metalness: 0.02,
      transparent: true, opacity: 0.84, side: THREE.DoubleSide,
      emissive: new THREE.Color('#ffba5a'), emissiveIntensity: 0.62,
    });
    const bulbGeo = new THREE.SphereGeometry(0.021, 10, 8);
    bulbGeo.scale(0.76, 1.48, 0.76);
    const litBulbColor = new THREE.Color('#ffd896').multiplyScalar(2.35);
    const offBulbColor = new THREE.Color('#201c18');
    const bulbMat = new THREE.MeshBasicMaterial({ color: litBulbColor.clone() });

    h.extraBulbMeshes = h.extraBulbMeshes || [];
    for (let i = 0; i < 5; i++) {
      const armGrp = new THREE.Group();
      armGrp.rotation.y = (i / 5) * Math.PI * 2 + 0.32;
      const armMesh = new THREE.Mesh(armTubeGeo, M.brass);
      const bobeche = new THREE.Mesh(bobecheGeo, M.brass);
      bobeche.position.set(0.365, -0.655, 0);
      const socket = new THREE.Mesh(socketGeo, M.brass);
      socket.position.set(0.365, -0.626, 0);
      const tulip = new THREE.Mesh(tulipGeo, tulipShadeMat);
      tulip.position.set(0.365, -0.648, 0);
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(0.365, -0.585, 0);
      h.extraBulbMeshes.push(bulb);
      armGrp.add(armMesh, bobeche, socket, tulip, bulb);
      chan.add(armGrp);
    }
    S.add(chan);

    // Keep chandelier candle bulbs, tulip shades & floor lamp shade synchronized with setLights(on)!
    if (typeof h.setLights === 'function' && !h._chandelierLightsHooked) {
      h._chandelierLightsHooked = true;
      const origSetLights = h.setLights.bind(h);
      h.setLights = function (on) {
        origSetLights(on);
        if (this.extraBulbMeshes) {
          for (const bm of this.extraBulbMeshes) {
            if (!bm || !bm.material) continue;
            if ('emissive' in bm.material) {
              bm.material.emissiveIntensity = on ? 2.0 : 0.0;
            } else if (bm.material.color) {
              bm.material.color.copy(on ? litBulbColor : offBulbColor);
            }
          }
        }
        tulipShadeMat.emissiveIntensity = on ? 0.62 : 0.0;
        if (M.lampShade && 'emissiveIntensity' in M.lampShade) {
          M.lampShade.emissiveIntensity = on ? 0.45 : 0.0;
        }
      };
    }

    // 4. COUNTRY KITCHEN: 1980s Beige Whirlpool Fridge (+ Side Magnets & Grocery Note),
    //    Recessed Panel Cabinetry, Upper Wall Cabinets, Farmhouse Apron Sink & Gas Range w/ Kettle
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

    // Colorful Vintage Magnets & Pinned Grocery Note on South Side of Whirlpool Fridge (never obstructs door swing!)
    const fSideZ = fz + 0.417;
    const groceryNote = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.205), buildGroceryNoteMat());
    groceryNote.position.set(fx - 0.06, 1.38, fSideZ);
    groceryNote.rotation.z = 0.045;
    S.add(groceryNote);
    const magnetGeo = new THREE.CylinderGeometry(0.017, 0.018, 0.012, 12);
    magnetGeo.rotateX(Math.PI / 2);
    const magnets = [
      { x: fx - 0.065, y: 1.468, color: 0xc82b24 }, // Red pin holding top of grocery note
      { x: fx + 0.14, y: 1.54, color: 0x2266b8 },   // Cobalt blue round magnet
      { x: fx + 0.19, y: 1.46, color: 0xe0b228 },   // Sunflower yellow magnet
      { x: fx - 0.20, y: 1.52, color: 0x2e7a4a },   // Forest green magnet
      { x: fx + 0.12, y: 1.24, color: 0xd46a22 },   // Vintage harvest orange magnet
    ];
    for (const mg of magnets) {
      const mMesh = new THREE.Mesh(magnetGeo, new THREE.MeshStandardMaterial({ color: mg.color, roughness: 0.35, metalness: 0.18 }));
      mMesh.position.set(mg.x, mg.y, fSideZ + 0.005);
      S.add(mMesh);
    }
    // Small Ukrainian blue-and-yellow bar magnet beside grocery list
    const uaTop = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.017, 0.01), M.blueYellowA);
    uaTop.position.set(fx - 0.18, 1.31, fSideZ + 0.005);
    const uaBot = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.017, 0.01), M.blueYellowB);
    uaBot.position.set(fx - 0.18, 1.293, fSideZ + 0.005);
    S.add(uaTop, uaBot);

    const rodGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.68, 8); rodGeo.rotateX(Math.PI / 2);
    const shelfRods = new THREE.InstancedMesh(rodGeo, M.chrome, 18);
    let rodIdx = 0;
    const rodMtx = new THREE.Matrix4();
    for (const sy of [0.66, 1.14]) {
      for (let r = 0; r < 9; r++) {
        rodMtx.makeTranslation(fx - 0.22 + r * 0.058, sy, fz);
        shelfRods.setMatrixAt(rodIdx++, rodMtx);
      }
    }
    shelfRods.instanceMatrix.needsUpdate = true;
    S.add(shelfRods);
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

    // Kitchen North Counter Cabinetry (Split cleanly for TRUE 3D Recessed Ceramic Farmhouse Sink!)
    const cabRecessMat = new THREE.MeshStandardMaterial({ color: 0x5c574a, roughness: 0.65 });
    const ceramicMat = new THREE.MeshPhysicalMaterial({ color: 0xdad5c8, roughness: 0.16, clearcoat: 0.78 });
    const turnedKnobPts = [
      new THREE.Vector2(0.009, 0.0), new THREE.Vector2(0.006, 0.012),
      new THREE.Vector2(0.014, 0.022), new THREE.Vector2(0.013, 0.028), new THREE.Vector2(0.0, 0.031),
    ];
    const turnedKnobGeo = new THREE.LatheGeometry(turnedKnobPts, 10);
    turnedKnobGeo.rotateX(Math.PI / 2);

    // Exact collider preserved: x in [1.75, 4.55], z in [-4.38, -3.66]
    h.addCol('ground', 1.75, 4.55, -4.38, -3.66);
    h.addBox(2.33, 0.44, -4.02, 1.16, 0.88, 0.72, M.creamCabinet); // Left base cabinet
    h.addBox(4.07, 0.44, -4.02, 0.96, 0.88, 0.72, M.creamCabinet); // Right base cabinet
    h.addBox(3.25, 0.35, -4.02, 0.68, 0.70, 0.72, M.creamCabinet); // Under-sink lower cabinet
    h.addBox(3.25, 0.44, -4.30, 0.68, 0.88, 0.16, M.creamCabinet); // Rear chase behind sink
    // Dark recessed toe-kick along bottom front
    h.addBox(3.15, 0.045, -3.656, 2.78, 0.09, 0.02, M.woodDark, { cast: false });

    // Split dark-oak Countertop around Farmhouse Sink + Backsplash strip
    h.addBox(2.31, 0.9, -4.02, 1.18, 0.06, 0.76, M.woodDark); // Left countertop (doc_utility_bill at 2.45, 0.94, -3.96!)
    h.addBox(4.09, 0.9, -4.02, 0.98, 0.06, 0.76, M.woodDark); // Right countertop
    h.addBox(3.25, 0.9, -4.30, 0.72, 0.06, 0.20, M.woodDark); // Rear faucet ledge behind sink
    h.addBox(3.15, 0.97, -4.35, 2.86, 0.09, 0.04, M.woodDark, { cast: false }); // Low backsplash

    // Helper for crisp 3D recessed-panel cabinet doors with turned brass knobs (4 lean meshes per door!)
    const addCabinetDoor = (cx, cy, cz, w, hgt, knobSide = 1) => {
      const grp = new THREE.Group();
      grp.position.set(cx, cy, cz);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 0.02), M.creamCabinet);
      const recessGroove = new THREE.Mesh(new THREE.BoxGeometry(w - 0.068, hgt - 0.068, 0.008), cabRecessMat);
      recessGroove.position.z = 0.008;
      const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.105, hgt - 0.105, 0.01), M.creamCabinet);
      centerPanel.position.z = 0.011;
      const kx = knobSide * (w * 0.5 - 0.048);
      const knob = new THREE.Mesh(turnedKnobGeo, M.brass);
      knob.position.set(kx, 0.04, 0.01);
      grp.add(frame, recessGroove, centerPanel, knob);
      S.add(grp);
    };

    // Lower Base Cabinet Recessed Doors & Top Utility Drawers
    addCabinetDoor(2.05, 0.39, -3.655, 0.50, 0.54, 1);
    addCabinetDoor(2.60, 0.39, -3.655, 0.50, 0.54, -1);
    addCabinetDoor(3.07, 0.39, -3.655, 0.32, 0.52, 1);  // Under-sink left door
    addCabinetDoor(3.43, 0.39, -3.655, 0.32, 0.52, -1); // Under-sink right door
    addCabinetDoor(3.84, 0.39, -3.655, 0.42, 0.54, 1);
    addCabinetDoor(4.31, 0.39, -3.655, 0.42, 0.54, -1);
    // Top drawers flanking the apron sink
    for (const [dx, dw] of [[2.05, 0.50], [2.60, 0.50], [3.84, 0.42], [4.31, 0.42]]) {
      h.addBox(dx, 0.77, -3.652, dw, 0.14, 0.022, M.creamCabinet, { cast: false });
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.018), M.brass);
      pull.position.set(dx, 0.77, -3.635); S.add(pull);
    }

    // Upper Wall Cabinets flanking the North Kitchen Window (x in [2.525, 3.975]) + Scalloped Window Valance
    h.addBox(2.10, 1.96, -4.18, 0.72, 0.82, 0.34, M.creamCabinet);
    h.addBox(2.10, 2.385, -4.17, 0.76, 0.045, 0.38, M.woodDark, { cast: false });
    addCabinetDoor(1.925, 1.96, -4.005, 0.33, 0.74, 1);
    addCabinetDoor(2.275, 1.96, -4.005, 0.33, 0.74, -1);

    h.addBox(4.30, 1.96, -4.18, 0.62, 0.82, 0.34, M.creamCabinet);
    h.addBox(4.30, 2.385, -4.17, 0.66, 0.045, 0.38, M.woodDark, { cast: false });
    addCabinetDoor(4.15, 1.96, -4.005, 0.28, 0.74, 1);
    addCabinetDoor(4.45, 1.96, -4.005, 0.28, 0.74, -1);

    // Connecting farmhouse wooden pelmet/valance spanning cleanly above the window
    h.addBox(3.25, 2.35, -4.27, 1.56, 0.09, 0.16, M.creamCabinet, { cast: false });
    h.addBox(3.25, 2.395, -4.26, 1.60, 0.032, 0.19, M.woodDark, { cast: false });

    // RECESSED CERAMIC FARMHOUSE APRON SINK + CURVED GOOSENECK CHROME FAUCET
    const sinkGrp = new THREE.Group();
    sinkGrp.position.set(3.25, 0, -3.94);
    // Signature protruding glazed ceramic apron front (flush with y = 0.93 countertop!)
    const apron = new THREE.Mesh(roundedBox(0.69, 0.20, 0.065, 0.018, 3), ceramicMat);
    apron.position.set(0, 0.815, 0.30); apron.castShadow = true; apron.receiveShadow = true;
    // Recessed ceramic tub walls & bottom floor (y = 0.72)
    const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.52), ceramicMat);
    tubFloor.position.set(0, 0.71, 0.01); tubFloor.receiveShadow = true;
    const tubLeft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.23, 0.54), ceramicMat);
    tubLeft.position.set(-0.33, 0.82, 0.02);
    const tubRight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.23, 0.54), ceramicMat);
    tubRight.position.set(0.33, 0.82, 0.02);
    const tubBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.23, 0.05), ceramicMat);
    tubBack.position.set(0, 0.82, -0.25);
    const drainRing = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 16), M.chrome);
    drainRing.position.set(0, 0.733, -0.01);
    const drainHole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 12), M.plasticDark);
    drainHole.position.set(0, 0.734, -0.01);

    // Curved Gooseneck Chrome Faucet (TubeGeometry) + Cross Handles
    const escutcheon = new THREE.Mesh(roundedBox(0.28, 0.022, 0.065, 0.008, 2), M.chrome);
    escutcheon.position.set(0, 0.94, -0.32);
    const faucetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.94, -0.32),
      new THREE.Vector3(0, 1.15, -0.31),
      new THREE.Vector3(0, 1.245, -0.23),
      new THREE.Vector3(0, 1.23, -0.11),
      new THREE.Vector3(0, 1.145, -0.08),
    ]);
    const faucetSpout = new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 22, 0.012, 10, false), M.chrome);
    const aerator = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.024, 12), M.chrome);
    aerator.position.set(0, 1.135, -0.08);
    const tapStemGeo = new THREE.CylinderGeometry(0.011, 0.014, 0.048, 10);
    const tapBarGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.072, 8);
    for (const sx of [-0.105, 0.105]) {
      const tStem = new THREE.Mesh(tapStemGeo, M.chrome);
      tStem.position.set(sx, 0.968, -0.32);
      const tBar1 = new THREE.Mesh(tapBarGeo, M.chrome);
      tBar1.rotation.z = Math.PI / 2; tBar1.position.set(sx, 0.992, -0.32);
      const tBar2 = new THREE.Mesh(tapBarGeo, M.chrome);
      tBar2.rotation.x = Math.PI / 2; tBar2.position.set(sx, 0.992, -0.32);
      sinkGrp.add(tStem, tBar1, tBar2);
    }
    sinkGrp.add(apron, tubFloor, tubLeft, tubRight, tubBack, drainRing, drainHole, escutcheon, faucetSpout, aerator);
    S.add(sinkGrp);

    // Kitchen Living Clutter: Stacked Ceramic Plates, Vintage Mugs & Draped Striped Dish Towel!
    const plateGeo = new THREE.CylinderGeometry(0.125, 0.092, 0.017, 18);
    for (let pi = 0; pi < 5; pi++) {
      const plate = new THREE.Mesh(plateGeo, ceramicMat);
      plate.position.set(4.18 + Math.sin(pi * 2.1) * 0.008, 0.938 + pi * 0.0175, -3.96 + Math.cos(pi * 1.7) * 0.008);
      plate.castShadow = true; plate.receiveShadow = true;
      S.add(plate);
    }
    const mugBodyGeo = new THREE.CylinderGeometry(0.042, 0.038, 0.092, 14);
    const mugHdlGeo = new THREE.TorusGeometry(0.024, 0.006, 6, 12, Math.PI);
    for (const [mx, mz, mRot, mCol] of [[3.88, -4.12, 0.4, 0x3b4d63], [3.98, -4.04, -1.1, 0x86362c]]) {
      const mMat = new THREE.MeshStandardMaterial({ color: mCol, roughness: 0.28 });
      const mug = new THREE.Group(); mug.position.set(mx, 0.976, mz); mug.rotation.y = mRot;
      const body = new THREE.Mesh(mugBodyGeo, mMat);
      const hdlM = new THREE.Mesh(mugHdlGeo, mMat);
      hdlM.rotation.z = -Math.PI / 2; hdlM.position.set(0.042, 0, 0);
      mug.add(body, hdlM); S.add(mug);
    }

    // Draped Vintage Linen Dish Towel over counter edge (west of sink, clear of doc_utility_bill at x=2.45!)
    const towelMat = buildDishTowelMat();
    const towelGrp = new THREE.Group();
    towelGrp.position.set(2.76, 0.932, -3.66);
    const towelTop = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.16), towelMat);
    towelTop.rotation.x = -Math.PI / 2; towelTop.position.set(0, 0.003, -0.06);
    const towelLip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.20, 10, 1, true, 0, Math.PI), towelMat);
    towelLip.rotation.z = Math.PI / 2; towelLip.position.set(0, -0.012, 0.02);
    const towelHang = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.27, 0.009), towelMat);
    towelHang.position.set(0, -0.145, 0.032); towelHang.rotation.x = -0.05; towelHang.castShadow = true;
    towelGrp.add(towelTop, towelLip, towelHang);
    S.add(towelGrp);

    // East Vintage 4-Burner Gas Stove (with Oven Door, Backsplash Knobs & Dark-Enamel Kettle w/ Wooden Handle!)
    h.addBox(4.78, 0.44, -0.78, 0.74, 0.88, 0.96, M.creamCabinet, { level: 'ground' });
    h.addBox(5.11, 1.03, -0.78, 0.08, 0.30, 0.96, M.creamCabinet, { cast: false }); // Raised stove backguard
    // Oven recessed front panel & chrome handle bar
    h.addBox(4.405, 0.40, -0.78, 0.02, 0.56, 0.78, cabRecessMat, { cast: false });
    const ovenBar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.62, 10), M.chrome);
    ovenBar.rotation.x = Math.PI / 2; ovenBar.position.set(4.365, 0.61, -0.78); S.add(ovenBar);
    const stoveKnobGeo = new THREE.CylinderGeometry(0.022, 0.025, 0.022, 12);
    stoveKnobGeo.rotateZ(Math.PI / 2);
    for (let ki = 0; ki < 4; ki++) {
      const sk = new THREE.Mesh(stoveKnobGeo, M.plasticDark);
      sk.position.set(4.395, 0.80, -1.06 + ki * 0.185); S.add(sk);
    }
    const burnerGeo = new THREE.TorusGeometry(0.09, 0.015, 6, 14);
    burnerGeo.rotateX(Math.PI / 2);
    for (const [bx, bz] of [[4.62, -0.96], [4.92, -0.96], [4.62, -0.6], [4.92, -0.6]]) {
      const b = new THREE.Mesh(burnerGeo, M.darkMetal);
      b.position.set(bx, 0.9, bz); S.add(b);
    }

    // Vintage Dark-Enamel Kettle with Wooden Handle resting on South-Rear Burner (clear of fuse_blue at 4.56, 0.96, -1.05!)
    const kettleGrp = new THREE.Group();
    kettleGrp.position.set(4.92, 0.902, -0.60);
    kettleGrp.rotation.y = -2.35; // Spout angled naturally toward kitchen center
    const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0x161f2b, roughness: 0.22, metalness: 0.32, clearcoat: 0.82 });
    const kettlePts = [
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.098, 0.004),
      new THREE.Vector2(0.112, 0.032), new THREE.Vector2(0.104, 0.088),
      new THREE.Vector2(0.072, 0.132), new THREE.Vector2(0.056, 0.144),
      new THREE.Vector2(0.058, 0.156), new THREE.Vector2(0.0, 0.165),
    ];
    const kettleBody = new THREE.Mesh(new THREE.LatheGeometry(kettlePts, 20), enamelMat);
    kettleBody.castShadow = true;
    const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), M.woodDark);
    lidKnob.position.y = 0.174;
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.095, 0.055, 0),
      new THREE.Vector3(0.135, 0.095, 0),
      new THREE.Vector3(0.155, 0.148, 0),
    ]);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 12, 0.014, 8, false), enamelMat);
    const whistleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.018, 10), M.brass);
    whistleCap.position.set(0.158, 0.156, 0); whistleCap.rotation.z = -0.38;
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.082, 0.125, 0),
      new THREE.Vector3(-0.068, 0.232, 0),
      new THREE.Vector3(0.0, 0.252, 0),
      new THREE.Vector3(0.068, 0.232, 0),
      new THREE.Vector3(0.082, 0.125, 0),
    ]);
    const handleBail = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 18, 0.0065, 8, false), M.chrome);
    const woodGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.098, 10), M.woodDark);
    woodGrip.rotation.z = Math.PI / 2; woodGrip.position.set(0, 0.250, 0);
    kettleGrp.add(kettleBody, lidKnob, spout, whistleCap, handleBail, woodGrip);
    S.add(kettleGrp);
  };
})();
