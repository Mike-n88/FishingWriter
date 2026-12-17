<script lang="ts">
  import type { InventoryItem } from '../../types/game';
  import Motion from 'motion-svelte';

  import { translations, type Language } from '../../translations';

  let { 
    isOpen, 
    onClose, 
    inventory,
    onSellItem,
    lang = 'en'
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    inventory: InventoryItem[];
    onSellItem: (id: string) => void;
    lang?: Language;
  } = $props();

  const t = $derived(translations[lang]);

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  const totalValue = $derived(inventory.reduce((acc, item) => acc + (item.value * item.count), 0));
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
      class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl h-[70vh] flex flex-col shadow-2xl overflow-hidden"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); }}
      role="none"
    >
      <!-- Header -->
      <div class="p-6 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
        <h2 class="text-2xl font-bold text-white flex items-center gap-3">
          <span class="text-amber-500">🎒</span> 
          {t.inventory}
        </h2>
        <button 
          onclick={onClose}
          aria-label={t.close}
          class="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 bg-slate-900/50">
        {#if inventory.length === 0}
          <div class="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
            <span class="text-6xl">📭</span>
            <p class="text-lg font-medium">{t.pondEmpty}</p>
            <p class="text-sm">{t.pondEmptyDesc}</p>
          </div>
        {:else}
          <div class="grid gap-4">
            {#each inventory as item}
              <div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex items-center gap-4 group hover:border-amber-500/30 transition-colors">
                <div class="w-16 h-16 bg-slate-900 rounded-lg p-2 flex items-center justify-center border border-slate-700">
                  <img src={item.image} alt={item.name} class="w-full h-full object-contain" referrerpolicy="no-referrer" />
                </div>
                
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-1">
                    <h3 class="font-bold text-white">{item.name}</h3>
                    <span class="text-xs font-bold bg-slate-700 px-2 py-0.5 rounded text-slate-300">x{item.count}</span>
                  </div>
                  <p class="text-xs text-slate-400 line-clamp-1">{item.description}</p>
                </div>

                <div class="text-right flex flex-col items-end gap-2">
                  <div class="text-sm font-bold text-yellow-500">${item.value * item.count}</div>
                  <button 
                    onclick={() => onSellItem(item.id)}
                    class="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold rounded transition-colors"
                  >
                    {t.sellAll}
                  </button>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Footer -->
      <div class="p-4 border-t border-slate-700 bg-slate-800/50 flex items-center justify-between">
        <div class="text-sm text-slate-400">
          {t.totalValue}: <span class="text-yellow-500 font-bold">${totalValue}</span>
        </div>
        <button 
          onclick={onClose}
          class="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors text-sm"
        >
          {t.close}
        </button>
      </div>
    </Motion>
  </Motion>
{/if}
