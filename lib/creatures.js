// Little Creatures: the catalogue (every theme and creature in the collection book) and the creatures themselves, built from
// simple shapes. A creature faces +z; its feet are at y = 0 (flyers: the body's centre is at y = 0).
import * as THREE from 'three';
import { ELVES, DWARVES, GNOMES, BODIES, buildFolk, dryad, wisp, moth, hob, barkling, puffball } from './forest.js';
import { XMAS_BUILD } from './christmas.js';
import { TRAIN_BUILD } from './trains.js';   // v0.9 the railway

export const THEMES = [
  { id: 'fantasy', name: 'Fantasy Forest', live: true },
  { id: 'christmas', name: 'Christmas', live: true },   // v0.6
  { id: 'trains', name: 'Trains', live: true },   // v0.9
  { id: 'forest', name: 'Real Forest', live: false },
  { id: 'yokai', name: 'Yokai', live: false },
  { id: 'farm', name: 'Mini Farm', live: false },
];

// w: how often it turns up, relative to the others in its theme
export const RARITY = {
  common: { stars: 1, label: 'Common', w: 60 },
  uncommon: { stars: 2, label: 'Uncommon', w: 28 },
  rare: { stars: 3, label: 'Rare', w: 10 },
  legendary: { stars: 4, label: 'Legendary', w: 2 },
};

// fav: Quest space-setup labels it likes to hide by (couch, table, bed, storage, screen, lamp, plant, other)
// doors: the doorways it uses (lib/doors.js), the first is its favourite. size: height in metres. art: scales the model (v0.31 the troll is 0.8 of its v0.1 size). speed: m/s. max: how many can be out at once. voice: its squeak [wave, Hz..., seconds]
export const CREATURES = [
  { id: 'mossling', theme: 'fantasy', page: 'Woodland', name: 'Mossling', rarity: 'common', live: true, flies: false, fav: ['couch', 'bed'], favText: 'Behind the sofa', doors: ['burrow'],
    size: 0.13, speed: { sneak: 0.09, walk: 0.22, run: 1.0 }, max: 3, voice: ['sine', [1900, 2800, 1700], 0.14], blurb: 'A shy ball of moss with leaf ears.' },
  { id: 'bramble', theme: 'fantasy', page: 'Woodland', name: 'Bramble Troll', rarity: 'uncommon', live: true, flies: false, fav: ['storage', 'other'], favText: 'By bookshelves and cupboards', doors: ['cave', 'burrow'],
    size: 0.16, art: 0.8, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 2, voice: ['triangle', [420, 300, 240], 0.24], blurb: 'Stubby horns, mossy hair, smells of blackberries.' },
  { id: 'pixie', theme: 'fantasy', page: 'Woodland', name: 'Glimmer Pixie', rarity: 'rare', live: true, flies: true, fav: ['storage', 'lamp', 'plant'], favText: 'Up high, by shelves and lamps', doors: ['ring'],
    size: 0.06, speed: { sneak: 0.15, walk: 0.35, run: 1.4 }, max: 1, voice: ['sine', [2600, 3500, 3100], 0.26], blurb: 'A spark of light on dragonfly wings.' },
  { id: 'dewfairy', theme: 'fantasy', page: 'Woodland', name: 'Dewdrop Fairy', rarity: 'legendary', live: false, flies: true, fav: ['plant'], favText: 'Among the houseplants' },
  // v0.4 the dryad, and the forest folk: each one its own page in the book. Folk come and go through little wooden doors
  { id: 'dryad', theme: 'fantasy', page: 'Woodland', name: 'Dryad', rarity: 'rare', live: true, flies: false, fav: ['plant'], favText: 'Among the houseplants',
    size: 0.1, speed: { sneak: 0.07, walk: 0.16, run: 0.7 }, max: 1, voice: ['sine', [1500, 2200, 1900], 0.3], blurb: 'A tiny tree spirit in a dress of leaves.' },
  { id: 'elf_leaf', theme: 'fantasy', page: 'Elves', name: 'Leafwhisper Elf', rarity: 'common', live: true, flies: false, fav: ['plant', 'couch'], favText: 'By plants and the sofa', doors: ['door'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 1, voice: ['sine', [2300, 3100, 2600], 0.18] },
  { id: 'elf_acorn', theme: 'fantasy', page: 'Elves', name: 'Acorn Elf', rarity: 'common', live: true, flies: false, fav: ['couch', 'storage'], favText: 'Behind the sofa', doors: ['door'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 1, voice: ['sine', [2000, 2700, 2300], 0.18] },
  { id: 'elf_berry', theme: 'fantasy', page: 'Elves', name: 'Berrycloak Elf', rarity: 'uncommon', live: true, flies: false, fav: ['bed', 'couch'], favText: 'By the bed', doors: ['door'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 1, voice: ['sine', [2200, 2900, 2500], 0.18] },
  { id: 'elf_moth', theme: 'fantasy', page: 'Elves', name: 'Mothwing Elf', rarity: 'rare', live: true, flies: false, fav: ['lamp', 'storage'], favText: 'Near lamps and shelves', doors: ['door'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 1, voice: ['sine', [2600, 3400, 2900], 0.18] },
  { id: 'elf_star', theme: 'fantasy', page: 'Elves', name: 'Starlight Elf', rarity: 'legendary', live: true, flies: false, fav: ['lamp', 'storage'], favText: 'Near lamps, rarely seen', doors: ['door'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 1, voice: ['sine', [2800, 3800, 3300], 0.18] },
  { id: 'dwarf_miner', theme: 'fantasy', page: 'Dwarves', name: 'Lamplight Miner', rarity: 'common', live: true, flies: false, fav: ['storage', 'other'], favText: 'By cupboards and boxes', doors: ['door'], doorChance: 0.8,
    size: 0.12, speed: { sneak: 0.06, walk: 0.14, run: 0.62 }, max: 1, voice: ['triangle', [520, 380, 300], 0.22] },
  { id: 'dwarf_wood', theme: 'fantasy', page: 'Dwarves', name: 'Barkbeard Woodcutter', rarity: 'common', live: true, flies: false, fav: ['storage', 'plant'], favText: 'By shelves and plants', doors: ['door'], doorChance: 0.8,
    size: 0.12, speed: { sneak: 0.06, walk: 0.14, run: 0.62 }, max: 1, voice: ['triangle', [480, 360, 280], 0.22] },
  { id: 'dwarf_forager', theme: 'fantasy', page: 'Dwarves', name: 'Mushroom Forager', rarity: 'uncommon', live: true, flies: false, fav: ['plant', 'other'], favText: 'Among the plants', doors: ['door'], doorChance: 0.8,
    size: 0.12, speed: { sneak: 0.06, walk: 0.14, run: 0.62 }, max: 1, voice: ['triangle', [560, 420, 340], 0.22] },
  { id: 'dwarf_smith', theme: 'fantasy', page: 'Dwarves', name: 'Emberforge Smith', rarity: 'uncommon', live: true, flies: false, fav: ['storage', 'other'], favText: 'By cupboards', doors: ['door'], doorChance: 0.8,
    size: 0.12, speed: { sneak: 0.06, walk: 0.14, run: 0.62 }, max: 1, voice: ['triangle', [440, 330, 260], 0.22] },
  { id: 'dwarf_lantern', theme: 'fantasy', page: 'Dwarves', name: 'Lantern Keeper', rarity: 'rare', live: true, flies: false, fav: ['lamp', 'storage'], favText: 'Near lamps', doors: ['door'], doorChance: 0.8,
    size: 0.12, speed: { sneak: 0.06, walk: 0.14, run: 0.62 }, max: 1, voice: ['triangle', [600, 450, 380], 0.22] },
  { id: 'gnome_red', theme: 'fantasy', page: 'Gnomes', name: 'Redcap Gnome', rarity: 'common', live: true, flies: false, fav: ['plant', 'couch'], favText: 'By plants and the sofa', doors: ['door', 'burrow'], doorChance: 0.8,
    size: 0.11, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 1, voice: ['square', [900, 1300, 1000], 0.15] },
  { id: 'gnome_sun', theme: 'fantasy', page: 'Gnomes', name: 'Sunpatch Gnome', rarity: 'common', live: true, flies: false, fav: ['plant'], favText: 'Among the plants', doors: ['door', 'burrow'], doorChance: 0.8,
    size: 0.11, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 1, voice: ['square', [1000, 1400, 1200], 0.15] },
  { id: 'gnome_moss', theme: 'fantasy', page: 'Gnomes', name: 'Mossbonnet Gnome', rarity: 'uncommon', live: true, flies: false, fav: ['plant', 'bed'], favText: 'By plants and the bed', doors: ['door', 'burrow'], doorChance: 0.8,
    size: 0.11, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 1, voice: ['square', [850, 1200, 950], 0.15] },
  { id: 'gnome_shroom', theme: 'fantasy', page: 'Gnomes', name: 'Toadstool Gnome', rarity: 'uncommon', live: true, flies: false, fav: ['plant', 'other'], favText: 'In quiet corners', doors: ['door', 'burrow'], doorChance: 0.8,
    size: 0.11, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 1, voice: ['square', [950, 1250, 1050], 0.15] },
  { id: 'gnome_night', theme: 'fantasy', page: 'Gnomes', name: 'Nightcap Gnome', rarity: 'rare', live: true, flies: false, fav: ['bed'], favText: 'By the bed', doors: ['door', 'burrow'], doorChance: 0.8,
    size: 0.11, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 1, voice: ['square', [700, 1000, 800], 0.15] },
  // v0.4 the wild things
  { id: 'puffball', theme: 'fantasy', page: 'Wild things', name: 'Puffball Bouncer', rarity: 'common', live: true, flies: false, gait: 'bounce', fav: ['couch', 'plant'], favText: 'Behind the sofa', doors: ['burrow'],
    size: 0.08, speed: { sneak: 0.08, walk: 0.2, run: 0.85 }, max: 2, voice: ['sine', [1200, 1800, 900], 0.16], blurb: 'A puffball mushroom that bounces about.' },
  { id: 'hob', theme: 'fantasy', page: 'Wild things', name: 'Conker Hob', rarity: 'common', live: true, flies: false, fav: ['storage', 'couch'], favText: 'By cupboards and the sofa', doors: ['burrow'],
    size: 0.1, speed: { sneak: 0.08, walk: 0.18, run: 0.85 }, max: 1, voice: ['triangle', [900, 1300, 800], 0.18], blurb: 'Wears a spiky conker husk as a coat.' },
  { id: 'barkling', theme: 'fantasy', page: 'Wild things', name: 'Barkling', rarity: 'uncommon', live: true, flies: false, fav: ['plant', 'storage'], favText: 'Among the plants',
    size: 0.12, speed: { sneak: 0.05, walk: 0.1, run: 0.45 }, max: 1, voice: ['triangle', [300, 240, 200], 0.3], blurb: 'A stubby walking tree stump.' },
  { id: 'moth', theme: 'fantasy', page: 'Wild things', name: 'Lantern Moth', rarity: 'uncommon', live: true, flies: true, flap: 16, fav: ['lamp', 'storage'], favText: 'Round the lamps · flies',
    size: 0.06, speed: { sneak: 0.12, walk: 0.3, run: 1.2 }, max: 1, voice: ['sine', [3000, 3600, 3200], 0.1], blurb: 'A fluffy moth with eye-spot wings.' },
  { id: 'wisp', theme: 'fantasy', page: 'Wild things', name: "Will-o'-the-wisp", rarity: 'rare', live: true, flies: true, fav: ['other', 'couch'], favText: 'Drifting low · flies', doors: ['ring'],
    size: 0.05, speed: { sneak: 0.1, walk: 0.25, run: 1.3 }, max: 1, voice: ['sine', [1600, 2400, 1200], 0.4], blurb: 'A drifting blue flame.' },
  // v0.6 Christmas: the workshop elves come and go through presents on the floor (lib/doors.js giftbox)
  { id: 'xelf_jingle', theme: 'christmas', page: 'Workshop Elves', name: 'Jingle Elf', rarity: 'common', live: true, flies: false, fav: ['plant', 'couch'], favText: 'Under the tree', doors: ['giftbox'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.22, run: 1.0 }, max: 2, voice: ['sine', [2600, 3500, 3000], 0.16] },
  { id: 'xelf_toy', theme: 'christmas', page: 'Workshop Elves', name: 'Toymaker Elf', rarity: 'common', live: true, flies: false, fav: ['storage', 'other'], favText: 'By cupboards and boxes', doors: ['giftbox'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 2, voice: ['sine', [2100, 2800, 2400], 0.18] },
  { id: 'xelf_ribbon', theme: 'christmas', page: 'Workshop Elves', name: 'Ribbon Elf', rarity: 'uncommon', live: true, flies: false, fav: ['plant', 'bed'], favText: 'Under the tree', doors: ['giftbox'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.09, walk: 0.21, run: 0.95 }, max: 1, voice: ['sine', [2400, 3200, 2700], 0.18] },
  { id: 'xelf_cocoa', theme: 'christmas', page: 'Workshop Elves', name: 'Cocoa Elf', rarity: 'uncommon', live: true, flies: false, fav: ['couch', 'table'], favText: 'Behind the sofa', doors: ['giftbox'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.08, walk: 0.18, run: 0.85 }, max: 1, voice: ['triangle', [1500, 2000, 1700], 0.2] },
  { id: 'xelf_star', theme: 'christmas', page: 'Workshop Elves', name: 'Northstar Elf', rarity: 'rare', live: true, flies: false, fav: ['plant', 'lamp'], favText: 'Near the tree lights', doors: ['giftbox'], doorChance: 0.8,
    size: 0.13, speed: { sneak: 0.1, walk: 0.23, run: 1.05 }, max: 1, voice: ['sine', [3000, 4000, 3500], 0.18] },
  // v0.7 the reindeer trot about on four legs and hide behind the furniture; the sleigh isn't one of the crowd: it flies over now and then
  // (event: the game runs it), drops presents, and you tick it off when you've seen it
  { id: 'reindeer', theme: 'christmas', page: 'The Reindeer', name: 'Mini Reindeer', rarity: 'common', live: true, flies: false, fav: ['couch', 'plant'], favText: 'Behind the sofa',
    size: 0.13, speed: { sneak: 0.08, walk: 0.2, run: 1.0 }, max: 2, voice: ['triangle', [700, 520, 620], 0.16] },
  { id: 'reindeer_frost', theme: 'christmas', page: 'The Reindeer', name: 'Frostfoot Reindeer', rarity: 'uncommon', live: true, flies: false, fav: ['storage', 'other'], favText: 'By cupboards',
    size: 0.13, speed: { sneak: 0.08, walk: 0.2, run: 1.05 }, max: 1, voice: ['sine', [1300, 950, 1500], 0.2] },
  { id: 'sleigh', theme: 'christmas', page: 'The Reindeer', name: "Santa's Sleigh", rarity: 'legendary', live: true, event: 'sleigh', flies: true, fav: [], favText: 'Across the ceiling',
    size: 0.1, max: 0, voice: ['sine', [2600, 3300, 2900], 0.2] },
  // v0.8 the Snow Folk: they only come out once the snow has settled (snowy: true; the game checks how deep it is)
  { id: 'snowling', theme: 'christmas', page: 'Snow Folk', name: 'Snowling', rarity: 'common', live: true, snowy: true, flies: false, gait: 'bounce', fav: ['table', 'storage', 'shelf'], favText: 'Where the snow is deepest',
    size: 0.1, speed: { sneak: 0.07, walk: 0.18, run: 0.8 }, max: 2, voice: ['sine', [900, 1300, 1000], 0.16] },
  { id: 'frost_sprite', theme: 'christmas', page: 'Snow Folk', name: 'Frost Sprite', rarity: 'uncommon', live: true, snowy: true, flies: true, fav: ['lamp', 'storage', 'shelf'], favText: 'Up by the lights · flies',
    size: 0.06, speed: { sneak: 0.12, walk: 0.3, run: 1.3 }, max: 1, voice: ['sine', [3200, 4200, 3600], 0.12] },
  { id: 'snow_hare', theme: 'christmas', page: 'Snow Folk', name: 'Snow Hare', rarity: 'rare', live: true, snowy: true, flies: false, gait: 'bounce', fav: ['bed', 'couch'], favText: 'By the bed',
    size: 0.11, speed: { sneak: 0.1, walk: 0.3, run: 1.4 }, max: 1, voice: ['triangle', [1500, 1100, 1700], 0.12] },
  // v0.10 St Nicholas Night: the čert (out from behind the furniture; when he's scared he escapes down a hole in the floor) and the angel (out of a glowing ring)
  { id: 'cert', theme: 'christmas', page: 'St Nicholas Night', name: 'Čert', rarity: 'uncommon', live: true, flies: false, fav: ['storage', 'other', 'couch'], favText: 'In dark corners, by cupboards', doors: ['burrow'],
    size: 0.12, speed: { sneak: 0.08, walk: 0.2, run: 0.95 }, max: 1, voice: ['square', [330, 220, 380], 0.22] },
  { id: 'angel', theme: 'christmas', page: 'St Nicholas Night', name: 'Angel', rarity: 'rare', live: true, flies: true, flap: 9, fav: ['lamp', 'plant', 'storage'], favText: 'Up by the lights · flies', doors: ['ring'], doorChance: 0.5,
    size: 0.08, speed: { sneak: 0.1, walk: 0.24, run: 1.1 }, max: 1, voice: ['sine', [1900, 2500, 2200], 0.35] },
  // v0.9 the railway: trains aren't part of the crowd. They come out of one tunnel and go into another (event: 'train'; the game runs
  // them, lib/trains.js builds them), and you tick each engine off when you've seen it. favText: what it pulls
  { id: 'loco_wren', theme: 'trains', page: 'Steam Engines', name: 'Little Wren', rarity: 'common', live: true, event: 'train', flies: false, fav: [], favText: 'Tank engine · two little coaches',
    size: 0.1, max: 0, voice: ['sine', [900, 1100], 0.2] },
  { id: 'loco_coal', theme: 'trains', page: 'Steam Engines', name: 'Coal Hauler', rarity: 'common', live: true, event: 'train', flies: false, fav: [], favText: 'Goods engine · coal wagons, brake van',
    size: 0.1, max: 0, voice: ['sine', [700, 900], 0.2] },
  { id: 'loco_crimson', theme: 'trains', page: 'Steam Engines', name: 'Crimson Express', rarity: 'uncommon', live: true, event: 'train', flies: false, fav: [], favText: 'Express · three coaches',
    size: 0.11, max: 0, voice: ['sine', [1000, 1250], 0.2] },
  { id: 'loco_owl', theme: 'trains', page: 'Steam Engines', name: 'Night Owl Mail', rarity: 'rare', live: true, event: 'train', flies: false, fav: [], favText: 'Mail train · lit windows',
    size: 0.11, max: 0, voice: ['sine', [800, 1000], 0.2] },
  { id: 'loco_lark', theme: 'trains', page: 'Steam Engines', name: 'Golden Lark', rarity: 'legendary', live: true, event: 'train', flies: false, fav: [], favText: 'Royal train · two saloons',
    size: 0.11, max: 0, voice: ['sine', [1100, 1400], 0.2] },
  { id: 'tram', theme: 'trains', page: 'Trams & Mountain Lines', name: 'Little Tram', rarity: 'common', live: false, flies: false, fav: [], favText: 'Rings its bell at every corner' },
  { id: 'rack', theme: 'trains', page: 'Trams & Mountain Lines', name: 'Mountain Rack Engine', rarity: 'uncommon', live: false, flies: false, fav: [], favText: 'Climbs where others slip' },
  { id: 'funicular', theme: 'trains', page: 'Specials', name: 'Funicular', rarity: 'rare', live: false, flies: false, fav: [], favText: 'From the floor up to the sofa' },
  { id: 'ghost_train', theme: 'trains', page: 'Specials', name: 'Ghost Train', rarity: 'legendary', live: false, flies: false, fav: [], favText: 'Only after dark' },
  { id: 'bee', theme: 'forest', name: 'Bumblebee', rarity: 'common', live: false, flies: true, fav: ['plant'], favText: 'Near plants' },
  { id: 'robin', theme: 'forest', name: 'Robin', rarity: 'common', live: false, flies: true, fav: ['storage'], favText: 'On top of shelves' },
  { id: 'squirrel', theme: 'forest', name: 'Red Squirrel', rarity: 'uncommon', live: false, flies: false, fav: ['table'], favText: 'Under tables' },
  { id: 'hedgehog', theme: 'forest', name: 'Hedgehog', rarity: 'rare', live: false, flies: false, fav: ['couch'], favText: 'Behind the sofa' },
  { id: 'kodama', theme: 'yokai', name: 'Kodama', rarity: 'common', live: false, flies: false, fav: ['plant'], favText: 'Near plants' },
  { id: 'tanuki', theme: 'yokai', name: 'Tanuki', rarity: 'uncommon', live: false, flies: false, fav: ['couch'], favText: 'Behind the sofa' },
  { id: 'kitsune', theme: 'yokai', name: 'Kitsune', rarity: 'rare', live: false, flies: false, fav: ['storage'], favText: 'By cupboards' },
  { id: 'kasa', theme: 'yokai', name: 'Kasa-obake', rarity: 'legendary', live: false, flies: false, fav: ['other'], favText: 'Anywhere it likes' },
  { id: 'chick', theme: 'farm', name: 'Chick', rarity: 'common', live: false, flies: false, fav: ['table'], favText: 'Under tables' },
  { id: 'piglet', theme: 'farm', name: 'Piglet', rarity: 'common', live: false, flies: false, fav: ['couch'], favText: 'Behind the sofa' },
  { id: 'lamb', theme: 'farm', name: 'Lamb', rarity: 'uncommon', live: false, flies: false, fav: ['bed'], favText: 'By the bed' },
  { id: 'calf', theme: 'farm', name: 'Calf', rarity: 'rare', live: false, flies: false, fav: ['storage'], favText: 'By cupboards' },
];

// v0.4 a line of lore for the book
const LORE = {
  elf_leaf: 'Wears a cap of beech leaves and hums to the houseplants.', elf_acorn: 'Never without the scarf her gran knitted.',
  elf_berry: 'Her cloak is dyed with brambleberries.', elf_moth: 'Follows the moths from lamp to lamp.', elf_star: 'Only seen when the stars are out, or so they say.',
  dwarf_miner: 'Has dug under every skirting board in the house.', dwarf_wood: 'Splits matchsticks for his winter fire.',
  dwarf_forager: 'Knows every mushroom by its first name.', dwarf_smith: 'Mends bent paperclips into tiny horseshoes.', dwarf_lantern: 'Keeps the light burning in the little doors.',
  gnome_red: 'Small, stout and very proud of his hat.', gnome_sun: 'Picks daisies for anyone who sits still.', gnome_moss: 'Grows a flower on the tip of her bonnet.',
  gnome_shroom: 'Hides under his hat when it rains.', gnome_night: 'Sleepwalks about the house after dark.',
  xelf_jingle: 'You hear his bell before you see him.', xelf_toy: 'Never far from his little hammer, or from trouble.',
  xelf_ribbon: 'Wraps anything that sits still for long enough.', xelf_cocoa: 'Feels the cold. Always has a mug of cocoa on the go.',
  xelf_star: 'Follows the brightest star to find the way home.',
  reindeer: 'Pocket-sized, but can smell a carrot a mile off.', reindeer_frost: 'Leaves frosty hoofprints wherever it goes.',
  sleigh: 'Crosses the ceiling once in a while. Listen for the bells.',
  snowling: 'Built by nobody, as far as anyone knows. Turns up wherever the snow is deepest.',
  frost_sprite: 'Draws the ferns of frost on the windows at night.',
  snow_hare: 'White as the drifts, and gone the moment you blink.',
  cert: 'Comes with St Nicholas on the fifth of December. He rattles his chain, but he is all bluster.',
  angel: 'Comes with St Nicholas too, to put in a good word for you.',
  loco_wren: 'Short of puff on the hills, but never late.', loco_coal: 'Rattles by with coal for every fireplace in the house.',
  loco_crimson: 'The fastest thing on the floor. Blink and it is in the next tunnel.', loco_owl: 'Its windows glow all the way across the room.',
  loco_lark: 'Gold from buffer to buffer. Only runs on very special days.',
};
for (const d of CREATURES) if (LORE[d.id]) d.blurb = LORE[d.id];
export const PAGE_TEXT = {
  Woodland: 'The first creatures to find their way into the house, and the shyest.',
  Elves: 'Quick and light of foot, they come and go through little doors in the walls.',
  Dwarves: 'Stout folk who mind their trades, and their beards.',
  Gnomes: 'The smallest of the folk, with the biggest hats.',
  'Wild things': 'Creatures of the deep wood, with no manners at all.',
  'Real Forest': 'The ordinary wild things of the wood. None has found the way indoors yet.',
  Yokai: 'Spirits and shape-shifters from old Japan, still on the long road here.',
  'Mini Farm': 'Tiny farm animals, said to be packing their things.',
  'Workshop Elves': 'Busy little workers who pop out of the presents, and dive back in when you look.',
  'The Reindeer': 'Small, quick and fond of carrots. Now and then they pull the sleigh across the ceiling.',
  'Snow Folk': 'Made of snow, or very nearly. They only come out once the snow has settled.',
  'St Nicholas Night': 'On the eve of St Nicholas a little čert and an angel come calling. One rattles his chain; the other puts in a good word for you.',
  'Steam Engines': 'Little engines that steam out of one tunnel and into another, laying their track as they go.',
  'Trams & Mountain Lines': 'Still being built. Listen out for the bell of the tram.',
  Specials: 'Rare trains that run when nobody expects them.',
};

/* ---------- building blocks ---------- */
const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
function sph(r, c, ws = 16, hs = 12) { return new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), typeof c === 'number' ? lam(c) : c); }
function eyePair(sep, y, z, r) {
  const g = new THREE.Group(), white = lam(0xffffff), black = lam(0x15161a), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const w = sph(r, white); w.position.set(s * sep, 0, 0);
    const p = sph(r * 0.56, black, 10, 8); p.position.set(0, 0, r * 0.56); w.add(p);
    const h = sph(r * 0.2, shine, 6, 4); h.position.set(r * 0.22, r * 0.3, r * 0.98); w.add(h);
    g.add(w);
  }
  g.position.set(0, y, z); return g;
}
const pivot = (x, y, z, child, cy) => { const p = new THREE.Group(); p.position.set(x, y, z); child.position.y = cy; p.add(child); return p; };
let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,240,190,.7)'); r.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c); return glowTex;
}

/* ---------- the creatures ---------- */
function mossling() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ball = sph(0.055, 0x6f9a4a, 20, 16); ball.scale.set(1, 1.05, 0.95); ball.position.y = 0.068; body.add(ball);
  const belly = sph(0.038, 0xcfd99a); belly.scale.set(1, 1.15, 0.45); belly.position.set(0, 0.058, 0.036); body.add(belly);
  const eyes = eyePair(0.021, 0.088, 0.043, 0.014); body.add(eyes);
  for (const s of [-1, 1]) { const ch = sph(0.008, 0xe79a8c, 8, 6); ch.scale.z = 0.4; ch.position.set(s * 0.036, 0.071, 0.042); body.add(ch); }
  const ears = [-1, 1].map((s) => {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 10), lam(0x4e7a33)); leaf.scale.z = 0.45;
    const p = pivot(s * 0.034, 0.108, -0.004, leaf, 0.026); p.rotation.z = -s * 0.75; p.userData.base = p.rotation.z; body.add(p); return p;
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.03, 5), lam(0x4e7a33)); stem.position.y = 0.135; body.add(stem);
  const sprout = sph(0.012, 0x8cc152, 10, 6); sprout.scale.set(1, 0.3, 0.6); sprout.position.set(0.007, 0.15, 0); sprout.rotation.z = 0.5; body.add(sprout);
  const feet = [-1, 1].map((s) => { const f = sph(0.017, 0x3f5e2a, 10, 8); f.scale.set(1, 0.6, 1.3); f.position.set(s * 0.024, 0.01, 0.012); root.add(f); return f; });
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}

function bramble() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ball = sph(0.08, 0xb5713c, 22, 16); ball.scale.set(1.08, 1, 0.95); ball.position.y = 0.095; body.add(ball);
  const belly = sph(0.055, 0xe0b07a); belly.scale.set(1, 1.1, 0.4); belly.position.set(0, 0.085, 0.056); body.add(belly);
  const hairM = lam(0x5a7d2a);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, tuft = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.05, 6), hairM);
    tuft.position.set(Math.cos(a) * 0.035, 0.172, Math.sin(a) * 0.03 - 0.01); tuft.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); body.add(tuft);
  }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.06, 6), hairM); top.position.set(0, 0.19, -0.005); body.add(top);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.036, 8), lam(0xf1e6c8)); h.position.set(s * 0.048, 0.16, 0.02); h.rotation.z = -s * 0.5; body.add(h); }
  const nose = sph(0.02, 0xd98a5a, 12, 10); nose.position.set(0, 0.1, 0.079); body.add(nose);
  const eyes = eyePair(0.03, 0.126, 0.06, 0.013); body.add(eyes);
  const ears = [-1, 1].map((s) => { const e = sph(0.018, 0xa0622f, 10, 8); e.scale.set(0.5, 1, 0.8); const p = pivot(s * 0.083, 0.12, 0, e, 0.01); p.rotation.z = -s * 0.4; p.userData.base = p.rotation.z; body.add(p); return p; });
  for (const s of [-1, 1]) { const a = sph(0.022, 0xa0622f, 10, 8); a.position.set(s * 0.084, 0.068, 0.02); body.add(a); }
  const feet = [-1, 1].map((s) => { const f = sph(0.026, 0x6e4422, 10, 8); f.scale.set(1, 0.55, 1.35); f.position.set(s * 0.04, 0.014, 0.02); root.add(f); return f; });
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}

function pixie() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const light = (c) => new THREE.MeshBasicMaterial({ color: c });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.02, 4, 8), light(0xfff1c0)); body.add(torso);
  const head = sph(0.011, light(0xfff7dd), 12, 10); head.position.y = 0.024; body.add(head);
  const hair = sph(0.012, light(0xff9ad5), 10, 8); hair.scale.set(1, 0.8, 1); hair.position.set(0, 0.029, -0.003); body.add(hair);
  const eyes = new THREE.Group(); for (const s of [-1, 1]) { const e = sph(0.0026, light(0x2a2a40), 6, 4); e.position.set(s * 0.0042, 0, 0); eyes.add(e); }
  eyes.position.set(0, 0.025, 0.0095); body.add(eyes);
  const wingM = new THREE.MeshBasicMaterial({ color: 0xcff3ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const wings = [];
  for (const s of [-1, 1]) for (const up of [1, -1]) {
    const g = new THREE.PlaneGeometry(up > 0 ? 0.038 : 0.028, up > 0 ? 0.018 : 0.014); g.translate((up > 0 ? 0.019 : 0.014), 0, 0);
    const w = new THREE.Mesh(g, wingM), p = new THREE.Group(); p.add(w); p.position.set(0, 0.008 * up + 0.004, -0.006); p.scale.x = s; w.rotation.z = up * 0.35;
    body.add(p); wings.push(p);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(0.13); body.add(glow);
  return { root, body, eyes, ears: [], feet: [], wings, glow };
}

const BUILD = { mossling, bramble, pixie, dryad, wisp, moth, hob, barkling, puffball, ...XMAS_BUILD, ...TRAIN_BUILD };
for (const [list, body] of [[ELVES, BODIES.ELF], [DWARVES, BODIES.DWARF], [GNOMES, BODIES.GNOME]]) for (const e of list) BUILD[e.id] = () => buildFolk(e, body);
// the book's pages, in order (each theme's pages are the order its creatures first appear)
export const PAGES = [];
for (const th of THEMES) for (const d of CREATURES.filter((c) => c.theme === th.id)) {
  const name = d.page || th.name; let p = PAGES.find((q) => q.theme === th.id && q.name === name);
  if (!p) PAGES.push(p = { theme: th.id, name, list: [] }); p.list.push(d);
}
export function buildCreature(def) {
  const v = BUILD[def.id]();
  if (def.art && def.art !== 1) { const o = new THREE.Group(); v.root.scale.setScalar(def.art); o.add(v.root); v.root = o; }   // the game sets root's scale, so wrap it
  // a soft shadow on the floor (moved to the floor under flyers by the game)
  const sh = new THREE.Mesh(new THREE.CircleGeometry(def.size * (def.flies ? 0.5 : 0.42), 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sh.position.y = 0.002; sh.renderOrder = 1; v.shadow = sh;
  v.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return v;
}

// k.ph walk phase; move 0..1 how fast it's going compared with a run; t seconds
export function animateCreature(v, def, k, t, dt, move) {
  if (def.flies) {
    const flap = Math.abs(Math.sin(t * (def.flap || 38)));
    if (v.wingMode === 'flapZ') v.wings.forEach((w, i) => { w.rotation.z = Math.sign(w.scale.x) * (Math.sin(t * (def.flap || 38) + (i % 2) * 0.3) * 0.5 + 0.4); });
    else v.wings.forEach((w, i) => { w.rotation.y = (0.25 + 1.0 * flap) * (i % 2 ? 0.8 : 1); });
    if (v.body.userData.flicker) v.body.userData.flicker.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 13 + i) * 0.12, 1 + Math.sin(t * 9 + i * 2) * 0.2, 1); f.rotation.z = Math.sin(t * 4 + i) * 0.2; });
    v.body.position.y = Math.sin(t * 2.6 + k.seed) * 0.012;
    v.body.rotation.x = move * 0.5;   // lean into the flight
    if (v.glow) v.glow.material.opacity = 0.75 + Math.sin(t * 9 + k.seed) * 0.15;
  } else {
    k.ph += dt * (4 + move * 26);
    const step = Math.min(1, move * 4);
    v.body.position.y = Math.abs(Math.sin(k.ph)) * (def.gait === 'bounce' ? 0.035 : 0.014) * step * (def.size / 0.13);   // puffballs bounce
    v.body.rotation.z = Math.sin(k.ph) * 0.09 * step;
    v.body.rotation.x = step * 0.12;
    v.body.scale.y = 1 + Math.sin(t * 3 + k.seed) * 0.02 * (1 - step);   // breathing when still
    v.feet.forEach((f, i) => { f.position.y = 0.01 + Math.max(0, Math.sin(k.ph + i * Math.PI)) * 0.012 * step; });
    if (v.legs) v.legs.forEach((l) => { l.rotation.x = Math.sin(k.ph + l.userData.ph) * 0.6 * step; });   // v0.7 four legs: a trot
  }
  // blinks and ear twitches
  k.blink -= dt; if (k.blink < 0) k.blink = 2 + Math.random() * 4;
  v.eyes.scale.y = k.blink < 0.12 ? 0.15 : 1;
  k.twitch -= dt; if (k.twitch < 0) k.twitch = 1.5 + Math.random() * 3;
  v.ears.forEach((e, i) => { e.rotation.z = e.userData.base + (k.twitch < 0.2 ? Math.sin(k.twitch * 60) * 0.25 * (i ? 1 : -1) : 0); });
}
