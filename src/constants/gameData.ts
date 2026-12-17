import { Difficulty, DifficultyConfig, FishType, Location, RodUpgrade, Tier } from '../types/game';

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  EASY: { tensionScale: 1.5, spawnRate: 0.7, complexity: 0.8, valueMult: 0.8 },
  NORMAL: { tensionScale: 2.0, spawnRate: 0.6, complexity: 1.0, valueMult: 1.0 },
  HARD: { tensionScale: 2.5, spawnRate: 0.5, complexity: 1.3, valueMult: 1.5 },
};

export const LOCATIONS: Location[] = [
  {
    id: 'creek',
    name: 'Quiet Creek',
    description: 'A peaceful, shallow creek with gentle currents.',
    unlockCost: 0,
    fishPool: ['bluegill', 'perch', 'sunfish', 'bass_small', 'catfish_bull', 'roach', 'tench', 'gudgeon', 'chub', 'bream', 'crappie', 'white_bass', 'nile_tilapia'],
    bossFishId: 'creek_boss',
    background: '/images/creek.png',
    accentColor: 'text-emerald-400',
    minTier: 1,
    wordCount: 1,
    waterType: 'fresh'
  },
  {
    id: 'lake',
    name: 'Crystal Lake',
    description: 'Deep, clear waters home to more challenging fish.',
    unlockCost: 750,
    fishPool: ['walleye', 'pike', 'trout_rainbow', 'salmon_sockeye', 'steelhead', 'grayling', 'zander', 'carp', 'muskie', 'wels_catfish', 'barbel', 'brook_trout', 'brown_trout', 'burbot', 'grass_carp', 'mirror_carp', 'largemouth_bass', 'alligator_gar', 'bowfin', 'channel_catfish'],
    bossFishId: 'lake_boss',
    background: '/images/lake.png',
    accentColor: 'text-blue-400',
    minTier: 2,
    wordCount: 1,
    waterType: 'fresh'
  },
  {
    id: 'forest',
    name: 'Ancient Forest',
    description: 'A dense forest filled with towering trees.',
    unlockCost: 0,
    fishPool: ['log', 'vines', 'tree_sap', 'bark'],
    background: '/images/forest.png',
    accentColor: 'text-green-400',
    minTier: 2,
    wordCount: 1,
    waterType: 'none'
  },
  {
    id: 'beach',
    name: 'Beach Coastline',
    description: 'The sun-drenched coastline where the land meets the sea.',
    unlockCost: 2500,
    fishPool: ['eel', 'sturgeon', 'mackerel', 'euro_bass', 'cod', 'bonefish', 'striped_bass', 'snook', 'red_drum', 'bluefish', 'flounder', 'pompano', 'whiting', 'surfperch', 'mullet', 'black_drum', 'jack_crevalle', 'sea_trout', 'spanish_mackerel', 'permit', 'ladyfish', 'spot', 'croaker', 'sheepshead'],
    bossFishId: 'beach_boss',
    background: '/images/beach.png',
    accentColor: 'text-cyan-300',
    minTier: 3,
    wordCount: 1,
    waterType: 'salt'
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    description: 'The vast, open sea where monsters dwell.',
    unlockCost: 7500,
    fishPool: ['tuna_bluefin', 'swordfish', 'shark_mako', 'squid_giant', 'orca', 'shark_great_white', 'shark_hammerhead', 'manta_ray', 'frilled_shark', 'lanternfish', 'dragonfish', 'barreleye_fish', 'fangtooth_fish', 'gulper_eel', 'viperfish', 'anglerfish', 'mola_mola'],
    bossFishId: 'ocean_boss',
    background: '/images/ocean.png',
    accentColor: 'text-indigo-400',
    minTier: 4,
    wordCount: 1,
    waterType: 'salt'
  },
  {
    id: 'abyss',
    name: 'The Abyss',
    description: 'Dark, crushing depths where only the legendary survive.',
    unlockCost: 25000,
    fishPool: ['whale_shark', 'whale_blue', 'kraken', 'leviathan', 'coelacanth', 'leedsichthys', 'ichthyosaurus', 'liopleurodon', 'plesiosaurus', 'mosasaurus', 'helicoprion'],
    bossFishId: 'abyss_boss',
    background: '/images/abyss.png',
    accentColor: 'text-purple-400',
    minTier: 5,
    wordCount: 1,
    waterType: 'salt'
  }
];

export const FISH_COLLECTION: FishType[] = [
  // Tier 1: Common (Home Row)
  { id: 'roach', name: 'Common Roach', weight: 0.5, extraWords: 0, difficulty: 0.7, color: 'text-slate-300', tier: 1, value: 10, description: 'The quintessential European silver fish. Found in almost every pond.', image: '/images/roach.png', waterType: 'fresh' },
  { id: 'bluegill', name: 'Bluegill', weight: 0.5, extraWords: 0, difficulty: 0.8, color: 'text-blue-300', tier: 1, value: 10, description: 'A small, common pond fish. Perfect for beginners.', image: '/images/bluegill.png', waterType: 'fresh' },
  { id: 'sunfish', name: 'Sunfish', weight: 0.6, extraWords: 0, difficulty: 0.85, color: 'text-orange-300', tier: 1, value: 12, description: 'Bright and colorful, often found near the surface.', image: '/images/sunfish.png', waterType: 'fresh' },
  { id: 'perch', name: 'Yellow Perch', weight: 0.8, extraWords: 1, difficulty: 0.9, color: 'text-yellow-300', tier: 1, value: 15, description: 'Distinguished by its golden body and dark stripes.', image: '/images/perch.png', waterType: 'fresh' },
  { id: 'bass_small', name: 'Smallmouth Bass', weight: 1.5, extraWords: 2, difficulty: 1.1, color: 'text-emerald-400', tier: 1, value: 25, description: 'A feisty little fighter that loves rocky bottoms.', image: '/images/bass_small.png', waterType: 'fresh' },
  { id: 'catfish_bull', name: 'Bullhead Catfish', weight: 2, extraWords: 2, difficulty: 1.2, color: 'text-stone-500', tier: 1, value: 30, description: 'A bottom-dweller with sensitive whiskers.', image: '/images/catfish_bull.png', waterType: 'fresh' },
  { id: 'gudgeon', name: 'Gudgeon', weight: 0.1, extraWords: 0, difficulty: 0.6, color: 'text-slate-400', tier: 1, value: 8, description: 'A tiny, bottom-dwelling fish often found in schools.', image: '/images/gudgeon.png', waterType: 'fresh' },
  { id: 'chub', name: 'European Chub', weight: 1.2, extraWords: 1, difficulty: 0.9, color: 'text-stone-300', tier: 1, value: 18, description: 'A common and hardy river fish known for its large mouth.', image: '/images/chub.png', waterType: 'fresh' },
  { id: 'bream', name: 'Common Bream', weight: 2.5, extraWords: 2, difficulty: 1.0, color: 'text-slate-200', tier: 1, value: 22, description: 'A deep-bodied silver fish that loves slow-moving waters.', image: '/images/bream.png', waterType: 'fresh' },
  { id: 'crappie', name: 'Black Crappie', weight: 0.8, extraWords: 1, difficulty: 0.85, color: 'text-zinc-300', tier: 1, value: 15, description: 'A popular North American panfish with a distinctive pattern.', image: '/images/crappie.png', waterType: 'fresh' },
  { id: 'white_bass', name: 'White Bass', weight: 1.0, extraWords: 1, difficulty: 0.9, color: 'text-slate-100', tier: 1, value: 20, description: 'A silver, schooling predator often found in large lakes.', image: '/images/white_bass.png', waterType: 'fresh' },
  { id: 'nile_tilapia', name: 'Nile Tilapia', weight: 1.5, extraWords: 1, difficulty: 0.95, color: 'text-stone-200', tier: 1, value: 25, description: 'A highly adaptable and common freshwater fish.', image: '/images/nile_tilapia.png', waterType: 'fresh' },
  { id: 'grayling', name: 'Grayling', weight: 1.5, extraWords: 0, difficulty: 1.1, color: 'text-purple-300', tier: 1, value: 30, description: 'Known as the "Lady of the Stream" for its elegant, colorful dorsal fin.', image: '/images/grayling.png', waterType: 'fresh' },
  { id: 'tench', name: 'Tench', weight: 4, extraWords: 3, difficulty: 1.4, color: 'text-green-700', tier: 1, value: 40, description: 'Often called the "Doctor Fish" due to the myth that its slime heals others.', image: '/images/tench.png', waterType: 'fresh' },
  // Tier 1: Saltwater
  { id: 'euro_bass', name: 'European Bass', weight: 5, extraWords: 0, difficulty: 0.95, color: 'text-blue-300', tier: 1, value: 20, description: 'A sleek coastal fighter known for its silver scales and aggressive strikes.', image: '/images/euro_bass.png', waterType: 'salt' },
  { id: 'mackerel', name: 'Atlantic Mackerel', weight: 0.95, extraWords: 2, difficulty: 1.2, color: 'text-cyan-400', tier: 1, value: 20, description: 'A fast, schooling fish with beautiful iridescent tiger stripes.', image: '/images/mackerel.png', waterType: 'salt' },

  // Tier 2: Uncommon (Home + Top Row)
  { id: 'walleye', name: 'Walleye', weight: 3, extraWords: 0, difficulty: 1.4, color: 'text-yellow-600', tier: 2, value: 50, description: 'Named for its large, reflective eyes. Active at dusk.', image: '/images/walleye.png', waterType: 'fresh' },
  { id: 'cod', name: 'Atlantic Cod', weight: 15, extraWords: 1, difficulty: 1.45, color: 'text-amber-100', tier: 2, value: 60, description: 'An iconic cold-water species found in the depths of the North Sea.', image: '/images/cod.png', waterType: 'salt' },
  { id: 'carp', name: 'Common Carp', weight: 20, extraWords: 1, difficulty: 1.5, color: 'text-orange-400', tier: 2, value: 65, description: 'A golden heavyweight and a staple of European specimen angling.', image: '/images/carp.png', waterType: 'fresh' },
  { id: 'trout_rainbow', name: 'Rainbow Trout', weight: 4, extraWords: 1, difficulty: 1.5, color: 'text-pink-400', tier: 2, value: 70, description: 'Beautifully colored and very energetic.', image: '/images/trout_rainbow.png', waterType: 'fresh' },
  { id: 'pike', name: 'Northern Pike', weight: 5, extraWords: 2, difficulty: 1.6, color: 'text-green-600', tier: 2, value: 75, description: 'A fierce predator with needle-sharp teeth.', image: '/images/pike.png', waterType: 'fresh' },
  { id: 'zander', name: 'Zander', weight: 7, extraWords: 2, difficulty: 1.7, color: 'text-zinc-400', tier: 2, value: 80, description: 'A lean, sharp-toothed predator highly prized by European river anglers.', image: '/images/zander.png', waterType: 'fresh' },
  { id: 'steelhead', name: 'Steelhead', weight: 8, extraWords: 2, difficulty: 1.8, color: 'text-slate-400', tier: 2, value: 90, description: 'A powerful trout that migrates to the ocean.', image: '/images/steelhead.png', waterType: 'both' },
  { id: 'salmon_sockeye', name: 'Sockeye Salmon', weight: 6, extraWords: 3, difficulty: 1.9, color: 'text-red-500', tier: 2, value: 100, description: 'Known for its bright red color during spawning.', image: '/images/salmon_sockeye.png', waterType: 'both' },
  { id: 'muskie', name: 'Muskellunge', weight: 15, extraWords: 0, difficulty: 2.2, color: 'text-emerald-700', tier: 2, value: 150, description: "The 'fish of ten thousand casts'. Very elusive.", image: '/images/muskie.png', waterType: 'fresh' },
  { id: 'wels_catfish', name: 'Wels Catfish', weight: 100, extraWords: 2, difficulty: 3.0, color: 'text-neutral-800', tier: 2, value: 400, description: 'The undisputed king of European rivers. A massive, powerful giant.', image: '/images/wels_catfish.png', waterType: 'fresh' },
  { id: 'barbel', name: 'Barbel', weight: 5, extraWords: 2, difficulty: 1.6, color: 'text-stone-400', tier: 2, value: 85, description: 'A powerful river fighter named for the barbels around its mouth.', image: '/images/barbel.png', waterType: 'fresh' },
  { id: 'brook_trout', name: 'Brook Trout', weight: 2, extraWords: 1, difficulty: 1.4, color: 'text-emerald-500', tier: 2, value: 75, description: 'A beautiful, cold-water fish with vibrant spots.', image: '/images/brook_trout.png', waterType: 'fresh' },
  { id: 'brown_trout', name: 'Brown Trout', weight: 3, extraWords: 2, difficulty: 1.5, color: 'text-amber-700', tier: 2, value: 80, description: 'A wary and prized trout known for its golden-brown color.', image: '/images/brown_trout.png', waterType: 'fresh' },
  { id: 'burbot', name: 'Burbot', weight: 4, extraWords: 2, difficulty: 1.7, color: 'text-stone-600', tier: 2, value: 95, description: 'The only freshwater member of the cod family, active in winter.', image: '/images/burbot.png', waterType: 'fresh' },
  { id: 'grass_carp', name: 'Grass Carp', weight: 15, extraWords: 2, difficulty: 1.8, color: 'text-green-500', tier: 2, value: 120, description: 'A large, herbivorous carp that can grow to massive sizes.', image: '/images/grass_carp.png', waterType: 'fresh' },
  { id: 'mirror_carp', name: 'Mirror Carp', weight: 18, extraWords: 2, difficulty: 1.9, color: 'text-orange-300', tier: 2, value: 140, description: 'A variety of common carp with large, irregular scales.', image: '/images/mirror_carp.png', waterType: 'fresh' },
  { id: 'largemouth_bass', name: 'Largemouth Bass', weight: 6, extraWords: 2, difficulty: 1.75, color: 'text-emerald-600', tier: 2, value: 110, description: 'A legendary game fish known for its aggressive strikes.', image: '/images/largemouth_bass.png', waterType: 'fresh' },
  { id: 'alligator_gar', name: 'Alligator Gar', weight: 40, extraWords: 3, difficulty: 2.5, color: 'text-stone-700', tier: 2, value: 300, description: 'A prehistoric predator with a long snout and sharp teeth.', image: '/images/alligator_gar.png', waterType: 'fresh' },
  { id: 'bowfin', name: 'Bowfin', weight: 5, extraWords: 2, difficulty: 1.8, color: 'text-stone-800', tier: 2, value: 130, description: 'An ancient, air-breathing fish known for its incredible stamina.', image: '/images/bowfin.png', waterType: 'fresh' },
  { id: 'channel_catfish', name: 'Channel Catfish', weight: 12, extraWords: 2, difficulty: 2.0, color: 'text-slate-500', tier: 2, value: 180, description: 'A popular catfish recognized by its deeply forked tail.', image: '/images/channel_catfish.png', waterType: 'fresh' },

  // Tier 3: Rare (Full Keyboard)
  { id: 'eel', name: 'European Eel', weight: 3, extraWords: 0, difficulty: 2, color: 'text-emerald-900', tier: 3, value: 120, description: 'A mysterious, snake-like traveler that migrates across the Atlantic.', image: '/images/eel.png', waterType: 'both' },
  { id: 'sturgeon', name: 'White Sturgeon', weight: 50, extraWords: 1, difficulty: 2.5, color: 'text-stone-400', tier: 3, value: 250, description: 'A prehistoric giant that can live for over a century.', image: '/images/sturgeon.png', waterType: 'both' },
  { id: 'bonefish', name: 'Bonefish', weight: 4, extraWords: 0, difficulty: 2.1, color: 'text-slate-300', tier: 3, value: 130, description: 'The "Grey Ghost" of the flats, known for its incredible speed and power.', image: '/images/bonefish.png', waterType: 'salt' },
  { id: 'striped_bass', name: 'Striped Bass', weight: 12, extraWords: 0, difficulty: 2.3, color: 'text-slate-400', tier: 3, value: 160, description: 'A highly prized game fish with distinctive dark stripes running along its sides.', image: '/images/striped_bass.png', waterType: 'salt' },
  { id: 'snook', name: 'Common Snook', weight: 8, extraWords: 1, difficulty: 2.4, color: 'text-emerald-600', tier: 3, value: 180, description: 'A powerful predator with a prominent black lateral line and a protruding lower jaw.', image: '/images/snook.png', waterType: 'salt' },
  { id: 'red_drum', name: 'Red Drum', weight: 15, extraWords: 1, difficulty: 2.5, color: 'text-orange-700', tier: 3, value: 200, description: 'Also known as Redfish, famous for the black spot on its tail and its "drumming" sound.', image: '/images/red_drum.png', waterType: 'salt' },
  { id: 'bluefish', name: 'Bluefish', weight: 6, extraWords: 1, difficulty: 2.6, color: 'text-blue-500', tier: 3, value: 220, description: 'An aggressive, fast-moving predator with sharp teeth and a voracious appetite.', image: '/images/bluefish.png', waterType: 'salt' },
  { id: 'flounder', name: 'Summer Flounder', weight: 3, extraWords: 2, difficulty: 2.7, color: 'text-stone-400', tier: 3, value: 240, description: 'A master of camouflage that lies flat on the sandy bottom waiting for prey.', image: '/images/flounder.png', waterType: 'salt' },
  { id: 'pompano', name: 'Florida Pompano', weight: 2, extraWords: 2, difficulty: 2.8, color: 'text-yellow-200', tier: 3, value: 260, description: 'A prized table fish with a silver, plate-like body and a delicious flavor.', image: '/images/pompano.png', waterType: 'salt' },
  { id: 'whiting', name: 'King Whiting', weight: 1, extraWords: 2, difficulty: 2.9, color: 'text-slate-200', tier: 3, value: 280, description: 'A common surf fish, small but very popular among coastal anglers.', image: '/images/whiting.png', waterType: 'salt' },
  { id: 'surfperch', name: 'Barred Surfperch', weight: 0.8, extraWords: 3, difficulty: 3.0, color: 'text-orange-300', tier: 3, value: 300, description: 'A colorful fish that thrives in the crashing waves of the surf zone.', image: '/images/surfperch.png', waterType: 'salt' },
  { id: 'mullet', name: 'Striped Mullet', weight: 1.5, extraWords: 1, difficulty: 2.2, color: 'text-stone-400', tier: 3, value: 140, description: 'A common coastal fish known for jumping out of the water.', image: '/images/mullet.png', waterType: 'salt' },
  { id: 'black_drum', name: 'Black Drum', weight: 20, extraWords: 2, difficulty: 2.6, color: 'text-stone-800', tier: 3, value: 250, description: 'A large, bottom-dwelling fish with a distinctive drumming sound.', image: '/images/black_drum.png', waterType: 'salt' },
  { id: 'jack_crevalle', name: 'Jack Crevalle', weight: 10, extraWords: 1, difficulty: 2.5, color: 'text-yellow-400', tier: 3, value: 210, description: 'A powerful, aggressive fighter popular among coastal anglers.', image: '/images/jack_crevalle.png', waterType: 'salt' },
  { id: 'sea_trout', name: 'Spotted Sea Trout', weight: 3, extraWords: 1, difficulty: 2.3, color: 'text-emerald-300', tier: 3, value: 190, description: 'A prized game fish with dark spots on its back and sides.', image: '/images/sea_trout.png', waterType: 'salt' },
  { id: 'spanish_mackerel', name: 'Spanish Mackerel', weight: 2, extraWords: 1, difficulty: 2.4, color: 'text-cyan-500', tier: 3, value: 200, description: 'A fast, sleek predator with golden spots.', image: '/images/spanish_mackerel.png', waterType: 'salt' },
  { id: 'permit', name: 'Permit', weight: 12, extraWords: 2, difficulty: 2.7, color: 'text-slate-300', tier: 3, value: 270, description: 'A highly intelligent and elusive prize for fly fishermen.', image: '/images/permit.png', waterType: 'salt' },
  { id: 'ladyfish', name: 'Ladyfish', weight: 2, extraWords: 1, difficulty: 2.3, color: 'text-slate-100', tier: 3, value: 160, description: 'A slender, acrobatic fish known for its spectacular jumps.', image: '/images/ladyfish.png', waterType: 'salt' },
  { id: 'spot', name: 'Spot', weight: 0.5, extraWords: 0, difficulty: 2.0, color: 'text-stone-300', tier: 3, value: 130, description: 'A small but popular bait and panfish with a dark spot behind its gill.', image: '/images/spot.png', waterType: 'salt' },
  { id: 'croaker', name: 'Atlantic Croaker', weight: 1, extraWords: 1, difficulty: 2.1, color: 'text-stone-400', tier: 3, value: 150, description: 'Named for the croaking sound it makes using its swim bladder.', image: '/images/croaker.png', waterType: 'salt' },
  { id: 'sheepshead', name: 'Sheepshead', weight: 5, extraWords: 2, difficulty: 2.6, color: 'text-stone-600', tier: 3, value: 230, description: 'Known for its human-like teeth used for crushing shellfish.', image: '/images/sheepshead.png', waterType: 'salt' },

  // Tier 4: Epic (Sentences)
  { id: 'tuna_bluefin', name: 'Bluefin Tuna', weight: 100, extraWords: 1, difficulty: 3.2, color: 'text-blue-800', tier: 4, value: 500, description: 'A massive, powerful fish built for speed.', image: '/images/tuna_bluefin.png', waterType: 'salt' },
  { id: 'swordfish', name: 'Swordfish', weight: 150, extraWords: 1, difficulty: 3.4, color: 'text-indigo-400', tier: 4, value: 600, description: 'Uses its sword-like bill to slash at prey.', image: '/images/swordfish.png', waterType: 'salt' },
  { id: 'shark_mako', name: 'Shortfin Mako', weight: 250, extraWords: 2, difficulty: 3.6, color: 'text-blue-900', tier: 4, value: 650, description: 'The fastest shark in the world. Extremely dangerous.', image: '/images/shark_mako.png', waterType: 'salt' },
  { id: 'squid_giant', name: 'Giant Squid', weight: 400, extraWords: 2, difficulty: 3.8, color: 'text-pink-600', tier: 4, value: 700, description: 'A deep-sea monster rarely seen by humans.', image: '/images/squid_giant.png', waterType: 'salt' },
  { id: 'manta_ray', name: 'Giant Manta Ray', weight: 1000, extraWords: 2, difficulty: 3.9, color: 'text-indigo-900', tier: 4, value: 750, description: 'Graceful giants that glide through the water.', image: '/images/manta_ray.png', waterType: 'salt' },
  { id: 'shark_hammerhead', name: 'Hammerhead Shark', weight: 600, extraWords: 2, difficulty: 4.0, color: 'text-slate-400', tier: 4, value: 800, description: 'Unique head shape provides 360-degree vision.', image: '/images/shark_hammerhead.png', waterType: 'salt' },
  { id: 'orca', name: 'Orca', weight: 1500, extraWords: 2, difficulty: 4.2, color: 'text-slate-900', tier: 4, value: 900, description: 'The apex predator of the ocean. Highly intelligent.', image: '/images/orca.png', waterType: 'salt' },
  { id: 'shark_great_white', name: 'Great White Shark', weight: 1200, extraWords: 3, difficulty: 4.5, color: 'text-slate-500', tier: 4, value: 1000, description: 'The most famous predator of the deep.', image: '/images/shark_great_white.png', waterType: 'salt' },
  { id: 'frilled_shark', name: 'Frilled Shark', weight: 50, extraWords: 1, difficulty: 3.5, color: 'text-slate-700', tier: 4, value: 550, description: 'A prehistoric-looking shark with a long, eel-like body and rows of needle-sharp teeth.', image: '/images/frilled_shark.png', waterType: 'salt' },
  { id: 'lanternfish', name: 'Lanternfish', weight: 0.2, extraWords: 1, difficulty: 3.1, color: 'text-yellow-200', tier: 4, value: 450, description: 'A small deep-sea fish that uses bioluminescence to navigate the dark waters.', image: '/images/lanternfish.png', waterType: 'salt' },
  { id: 'dragonfish', name: 'Dragonfish', weight: 0.5, extraWords: 1, difficulty: 3.3, color: 'text-red-900', tier: 4, value: 500, description: 'A fierce-looking predator with a long barbel and sharp, translucent teeth.', image: '/images/dragonfish.png', waterType: 'salt' },
  { id: 'barreleye_fish', name: 'Barreleye Fish', weight: 0.3, extraWords: 1, difficulty: 3.2, color: 'text-emerald-200', tier: 4, value: 480, description: 'A unique fish with a transparent, fluid-filled dome on its head and tubular eyes.', image: '/images/barreleye_fish.png', waterType: 'salt' },
  { id: 'fangtooth_fish', name: 'Fangtooth Fish', weight: 0.4, extraWords: 2, difficulty: 3.4, color: 'text-zinc-600', tier: 4, value: 520, description: 'Named for its disproportionately large teeth, it is one of the deepest-living fish.', image: '/images/fangtooth_fish.png', waterType: 'salt' },
  { id: 'gulper_eel', name: 'Gulper Eel', weight: 2, extraWords: 2, difficulty: 3.7, color: 'text-neutral-900', tier: 4, value: 600, description: 'Known for its massive mouth, it can swallow prey much larger than itself.', image: '/images/gulper_eel.png', waterType: 'salt' },
  { id: 'viperfish', name: 'Viperfish', weight: 0.6, extraWords: 2, difficulty: 3.6, color: 'text-indigo-800', tier: 4, value: 580, description: 'A deep-sea predator with long, fangs that are so large they don\'t fit in its mouth.', image: '/images/viperfish.png', waterType: 'salt' },
  { id: 'anglerfish', name: 'Anglerfish', weight: 1, extraWords: 3, difficulty: 4.1, color: 'text-orange-900', tier: 4, value: 850, description: 'Famous for the bioluminescent lure on its head used to attract unsuspecting prey.', image: '/images/anglerfish.png', waterType: 'salt' },
  { id: 'mola_mola', name: 'Mola Mola', weight: 1000, extraWords: 3, difficulty: 4.3, color: 'text-slate-300', tier: 4, value: 950, description: 'Also known as the Ocean Sunfish, it is the heaviest bony fish in the world.', image: '/images/mola_mola.png', waterType: 'salt' },

  // Tier 5: Legendary (Complex Sentences)
  { id: 'whale_shark', name: 'Whale Shark', weight: 4000, extraWords: 0, difficulty: 5.0, color: 'text-blue-400', tier: 5, value: 2000, description: 'The largest fish in the sea. A gentle giant.', image: '/images/whale_shark.png', waterType: 'salt' },
  { id: 'whale_blue', name: 'Blue Whale', weight: 15000, extraWords: 0, difficulty: 5.5, color: 'text-blue-200', tier: 5, value: 2500, description: 'The largest animal to ever exist on Earth.', image: '/images/whale_blue.png', waterType: 'salt' },
  { id: 'kraken', name: 'The Kraken', weight: 50000, extraWords: 0, difficulty: 6.5, color: 'text-purple-900', tier: 5, value: 10000, description: 'A mythic beast capable of dragging ships down.', image: '/images/kraken.png', waterType: 'salt' },
  { id: 'leviathan', name: 'Ancient Leviathan', weight: 75000, extraWords: 0, difficulty: 7.0, color: 'text-emerald-900', tier: 5, value: 25000, description: 'A primordial entity from the dawn of time.', image: '/images/leviathan.png', waterType: 'salt' },
  { id: 'coelacanth', name: 'Coelacanth', weight: 90, extraWords: 0, difficulty: 5.2, color: 'text-slate-500', tier: 5, value: 1500, description: 'A "living fossil" once thought to be extinct for millions of years.', image: '/images/coelacanth.png', waterType: 'salt' },
  { id: 'leedsichthys', name: 'Leedsichthys', weight: 45000, extraWords: 0, difficulty: 6.0, color: 'text-blue-900', tier: 5, value: 8000, description: 'A colossal prehistoric filter-feeding fish from the Jurassic period.', image: '/images/leedsichthys.png', waterType: 'salt' },
  { id: 'ichthyosaurus', name: 'Ichthyosaurus', weight: 1000, extraWords: 0, difficulty: 5.5, color: 'text-indigo-400', tier: 5, value: 3000, description: 'A dolphin-like marine reptile that ruled the ancient seas.', image: '/images/ichthyosaurus.png', waterType: 'salt' },
  { id: 'liopleurodon', name: 'Liopleurodon', weight: 3000, extraWords: 0, difficulty: 6.2, color: 'text-emerald-800', tier: 5, value: 5000, description: 'A massive pliosaur with powerful jaws and four large flippers.', image: '/images/liopleurodon.png', waterType: 'salt' },
  { id: 'plesiosaurus', name: 'Plesiosaurus', weight: 500, extraWords: 0, difficulty: 5.4, color: 'text-teal-600', tier: 5, value: 2500, description: 'Known for its long neck and small head, a classic prehistoric sea creature.', image: '/images/plesiosaurus.png', waterType: 'salt' },
  { id: 'mosasaurus', name: 'Mosasaurus', weight: 20000, extraWords: 0, difficulty: 6.8, color: 'text-cyan-900', tier: 5, value: 12000, description: 'The apex predator of the Late Cretaceous oceans.', image: '/images/mosasaurus.png', waterType: 'salt' },
  { id: 'helicoprion', name: 'Helicoprion', weight: 400, extraWords: 0, difficulty: 5.8, color: 'text-zinc-500', tier: 5, value: 3500, description: 'Famous for its bizarre "tooth whorl" that looks like a circular saw.', image: '/images/helicoprion.png', waterType: 'salt' },

  // Boss Fish
  { id: 'creek_boss', name: 'The Old Creek King', weight: 15, extraWords: 20, difficulty: 2.0, color: 'text-emerald-300', tier: 1, value: 500, description: 'A legendary bass that has eluded anglers for decades. Requires 90% accuracy.', image: '/images/creek_boss.png', waterType: 'fresh', isBoss: true, minAccuracy: 0.9 },
  { id: 'lake_boss', name: 'Crystal Lake Guardian', weight: 45, extraWords: 25, difficulty: 3.5, color: 'text-blue-300', tier: 2, value: 1500, description: 'A massive relic of the past that guards the deepest part of the lake. Requires 90% accuracy.', image: '/images/lake_boss.png', waterType: 'fresh', isBoss: true, minAccuracy: 0.9 },
  { id: 'beach_boss', name: 'Ferocious Stingray', weight: 120, extraWords: 30, difficulty: 4.0, color: 'text-cyan-300', tier: 3, value: 3000, description: 'A massive, aggressive stingray that lurks in the shallows. Requires 90% accuracy.', image: '/images/beach_boss.png', waterType: 'salt', isBoss: true, minAccuracy: 0.9 },
  { id: 'ocean_boss', name: 'The Megalodon', weight: 500, extraWords: 40, difficulty: 5.0, color: 'text-indigo-300', tier: 4, value: 5000, description: 'A prehistoric giant that rules the open ocean. Requires 90% accuracy.', image: '/images/ocean_boss.png', waterType: 'salt', isBoss: true, minAccuracy: 0.9 },
  { id: 'abyss_boss', name: 'Abyssal Overlord', weight: 2000, extraWords: 60, difficulty: 7.0, color: 'text-purple-300', tier: 5, value: 20000, description: 'The ultimate predator of the crushing depths. Requires 90% accuracy.', image: '/images/abyss_boss.png', waterType: 'salt', isBoss: true, minAccuracy: 0.9 },

  // Battle fishes
  { id: 'mekong_catfish', name: 'Mekong Giant Catfish', weight: 200, extraWords: 0, difficulty: 0.9, color: 'text-stone-400', tier: 1, value: 210, description: 'A massive, critically endangered leviathan of the Mekong river.', image: '/images/mekong_catfish.png', waterType: 'fresh', isBattleFish: true },
  { id: 'giant_snakehead', name: 'Giant Snakehead', weight: 15, extraWords: 0, difficulty: 0.8, color: 'text-emerald-800', tier: 1, value: 170, description: 'An aggressive top-water predator known for its striking pattern and ferocious strikes.', image: '/images/giant_snakehead.png', waterType: 'fresh', isBattleFish: true },
  { id: 'arowana', name: 'Asian Arowana', weight: 7, extraWords: 0, difficulty: 0.7, color: 'text-yellow-500', tier: 1, value: 150, description: 'A highly prized, golden-scaled fish often referred to as the Dragon Fish.', image: '/images/arowana.png', waterType: 'fresh', isBattleFish: true },
  { id: 'golden_mahseer', name: 'Golden Mahseer', weight: 25, extraWords: 0, difficulty: 0.8, color: 'text-amber-500', tier: 1, value: 160, description: 'A legendary hard-fighting carp found in the fast-flowing rivers of the Himalayas.', image: '/images/golden_mahseer.png', waterType: 'fresh', isBattleFish: true },
  { id: 'barramundi', name: 'Barramundi', weight: 40, extraWords: 0, difficulty: 0.7, color: 'text-slate-200', tier: 1, value: 150,  description: 'A versatile predator found in both freshwater and estuaries, famous for its acrobatic jumps.', image: '/images/barramundi.png', waterType: 'fresh', isBattleFish: true },
  { id: 'arapaima', name: 'Arapaima', weight: 150, extraWords: 0, difficulty: 0.9, color: 'text-emerald-900', tier: 1, value: 300, description: 'One of the largest freshwater fish in the world, also known as the Pirarucu.', image: '/images/arapaima.png', waterType: 'fresh', isBattleFish: true },
  { id: 'piraiba', name: 'Piraiba Catfish', weight: 200, extraWords: 0, difficulty: 1.0, color: 'text-stone-500', tier: 1, value: 350, description: 'The largest catfish in the Amazon, known as the Lau-lau.', image: '/images/piraiba_catfish.png', waterType: 'fresh', isBattleFish: true },
  { id: 'golden_dorado', name: 'Golden Dorado', weight: 20, extraWords: 0, difficulty: 0.85, color: 'text-yellow-400', tier: 1, value: 250, description: 'A fierce predator known for its golden scales and powerful jumps.', image: '/images/golden_dorado.png', waterType: 'fresh', isBattleFish: true },
  { id: 'payara', name: 'Payara', weight: 15, extraWords: 0, difficulty: 0.95, color: 'text-slate-400', tier: 1, value: 280, description: 'Also known as the Vampire Fish for its long, sharp fangs.', image: '/images/payara.png', waterType: 'fresh', isBattleFish: true },
  { id: 'electric_eel', name: 'Electric Eel', weight: 20, extraWords: 0, difficulty: 1.1, color: 'text-blue-400', tier: 1, value: 400, description: 'A unique predator capable of generating powerful electric shocks.', image: '/images/electric_eel.png', waterType: 'fresh', isBattleFish: true }
];

export const WOODCUTTING_RESOURCES: FishType[] = [
  { id: 'log', name: 'Log', weight: 1, extraWords: 0, difficulty: 0.8, color: 'text-amber-600', tier: 1, value: 10, description: 'A sturdy log from a fallen tree.', image: '/images/log.png', waterType: 'none' },
  { id: 'vines', name: 'Vines', weight: 0.5, extraWords: 0, difficulty: 0.7, color: 'text-green-600', tier: 1, value: 8, description: 'Strong, flexible vines from the canopy.', image: '/images/vines.png', waterType: 'none' },
  { id: 'tree_sap', name: 'Tree Sap', weight: 0.2, extraWords: 0, difficulty: 0.9, color: 'text-yellow-500', tier: 1, value: 15, description: 'Sticky resin collected from ancient bark.', image: '/images/tree_sap.png', waterType: 'none' },
  { id: 'bark', name: 'Bark', weight: 0.3, extraWords: 0, difficulty: 0.6, color: 'text-stone-600', tier: 1, value: 5, description: 'Rough outer layer of a tree.', image: '/images/bark.png', waterType: 'none' },
];

export const ROD_UPGRADES: RodUpgrade[] = [
  { level: 1, name: 'Old Bamboo Pole', cost: 0, tierUnlock: 1, tensionBonus: 0, scene: 'creek' },
  { level: 2, name: 'Fiberglass Rod', cost: 500, tierUnlock: 2, tensionBonus: 5, scene: 'creek' },
  { level: 3, name: 'Carbon Fiber Rod', cost: 4000, tierUnlock: 3, tensionBonus: 10, scene: 'lake' },
  { level: 4, name: 'Titanium Reel', cost: 15000, tierUnlock: 4, tensionBonus: 15, scene: 'beach' },
  { level: 5, name: 'Mythic Trident', cost: 50000, tierUnlock: 5, tensionBonus: 25, scene: 'ocean' },
];

export const KEYBOARD_LAYOUT = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'],
  ['SPACE']
];

export const TIER_KEYS: Record<Tier, string[]> = {
  1: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'],
  2: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
  3: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ' '],
  4: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ' '],
  5: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ' ']
};

import { Achievement } from '../types/game';

export const ACHIEVEMENTS: Achievement[] = [
  // Catches
  { id: 'catches_10', category: 'CATCHES', threshold: 10 },
  { id: 'catches_50', category: 'CATCHES', threshold: 50 },
  { id: 'catches_100', category: 'CATCHES', threshold: 100 },
  { id: 'catches_200', category: 'CATCHES', threshold: 200 },
  { id: 'catches_500', category: 'CATCHES', threshold: 500 },
  // KPM
  { id: 'kpm_100', category: 'KPM', threshold: 100 },
  { id: 'kpm_200', category: 'KPM', threshold: 200 },
  { id: 'kpm_300', category: 'KPM', threshold: 300 },
  { id: 'kpm_400', category: 'KPM', threshold: 400 },
  { id: 'kpm_500', category: 'KPM', threshold: 500 },
  // Perfect
  { id: 'perfect_1', category: 'PERFECT', threshold: 1 },
  { id: 'perfect_10', category: 'PERFECT', threshold: 10 },
  { id: 'perfect_50', category: 'PERFECT', threshold: 50 },
  { id: 'perfect_100', category: 'PERFECT', threshold: 100 },
  // Bosses
  { id: 'boss_creek', category: 'BOSS', bossId: 'creek_boss' },
  { id: 'boss_lake', category: 'BOSS', bossId: 'lake_boss' },
  { id: 'boss_beach', category: 'BOSS', bossId: 'beach_boss' },
  { id: 'boss_ocean', category: 'BOSS', bossId: 'ocean_boss' },
  { id: 'boss_abyss', category: 'BOSS', bossId: 'abyss_boss' },
  { id: 'boss_void', category: 'BOSS', bossId: 'void_boss' },
  // Tiers
  { id: 'tier_1', category: 'TIER', tier: 1 },
  { id: 'tier_2', category: 'TIER', tier: 2 },
  { id: 'tier_3', category: 'TIER', tier: 3 },
  { id: 'tier_4', category: 'TIER', tier: 4 },
  { id: 'tier_5', category: 'TIER', tier: 5 },
  // Collection
  { id: 'collection_all', category: 'COLLECTION' },
  // Battle Wins
  { id: 'battle_wins_1', category: 'BATTLE_WINS', threshold: 1 },
  { id: 'battle_wins_10', category: 'BATTLE_WINS', threshold: 10 },
  { id: 'battle_wins_50', category: 'BATTLE_WINS', threshold: 50 },
  { id: 'battle_wins_100', category: 'BATTLE_WINS', threshold: 100 },
  { id: 'battle_wins_200', category: 'BATTLE_WINS', threshold: 200 },
  { id: 'battle_wins_500', category: 'BATTLE_WINS', threshold: 500 },
];
