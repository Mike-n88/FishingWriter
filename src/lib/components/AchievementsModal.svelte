<script lang="ts">
  import Motion from 'motion-svelte';
  import { ACHIEVEMENTS } from '../../constants/gameData';
  import { translations, type Language } from '../../translations';

  let { 
    isOpen, 
    onClose, 
    unlockedAchievements,
    lang = 'en'
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    unlockedAchievements: string[];
    lang?: Language;
  } = $props();

  const t = $derived(translations[lang]);

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  const sortedAchievements = $derived([...ACHIEVEMENTS].sort((a, b) => {
    const aUnlocked = unlockedAchievements.includes(a.id);
    const bUnlocked = unlockedAchievements.includes(b.id);
    if (aUnlocked && !bUnlocked) return -1;
    if (!aUnlocked && bUnlocked) return 1;
    return 0;
  }));

  const progress = $derived(Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100));

  const categoryIcons = {
    CATCHES: '🎣',
    KPM: '⌨️',
    PERFECT: '✨',
    BOSS: '👑',
    TIER: '🏅',
    COLLECTION: '🏆',
    BATTLE_WINS: '⚔️'
  };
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
      class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl h-[80vh] flex flex-col shadow-2xl overflow-hidden"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); }}
      role="none"
    >
      <!-- Header -->
      <div class="p-6 border-b border-slate-700 bg-slate-800/50">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-2xl font-bold text-white flex items-center gap-3">
            <span class="text-emerald-500">🏆</span> 
            {t.achievements}
          </h2>
          <button 
            onclick={onClose}
            aria-label={t.close}
            class="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <!-- Progress Bar -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs font-bold uppercase tracking-widest">
            <span class="text-slate-400">{t.unlocked}</span>
            <span class="text-emerald-400">{unlockedAchievements.length} / {ACHIEVEMENTS.length} ({progress}%)</span>
          </div>
          <div class="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              class="h-full bg-emerald-500 transition-all duration-1000" 
              style="width: {progress}%"
            ></div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 bg-slate-900/50">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {#each sortedAchievements as achievement}
            {@const isUnlocked = unlockedAchievements.includes(achievement.id)}
            {@const info = t.achievementList[achievement.id as keyof typeof t.achievementList]}
            
            <div class="relative group">
              <div class="h-full bg-slate-800/50 border {isUnlocked ? 'border-emerald-500/30' : 'border-slate-700'} rounded-xl p-4 flex items-center gap-4 transition-all duration-300 {isUnlocked ? 'hover:bg-emerald-500/5' : 'opacity-60'}">
                <div class="w-12 h-12 {isUnlocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-500'} rounded-lg flex items-center justify-center text-2xl shrink-0">
                  {categoryIcons[achievement.category]}
                </div>
                
                <div class="flex-1 min-w-0">
                  <h3 class="font-bold text-sm {isUnlocked ? 'text-white' : 'text-slate-400'} truncate">
                    {info?.name || achievement.id}
                  </h3>
                  <p class="text-xs text-slate-500 line-clamp-2">
                    {info?.desc || ''}
                  </p>
                </div>

                {#if isUnlocked}
                  <div class="absolute top-2 right-2">
                    <span class="text-emerald-500 text-[10px]">✓</span>
                  </div>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Footer -->
      <div class="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-end">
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
