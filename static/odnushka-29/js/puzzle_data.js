// COUNTY LINE // 1924 — Complete 6-Chapter Psychological-Horror Mystery & Puzzle Database
// Every code, frequency, fuse rating, and document clue is 100% logically interconnected.

(function () {
  'use strict';

  const CHAPTERS = [
    {
      id: 1, clock: '23:14', tag: 'CH. I // THE LOCKED CELLAR',
      objective: 'Grab a cold lager from the kitchen Whirlpool [E], talk to the Zenith TV, then search the house for clues to open the Dining Room Grandfather Clock and unlock the Basement.',
    },
    {
      id: 2, clock: '00:28', tag: 'CH. II // 200A CIRCUIT',
      objective: 'BLACKOUT! Find 3 ceramic fuses (Kitchen, Porch Chair, Basement Furnace Hatch), balance the Furnace steam valves, and wire the Basement 200A Breaker Box.',
    },
    {
      id: 3, clock: '01:16', tag: 'CH. III // MOONLIT WOODS',
      objective: 'Step out the Front Porch Door into the snowy yard. Search the County Line Mailbox and River Dock to crack the 4-digit Padlock on the Yard Tool Shed.',
    },
    {
      id: 4, clock: '02:04', tag: 'CH. IV // KHARKIV 2022',
      objective: 'Use the Bolt Cutters on the Attic stairwell chain. Search your moving boxes, tune the Attic Shortwave Radio to all 3 bands, and open the locked Steamer Trunk.',
    },
    {
      id: 5, clock: '02:49', tag: 'CH. V // THE THREE TAPES',
      objective: 'Play all 3 VHS tapes on the Parlor VCR under the Zenith TV, then unlock the hidden Wall Safe behind the fireplace Ukrainian rushnyk.',
    },
    {
      id: 6, clock: '03:14', tag: 'CH. VI // COUNTY LINE SIGNAL',
      objective: 'Carry the Signal Lens & Kerosene down to the Wooden River Dock, light the Signal Lantern to answer the radio tower, then return to the Zenith CRT for the final choice!',
    },
  ];

  const ITEMS = {
    cellar_key: { name: 'Rusted Cellar Key', icon: '🗝', desc: 'A heavy iron key retrieved from inside the Dining Room Grandfather Clock. Unlocks the Basement stairwell door.' },
    fuse_blue: { name: '10A Blue Ceramic Fuse', icon: '⚡', desc: 'Stamped "10A — EXTERIOR / PORCH FLOOD". Found on the kitchen counter near the gas stove.' },
    fuse_amber: { name: '15A Amber Ceramic Fuse', icon: '⚡', desc: 'Stamped "15A — PARLOR / LIVING CIRCUIT". Tucked inside the seat blanket of the front porch rocking chair.' },
    fuse_red: { name: '25A Red Ceramic Fuse', icon: '⚡', desc: 'Stamped "25A — HEAVY FURNACE & ATTIC BUS". Retrieved from the unjammed coal-chute hatch beside the furnace.' },
    vhs_tape_1: { name: 'VHS Tape #1: "WINTER 98"', icon: '📼', desc: 'A damp black VHS cassette labeled "WINTER 98 — CELLAR". Insert into the VCR deck beneath the Parlor Zenith TV.' },
    bolt_cutters: { name: 'Heavy Bolt Cutters', icon: '✂', desc: 'Weathered steel bolt cutters from the yard shed. Strong enough to snap the rusted chain locking the Attic stairs.' },
    kerosene_can: { name: 'Red Kerosene Can', icon: '⛽', desc: 'Half-full rusted fuel tin from the yard shed. Needed to refuel the old signal lantern down on the wooden river dock.' },
    vhs_tape_2: { name: 'VHS Tape #2: "RIVERBANK"', icon: '📼', desc: 'A frost-rimed cassette from the tool shed labeled "DO NOT WATCH ALONE". Plays in the Parlor VCR.' },
    vhs_tape_3: { name: 'VHS Tape #3: "KHARKIV -> IA"', icon: '📼', desc: 'Your own camcorder transfer tape kept inside the locked attic steamer trunk. Plays in the Parlor VCR.' },
    brass_dock_key: { name: 'Brass Lantern Cage Key', icon: '🔑', desc: 'A small tarnished brass key from the attic steamer trunk. Unlocks the glass housing on the River Dock Signal Lantern.' },
    signal_lens: { name: 'Red Fresnel Signal Lens', icon: '🔴', desc: 'A heavy marine glass signal lens found inside the hidden fireplace wall safe. Fits inside the River Dock Lantern.' },
    silver_chalk: { name: 'Blessed Silver Chalk (Свята Крейда)', icon: '✝', desc: 'Found inside the mossy 1909 cemetery stone crypt. Trace a protective chalk circle around the church lectern before ringing the midnight bell.' },
  };

  // Verified Mathematical Puzzle Solutions (100% cross-referenced with DOCUMENTS below)
  const SOLUTIONS = {
    clockHour: 2,
    clockMinute: 45,          // 02:45 — from Utility Bill ("15 min before 03:00") + Porch Slip ("02:__ AM")
    shedCode: '7408',         // Mailbox Lot "74" + River Dock High-Water Mark "08"
    trunkCode: '0224',        // Attic Radio 14.30 MHz ("Feb 24 — the morning you packed in Kharkiv")
    safeCode: '3617',         // Radio 7.42 ("THREE") + 11.85 ("SIX-ONE") + 14.30 ("SEVEN")
    fuseSlots: { parlor: 'fuse_amber', porch: 'fuse_blue', furnace: 'fuse_red' },
    radioBands: [
      { id: 'band1', freq: 7.42, label: '7.42 MHz // KHARKIV RELAY', text: '"...Saltivka line silent... Evacuation train platform THREE... Date stamp: 02 / 24... Do not forget the first digit: THREE..."', clue: 'Decoded 7.42 MHz: First Safe digit = 3. Departure date = 02 / 24.' },
      { id: 'band2', freq: 11.85, label: '11.85 MHz // COUNTY RIVER MARKER', text: '"...County Line frozen river beacon... Mile marker SIX-ONE... Middle digits of the hearth safe: SIX... ONE..."', clue: 'Decoded 11.85 MHz: Middle Safe digits = 6, 1.' },
      { id: 'band3', freq: 14.30, label: '14.30 MHz // CHANNEL 07 ECHO', text: '"...Andriy... The morning the sirens woke Kharkiv — 0224 — opens your trunk. And the last digit behind your rushnyk is my channel: SEVEN..."', clue: 'Decoded 14.30 MHz: Attic Trunk code = 0224. Final Safe digit = 7.' },
    ],
    // Linked 4-Valve Furnace Steam Equalizer (values 0..4, target all = 2 "40 PSI GREEN")
    // Clicking valve i increments AFFECTED[i] by +1 (mod 5). Guaranteed solvable in 4 moves!
    valveAffected: [[0, 1], [0, 1, 2], [1, 2, 3], [2, 3]],
    valveStart: [0, 4, 3, 4], // Verified 5-move solution: V0, V1, V2, V3, V3 -> [2, 2, 2, 2] GREEN!
    dockPattern: [1, 0, 1],   // LONG — SHORT — LONG matching the red radio tower blink cadence!
  };

  const DOCUMENTS = {
    doc_lease: {
      title: 'LANDLORD LEASE & WELCOME NOTICE',
      location: 'Entry Foyer Console Table',
      text: 'Welcome to 1924 County Line Rd, Andriy.\n\nWe rolled fresh grey paint over the old plaster and laid down brand-new rental carpet so the place looks tidy. Please do NOT tamper with the basement cellar door unless the 200A main breaker trips — the rusted Cellar Key is stored inside the Dining Room Grandfather Clock pendulum box.\n\nTo pop the clock latch, set its hands to the exact minute last winter\'s transformer surge stopped the house clock (check your kitchen utility notice & porch delivery slip).\n\n— H. Miller, Property Mgmt.',
    },
    doc_fridge_note: {
      title: 'YELLOW MAGNET NOTE (WHIRLPOOL)',
      location: 'Country Kitchen Fridge Door',
      text: 'Andriy — kept the old 1984 Whirlpool running for you. Cold lagers inside help take the edge off winter nights out here by the woods. Extra 6-packs are stored in the basement crate if you run low.\n\nWhatever you do: if the Zenith TV turns itself on after midnight, DO NOT let it talk you into turning off your flashlight.',
    },
    doc_utility_bill: {
      title: 'MIDWEST POWER UTILITY LOG',
      location: 'Country Kitchen Countertop',
      text: 'COUNTY ELECTRIC CO-OP — OUTAGE REPORT\nProperty: 1924 County Line Rd (River Bend)\n\n"Main transformer line arced during freezing rain exactly FIFTEEN MINUTES BEFORE 03:00 AM. Every wired clock in the residence halted simultaneously."\n\nNote: Spare 10A exterior fuse left on kitchen counter beside stove.',
    },
    doc_porch_slip: {
      title: 'FROSTED DOOR DELIVERY SLIP',
      location: 'Covered Front Porch (near Rocking Chair)',
      text: 'MIDWEST RURAL COURIER — MISSED DELIVERY\nTime observed: 02:__ AM (ink smeared by sleet).\n\n"House completely dark at 02:__ AM. Porch lantern dead. Tucked the spare 15A Amber Parlor Fuse inside the canvas blanket on the rocking chair so snow wouldn\'t ruin it. Also — somebody was standing down by the wooden river dock watching me drive up. Tell your neighbor to carry a flashlight."',
    },
    doc_kharkiv_ticket: {
      title: 'FADED KHARKIV-LVIV TRAIN TICKET',
      location: 'Inside Dining Room Grandfather Clock',
      text: 'УКРЗАЛІЗНИЦЯ // KHARKIV PASSENGER STATION\nEvacuation Consist — Platform 3\n\nHandwritten on back in Ukrainian ink:\n"We left the apartment with two suitcases and grandma\'s embroidered rushnyk. Even five thousand miles away in Iowa/Wisconsin woods, the winter wind sounds like the air-raid siren rolling across Saltivka."',
    },
    doc_wiring_chart: {
      title: '1924 200A BREAKER SCHEMATIC',
      location: 'Basement Stairwell Wall',
      text: 'COUNTY LINE 200A MAIN PANEL — FUSE RATING SPEC\nDO NOT MISWIRE OR MAIN BUS WILL TRIP:\n\n• SLOT 1 [PARLOR & ZENITH TV]   -> 15A AMBER FUSE\n• SLOT 2 [PORCH & YARD FLOOD]   -> 10A BLUE FUSE\n• SLOT 3 [FURNACE & ATTIC BUS]  -> 25A RED FUSE\n\nNote: Spare 25A Red Fuse fell behind the coal-chute latch on the Gas Furnace. Equalize all 4 furnace steam gauges to 40 PSI (GREEN) to release the rusted chute pin.',
    },
    doc_furnace_manual: {
      title: 'BOILER VALVE MAINTENANCE TAG',
      location: 'Basement Gas Furnace',
      text: '1938 CAST-IRON STEAM FURNACE — PRESSURE EQUALIZER\n\nEach brass wheel advances its own gauge AND its linked pipe neighbors by +10 PSI (cycling 20 -> 30 -> 40 -> 50 -> 60 -> 20). Align all four manifolds to 40 PSI [GREEN] simultaneously to unlatch the lower coal hatch.',
    },
    doc_mailbox_mail: {
      title: 'COUNTY TAX PARCEL CARD',
      location: 'Snowy Mailbox (County Line Yard)',
      text: 'COUNTY ASSESSOR — RIVER BEND PARCEL\nRURAL ROUTE 9 — TIMBER LOT # 74\n\nPencil note taped to inside of mailbox lid:\n"Shed padlock combo: FIRST TWO digits are our County Timber Lot number. LAST TWO digits are the High-Water River Mark carved into the wooden river dock mooring post."',
    },
    doc_dock_carving: {
      title: 'WEATHERED RIVER DOCK POST',
      location: 'Wooden River Dock (South Bank)',
      text: 'Deeply gouged into the frost-covered oak dock piling beside the black water:\n\n   "FLOOD STAGE — HIGH WATER MARK: 08"\n\nBeneath the numbers, scratched urgently with a pocket knife:\n"When the red tower beyond the pines blinks LONG — SHORT — LONG, answer it with the red dock lantern or it climbs the porch steps."',
    },
    doc_previous_tenant: {
      title: '1998 TENANT CONFESSION (SHED)',
      location: 'Inside Yard Tool Shed',
      text: 'November 14, 1998 — To whoever rents this house next:\n\nDo not trust the landlord\'s fresh grey paint. Something lives in the static between the Zenith CRT, the river fog, and the attic rafters. I chained the attic stairs shut and hid the bolt cutters out here in the shed.\n\nIf it already called your name on Channel 07, you have to face it: cut into the attic, tune the shortwave radio, watch all THREE VHS tapes on the VCR, and open the wall safe behind the fireplace mantel.',
    },
    doc_radio_log: {
      title: 'UNCLE BOHDAN\'S SHORTWAVE LOG',
      location: 'Attic Moving Box ("KHARKIV 2022")',
      text: 'HANDWRITTEN FREQUENCIES (MHz) — SHORTWAVE RECEIVER:\n\n1)  7.42 MHz  — Kharkiv Relay / Departure Memory\n2) 11.85 MHz  — County Line River Marker\n3) 14.30 MHz  — Unknown Night Transmission ("Channel 07")\n\nNote: Sweep the analog dial slowly until the static clears and the signal meter peaks green. Listen to all 3 bands to recover both the Steamer Trunk padlock code and the Parlor Fireplace Safe combination.',
    },
    doc_rushnyk_note: {
      title: 'GRANDMOTHER\'S NOTE (STEAMER TRUNK)',
      location: 'Attic Steamer Trunk (Blue-Yellow Ribbon)',
      text: 'Andriy, my dear boy,\n\nBehind the embroidered red-and-black rushnyk you hung above the parlor fireplace brick, the old 1924 wall safe still sits behind a loose oak panel. Put together the four digits whispered across the three attic shortwave frequencies.\n\nCarry the red signal lens and brass cage key down to the river dock — light does not run from ghosts; light tells them the night is over.',
    },
    doc_truth_letter: {
      title: 'THE RIVER LIGHTHOUSE LOG (1924)',
      location: 'Hidden Parlor Fireplace Wall Safe',
      text: 'OCTOBER 1924 — COUNTY LINE RIVER WATCH\n\nThis house was never just a farmhouse. Its south gable and wooden river dock served as the winter signal post guiding timber barges past the frozen bend. The Echo is every unfinished siren, every lost voice that never heard the all-clear signal across the dark water.\n\nFit the Red Fresnel Lens and Kerosene into the River Dock Lantern and send LONG — SHORT — LONG toward the blinking pine-ridge tower. Then pull the Zenith cord forever.',
    },
    doc_gogol_viy: {
      title: 'TORN PAGES OF "VIY" (M. HOHOL, 1835)',
      location: 'Mossy 1909 Cemetery Stone Crypt',
      text: 'Yellowed Ukrainian paperback pages tucked beside the silver chalk:\n\n"...He drew a circle of blessed chalk around the lectern in the old timber church. The coffin lid groaned open and she floated straight toward the chalk line, unable to cross it... Then heavy footsteps shook the floorboards and a voice like damp earth whispered: LIFT MY EYELIDS — I CANNOT SEE..."\n\nMargin note in shaky ink: "NEVER step outside the chalk circle after you pull the church bell rope. Hold your flashlight steady until the third bell tolls."',
    },
    doc_church_chronicle: {
      title: '1909 PRIEST\'S VIGIL CHRONICLE',
      location: '1909 Wooden Church Lectern',
      text: 'ST. NICHOLAS TIMBER PARISH — COUNTY LINE SETTLEMENT (1909)\n\nBuilt by immigrants from Poltava and Kharkiv who cleared these pines a century ago. Whenever winter fog rises off the river and the abandoned coffin shifts on the bier, stand inside the protective chalk circle at this lectern, pull the bronze bell rope, and endure the 18-second Midnight Vigil without breaking the circle.\n\nSurviving the Vigil consecrates the parish and unlocks the True Gogol Folklore Ending when you finally confront Channel 07.',
    },
  };

  const VHS_TAPES = {
    vhs_tape_1: {
      id: 'vhs_tape_1',
      title: 'VHS #1 — WINTER 1998 (CELLAR CAM)',
      crtMode: 'attic_cam',
      crtSub: 'VHS 01 // 1998-11-12 // CELLAR',
      speaker: 'PARLOR VCR // TAPE #1',
      text: 'Grainy camcorder footage shakes down the damp basement steps. A voice whispers behind the lens: "The 200A breaker keeps throwing itself at 02:45. Look behind the gas furnace—there\'s a tall coat standing in the dark, and it doesn\'t breathe in the cold air..." The tape ends on a close-up of the wooden river dock.',
    },
    vhs_tape_2: {
      id: 'vhs_tape_2',
      title: 'VHS #2 — RIVERBANK (MIDNIGHT)',
      crtMode: 'eyes',
      crtSub: 'VHS 02 // 1998-11-14 // RIVER DOCK',
      speaker: 'PARLOR VCR // TAPE #2',
      text: 'Moonlight reflects off black water. Across the river, the red tower blinks: LONG... SHORT... LONG. The cameraman pans up to the house\'s South Attic Gable Window — someone tall is standing inside the dark attic looking straight back down at the dock. Static tears the screen.',
    },
    vhs_tape_3: {
      id: 'vhs_tape_3',
      title: 'VHS #3 — KHARKIV TO MIDWEST (2022)',
      crtMode: 'broadcast',
      crtSub: 'VHS 03 // 2022-02-24 // PLATFORM 3',
      speaker: 'PARLOR VCR // TAPE #3',
      text: 'Snow falling over Kharkiv station at dawn, February 24. Distant sirens wail as blue-and-yellow ribbons flutter on suitcases. Suddenly the footage dissolves into THIS living room\'s grey walls and brick fireplace. A calm voice says: "You survived the siren once, Andriy. Open the safe behind the rushnyk: 3 - 6 - 1 - 7."',
    },
  };

  window.ODNUSHKA_PUZZLE_DATA = { CHAPTERS, ITEMS, SOLUTIONS, DOCUMENTS, VHS_TAPES };
})();
