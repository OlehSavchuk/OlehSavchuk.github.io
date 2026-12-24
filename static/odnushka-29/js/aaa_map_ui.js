// COUNTY LINE // 1924 — AAA Diegetic UI: Chapter Cards, Winter Frost Vignette,
// Stamina & Stealth Stance Bar, Live 1924 Blueprint Property Map & Pause Settings

(function () {
  'use strict';

  const SETTINGS_KEY = 'countyline_1924_settings_v1';
  const DEFAULTS = {
    sensitivity: 1.0,
    fov: 72,
    masterVolume: 0.85,
    radiationMode: 1,
    ssaoEnabled: true,
    invertY: false,
  };

  const CHAPTER_META = {
    1: { roman: 'CHAPTER I', title: 'THE WHIRLPOOL & THE BROADCAST', sub: '23:14 • COUNTY LINE FARMHOUSE' },
    2: { roman: 'CHAPTER II', title: 'THE CLOCK & THE CELLAR', sub: '00:18 • TWO HUNDRED AMPERES' },
    3: { roman: 'CHAPTER III', title: 'SNOW BEYOND THE PORCH', sub: '01:06 • PADLOCK & KEROSENE' },
    4: { roman: 'CHAPTER IV', title: 'SHORTWAVE OVER KHARKIV', sub: '01:52 • ATTIC RAFTERS' },
    5: { roman: 'CHAPTER V', title: 'THE RIVER SIGNAL', sub: '02:38 • LONG — SHORT — LONG' },
    6: { roman: 'CHAPTER VI', title: 'THE CHALK CIRCLE VIGIL', sub: '03:14 • 1909 TIMBER CHURCH' },
  };

  class AAACinematicUI {
    constructor(game) {
      this.g = game;
      this.settings = this._loadSettings();
      this.frostVal = 0;
      this.mapFloor = 'ground';
      this.mapCanvas = null;
      this.mapCoordsEl = null;
      this._cardTimer = null;

      this._injectFrostAndChapterCard();
      this._injectStaminaBar();
      this._injectPauseSettings();
      this.applySettings();
    }

    _loadSettings() {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) return Object.assign({}, DEFAULTS, JSON.parse(raw));
      } catch (_) {}
      return Object.assign({}, DEFAULTS);
    }

    _saveSettings() {
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch (_) {}
    }

    applySettings() {
      const s = this.settings;
      if (this.g.camera) {
        this.g.camera.fov = s.fov;
        this.g.camera.updateProjectionMatrix();
      }
      this.g.radiationMode = s.radiationMode;
      if (this.g.audio && this.g.audio.master && this.g.audio.ctx && !this.g.audio.muted) {
        this.g.audio.master.gain.setTargetAtTime(s.masterVolume * 0.9, this.g.audio.ctx.currentTime, 0.05);
      }
      this._syncSettingsUI();
    }

    _injectFrostAndChapterCard() {
      if (!document.getElementById('frost-vignette')) {
        const fv = document.createElement('div');
        fv.id = 'frost-vignette';
        document.body.appendChild(fv);
      }
      this.frostEl = document.getElementById('frost-vignette');

      if (!document.getElementById('chapter-card')) {
        const cc = document.createElement('div');
        cc.id = 'chapter-card';
        cc.innerHTML = `
          <div class="chapter-band">
            <div class="chapter-eyebrow" id="cc-eyebrow">CHAPTER I</div>
            <div class="chapter-rule"></div>
            <div class="chapter-title" id="cc-title">COUNTY LINE</div>
            <div class="chapter-subtitle" id="cc-sub">23:14 • WINTER</div>
          </div>`;
        document.body.appendChild(cc);
      }
      this.cardEl = document.getElementById('chapter-card');
      this.ccEyebrow = document.getElementById('cc-eyebrow');
      this.ccTitle = document.getElementById('cc-title');
      this.ccSub = document.getElementById('cc-sub');
    }

    _injectStaminaBar() {
      const beerHud = document.querySelector('.beer-hud');
      const wrap = document.createElement('div');
      wrap.id = 'stamina-wrap';
      wrap.className = beerHud ? 'is-full' : 'standalone is-full';
      wrap.innerHTML = `
        <div class="stamina-row">
          <div class="stamina-track"><div id="stamina-fill"></div></div>
          <div id="stamina-stance">STEADY</div>
        </div>`;
      if (beerHud) beerHud.appendChild(wrap);
      else document.getElementById('hud')?.appendChild(wrap);
      this.stamWrap = wrap;
      this.stamFill = document.getElementById('stamina-fill');
      this.stamStance = document.getElementById('stamina-stance');
    }

    _injectPauseSettings() {
      const panel = document.querySelector('#pause-overlay .overlay-panel');
      const resumeBtn = document.getElementById('btn-resume');
      if (!panel || !resumeBtn || panel.querySelector('.aaa-settings-section')) return;

      const sec = document.createElement('div');
      sec.className = 'aaa-settings-section';
      sec.innerHTML = `
        <div class="aaa-settings-head">
          <span class="aaa-settings-title">FIELD SETTINGS</span>
          <button class="aaa-settings-reset" id="set-reset">DEFAULTS</button>
        </div>
        <div class="aaa-settings-grid">
          <div class="aaa-setting-item">
            <div class="aaa-setting-label-row"><span class="aaa-setting-label">Mouse Sensitivity</span><span class="aaa-setting-val" id="val-sens">1.0x</span></div>
            <input class="aaa-range" id="rng-sens" type="range" min="0.4" max="2.2" step="0.05" />
          </div>
          <div class="aaa-setting-item">
            <div class="aaa-setting-label-row"><span class="aaa-setting-label">Field of View</span><span class="aaa-setting-val" id="val-fov">72°</span></div>
            <input class="aaa-range" id="rng-fov" type="range" min="60" max="90" step="1" />
          </div>
          <div class="aaa-setting-item">
            <div class="aaa-setting-label-row"><span class="aaa-setting-label">Master Audio</span><span class="aaa-setting-val" id="val-vol">85%</span></div>
            <input class="aaa-range" id="rng-vol" type="range" min="0" max="100" step="5" />
          </div>
          <div class="aaa-setting-item">
            <div class="aaa-setting-label-row"><span class="aaa-setting-label">Radiation Filter [G]</span><span class="aaa-setting-val" id="val-rad">NORMAL</span></div>
            <button class="aaa-toggle-btn on" id="btn-rad">NORMAL</button>
          </div>
          <div class="aaa-setting-item">
            <div class="aaa-setting-label-row"><span class="aaa-setting-label">Depth SSAO</span><span class="aaa-setting-val" id="val-ssao">ON</span></div>
            <button class="aaa-toggle-btn on" id="btn-ssao">ENABLED</button>
          </div>
          <div class="aaa-setting-item">
            <div class="aaa-setting-label-row"><span class="aaa-setting-label">Invert Look Y</span><span class="aaa-setting-val" id="val-inv">OFF</span></div>
            <button class="aaa-toggle-btn" id="btn-inv">STANDARD</button>
          </div>
        </div>`;
      panel.insertBefore(sec, resumeBtn);

      sec.querySelector('#rng-sens').addEventListener('input', (e) => { this.settings.sensitivity = parseFloat(e.target.value); this._saveSettings(); this.applySettings(); });
      sec.querySelector('#rng-fov').addEventListener('input', (e) => { this.settings.fov = parseInt(e.target.value, 10); this._saveSettings(); this.applySettings(); });
      sec.querySelector('#rng-vol').addEventListener('input', (e) => { this.settings.masterVolume = parseInt(e.target.value, 10) / 100; this._saveSettings(); this.applySettings(); });
      sec.querySelector('#btn-rad').addEventListener('click', () => { this.settings.radiationMode = (this.settings.radiationMode + 1) % 3; this._saveSettings(); this.applySettings(); });
      sec.querySelector('#btn-ssao').addEventListener('click', () => { this.settings.ssaoEnabled = !this.settings.ssaoEnabled; this._saveSettings(); this.applySettings(); });
      sec.querySelector('#btn-inv').addEventListener('click', () => { this.settings.invertY = !this.settings.invertY; this._saveSettings(); this.applySettings(); });
      sec.querySelector('#set-reset').addEventListener('click', () => { this.settings = Object.assign({}, DEFAULTS); this._saveSettings(); this.applySettings(); });
      this._syncSettingsUI();
    }

    _syncSettingsUI() {
      const s = this.settings;
      const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('rng-sens', s.sensitivity); setTxt('val-sens', `${s.sensitivity.toFixed(2)}x`);
      setVal('rng-fov', s.fov); setTxt('val-fov', `${s.fov}°`);
      setVal('rng-vol', Math.round(s.masterVolume * 100)); setTxt('val-vol', `${Math.round(s.masterVolume * 100)}%`);

      const radLbl = s.radiationMode === 2 ? 'HEAVY' : s.radiationMode === 1 ? 'NORMAL' : 'OFF';
      setTxt('val-rad', radLbl);
      const radBtn = document.getElementById('btn-rad');
      if (radBtn) {
        radBtn.textContent = radLbl;
        radBtn.className = `aaa-toggle-btn${s.radiationMode === 2 ? ' heavy' : s.radiationMode === 1 ? ' on' : ''}`;
      }
      setTxt('val-ssao', s.ssaoEnabled ? 'ON' : 'OFF');
      const ssaoBtn = document.getElementById('btn-ssao');
      if (ssaoBtn) { ssaoBtn.textContent = s.ssaoEnabled ? 'ENABLED' : 'OFF'; ssaoBtn.className = `aaa-toggle-btn${s.ssaoEnabled ? ' on' : ''}`; }

      setTxt('val-inv', s.invertY ? 'ON' : 'OFF');
      const invBtn = document.getElementById('btn-inv');
      if (invBtn) { invBtn.textContent = s.invertY ? 'INVERTED' : 'STANDARD'; invBtn.className = `aaa-toggle-btn${s.invertY ? ' on' : ''}`; }
    }

    showChapterCard(chapterNum) {
      const m = CHAPTER_META[chapterNum] || CHAPTER_META[1];
      this.ccEyebrow.textContent = m.roman;
      this.ccTitle.textContent = m.title;
      this.ccSub.textContent = m.sub;
      this.cardEl.classList.remove('active');
      void this.cardEl.offsetWidth;
      this.cardEl.classList.add('active');
      if (this._cardTimer) clearTimeout(this._cardTimer);
      this._cardTimer = setTimeout(() => { this.cardEl.classList.remove('active'); }, 4100);
    }

    getMapMarkup() {
      const curFloor = this.g.floorZone || 'ground';
      return `
        <div class="aaa-map-tabs">
          <button class="aaa-map-tab ${this.mapFloor === 'ground' ? 'active' : ''}" data-floor="ground">${curFloor === 'ground' ? '<span class="aaa-map-here-dot"></span>' : ''}1F &amp; 1909 GROUNDS</button>
          <button class="aaa-map-tab ${this.mapFloor === 'basement' ? 'active' : ''}" data-floor="basement">${curFloor === 'basement' ? '<span class="aaa-map-here-dot"></span>' : ''}BASEMENT (-1F)</button>
          <button class="aaa-map-tab ${this.mapFloor === 'attic' ? 'active' : ''}" data-floor="attic">${curFloor === 'attic' ? '<span class="aaa-map-here-dot"></span>' : ''}ATTIC (+2F)</button>
        </div>
        <div class="aaa-map-frame">
          <canvas class="aaa-map-canvas" id="aaa-map-canvas" width="580" height="390"></canvas>
        </div>
        <div class="aaa-map-meta">
          <div class="aaa-map-legend">
            <span class="aaa-map-badge"><span class="aaa-map-swatch player"></span>YOU</span>
            <span class="aaa-map-badge"><span class="aaa-map-swatch poi"></span>LANDMARK</span>
            <span class="aaa-map-badge"><span class="aaa-map-swatch locked"></span>LOCKED</span>
            <span class="aaa-map-badge"><span class="aaa-map-swatch open"></span>CLEARED</span>
            <span class="aaa-map-badge"><span class="aaa-map-swatch ward"></span>CHALK WARD</span>
          </div>
          <div class="aaa-map-coords" id="aaa-map-coords">SURVEY 1924</div>
        </div>`;
    }

    bindMapContainer(rootEl) {
      this.mapFloor = this.g.floorZone || 'ground';
      const mount = () => {
        const host = rootEl.querySelector('#aaa-map-host') || rootEl;
        host.innerHTML = this.getMapMarkup();
        this.mapCanvas = host.querySelector('#aaa-map-canvas');
        this.mapCoordsEl = host.querySelector('#aaa-map-coords');
        host.querySelectorAll('.aaa-map-tab').forEach((btn) => {
          btn.addEventListener('click', () => { this.mapFloor = btn.dataset.floor; mount(); });
        });
        this.drawBlueprintMap();
      };
      mount();
    }

    drawBlueprintMap() {
      const c = this.mapCanvas;
      if (!c || !document.body.contains(c)) { this.mapCanvas = null; return; }
      const ctx = c.getContext('2d');
      const W = c.width, H = c.height;
      const flags = (this.g.puzzles && this.g.puzzles.flags) || {};

      // Blueprint background & subtle architectural survey grid
      ctx.fillStyle = '#081018';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(120, 174, 224, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const isIndoorZoom = this.mapFloor !== 'ground';
      const toPx = (wx, wz) => isIndoorZoom
        ? [W * 0.5 + wx * 36, H * 0.52 + wz * 36]
        : [195 + wx * 14.2, 118 + wz * 13.0];

      const rectWorld = (x0, z0, x1, z1, fill, stroke, label) => {
        const [px0, py0] = toPx(x0, z0);
        const [px1, py1] = toPx(x1, z1);
        ctx.fillStyle = fill;
        ctx.fillRect(px0, py0, px1 - px0, py1 - py0);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(px0, py0, px1 - px0, py1 - py0);
        if (label) {
          ctx.fillStyle = '#b9d4ee';
          ctx.font = 'bold 9.5px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, (px0 + px1) * 0.5, (py0 + py1) * 0.5 + 3);
        }
      };

      const dotWorld = (wx, wz, col, label) => {
        const [px, py] = toPx(wx, wz);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        if (label) {
          ctx.fillStyle = col;
          ctx.font = 'bold 8.5px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, px, py - 7);
        }
      };

      if (this.mapFloor === 'ground') {
        // Winding Moonlit Winter River along south border
        ctx.strokeStyle = 'rgba(72, 134, 206, 0.42)';
        ctx.lineWidth = 26;
        ctx.beginPath();
        for (let wx = -13; wx <= 27; wx += 1) {
          const wz = 15.8 + Math.sin(wx * 0.085) * 3.8 + wx * 0.08;
          const [px, py] = toPx(wx, wz);
          if (wx === -13) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(140, 196, 255, 0.7)';
        ctx.font = 'italic 10px monospace'; ctx.textAlign = 'center';
        const [rx, ry] = toPx(-6.2, 16.5);
        ctx.fillText('MOONLIT COUNTY RIVER', rx, ry);

        // 1924 Timber Farmhouse rooms + Covered Porch
        rectWorld(-5.2, -4.4, -1.3, 4.0, 'rgba(38,54,72,0.72)', '#8cc4ff', 'PARLOR');
        rectWorld(-1.3, 0.2, 1.3, 4.0, 'rgba(34,48,64,0.72)', '#8cc4ff', 'FOYER');
        rectWorld(-1.3, -4.4, 1.3, 0.2, 'rgba(30,42,56,0.72)', '#6c9ac6', 'STAIRS');
        rectWorld(1.3, 0.2, 5.2, 4.0, 'rgba(38,54,72,0.72)', '#8cc4ff', 'DINING');
        rectWorld(1.3, -4.4, 5.2, 0.2, 'rgba(38,54,72,0.72)', '#8cc4ff', 'KITCHEN');
        rectWorld(-5.2, 4.0, 5.2, 6.45, 'rgba(66,52,36,0.52)', '#d8a65a', 'FRONT PORCH');

        // Yard Shed, Dock, 1909 Orthodox Cemetery & 1909 Timber Church
        rectWorld(-8.9, 7.6, -6.6, 9.8, 'rgba(54,42,32,0.68)', flags.shedUnlocked ? '#5ce68a' : '#e03c42', 'SHED');
        rectWorld(-2.55, 10.4, -1.05, 12.85, 'rgba(72,58,40,0.65)', '#d8a65a', 'DOCK');
        rectWorld(9.6, 6.6, 22.4, 17.6, 'rgba(26,42,38,0.42)', '#74a89e', '1909 CEMETERY (ЦВИНТАР)');
        rectWorld(18.6, 13.0, 21.8, 16.0, 'rgba(62,68,74,0.65)', '#b6c4d4', 'CRYPT');
        rectWorld(11.5, -4.5, 20.5, 5.5, 'rgba(68,52,34,0.58)', '#e29d34', '1909 TIMBER CHURCH');

        dotWorld(-3.3, -3.6, '#8cc4ff', 'TV');
        dotWorld(4.45, -2.55, '#8cc4ff', 'FRIDGE');
        dotWorld(4.8, 2.2, flags.clockSolved ? '#5ce68a' : '#e03c42', 'CLOCK');
        dotWorld(6.2, 9.1, '#8cc4ff', 'MAIL');
        dotWorld(9.6, 9.2, (this.g.house?.church?.gateOpen) ? '#5ce68a' : '#e03c42', 'GATE');
        dotWorld(19.4, 14.5, flags.chalkCollected ? '#5ce68a' : '#d4ecff', 'CHALK');
        dotWorld(16.0, 2.35, flags.churchVigilDone ? '#5ce68a' : '#d4ecff', 'CIRCLE');
        dotWorld(16.0, -3.6, '#e29d34', 'ICONS');
      } else if (this.mapFloor === 'basement') {
        rectWorld(-5.2, -4.4, 5.2, 4.0, 'rgba(28,36,44,0.82)', '#8cc4ff', 'DAMP CONCRETE BASEMENT (-1F)');
        rectWorld(-1.3, -2.4, 1.3, 0.4, 'rgba(66,54,38,0.65)', '#e29d34', 'UP STAIRS');
        dotWorld(-3.4, -2.2, flags.valvesSolved ? '#5ce68a' : '#e03c42', 'FURNACE VALVES');
        dotWorld(4.6, -2.0, flags.breakerSolved ? '#5ce68a' : '#e03c42', '200A BREAKER');
        dotWorld(-3.6, 2.2, '#8cc4ff', 'LAGER CRATE');
      } else {
        rectWorld(-5.2, -4.4, 5.2, 4.0, 'rgba(42,36,30,0.82)', '#e29d34', 'PITCHED ATTIC RAFTERS (+2F)');
        rectWorld(-1.3, -2.4, 1.3, 0.4, 'rgba(66,54,38,0.65)', '#8cc4ff', 'DOWN STAIRS');
        dotWorld(-3.4, -2.4, '#8cc4ff', 'KHARKIV BOXES');
        dotWorld(3.1, -2.3, (this.g.puzzles?.radioDecoded?.length >= 3) ? '#5ce68a' : '#e03c42', 'SHORTWAVE MHz');
        dotWorld(-2.4, 2.5, flags.trunkUnlocked ? '#5ce68a' : '#e03c42', 'STEAMER TRUNK');
      }

      // Draw Compass Rose in top-right corner
      ctx.strokeStyle = 'rgba(226,157,52,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(W - 30, 44); ctx.lineTo(W - 30, 18); ctx.stroke();
      ctx.fillStyle = '#e29d34'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText('N', W - 30, 14);

      // Draw live pulsing Player Marker + View Cone if viewing player's current floor
      const curFloor = this.g.floorZone || 'ground';
      if (this.mapFloor === curFloor && this.g.pos) {
        const [px, py] = toPx(this.g.pos.x, this.g.pos.z);
        const dirX = -Math.sin(this.g.yaw || 0), dirY = -Math.cos(this.g.yaw || 0);
        const ang = Math.atan2(dirY, dirX);

        ctx.fillStyle = 'rgba(255, 210, 106, 0.22)';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.arc(px, py, 24, ang - 0.42, ang + 0.42);
        ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = '#ffd26a';
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(-5, -5); ctx.lineTo(-2.5, 0); ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (this.mapCoordsEl && this.g.pos) {
        this.mapCoordsEl.textContent = `POS ${this.g.pos.x.toFixed(1)}E, ${this.g.pos.z.toFixed(1)}S • ${curFloor.toUpperCase()}`;
      }
    }

    update(dt, state) {
      const {
        stamina = 100, isSprinting = false, isCrouching = false,
        isOutdoor = false, vigilActive = false,
      } = state || {};

      // 1. Update Winter Frost Vignette smoothly when outdoors or during Viy Vigil
      const targetFrost = vigilActive ? 0.85 : isOutdoor ? 0.68 : 0.0;
      this.frostVal += (targetFrost - this.frostVal) * Math.min(1, dt * 2.4);
      if (this.frostEl) {
        this.frostEl.style.opacity = this.frostVal.toFixed(3);
        this.frostEl.style.setProperty('--frost', this.frostVal.toFixed(3));
      }

      // 2. Update Stamina Bar & Stealth Stance Badge
      if (this.stamWrap && this.stamFill && this.stamStance) {
        const pct = Math.max(0, Math.min(100, stamina));
        this.stamFill.style.width = `${pct.toFixed(1)}%`;
        const showBar = pct < 99.2 || isSprinting || isCrouching;
        this.stamWrap.classList.toggle('is-full', !showBar);
        this.stamWrap.classList.toggle('sprinting', isSprinting);
        this.stamWrap.classList.toggle('crouching', isCrouching);
        this.stamWrap.classList.toggle('low', pct < 25);
        this.stamStance.textContent = pct < 22 ? 'WINDED' : isSprinting ? 'SPRINT' : isCrouching ? 'CROUCH // QUIET' : 'STAMINA';
      }

      // 3. Keep Blueprint Map live if open
      if (this.mapCanvas) this.drawBlueprintMap();
    }
  }

  window.ODNUSHKA_AAA_UI = { AAACinematicUI };
})();
