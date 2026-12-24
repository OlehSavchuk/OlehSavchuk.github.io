// COUNTY LINE // 1924 — 6-Chapter Puzzle Interaction Controller (Bridges 3D World Props <-> Modals & State)

(function () {
  'use strict';

  class PuzzleController {
    constructor(game) {
      this.g = game;
    }

    // Collect all dynamic puzzle interactables (documents, pickups, locked doors, mechanisms)
    getWorldCandidates() {
      const g = this.g, h = g.house, st = g.puzzles, p = h.props;
      if (!p) return [];
      const list = [];

      // 1. Readable Documents & Notes
      for (const d of h.docSpots) {
        if (d.reqFlag && !st.flags[d.reqFlag]) continue;
        list.push({ id: `doc:${d.id}`, pos: d.pos, maxD: 2.2, ok: true, label: st.hasDoc(d.id) ? `${d.label} (RE-READ)` : d.label });
      }
      // 2. Collectible Physical Pickups (Fuses, VHS Tapes, Bolt Cutters, Kerosene)
      for (const pk of h.pickupSpots) {
        if (pk.reqFlag && !st.flags[pk.reqFlag]) continue;
        if (st.hasCollected(pk.id)) continue;
        list.push({ id: `pick:${pk.id}`, pos: pk.pos, maxD: 2.2, ok: true, label: pk.label });
      }
      // 3. Mechanical Locks, Doors & Interactive Puzzle Stations
      list.push(
        { id: 'clock', pos: p.clockPos, maxD: 2.3, ok: !st.flags.clockSolved, label: '[E] INSPECT GRANDFATHER CLOCK (SET HANDS)' },
        { id: 'cellar_door', pos: p.cellarDoorPos, maxD: 2.2, ok: !st.flags.cellarUnlocked, label: st.hasItem('cellar_key') ? '[E] UNLOCK BASEMENT CELLAR DOOR (USE KEY)' : '[E] BASEMENT CELLAR DOOR (PADLOCKED)' },
        { id: 'attic_chain', pos: p.atticChainPos, maxD: 2.2, ok: !st.flags.atticUnlocked, label: st.hasItem('bolt_cutters') ? '[E] CUT ATTIC STAIR CHAIN (USE BOLT CUTTERS)' : '[E] ATTIC STAIRS (HEAVY RUSTED CHAIN)' },
        { id: 'valves', pos: p.valvesPos, maxD: 2.3, ok: !st.flags.valvesSolved, label: '[E] FURNACE 4-VALVE STEAM MANIFOLD' },
        { id: 'beer_crate', pos: p.beerCratePos, maxD: 2.2, ok: true, label: '[E] GRAB COLD LAGER FROM CELLAR CRATE' },
        { id: 'shed_door', pos: p.shedDoorPos, maxD: 2.4, ok: !st.flags.shedUnlocked, label: '[E] YARD TOOL SHED PADLOCK (4-DIGIT CODE)' },
        { id: 'trunk', pos: p.trunkPos, maxD: 2.2, ok: !st.flags.trunkUnlocked, label: '[E] ATTIC STEAMER TRUNK (4-DIGIT PADLOCK)' },
        { id: 'vcr', pos: p.vcrPos, maxD: 2.2, ok: true, label: `[E] PARLOR VCR DECK (${st.tapesWatched.length}/3 VHS TAPES WATCHED)` },
        { id: 'safe', pos: p.safePos, maxD: 2.3, ok: !st.flags.safeUnlocked, label: st.flags.safeRevealed ? '[E] PARLOR WALL SAFE (4-DIGIT TUMBLER)' : '[E] INSPECT UKRAINIAN RUSHNYK ABOVE FIREPLACE' },
        { id: 'dock_lantern', pos: p.dockLanternPos, maxD: 2.5, ok: !st.flags.dockSignaled, label: '[E] RIVER DOCK SIGNAL LANTERN' }
      );
      // 4. 1909 Orthodox Timber Church & Mist-Shrouded Cemetery (Hohol / Gogol "Viy")
      if (h.church) {
        const ch = h.church;
        list.push(
          { id: 'church_gate', pos: ch.gatePos, maxD: 2.6, ok: true, label: ch.gateOpen ? '[E] CLOSE CEMETERY IRON GATE' : '[E] PUSH OPEN 1909 CEMETERY IRON GATE' },
          { id: 'pick:silver_chalk', pos: ch.cryptPos, maxD: 2.4, ok: !st.hasCollected('silver_chalk'), label: '[E] TAKE BLESSED SILVER CHALK (СВЯТА КРЕЙДА)' },
          { id: 'doc:doc_gogol_viy', pos: ch.viyDocPos || new THREE.Vector3(19.4, -0.15, 15.1), maxD: 2.4, ok: true, label: '[E] READ TORN PAGES OF "VIY" (M. HOHOL)' },
          { id: 'church_doors', pos: ch.doorPos, maxD: 2.6, ok: true, label: ch.doorsOpen ? '[E] CLOSE 1909 TIMBER CHURCH DOORS' : '[E] OPEN 1909 TIMBER CHURCH DOORS' },
          { id: 'doc:doc_church_chronicle', pos: new THREE.Vector3(16.0, 0.55, 2.35), maxD: 2.4, ok: true, label: '[E] READ 1909 PRIEST\'S VIGIL CHRONICLE' },
          { id: 'church_chalk', pos: new THREE.Vector3(16.0, -0.1, 2.35), maxD: 2.5, ok: !st.flags.chalkDrawn, label: st.hasItem('silver_chalk') ? '[E] TRACE PROTECTIVE CHALK CIRCLE AROUND LECTERN' : '[E] LECTERN FLOOR (NEEDS BLESSED SILVER CHALK FROM CRYPT)' },
          { id: 'church_bell', pos: ch.bellRopePos, maxD: 2.5, ok: true, label: st.flags.churchVigilDone ? '[E] TOLL BRONZE CHURCH BELL' : '[E] PULL BRONZE CHURCH BELL ROPE (BEGIN MIDNIGHT VIGIL!)' }
        );
      }
      return list;
    }

    handleInteract(id) {
      const g = this.g, h = g.house, st = g.puzzles, m = g.modals, D = window.ODNUSHKA_PUZZLE_DATA;

      if (id.startsWith('doc:')) {
        m.openDocument(id.slice(4));
        return true;
      }
      if (id.startsWith('pick:')) {
        const itemId = id.slice(5);
        st.addItem(itemId);
        h.syncPuzzleProps(st);
        g.audio.playLockClick();
        const it = D.ITEMS[itemId];
        g.whisper(`Picked up ${it.name} — added to Inventory [I].`, false);
        return true;
      }

      if (id === 'clock') {
        m.openGrandfatherClock(() => {
          st.flags.clockSolved = true;
          st.addItem('cellar_key');
          st.addDoc('doc_kharkiv_ticket');
          g.whisper('The clock chimed 02:45! Found the Rusted Cellar Key and your Kharkiv train ticket inside!', false);
          g.updateObjective();
        });
        return true;
      }

      if (id === 'cellar_door') {
        if (!st.hasItem('cellar_key')) {
          g.audio.playLockClick();
          g.whisper('Locked tight with a brass padlock. Check the Entry Console landlord lease notice.', false);
          return true;
        }
        st.consumeItem('cellar_key');
        st.flags.cellarUnlocked = true;
        st.setChapter(2);
        h.syncPuzzleProps(st);
        g.audio.playUnlockChime();
        g.horror.triggerChapter2Blackout();
        return true;
      }

      if (id === 'valves') {
        m.openFurnaceValves(() => {
          st.flags.valvesSolved = true;
          st.addItem('fuse_red');
          g.whisper('Steam equalized to 40 PSI! Coal hatch sprang open — recovered the 25A Red Ceramic Fuse!', false);
          g.updateObjective();
        });
        return true;
      }

      if (id === 'breaker') {
        if (st.flags.breakerSolved && h.lightsOn) {
          g.whisper('200A Main Breaker is balanced and supplying power.', false);
          return true;
        }
        if (st.flags.breakerSolved && !h.lightsOn) {
          h.setLights(true); g.audio.playBreakerThrow();
          g.whisper('Flipped the 200A Main Breaker back ON!', false);
          return true;
        }
        m.openBreakerMatrix(() => {
          st.flags.breakerSolved = true;
          h.setLights(true);
          st.setChapter(3);
          h.syncPuzzleProps(st);
          g.whisper('POWER RESTORED! Something clattered near the furnace (VHS Tape #1) — now explore the snowy front yard!', false);
          g.updateObjective();
        });
        return true;
      }

      if (id === 'beer_crate') {
        g.beer = Math.min(100, g.beer + 55);
        g.beersDrunk++;
        g.drinkAnimTimer = 1.05; g.heldBottle.visible = true;
        g.audio.playDrinkBeer();
        st.save(g);
        g.whisper('Cracked a freezing cold cellar lager — steadies your nerves for the long night.', false);
        return true;
      }

      if (id === 'shed_door') {
        m.openPadlock({
          title: 'YARD TOOL SHED — 4-DIGIT PADLOCK',
          subtitle: 'Combine the County Timber Lot # (Mailbox) and the High-Water River Mark (Dock Piling).',
          targetCode: D.SOLUTIONS.shedCode,
          onSolve: () => {
            st.flags.shedUnlocked = true;
            st.setChapter(4);
            h.syncPuzzleProps(st);
            g.whisper('Shed padlock snapped open! Step inside for the Bolt Cutters, Kerosene Can, and VHS Tape #2.', false);
            g.updateObjective();
          },
        });
        return true;
      }

      if (id === 'attic_chain') {
        if (!st.hasItem('bolt_cutters')) {
          g.audio.playLockClick();
          g.whisper('Thick rusted iron chain bars the Attic stairs. Need Bolt Cutters from the yard shed.', false);
          return true;
        }
        st.consumeItem('bolt_cutters');
        st.flags.atticUnlocked = true;
        h.syncPuzzleProps(st);
        g.audio.playBreakerThrow();
        g.audio.playUnlockChime();
        g.whisper('SNAPPED THE ATTIC CHAIN! Climb the West stairs up into the rafters.', false);
        return true;
      }

      if (id === 'radio') {
        m.openShortwaveRadio();
        return true;
      }

      if (id === 'trunk') {
        m.openPadlock({
          title: 'ATTIC STEAMER TRUNK — 4-DIGIT PADLOCK',
          subtitle: 'Blue-and-yellow ribbon tied around the handle. Tune the Attic Shortwave Radio (14.30 MHz) to recall the date.',
          targetCode: D.SOLUTIONS.trunkCode,
          onSolve: () => {
            st.flags.trunkUnlocked = true;
            st.addItem('vhs_tape_3');
            st.addItem('brass_dock_key');
            st.addDoc('doc_rushnyk_note');
            st.setChapter(5);
            g.whisper('Trunk opened! Recovered VHS Tape #3, Brass Dock Lantern Key, and Grandmother\'s Note!', false);
            g.updateObjective();
          },
        });
        return true;
      }

      if (id === 'vcr') {
        m.openVCRDeck((tapeId) => {
          const t = D.VHS_TAPES[tapeId];
          st.markTapeWatched(tapeId);
          h.crt.setMode(t.crtMode, t.crtSub);
          g.audio.playTVVoice(0.3);
          g.glitchFlash = 0.45;
          m.open(t.title, `<div class="pm-loc">${t.speaker} &nbsp;•&nbsp; PLAYING ON ZENITH CRT</div><div class="pm-paper">${t.text}</div><div class="pm-msg ok">Watched ${st.tapesWatched.length} / 3 VHS tapes.</div>`);
        });
        return true;
      }

      if (id === 'safe') {
        if (!st.flags.safeRevealed) {
          st.flags.safeRevealed = true;
          h.syncPuzzleProps(st);
          g.audio.playPaperRustle();
          g.whisper('You pulled the embroidered rushnyk aside — a hidden 1924 steel Wall Safe sits recessed in the brick!', false);
          return true;
        }
        m.openPadlock({
          title: 'HIDDEN FIREPLACE WALL SAFE',
          subtitle: 'Assemble the 4-digit code whispered across the 3 Attic Shortwave frequencies and VHS Tape #3.',
          targetCode: D.SOLUTIONS.safeCode,
          onSolve: () => {
            st.flags.safeUnlocked = true;
            st.addItem('signal_lens');
            st.addDoc('doc_truth_letter');
            st.setChapter(6);
            h.syncPuzzleProps(st);
            g.horror.awakenEchoHunt();
            g.whisper('WALL SAFE OPENED! Took the Red Signal Lens — SOMETHING JUST WOKE UP INSIDE THE HOUSE!!', true);
            g.updateObjective();
          },
        });
        return true;
      }

      if (id === 'dock_lantern') {
        const missing = [];
        if (!st.hasItem('kerosene_can')) missing.push('Red Kerosene Can (Tool Shed)');
        if (!st.hasItem('brass_dock_key')) missing.push('Brass Lantern Cage Key (Attic Trunk)');
        if (!st.hasItem('signal_lens')) missing.push('Red Fresnel Signal Lens (Fireplace Safe)');
        if (missing.length > 0) {
          g.audio.playLockClick();
          g.whisper(`River Signal Lantern needs: ${missing.join(', ')}.`, false);
          return true;
        }
        m.openDockLantern(() => {
          st.flags.dockSignaled = true;
          st.flags.finalReady = true;
          h.syncPuzzleProps(st);
          h.crt.setMode('red_alert', '03:14 // FINAL BROADCAST');
          g.audio.playPhantomSiren(h.props.dockLanternPos, 0.22);
          g.glitchFlash = 0.75;
          g.whisper('RED BEACON BLAZING ACROSS THE RIVER! The sirens quieted — return to the Parlor Zenith CRT TV [E]!', true);
          g.updateObjective();
        });
        return true;
      }

      if (id === 'church_gate' && h.church) {
        h.church.gateOpen = !h.church.gateOpen;
        g.audio.playIronGateCreak(h.church.gatePos);
        g.whisper(h.church.gateOpen ? 'Rusted iron shrieks open into the 1909 Orthodox Cemetery...' : 'The cemetery iron gate clangs shut.', h.church.gateOpen);
        return true;
      }

      if (id === 'church_doors' && h.church) {
        h.church.doorsOpen = !h.church.doorsOpen;
        g.audio.playCoffinScrape(h.church.doorPos);
        g.whisper(h.church.doorsOpen ? 'Beeswax smoke and ancient cedar drift from the dark timber nave...' : 'Heavy oak church doors creak shut.', false);
        return true;
      }

      if (id === 'church_chalk' && h.church) {
        if (!st.hasItem('silver_chalk')) {
          g.audio.playLockClick();
          g.whisper('Need Blessed Silver Chalk from the mossy Stone Crypt in the SE corner of the Cemetery.', false);
          return true;
        }
        st.consumeItem('silver_chalk');
        st.flags.chalkDrawn = true;
        h.syncPuzzleProps(st);
        g.audio.playChalkDraw();
        g.audio.playUnlockChime();
        g.whisper('PROTECTIVE CHALK CIRCLE TRACED! Stand inside the ring and pull the Church Bell Rope [E] to endure the Vigil!', false);
        return true;
      }

      if (id === 'church_bell' && h.church) {
        if (h.church.pullBellRope) h.church.pullBellRope();
        g.audio.playChurchBellToll(h.church.bellRopePos, 0.55);
        if (g.soundtrack) g.soundtrack.tollChurchBell(0.35);
        if (!st.flags.churchVigilDone && g.gogol) {
          g.gogol.startChurchVigil();
          g.whisper(st.flags.chalkDrawn ? 'THE BELL TOLLED! GET INSIDE THE CHALK CIRCLE — THE COFFIN IS OPENING!!' : 'NO CHALK CIRCLE DRAWN!! RUN BACK TO THE CRYPT OR SURVIVE THE COFFIN!!', true);
        } else {
          g.whisper('A deep bronze Orthodox bell echoes softly across the frozen river and pines.', false);
        }
        return true;
      }

      return false;
    }
  }

  window.ODNUSHKA_PUZZLE_CTRL = { PuzzleController };
})();
