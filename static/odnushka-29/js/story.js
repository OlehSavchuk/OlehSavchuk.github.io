// COUNTY LINE // 1924 — Zenith CRT Television Dialogues & 3 Mystery Endings

(function () {
  'use strict';

  const TV_SCRIPTS = {
    act1: [
      {
        mode: 'broadcast',
        sub: 'ANDRIY... ARE YOU AWAKE?',
        speaker: 'ZENITH CRT // CHANNEL 07',
        text: '"Cold winter out on County Line Road, Andriy. Five thousand miles from Kharkiv, wrapped in grey landlord paint and cheap rental carpet, and you still walk to the humming Whirlpool just to steady your hands."',
        choices: [
          { label: '"Who is this? This is just the Midwest weather channel."', next: 1 },
          { label: '"Leave me alone. I just want quiet and a cold lager."', next: 1 },
          { label: '"How do you know where I came from?"', next: 1 },
        ],
      },
      {
        mode: 'eyes',
        sub: 'THE HOUSE REMEMBERS EVERYTHING',
        speaker: 'ZENITH CRT // STATIC VOICE',
        text: '"This 1924 river house kept secrets long before the landlord painted over the walls. The cellar door is locked, the attic stairs are chained, and someone watches from the wooden river dock under the moon."',
        choices: [
          { label: '"I\'ll check the landlord\'s papers and find the cellar key."', next: 2 },
          { label: '"Stop watching me through the glass."', next: 2 },
        ],
      },
      {
        mode: 'eyes',
        sub: 'PRESS [J] FOR JOURNAL • [F] FLASHLIGHT',
        speaker: 'ZENITH CRT // STATIC VOICE',
        text: '"Read the Landlord Lease in the foyer, inspect the Grandfather Clock in the dining room, and keep your flashlight [F] ready when the lights die. Come back to me when you\'ve lit the River Dock Signal..."',
        choices: [
          { label: '[Step back — begin investigating the house]', finishAct: 1 },
        ],
      },
    ],
    act3: [
      {
        mode: 'red_alert',
        sub: '03:14 // FINAL BROADCAST',
        speaker: 'ZENITH CRT // FINAL SIGNAL',
        red: true,
        text: '"You cracked the cellar breaker, unlocked the woodshed, decoded the Kharkiv shortwave frequencies, opened the safe behind grandma\'s rushnyk, and answered the river tower at 03:14. One final choice, Andriy: yank my cord from the wall and step into the dawn... or stay forever at 23:14."',
        choices: [
          { label: '"YANK THE CORD! I SURVIVED A WAR — THE SIRENS END TONIGHT!"', ending: 'escape' },
          { label: '"...One more cold lager. Turn the broadcast back on."', ending: 'loop' },
          { label: '"[SECRET] Walk back out to the moonlit River Dock as the mist clears."', ending: 'river', reqComplete: true },
          { label: '"[HOHOL ENDING] The Chalk Circle held — banish Channel 07 in the Parish dawn!"', ending: 'viy_dawn', reqVigil: true },
        ],
      },
    ],
  };

  const ENDINGS = {
    escape: {
      badge: 'ENDING A // TRUE ESCAPE',
      good: true,
      title: 'MORNING OVER THE RIVER',
      text: 'You rip the Zenith cord straight out of the grey plaster wall. The curved glass collapses into a dying white spark, the phantom air-raid sirens dissolve into quiet pine wind, and pale winter dawn breaks over the frozen Midwest river. You step onto the covered porch alive and free.',
    },
    river: {
      badge: 'SECRET ENDING // ALL MYSTERIES SOLVED',
      good: true,
      title: 'ACROSS COUNTY LINE',
      text: 'Having decoded every Kharkiv shortwave broadcast and watched all three VHS tapes, you walk back down the snowy porch steps to the wooden river dock. The red Fresnel lantern cuts through the river fog. The blinking tower beyond the pines goes still — the long night from 2022 to County Line Road is finally over.',
    },
    viy_dawn: {
      badge: 'HOHOL FOLKLORE ENDING // THE CHALK CIRCLE HELD',
      good: true,
      title: 'THE THIRD BELL AT DAWN',
      text: 'You held the chalk circle inside the 1909 timber parish while Viy shook the cedar boards and the Pannochka circled in the beeswax smoke — and you answered the frozen river tower. As you rip the Zenith plug from the grey wall, the bronze church bell tolls one last time into gold winter sunrise over the pines and river. Nothing followed you into the morning.',
    },
    loop: {
      badge: 'ENDING B // THE LOOP',
      good: true,
      title: 'FOREVER 23:14',
      text: 'You sink back into the thrift sofa beneath the embroidered rushnyk. The grandfather clock rolls quietly back to 23:14. Outside, moonlight shimmers across the black river; in the kitchen, the old beige Whirlpool hums softly, always full of cold lagers.',
    },
    sobriety: {
      badge: 'ENDING C // PANIC COLLAPSE',
      good: false,
      title: 'OVERWHELMED IN THE DARK',
      text: 'Your chest locked up and your trembling hands failed before you could reach a cold lager in the kitchen Whirlpool or cellar crate. The phantom siren swelled through the grey walls until nothing else remained.',
    },
    caught: {
      badge: 'ENDING D // TAKEN',
      good: false,
      title: 'CAUGHT BY THE ECHO',
      text: 'Heavy boots caught you in the dark before your flashlight could hold it back. A tall tattered coat closed over your shoulders, dragging you back down the cellar stairs into the endless static of Channel 07.',
    },
  };

  window.ODNUSHKA_STORY = { TV_SCRIPTS, ENDINGS };
})();
