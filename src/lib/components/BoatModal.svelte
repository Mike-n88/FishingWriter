<script lang="ts">
  import { createTypingEngine } from '../engine/TypingEngine.svelte.ts';
  import { translations } from '../../translations';
  import type { InventoryItem } from '../../types/game';
  import Motion from 'motion-svelte';
  import { playCatchSound, playLoseSound, playStrikeSound } from '../../utils/audio';

  let { 
    isOpen, 
    onClose, 
    inventory, 
    onCraft,
    onBuildBoat,
    hasBoat,
    lang = 'en'
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    inventory: InventoryItem[];
    onCraft: (type: 'plank' | 'rope', amount: number, consumedItems: { id: string, count: number }[]) => void;
    onBuildBoat: () => void;
    hasBoat: boolean;
    lang?: 'en' | 'nl';
  } = $props();

  let activeGame = $state<'plank' | 'rope' | null>(null);
  let lastCraftedType = $state<'plank' | 'rope' | null>(null);
  let engine = $state<ReturnType<typeof createTypingEngine> | null>(null);
  let finishTimeout: ReturnType<typeof setTimeout> | null = null;
  
  let inputRef = $state<HTMLInputElement | null>(null);

  $effect(() => {
    if (activeGame && inputRef) {
      inputRef.focus();
    }
  });

  const t = $derived(translations[lang]);

  const BOAT_REQUIREMENTS = {
    planks: 50,
    ropes: 20,
    treeSap: 50
  };

  let currentPlanks = $derived(inventory.find(i => i.id === 'plank')?.count || 0);
  let currentRopes = $derived(inventory.find(i => i.id === 'rope')?.count || 0);
  let currentSap = $derived(inventory.find(i => i.id === 'tree_sap')?.count || 0);
  let currentLogs = $derived(inventory.find(i => i.id === 'log')?.count || 0);
  let currentVines = $derived(inventory.find(i => i.id === 'vines')?.count || 0);

  let progress = $derived(Math.min(100, Math.round(
    ((currentPlanks / BOAT_REQUIREMENTS.planks) * 0.4 + 
     (currentRopes / BOAT_REQUIREMENTS.ropes) * 0.3 + 
     (currentSap / BOAT_REQUIREMENTS.treeSap) * 0.3) * 100
  )));

  function startCrafting(type: 'plank' | 'rope') {
    if (type === 'plank' && currentLogs < 1) return;
    if (type === 'rope' && currentVines < 3) return;

    if (finishTimeout) {
      clearTimeout(finishTimeout);
      finishTimeout = null;
    }

    activeGame = type;
    lastCraftedType = type;
    const woodLevels = t.woodcuttingLevels || translations.en.woodcuttingLevels;
    const words = type === 'plank' ? woodLevels[1] : woodLevels[3];
    engine = createTypingEngine(words, 100, 5, 1, 0.5);
    playStrikeSound();
  }

  function handleKeydown(e: KeyboardEvent) {
    if (!engine) return;
    e.stopPropagation();

    if (engine.isFinished) {
      if (e.key === ' ') {
        e.preventDefault();
        startCrafting(activeGame!);
      }
      return;
    }

    if (e.key.length === 1 || e.key === ' ') {
      engine.handleKeyPress(e.key);
      if (engine.isFinished) {
        if (engine.isFailed) {
          playLoseSound();
        } else {
          playCatchSound();
          finishCrafting();
        }
      }
    }
  }

  function finishCrafting() {
    if (!activeGame || !engine) return;

    const isPerfect = engine.accuracy === 100;
    const amount = isPerfect ? 2 : 1;
    
    if (activeGame === 'plank') {
      onCraft('plank', amount, [{ id: 'log', count: 1 }]);
    } else {
      onCraft('rope', amount, [{ id: 'vines', count: 3 }]);
    }

    finishTimeout = setTimeout(() => {
      activeGame = null;
      engine = null;
      finishTimeout = null;
    }, 1500);
  }

  function cancelCrafting() {
    activeGame = null;
    engine = null;
  }

  function handleGlobalKeydown(e: KeyboardEvent) {
    if (!isOpen || activeGame) return;
    
    if (e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (lastCraftedType) {
        startCrafting(lastCraftedType);
      } else if (currentLogs >= 1) {
        startCrafting('plank');
      } else if (currentVines >= 3) {
        startCrafting('rope');
      }
    }
  }
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

{#if isOpen}
  <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
    <Motion 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      class="bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      onkeydown={(e) => e.stopPropagation()}
    >
      <!-- Header -->
      <div class="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/50">
        <div>
          <h2 class="text-2xl font-black text-white uppercase tracking-tight">{t.boatWorkshop}</h2>
          <p class="text-slate-400 text-sm">{t.workshopDesc}</p>
        </div>
        <button 
          onclick={onClose}
          aria-label={t.close}
          class="p-2 hover:bg-slate-700 rounded-xl transition-colors text-slate-400 hover:text-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      <div class="p-6 overflow-y-auto flex-1 space-y-8">
        {#if activeGame && engine}
          <!-- Mini Game Overlay -->
          <div class="bg-slate-800 rounded-2xl p-8 border border-emerald-500/30 shadow-inner flex flex-col items-center gap-6">
            <div class="text-center">
              <h3 class="text-emerald-400 font-bold uppercase tracking-widest mb-1">
                {activeGame === 'plank' ? t.processLog : t.processVines}
              </h3>
              <p class="text-slate-400 text-xs">
                {activeGame === 'plank' ? t.processLogDesc : t.processVinesDesc}
              </p>
            </div>

            {#if engine.isFinished}
              <Motion 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                class="text-center"
              >
                {#if engine.isFailed}
                  <div class="text-red-400 font-black text-3xl mb-2 uppercase">{t.lostBoat}</div>
                  <p class="text-slate-400">{t.lostBoatDesc}</p>
                {:else}
                  <div class="text-emerald-400 font-black text-3xl mb-2 uppercase">{t.processedSuccess}</div>
                  {#if engine.accuracy === 100}
                    <div class="text-yellow-400 font-bold text-sm animate-bounce">{t.perfectProcess}</div>
                  {/if}
                {/if}
                <p class="text-[10px] text-slate-500 mt-4 uppercase tracking-widest font-bold">{t.pressSpaceToStartAgain}</p>
              </Motion>
            {:else}
              <!-- Typing Area -->
                <div class="w-full max-w-md bg-slate-900/50 p-6 rounded-xl border border-slate-700 font-mono text-xl text-center relative overflow-hidden flex flex-col items-center gap-2">
                  <div class="absolute top-0 left-0 h-1 bg-emerald-500 transition-all duration-300" style="width: {engine.progress * 100}%"></div>
                  
                  <div id="typing-area" class="flex flex-wrap justify-center gap-x-2 gap-y-1 max-h-[3.5rem] overflow-hidden">
                    {#each engine.currentSequence.slice(engine.sequenceIndex, engine.sequenceIndex + 8) as word, i}
                      {@const wIdx = engine.sequenceIndex + i}
                      <div class="flex whitespace-nowrap">
                        {#each word as char, cIdx}
                          <span class="
                            {wIdx === engine.sequenceIndex && cIdx < engine.charIndex ? 'text-emerald-400' : 'text-slate-600'}
                            {wIdx === engine.sequenceIndex && cIdx === engine.charIndex ? 'bg-emerald-500/20 text-white border-b-2 border-emerald-500' : ''}
                            {wIdx === engine.sequenceIndex && cIdx < engine.charIndex ? '' : 'text-white'}
                          ">
                            {char}
                          </span>
                        {/each}
                        {#if wIdx < engine.currentSequence.length - 1}
                          <span class="
                            {wIdx === engine.sequenceIndex && engine.charIndex === word.length ? 'bg-emerald-500/20 text-white border-b-2 border-emerald-500' : ''}
                            text-white
                          ">
                            &nbsp;
                          </span>
                        {/if}
                      </div>
                    {/each}
                  </div>

                  {#if engine.sequenceIndex + 8 < engine.currentSequence.length}
                    <div class="text-white/50 font-black animate-pulse text-lg tracking-[0.3em] mt-1">.....</div>
                  {/if}
                </div>

                <div class="mt-4 flex justify-between items-center text-xs text-slate-500 font-sans uppercase tracking-widest w-full max-w-md">
                  <span>{t.time}: {engine.timeLeft.toFixed(1)}s</span>
                  <span>{t.accuracy}: {engine.accuracy}%</span>
                </div>
              
              <button 
                onclick={cancelCrafting}
                class="text-slate-500 hover:text-red-400 text-xs uppercase font-bold transition-colors mt-4"
              >
                {t.back}
              </button>
            {/if}
          </div>
          
          <!-- Hidden input to capture keys -->
          <input 
            bind:this={inputRef}
            type="text" 
            class="opacity-0 absolute" 
            onkeydown={handleKeydown}
          />
        {:else}
          {#if hasBoat}
            <!-- Completed Boat View -->
            <div class="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 flex flex-col items-center text-center gap-6 mb-8">
              <div class="relative">
                <div class="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full"></div>
                <img 
                  src="/images/row_boat.png" 
                  alt="Completed Boat" 
                  class="w-48 h-48 md:w-64 md:h-64 object-contain relative z-10 drop-shadow-2xl" 
                  referrerpolicy="no-referrer" 
                />
              </div>
              <div class="space-y-2">
                <h3 class="text-2xl font-black text-white uppercase tracking-tighter italic">{t.boatReady}</h3>
                <p class="text-slate-400 text-sm max-w-xs mx-auto">{t.boatReadyDesc}</p>
              </div>
              <div class="px-4 py-2 bg-emerald-500/20 border border-emerald-500/50 rounded-xl">
                <span class="text-emerald-400 font-bold uppercase tracking-widest text-xs">{t.boatCompleted}</span>
              </div>
            </div>
          {:else}
            <!-- Boat Progress -->
            <div class="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 mb-8">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-bold text-white flex items-center gap-2">
                  <span>⛵</span> {t.progress}
                </h3>
                <span class="text-emerald-400 font-black text-xl">{progress}%</span>
              </div>
              
              <div class="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700 p-0.5">
                <div 
                  class="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-1000"
                  style="width: {progress}%"
                ></div>
              </div>

              {#if currentPlanks >= BOAT_REQUIREMENTS.planks && currentRopes >= BOAT_REQUIREMENTS.ropes && currentSap >= BOAT_REQUIREMENTS.treeSap}
                <button 
                  onclick={onBuildBoat}
                  class="mt-6 w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-emerald-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  {t.buildBoat}
                </button>
              {/if}

              <div class="grid grid-cols-3 gap-4 mt-6">
                <div class="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <img src="/images/plank.png" alt="Plank" class="w-10 h-10 mb-2 object-contain" referrerpolicy="no-referrer" />
                  <div class="text-[10px] text-slate-500 uppercase font-bold mb-1">{t.planks}</div>
                  <div class="flex items-end gap-1">
                    <span class="text-lg font-black {currentPlanks >= BOAT_REQUIREMENTS.planks ? 'text-emerald-400' : 'text-white'}">
                      {currentPlanks}
                    </span>
                    <span class="text-slate-600 font-bold text-xs mb-0.5">/ {BOAT_REQUIREMENTS.planks}</span>
                  </div>
                </div>
                <div class="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <img src="/images/rope.png" alt="Rope" class="w-10 h-10 mb-2 object-contain" referrerpolicy="no-referrer" />
                  <div class="text-[10px] text-slate-500 uppercase font-bold mb-1">{t.ropes}</div>
                  <div class="flex items-end gap-1">
                    <span class="text-lg font-black {currentRopes >= BOAT_REQUIREMENTS.ropes ? 'text-emerald-400' : 'text-white'}">
                      {currentRopes}
                    </span>
                    <span class="text-slate-600 font-bold text-xs mb-0.5">/ {BOAT_REQUIREMENTS.ropes}</span>
                  </div>
                </div>
                <div class="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <img src="/images/tree_sap.png" alt="Tree Sap" class="w-10 h-10 mb-2 object-contain" referrerpolicy="no-referrer" />
                  <div class="text-[10px] text-slate-500 uppercase font-bold mb-1">{t.tree_sap}</div>
                  <div class="flex items-end gap-1">
                    <span class="text-lg font-black {currentSap >= BOAT_REQUIREMENTS.treeSap ? 'text-emerald-400' : 'text-white'}">
                      {currentSap}
                    </span>
                    <span class="text-slate-600 font-bold text-xs mb-0.5">/ {BOAT_REQUIREMENTS.treeSap}</span>
                  </div>
                </div>
              </div>
            </div>
          {/if}

          <!-- Crafting Options -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Plank Crafting -->
            <div class="bg-slate-800/30 rounded-2xl p-5 border border-slate-700 flex flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <h4 class="font-bold text-white uppercase tracking-tight">{t.processLog}</h4>
                  <span class="text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-300">
                    {t.craftingFormula
                      .replace('{inputCount}', '1')
                      .replace('{inputName}', t.logs)
                      .replace('{outputCount}', '1-2')
                      .replace('{outputName}', t.planks)}
                  </span>
                </div>
                <p class="text-xs text-slate-400 leading-relaxed">{t.processLogDesc}</p>
              </div>
              
              <div class="flex items-center justify-between gap-4">
                <div class="text-xs">
                  <span class="text-slate-500 uppercase font-bold">{t.have}:</span>
                  <span class="ml-1 font-bold {currentLogs > 0 ? 'text-amber-500' : 'text-red-500'}">{currentLogs} {t.logs}</span>
                </div>
                <button 
                  onclick={() => startCrafting('plank')}
                  disabled={currentLogs < 1}
                  class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-xl text-xs font-bold transition-all uppercase tracking-widest flex flex-col items-center"
                >
                  <span>{t.processLog}</span>
                  <span class="text-[8px] opacity-60 mt-0.5">[SPACE]</span>
                </button>
              </div>
            </div>

            <!-- Rope Crafting -->
            <div class="bg-slate-800/30 rounded-2xl p-5 border border-slate-700 flex flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <h4 class="font-bold text-white uppercase tracking-tight">{t.processVines}</h4>
                  <span class="text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-300">
                    {t.craftingFormula
                      .replace('{inputCount}', '3')
                      .replace('{inputName}', t.vines_label)
                      .replace('{outputCount}', '1-2')
                      .replace('{outputName}', t.ropes)}
                  </span>
                </div>
                <p class="text-xs text-slate-400 leading-relaxed">{t.processVinesDesc}</p>
              </div>
              
              <div class="flex items-center justify-between gap-4">
                <div class="text-xs">
                  <span class="text-slate-500 uppercase font-bold">{t.have}:</span>
                  <span class="ml-1 font-bold {currentVines >= 3 ? 'text-green-500' : 'text-red-500'}">{currentVines} {t.vines_label}</span>
                </div>
                <button 
                  onclick={() => startCrafting('rope')}
                  disabled={currentVines < 3}
                  class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-xl text-xs font-bold transition-all uppercase tracking-widest flex flex-col items-center"
                >
                  <span>{t.processVines}</span>
                  <span class="text-[8px] opacity-60 mt-0.5">[SPACE]</span>
                </button>
              </div>
            </div>
          </div>
        {/if}
      </div>

      <!-- Footer -->
      <div class="p-6 border-t border-slate-800 bg-slate-800/30 flex justify-end">
        <button 
          onclick={onClose}
          class="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-bold transition-colors text-white uppercase tracking-widest"
        >
          {t.close}
        </button>
      </div>
    </Motion>
  </div>
{/if}
