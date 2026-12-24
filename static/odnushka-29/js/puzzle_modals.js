// COUNTY LINE // 1924 — Interactive Puzzle Modals (Padlocks, Clock, Valves, Breaker, Shortwave, VCR, Dock & Journal)

(function () {
  'use strict';

  class PuzzleModals {
    constructor(game) {
      this.g = game;
      this.root = document.getElementById('puzzle-modal');
      this.active = false;
    }

    open(title, bodyHtml, onBind) {
      this.active = true;
      this.g.state = 'modal';
      this.g.releaseLock();
      this.g.el.prompt.classList.remove('show');
      this.g.el.reticle.style.opacity = '0';

      this.root.innerHTML = `
        <div class="pm-card">
          <div class="pm-header">
            <div class="pm-title">${title}</div>
            <button class="pm-close" id="pm-close-btn">[ESC] CLOSE</button>
          </div>
          <div id="pm-body">${bodyHtml}</div>
        </div>`;
      this.root.classList.add('open');
      document.getElementById('pm-close-btn').addEventListener('click', () => this.close());
      if (onBind) onBind(document.getElementById('pm-body'));
    }

    close() {
      if (!this.active) return;
      this.active = false;
      this.root.classList.remove('open');
      this.root.innerHTML = '';
      if (this.g.state === 'modal') {
        this.g.state = 'playing';
        this.g.el.reticle.style.opacity = '1';
        this.g.requestLock();
      }
    }

    // 1. READABLE IN-WORLD DOCUMENT / LETTER
    openDocument(docId) {
      const doc = window.ODNUSHKA_PUZZLE_DATA.DOCUMENTS[docId];
      if (!doc) return;
      this.g.puzzles.addDoc(docId);
      this.g.audio.playPaperRustle();
      this.open(doc.title, `
        <div class="pm-loc">FOUND: ${doc.location} &nbsp;•&nbsp; RECORDED IN JOURNAL [J]</div>
        <div class="pm-paper">${doc.text}</div>
        <div class="pm-msg ok">Saved to your Clue Journal [J] for reference anytime.</div>`);
    }

    // 2. INVENTORY [I] & CLUE JOURNAL [J] DRAWER
    openJournal(startTab = 'clues') {
      const st = this.g.puzzles;
      const D = window.ODNUSHKA_PUZZLE_DATA;
      const ch = st.getChapterInfo();
      const render = (tab) => {
        const itemsHtml = st.inventory.length === 0
          ? '<div class="pm-sub">Your pockets are empty. Explore rooms, drawers, porch, and yard.</div>'
          : `<div class="pm-grid">${st.inventory.map((id) => {
              const it = D.ITEMS[id] || { icon: '•', name: id, desc: '' };
              return `<div class="pm-item-card"><div class="pm-item-name">${it.icon} ${it.name}</div><div class="pm-item-desc">${it.desc}</div></div>`;
            }).join('')}</div>`;
        const docsHtml = st.docsRead.length === 0
          ? '<div class="pm-sub">No notes or documents collected yet. Look for white papers on tables, walls, and the porch.</div>'
          : st.docsRead.map((id) => {
              const d = D.DOCUMENTS[id];
              return `<div class="pm-item-card" data-doc="${id}" style="margin-bottom:9px;">
                <div class="pm-item-name">📄 ${d.title}</div>
                <div class="pm-item-desc">${d.location} — Click to re-read</div></div>`;
            }).join('');
        const progressHtml = `
          <div class="pm-paper" style="font-size:12.5px;">CURRENT: ${ch.tag} (${ch.clock})
PLAY TIME: ${st.formatPlayTime()}  |  LAGERS DRUNK: ${this.g.beersDrunk}
OBJECTIVE: ${ch.objective}

• VHS Tapes Watched: ${st.tapesWatched.length} / 3
• Shortwave Bands Decoded: ${st.radioDecoded.length} / 3
• Documents Discovered: ${st.docsRead.length} / ${Object.keys(D.DOCUMENTS).length}
${st.radioDecoded.map((bid) => {
  const b = D.SOLUTIONS.radioBands.find((x) => x.id === bid);
  return b ? `\n✓ ${b.clue}` : '';
}).join('')}</div>`;

        return `
          <div class="pm-tabs">
            <button class="pm-tab ${tab === 'inv' ? 'active' : ''}" data-tab="inv">INVENTORY (${st.inventory.length})</button>
            <button class="pm-tab ${tab === 'docs' ? 'active' : ''}" data-tab="docs">DOCUMENTS (${st.docsRead.length})</button>
            <button class="pm-tab ${tab === 'clues' ? 'active' : ''}" data-tab="clues">CHAPTER & LEADS</button>
            <button class="pm-tab ${tab === 'map' ? 'active' : ''}" data-tab="map">MAP [B]</button>
          </div>
          ${tab === 'inv' ? itemsHtml : tab === 'docs' ? docsHtml : tab === 'map' ? '<div id="aaa-map-host"></div>' : progressHtml}`;
      };

      const mount = (tab) => {
        this.open(tab === 'map' ? '1924 COUNTY LINE PROPERTY SURVEY' : 'FIELD JOURNAL & INVENTORY', render(tab), (el) => {
          el.querySelectorAll('.pm-tab').forEach((b) => b.addEventListener('click', () => mount(b.dataset.tab)));
          el.querySelectorAll('[data-doc]').forEach((c) => c.addEventListener('click', () => this.openDocument(c.dataset.doc)));
          if (tab === 'map' && this.g.aaaUI) this.g.aaaUI.bindMapContainer(el);
        });
      };
      mount(startTab);
    }

    // 3. 4-DIGIT COMBINATION PADLOCK / SAFE TUMBLER
    openPadlock({ title, subtitle, targetCode, onSolve }) {
      const digits = [0, 0, 0, 0];
      const html = `
        <div class="pm-sub">${subtitle}</div>
        <div class="pm-row">${digits.map((_, i) => `
          <div class="pm-dial">
            <button class="pm-btn" data-up="${i}">▲</button>
            <div class="pm-digit" id="pd-${i}">0</div>
            <button class="pm-btn" data-dn="${i}">▼</button>
          </div>`).join('')}</div>
        <div class="pm-row"><button class="pm-btn primary" id="pd-try">TEST COMBINATION</button></div>
        <div class="pm-msg" id="pd-msg"></div>`;
      this.open(title, html, (el) => {
        const upd = (i, d) => { digits[i] = (digits[i] + d + 10) % 10; el.querySelector(`#pd-${i}`).textContent = digits[i]; this.g.audio.playLockClick(); };
        el.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => upd(+b.dataset.up, 1)));
        el.querySelectorAll('[data-dn]').forEach((b) => b.addEventListener('click', () => upd(+b.dataset.dn, -1)));
        el.querySelector('#pd-try').addEventListener('click', () => {
          const code = digits.join('');
          const msg = el.querySelector('#pd-msg');
          if (code === targetCode) {
            this.g.audio.playUnlockChime();
            msg.className = 'pm-msg ok'; msg.textContent = 'CLICK! THE LOCK SPRINGS OPEN!';
            setTimeout(() => { this.close(); onSolve(); }, 450);
          } else {
            this.g.audio.playLockClick();
            msg.className = 'pm-msg err'; msg.textContent = `Combination ${code} failed to budge the shackle. Check your Journal [J] clues.`;
          }
        });
      });
    }

    // 4. DINING ROOM GRANDFATHER CLOCK TIME-SETTER (02:45 -> Unlocks Cellar Key!)
    openGrandfatherClock(onSolve) {
      let hr = 11, min = 0;
      const fmt = () => `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      const html = `
        <div class="pm-sub">The heavy 1924 pendulum clock is stopped. Set the brass hands to the exact surge-outage minute recorded in the house documents to pop open the lower key box.</div>
        <div class="pm-radio-readout" id="clk-val">${fmt()}</div>
        <div class="pm-row">
          <button class="pm-btn" id="clk-hm">-1 HR</button><button class="pm-btn" id="clk-hp">+1 HR</button>
          <button class="pm-btn" id="clk-mm">-5 MIN</button><button class="pm-btn" id="clk-mp">+5 MIN</button>
        </div>
        <div class="pm-row"><button class="pm-btn primary" id="clk-set">ENGAGE PENDULUM CHIME</button></div>
        <div class="pm-msg" id="clk-msg"></div>`;
      this.open('DINING ROOM GRANDFATHER CLOCK', html, (el) => {
        const show = () => { el.querySelector('#clk-val').textContent = fmt(); this.g.audio.playLockClick(); };
        el.querySelector('#clk-hm').onclick = () => { hr = (hr + 11) % 12; show(); };
        el.querySelector('#clk-hp').onclick = () => { hr = (hr + 1) % 12; show(); };
        el.querySelector('#clk-mm').onclick = () => { min = (min + 55) % 60; show(); };
        el.querySelector('#clk-mp').onclick = () => { min = (min + 5) % 60; show(); };
        el.querySelector('#clk-set').onclick = () => {
          const sol = window.ODNUSHKA_PUZZLE_DATA.SOLUTIONS;
          const msg = el.querySelector('#clk-msg');
          if (hr === sol.clockHour && min === sol.clockMinute) {
            this.g.audio.playUnlockChime();
            msg.className = 'pm-msg ok'; msg.textContent = '02:45! THE LOWER PENDULUM DOOR POPS OPEN!';
            setTimeout(() => { this.close(); onSolve(); }, 500);
          } else {
            msg.className = 'pm-msg err'; msg.textContent = `Nothing happens at ${fmt()}. Combine the Kitchen Utility Log and Porch Delivery Slip.`;
          }
        };
      });
    }
    // 5. BASEMENT 4-VALVE LINKED FURNACE STEAM EQUALIZER (Target: all 4 = 40 PSI GREEN!)
    openFurnaceValves(onSolve) {
      const st = this.g.puzzles;
      const aff = window.ODNUSHKA_PUZZLE_DATA.SOLUTIONS.valveAffected;
      const psi = [20, 30, 40, 50, 60];
      const render = () => {
        const html = `
          <div class="pm-sub">Turn the linked brass steam valves until ALL FOUR manifolds read <strong>40 PSI (GREEN)</strong> simultaneously to release the jammed coal-chute hatch.</div>
          <div class="pm-row">${st.valves.map((v, i) => {
            const ok = v === 2;
            const col = ok ? '#4ae682' : v < 2 ? '#4aa4ff' : '#ff5a46';
            return `<div class="pm-gauge">
              <div style="font-size:11px;color:#9aa2ad;">VALVE #${i + 1}</div>
              <div style="font-size:20px;font-weight:bold;color:${col};margin-top:4px;">${psi[v]} PSI</div>
              <div class="pm-bar-track"><div class="pm-bar-fill" style="width:${(v + 1) * 20}%;background:${col};"></div></div>
              <button class="pm-btn" data-v="${i}">TURN WHEEL</button>
            </div>`;
          }).join('')}</div>
          <div class="pm-row"><button class="pm-btn" id="v-reset">BLEED / RESET VALVES</button></div>
          <div class="pm-msg" id="v-msg"></div>`;
        this.open('1938 GAS FURNACE — STEAM MANIFOLD', html, (el) => {
          el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
            const idx = +b.dataset.v;
            this.g.audio.playValveTurn();
            for (const k of aff[idx]) st.valves[k] = (st.valves[k] + 1) % 5;
            st.save();
            if (st.valves.every((v) => v === 2)) {
              this.g.audio.playUnlockChime();
              this.close();
              onSolve();
            } else render();
          });
          el.querySelector('#v-reset').onclick = () => {
            st.valves = window.ODNUSHKA_PUZZLE_DATA.SOLUTIONS.valveStart.slice();
            this.g.audio.playValveTurn();
            render();
          };
        });
      };
      render();
    }

    // 6. BASEMENT 200A 3-FUSE BREAKER MATRIX
    openBreakerMatrix(onSolve) {
      const st = this.g.puzzles;
      const D = window.ODNUSHKA_PUZZLE_DATA;
      const circuits = [
        { key: 'parlor', name: 'SLOT 1 // PARLOR & ZENITH TV' },
        { key: 'porch', name: 'SLOT 2 // PORCH & YARD FLOOD' },
        { key: 'furnace', name: 'SLOT 3 // FURNACE & ATTIC BUS' },
      ];
      const fuseIds = ['fuse_amber', 'fuse_blue', 'fuse_red'];
      const render = (msgText = '', msgCls = '') => {
        const avail = fuseIds.filter((fid) => st.hasItem(fid) && !Object.values(st.fuseSlots).includes(fid));
        const html = `
          <div class="pm-sub">Match each collected ceramic fuse to its exact amperage circuit per the <strong>1924 Breaker Schematic</strong>, then throw the 200A main lever.</div>
          ${circuits.map((c) => {
            const placed = st.fuseSlots[c.key];
            const label = placed ? D.ITEMS[placed].name : '— EMPTY SOCKET —';
            return `<div class="pm-slot">
              <div><div style="font-size:11px;color:#9aa2ad;">${c.name}</div><div style="font-size:13px;color:${placed ? '#f4c872' : '#777'};margin-top:3px;">${label}</div></div>
              <div>${placed
                ? `<button class="pm-btn" data-rm="${c.key}">REMOVE</button>`
                : avail.map((fid) => `<button class="pm-btn" data-put="${c.key}:${fid}" style="margin-left:5px;">FIT ${fid === 'fuse_amber' ? '15A' : fid === 'fuse_blue' ? '10A' : '25A'}</button>`).join('') || '<span style="font-size:11px;color:#888;">FIND FUSES</span>'
              }</div></div>`;
          }).join('')}
          <div class="pm-row"><button class="pm-btn primary" id="brk-throw">THROW 200A MAIN BREAKER</button></div>
          <div class="pm-msg ${msgCls}">${msgText}</div>`;
        this.open('200A MAIN ELECTRICAL PANEL', html, (el) => {
          el.querySelectorAll('[data-put]').forEach((b) => b.onclick = () => {
            const [k, fid] = b.dataset.put.split(':');
            st.fuseSlots[k] = fid; this.g.audio.playLockClick(); st.save(); render();
          });
          el.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => {
            st.fuseSlots[b.dataset.rm] = null; this.g.audio.playLockClick(); st.save(); render();
          });
          el.querySelector('#brk-throw').onclick = () => {
            const req = D.SOLUTIONS.fuseSlots;
            if (st.fuseSlots.parlor === req.parlor && st.fuseSlots.porch === req.porch && st.fuseSlots.furnace === req.furnace) {
              this.g.audio.playBreakerThrow();
              this.g.audio.playUnlockChime();
              this.close(); onSolve();
            } else {
              this.g.audio.playPowerOut();
              render('SPARK & TRIP! Circuit ratings mismatch the 1924 Breaker Schematic on the stairwell wall.', 'err');
            }
          };
        });
      };
      render();
    }

    // 7. ATTIC ANALOG SHORTWAVE RADIO FREQUENCY TUNER (7.42, 11.85, 14.30 MHz)
    openShortwaveRadio() {
      const st = this.g.puzzles;
      const bands = window.ODNUSHKA_PUZZLE_DATA.SOLUTIONS.radioBands;
      let cur = 7.00;
      const html = `
        <div class="pm-sub">Sweep the shortwave MHz dial to lock onto the 3 numbers-station frequencies from <strong>Uncle Bohdan's Log</strong>. Hold on peak signal to decode each transmission.</div>
        <div class="pm-radio-readout" id="rad-mhz">7.00 MHz</div>
        <input class="pm-slider" id="rad-dial" type="range" min="500" max="1600" step="1" value="700" />
        <div class="pm-signal-meter"><div class="pm-signal-fill" id="rad-sig"></div></div>
        <div class="pm-paper" id="rad-txt" style="min-height:84px;">...static hiss across the Midwest night sky...</div>
        <div class="pm-msg" id="rad-status">Decoded Bands: ${st.radioDecoded.length} / 3</div>`;
      this.open('ATTIC SHORTWAVE RECEIVER', html, (el) => {
        const dial = el.querySelector('#rad-dial');
        const mhz = el.querySelector('#rad-mhz');
        const sig = el.querySelector('#rad-sig');
        const txt = el.querySelector('#rad-txt');
        const stat = el.querySelector('#rad-status');
        dial.oninput = () => {
          cur = (+dial.value) / 100;
          mhz.textContent = `${cur.toFixed(2)} MHz`;
          let bestB = null, bestD = 99;
          for (const b of bands) { const d = Math.abs(cur - b.freq); if (d < bestD) { bestD = d; bestB = b; } }
          const strength = Math.max(0, 1 - bestD / 0.42);
          sig.style.width = `${Math.round(strength * 100)}%`;
          sig.style.background = bestD <= 0.05 ? '#48e582' : '#e2a442';
          if (bestD <= 0.05 && bestB) {
            txt.textContent = `[LOCKED: ${bestB.label}]\n\n${bestB.text}`;
            if (!st.radioDecoded.includes(bestB.id)) {
              st.markRadioBand(bestB.id);
              this.g.audio.playRadioBeep(980, 0.22);
              this.g.audio.playUnlockChime();
              stat.className = 'pm-msg ok';
              stat.textContent = `DECODED (${st.radioDecoded.length}/3): ${bestB.clue} — Logged in Journal [J]!`;
            }
          } else if (bestD <= 0.25) {
            txt.textContent = '...faint distorted numbers rising through heavy winter static...';
            if (Math.random() < 0.25) this.g.audio.playRadioBeep(520 + strength * 350, 0.05);
          } else {
            txt.textContent = '...empty cold static across the shortwave band...';
          }
        };
      });
    }

    // 8. PARLOR VCR DECK — PLAY COLLECTED VHS TAPES ON ZENITH CRT
    openVCRDeck(onPlayTape) {
      const st = this.g.puzzles;
      const tapes = ['vhs_tape_1', 'vhs_tape_2', 'vhs_tape_3'];
      const D = window.ODNUSHKA_PUZZLE_DATA;
      const html = `
        <div class="pm-sub">Insert a collected VHS cassette into the deck beneath the Zenith CRT television.</div>
        ${tapes.map((tid) => {
          const has = st.hasItem(tid) || st.hasCollected(tid);
          const watched = st.tapesWatched.includes(tid);
          const info = D.VHS_TAPES[tid];
          return `<div class="pm-slot">
            <div><div style="font-size:12.5px;color:${has ? '#f0d7a2' : '#666'};">${info.title}</div>
            <div style="font-size:11px;color:${watched ? '#5ce68a' : '#888'};">${!has ? 'NOT YET FOUND' : watched ? '✓ WATCHED (CLICK TO REPLAY)' : 'READY TO PLAY'}</div></div>
            ${has ? `<button class="pm-btn primary" data-tape="${tid}">PLAY TAPE</button>` : ''}
          </div>`;
        }).join('')}`;
      this.open('PARLOR VHS DECK // ZENITH INPUT', html, (el) => {
        el.querySelectorAll('[data-tape]').forEach((b) => b.onclick = () => {
          const tid = b.dataset.tape;
          this.g.audio.playLockClick();
          this.close();
          onPlayTape(tid);
        });
      });
    }

    // 9. RIVER DOCK SIGNAL LANTERN CADENCE (Match distant Red Radio Tower: LONG — SHORT — LONG!)
    openDockLantern(onSolve) {
      const seq = [];
      const target = window.ODNUSHKA_PUZZLE_DATA.SOLUTIONS.dockPattern;
      const render = (msg = '', cls = '') => {
        const disp = seq.map((x) => (x === 1 ? '━━ LONG' : '● SHORT')).join('   ') || '— READY —';
        const html = `
          <div class="pm-sub">The Red Fresnel Lens is fitted and the kerosene wick burns bright. Answer the blinking red radio tower across the dark river by sending its exact 3-pulse cadence.</div>
          <div class="pm-radio-readout" style="font-size:20px;color:#ff6044;">${disp}</div>
          <div class="pm-row">
            <button class="pm-btn" id="dk-short">● SHORT FLASH</button>
            <button class="pm-btn primary" id="dk-long">━━ LONG FLASH</button>
            <button class="pm-btn" id="dk-clr">CLEAR</button>
          </div>
          <div class="pm-msg ${cls}">${msg}</div>`;
        this.open('RIVER DOCK SIGNAL LANTERN', html, (el) => {
          const push = (val) => {
            seq.push(val);
            this.g.audio.playRadioBeep(val ? 420 : 760, val ? 0.34 : 0.11);
            if (seq.length === target.length) {
              if (seq.every((v, i) => v === target[i])) {
                this.g.audio.playUnlockChime();
                this.close(); onSolve();
              } else {
                seq.length = 0;
                render('Wrong cadence — the river stays dark. Check the Dock Piling note (LONG — SHORT — LONG).', 'err');
              }
            } else render();
          };
          el.querySelector('#dk-short').onclick = () => push(0);
          el.querySelector('#dk-long').onclick = () => push(1);
          el.querySelector('#dk-clr').onclick = () => { seq.length = 0; render(); };
        });
      };
      render();
    }
  }

  window.ODNUSHKA_PUZZLE_MODALS = { PuzzleModals };
})();
