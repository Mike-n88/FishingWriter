<script lang="ts">
  import { ROD_UPGRADES } from '../../constants/gameData';
  import type { RodUpgrade } from '../../types/game';
  import Motion from 'motion-svelte';

  import { translations, type Language } from '../../translations';

  let { 
    isOpen, 
    onClose, 
    totalValue,
    currentRodLevel,
    onBuyRod,
    lang = 'en'
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    totalValue: number;
    currentRodLevel: number;
    onBuyRod: (rod: RodUpgrade) => void;
    lang?: Language;
  } = $props();

  const t = $derived(translations[lang]);

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  const currentRod = $derived(ROD_UPGRADES.find(r => r.level === currentRodLevel));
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
      class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); }}
      role="none"
    >
      <!-- Header -->
      <div class="p-6 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
        <h2 class="text-2xl font-bold text-white flex items-center gap-3">
          <span class="text-yellow-400">🛒</span> {t.shop}
        </h2>
        <div class="flex items-center gap-4">
          <div class="bg-slate-950 px-3 py-1 rounded-full border border-slate-700">
            <span class="text-xs text-slate-400 uppercase mr-2">{t.balance}:</span>
            <span class="text-sm font-bold text-yellow-400">${totalValue}</span>
          </div>
          <button 
            onclick={onClose}
            aria-label={t.close}
            class="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 bg-slate-900/50">
        <div class="flex flex-col gap-4">
          {#each ROD_UPGRADES as rod}
            {@const isOwned = currentRodLevel >= rod.level}
            {@const canAfford = totalValue >= rod.cost}
            {@const isNextUpgrade = rod.level === currentRodLevel + 1}
            
            <div class="bg-slate-800/50 border {isOwned ? 'border-emerald-500/30 bg-emerald-500/5' : isNextUpgrade ? 'border-slate-600' : 'border-slate-700 opacity-50'} rounded-xl p-5 flex items-center justify-between transition-all">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center text-2xl border border-slate-700">
                  🎣
                </div>
                <div>
                  <h3 class="font-bold text-white flex items-center gap-2">
                    {t.rods[rod.name as keyof typeof t.rods] || rod.name}
                    {#if isOwned}
                      <span class="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase tracking-wider">{t.owned}</span>
                    {/if}
                  </h3>
                  <p class="text-xs text-slate-400">{t.unlocksTier.replace('{tier}', (rod.tierUnlock).toString())} • +{rod.tensionBonus}% {t.tensionBonus}</p>
                </div>
              </div>

              <div class="flex flex-col items-end gap-2">
                {#if isOwned}
                  <span class="text-emerald-400 text-sm font-bold">{t.equipped}</span>
                {:else if isNextUpgrade}
                  <button 
                    onclick={() => onBuyRod(rod)}
                    disabled={!canAfford}
                    class="px-4 py-2 {canAfford ? 'bg-yellow-500 hover:bg-yellow-400 text-slate-900' : 'bg-slate-700 text-slate-500 cursor-not-allowed'} font-bold rounded-lg transition-colors text-sm"
                  >
                    {t.buy} ${rod.cost}
                  </button>
                {:else if rod.level > currentRodLevel + 1}
                  <span class="text-slate-500 text-xs uppercase tracking-widest">{t.locked}</span>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Footer -->
      <div class="p-4 border-t border-slate-700 bg-slate-800/50 text-center">
        <p class="text-xs text-slate-400">
          {t.currentRod}: <span class="text-white font-bold">{t.rods[currentRod?.name as keyof typeof t.rods] || currentRod?.name}</span>
        </p>
      </div>
    </Motion>
  </Motion>
{/if}
