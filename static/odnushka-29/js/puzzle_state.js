// COUNTY LINE // 1924 — Persistent 2-Hour Puzzle Save/Load Engine, Inventory & Journal State

(function () {
  'use strict';

  const SAVE_KEY = 'county_line_1924_puzzle_save_v1';

  class PuzzleState {
    constructor() {
      this.reset();
    }

    reset() {
      const sol = window.ODNUSHKA_PUZZLE_DATA.SOLUTIONS;
      this.chapter = 1;
      this.playTimeSec = 0;
      this.inventory = [];
      this.collected = [];   // world pickups already grabbed (never respawn!)
      this.docsRead = [];
      this.tapesWatched = [];
      this.radioDecoded = [];
      this.fuseSlots = { parlor: null, porch: null, furnace: null };
      this.valves = sol.valveStart.slice();
      this.flags = {
        drankFirstBeer: false,
        tvIntroDone: false,
        clockSolved: false,
        cellarUnlocked: false,
        blackoutTriggered: false,
        valvesSolved: false,
        breakerSolved: false,
        shedUnlocked: false,
        atticUnlocked: false,
        trunkUnlocked: false,
        safeRevealed: false,
        safeUnlocked: false,
        dockSignaled: false,
        chalkDrawn: false,
        churchVigilDone: false,
        finalReady: false,
      };
      this.savedPos = null;
      this.savedYaw = 0.24;
      this.savedBeer = 88;
      this.savedBeersDrunk = 0;
    }

    hasItem(id) { return this.inventory.includes(id); }
    hasCollected(id) { return this.collected.includes(id); }
    addItem(id) {
      if (!this.inventory.includes(id)) this.inventory.push(id);
      if (!this.collected.includes(id)) this.collected.push(id);
      this.save();
    }
    consumeItem(id) {
      this.inventory = this.inventory.filter((x) => x !== id);
      this.save();
    }

    hasDoc(id) { return this.docsRead.includes(id); }
    addDoc(id) {
      if (!this.docsRead.includes(id)) this.docsRead.push(id);
      this.save();
    }

    markTapeWatched(id) {
      if (!this.tapesWatched.includes(id)) this.tapesWatched.push(id);
      this.save();
    }

    markRadioBand(id) {
      if (!this.radioDecoded.includes(id)) this.radioDecoded.push(id);
      this.save();
    }

    setChapter(ch) {
      if (ch > this.chapter) this.chapter = ch;
      this.save();
    }

    getChapterInfo() {
      const list = window.ODNUSHKA_PUZZLE_DATA.CHAPTERS;
      return list[Math.min(list.length - 1, Math.max(0, this.chapter - 1))];
    }

    formatPlayTime(sec = this.playTimeSec) {
      const s = Math.max(0, Math.floor(sec));
      const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
      const pad = (n) => String(n).padStart(2, '0');
      return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
    }

    save(game = null) {
      try {
        if (game) {
          this.savedPos = { x: game.pos.x, y: game.pos.y, z: game.pos.z };
          this.savedYaw = game.yaw;
          this.savedBeer = game.beer;
          this.savedBeersDrunk = game.beersDrunk;
        }
        const payload = {
          chapter: this.chapter,
          playTimeSec: this.playTimeSec,
          inventory: this.inventory,
          collected: this.collected,
          docsRead: this.docsRead,
          tapesWatched: this.tapesWatched,
          radioDecoded: this.radioDecoded,
          fuseSlots: this.fuseSlots,
          valves: this.valves,
          flags: this.flags,
          savedPos: this.savedPos,
          savedYaw: this.savedYaw,
          savedBeer: this.savedBeer,
          savedBeersDrunk: this.savedBeersDrunk,
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      } catch (_) {}
    }

    peekSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) { return null; }
    }

    load() {
      const data = this.peekSave();
      if (!data) return false;
      this.reset();
      this.chapter = data.chapter || 1;
      this.playTimeSec = data.playTimeSec || 0;
      this.inventory = Array.isArray(data.inventory) ? data.inventory : [];
      this.collected = Array.isArray(data.collected) ? data.collected : [];
      this.docsRead = Array.isArray(data.docsRead) ? data.docsRead : [];
      this.tapesWatched = Array.isArray(data.tapesWatched) ? data.tapesWatched : [];
      this.radioDecoded = Array.isArray(data.radioDecoded) ? data.radioDecoded : [];
      if (data.fuseSlots) this.fuseSlots = Object.assign(this.fuseSlots, data.fuseSlots);
      if (Array.isArray(data.valves) && data.valves.length === 4) this.valves = data.valves;
      if (data.flags) Object.assign(this.flags, data.flags);
      this.savedPos = data.savedPos || null;
      this.savedYaw = typeof data.savedYaw === 'number' ? data.savedYaw : 0.24;
      this.savedBeer = typeof data.savedBeer === 'number' ? data.savedBeer : 88;
      this.savedBeersDrunk = data.savedBeersDrunk || 0;
      return true;
    }

    clearSave() {
      try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    }
  }

  window.ODNUSHKA_PUZZLE_STATE = { PuzzleState };
})();
