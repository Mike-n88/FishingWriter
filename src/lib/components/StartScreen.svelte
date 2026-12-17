<script lang="ts">
  import { LOCATIONS } from '../../constants/gameData';
  import type { Location } from '../../types/game';

  import { translations, type Language } from '../../translations';

  let { onSelect, currentRodLevel, caughtBosses, hasBoat, lang = 'en' }: { onSelect: (location: Location) => void, currentRodLevel: number, caughtBosses: string[], hasBoat: boolean, lang?: Language } = $props();

  const t = $derived(translations[lang]);

  const backgrounds = ['creek', 'lake', 'beach', 'ocean', 'forest'];
  const randomBg = backgrounds[Math.floor(Math.random() * backgrounds.length)];

  function isLocationLocked(location: Location, index: number) {
    // First location is never locked by boss
    if (index === 0) return location.minTier > currentRodLevel;

    // Ocean requires boat
    if (location.id === 'ocean' && !hasBoat) return true;

    // Forest is special, let's keep it unlocked if tier matches
    if (location.id === 'forest') return location.minTier > currentRodLevel;

    // For other locations, check if previous location's boss was caught
    // We assume linear progression for creek, lake, beach, ocean, abyss
    const progression = ['creek', 'lake', 'beach', 'ocean', 'abyss'];
    const progIndex = progression.indexOf(location.id);
    
    if (progIndex > 0) {
      const prevLocationId = progression[progIndex - 1];
      const prevLocation = LOCATIONS.find(l => l.id === prevLocationId);
      if (prevLocation && prevLocation.bossFishId && !caughtBosses.includes(prevLocation.bossFishId)) {
        return true;
      }
    }

    return location.minTier > currentRodLevel;
  }

  function getLockReason(location: Location) {
    if (location.id === 'ocean' && !hasBoat) return t.requiresBoat;
    if (location.minTier > currentRodLevel) return t.requiresTierRod.replace('{tier}', location.minTier.toString());
    
    const progression = ['creek', 'lake', 'beach', 'ocean', 'abyss'];
    const progIndex = progression.indexOf(location.id);
    if (progIndex > 0) {
      const prevLocationId = progression[progIndex - 1];
      const prevLocation = LOCATIONS.find(l => l.id === prevLocationId);
      if (prevLocation && prevLocation.bossFishId && !caughtBosses.includes(prevLocation.bossFishId)) {
        const locName = t.locations[prevLocation.id as keyof typeof t.locations] || prevLocation.name;
        return t.catchBossAt.replace('{location}', locName);
      }
    }
    return '';
  }
</script>

<div class="relative min-h-screen bg-slate-900 text-white p-8">
  <div class="absolute inset-0 z-0 opacity-30 bg-cover bg-center" style="background-image: url('/images/{randomBg}.png')"></div>
  
  <div class="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
    <h1 class="text-3xl font-black text-white mb-8 tracking-tight">{t.selectLocation}</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-[92%] max-w-4xl transition-all duration-500">
      {#each LOCATIONS as location, i}
        {@const isLocked = isLocationLocked(location, i)}
        {@const lockReason = getLockReason(location)}
        <button 
          onclick={() => !isLocked && onSelect(location)}
          disabled={isLocked}
          class="p-6 bg-slate-800/80 hover:bg-slate-700/80 rounded-2xl border {isLocked ? 'border-slate-800 opacity-50 cursor-not-allowed' : 'border-slate-700 cursor-pointer'} transition-all text-left flex flex-col gap-2 group"
        >
          <div class="flex justify-between items-start">
            <h2 class="text-xl font-bold {isLocked ? 'text-slate-500' : 'text-white'}">
              {t.locations[location.id as keyof typeof t.locations] || location.name}
            </h2>
            {#if isLocked}
              <span class="text-slate-600">🔒</span>
            {/if}
          </div>
          <p class="text-slate-400 text-sm">{t.locationDescriptions[location.id as keyof typeof t.locationDescriptions] || location.description}</p>
          <div class="flex gap-2 mt-2">
            <span class="px-2 py-1 bg-slate-900 rounded text-xs font-mono {isLocked ? 'text-slate-600' : 'text-emerald-400'}">{t.tier} {location.minTier}</span>
            <span class="px-2 py-1 bg-slate-900 rounded text-xs font-mono capitalize">
              {location.waterType === 'fresh' ? t.freshwater : (location.waterType === 'salt' ? t.saltwater : t.none)}
            </span>
          </div>
          {#if isLocked && lockReason}
            <p class="text-[10px] text-red-500/70 font-bold uppercase tracking-widest mt-1">{lockReason}</p>
          {/if}
        </button>
      {/each}
    </div>
  </div>
</div>
