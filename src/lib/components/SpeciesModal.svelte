<script lang="ts">
  import { FISH_COLLECTION } from '../../constants/gameData';
  import type { Tier, SpeciesStats } from '../../types/game';
  import Motion from 'motion-svelte';

  import { translations, type Language } from '../../translations';

  let { 
    isOpen, 
    onClose, 
    caughtSpeciesStats,
    lang = 'en'
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    caughtSpeciesStats: Record<string, SpeciesStats>;
    lang?: Language;
  } = $props();

  const t = $derived(translations[lang]);

  let activeCategory: Tier | 'battle' = $state(1);
  let selectedFishId: string | null = $state(null);
  const categories: (Tier | 'battle')[] = [1, 2, 3, 4, 5, 'battle'];

  const filteredFish = $derived(
    activeCategory.toString() === 'battle'
      ? FISH_COLLECTION.filter(fish => fish.isBattleFish)
      : FISH_COLLECTION.filter(fish => fish.tier === (activeCategory as Tier) && !fish.isBattleFish)
  );
  const selectedFish = $derived(FISH_COLLECTION.find(fish => fish.id === selectedFishId));
  const caughtCount = $derived(FISH_COLLECTION.filter(fish => !!caughtSpeciesStats[fish.id]).length);

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  function selectFish(id: string) {
    if (caughtSpeciesStats[id]) {
      selectedFishId = id;
    }
  }

  $effect(() => {
    if (!isOpen) {
      selectedFishId = null;
    }
  });
</script>

{#if isOpen}
  <Motion 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    onclick={handleBackdropClick}
    onkeydown={(e) => e.key === 'Escape' && onClose()}
    role="button"
    tabindex={0}
  >
    <Motion 
      initial={{ scale: 0.9, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.9, y: 20 }}
      class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl overflow-hidden"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); }}
      role="none"
    >
      <!-- Header -->
      <div class="p-6 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
        <div class="flex items-center gap-4">
          {#if selectedFishId}
            <button 
              onclick={() => selectedFishId = null}
              class="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              <span>{t.back}</span>
            </button>
          {/if}
          <h2 class="text-2xl font-bold text-white flex items-center gap-3">
            <span class="text-emerald-400">🐟</span> 
            {selectedFishId ? t.fishDetails : t.species}
          </h2>
        </div>
        <button 
          onclick={onClose}
          aria-label={t.close}
          class="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      {#if !selectedFishId}
        <!-- Tabs -->
        <div class="flex border-b border-slate-700 bg-slate-800/30 overflow-x-auto no-scrollbar">
          {#each categories as category}
            <button 
              onclick={() => activeCategory = category}
              class="flex-1 min-w-[100px] py-3 text-sm font-bold transition-all relative {activeCategory === category ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}"
            >
              {#if category === 'battle'}
                {t.battleTier}
              {:else}
                {t.tier} {category}
              {/if}
              {#if activeCategory === category}
                <div class="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-full"></div>
              {/if}
            </button>
          {/each}
        </div>

        <!-- Grid Content -->
        <div class="flex-1 overflow-y-auto p-6 bg-slate-900/50">
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {#each filteredFish as fish}
              {@const isCaught = !!caughtSpeciesStats[fish.id]}
              <button 
                onclick={() => selectFish(fish.id)}
                disabled={!isCaught}
                class="group relative bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col items-center gap-3 transition-all {isCaught ? 'hover:border-emerald-500/50 hover:bg-slate-800 cursor-pointer' : 'opacity-80 cursor-not-allowed'}"
              >
                <div class="relative w-24 h-24 flex items-center justify-center">
                  {#if isCaught}
                    <img 
                      src={fish.image} 
                      alt={fish.name} 
                      class="w-full h-full object-contain drop-shadow-lg transition-transform group-hover:scale-110"
                      referrerpolicy="no-referrer"
                    />
                  {:else}
                    <div class="w-full h-full bg-slate-950/50 rounded-full flex items-center justify-center overflow-hidden">
                      <img 
                        src={fish.image} 
                        alt="Unknown" 
                        class="w-full h-full object-contain brightness-0 opacity-30 grayscale"
                        referrerpolicy="no-referrer"
                      />
                      <div class="absolute inset-0 flex items-center justify-center">
                        <span class="text-2xl font-bold text-slate-600">?</span>
                      </div>
                    </div>
                  {/if}
                </div>

                <div class="text-center">
                  <h3 class="font-bold text-sm {isCaught ? 'text-white' : 'text-slate-500'}">
                    {isCaught ? (t.fish[fish.id as keyof typeof t.fish]?.name || fish.name) : '???'}
                  </h3>
                </div>
              </button>
            {/each}
          </div>
        </div>
      {:else if selectedFish}
        <!-- Detail Content -->
        {@const stats = caughtSpeciesStats[selectedFish.id]}
        <div class="flex-1 overflow-y-auto p-8 bg-slate-900/50">
          <div class="max-w-3xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div class="flex flex-col items-center gap-6">
              <div class="relative w-64 h-64 flex items-center justify-center bg-slate-800/30 rounded-full p-8 border border-slate-700/50">
                <img 
                  src={selectedFish.image} 
                  alt={selectedFish.name} 
                  class="w-full h-full object-contain drop-shadow-2xl"
                  referrerpolicy="no-referrer"
                />
              </div>
              <div class="flex gap-2">
                {#if selectedFish.isBattleFish}
                  <span class="px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    {t.battleTier}
                  </span>
                {:else}
                  <span class="px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    {t.tier} {selectedFish.tier}
                  </span>
                {/if}
                <span class="px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs font-bold text-blue-400 uppercase tracking-wider">
                  {selectedFish.waterType === 'fresh' ? t.freshwater : (selectedFish.waterType === 'salt' ? t.saltwater : (selectedFish.waterType === 'both' ? t.both : t.none))}
                </span>
              </div>
            </div>

            <div class="flex flex-col gap-6">
              <div>
                <h3 class="text-4xl font-black text-white mb-2">{t.fish[selectedFish.id as keyof typeof t.fish]?.name || selectedFish.name}</h3>
                <p class="text-slate-400 italic leading-relaxed text-lg">
                  "{t.fish[selectedFish.id as keyof typeof t.fish]?.desc || selectedFish.description}"
                </p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="bg-slate-800/80 border border-slate-700 p-4 rounded-xl">
                  <p class="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{t.value}</p>
                  <p class="text-2xl font-mono font-bold text-yellow-500">${selectedFish.value}</p>
                </div>
                <div class="bg-slate-800/80 border border-slate-700 p-4 rounded-xl">
                  <p class="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{t.caught}</p>
                  <p class="text-2xl font-mono font-bold text-white">{stats.count}x</p>
                </div>
                <div class="bg-slate-800/80 border border-slate-700 p-4 rounded-xl">
                  <p class="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{t.maxWeight}</p>
                  <p class="text-2xl font-mono font-bold text-white">{stats.maxWeight}{t.unit}</p>
                </div>
                <div class="bg-slate-800/80 border border-slate-700 p-4 rounded-xl">
                  <p class="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{t.kpm}</p>
                  <p class="text-2xl font-mono font-bold text-blue-400">{stats.maxKPM}</p>
                </div>
                <div class="bg-slate-800/80 border border-slate-700 p-4 rounded-xl relative group cursor-help">
                  <p class="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{t.difficulty}</p>
                  <p class="text-2xl font-mono font-bold text-orange-400">{selectedFish.difficulty}x</p>
                  <!-- Tooltip -->
                  <div class="absolute bottom-full left-0 mb-2 w-64 p-3 bg-slate-950 border border-slate-700 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 text-[10px] leading-relaxed text-slate-300">
                    <p class="font-bold text-white mb-1">{t.impactOnFishing}</p>
                    <ul class="list-disc pl-4 space-y-1">
                      <li>{t.reducesTime.replace('{percent}', (selectedFish.difficulty * 2).toFixed(0))}</li>
                      <li>{t.increasesPenalty.replace('{percent}', (selectedFish.difficulty * 2).toFixed(0))}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      {/if}

      <!-- Footer -->
      <div class="p-4 border-t border-slate-700 bg-slate-800/50 text-center">
        <p class="text-xs text-slate-400">
          {t.caught} <span class="text-emerald-400 font-bold">{caughtCount}</span> / {FISH_COLLECTION.length} {t.uniqueSpecies}
        </p>
      </div>
    </Motion>
  </Motion>
{/if}
