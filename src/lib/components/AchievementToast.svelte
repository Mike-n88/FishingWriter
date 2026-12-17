<script lang="ts">
  import Motion from 'motion-svelte';
  import { translations, type Language } from '../../translations';
  import type { Achievement } from '../../types/game';

  let { 
    achievement, 
    lang = 'en',
    onComplete
  }: { 
    achievement: Achievement; 
    lang?: Language;
    onComplete: () => void;
  } = $props();

  const t = $derived(translations[lang]);
  const info = $derived(t.achievementList[achievement.id as keyof typeof t.achievementList]);

  const categoryIcons = {
    CATCHES: '🎣',
    KPM: '⌨️',
    PERFECT: '✨',
    BOSS: '👑',
    TIER: '🏅',
    COLLECTION: '🏆'
  };

  $effect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 5000);
    return () => clearTimeout(timer);
  });
</script>

<Motion
  initial={{ opacity: 0, y: 50, scale: 0.8 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  exit={{ opacity: 0, scale: 0.5 }}
  transition={{ duration: 0.3 }}
  class="fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] w-full max-w-xs pointer-events-none"
>
  <div class="bg-slate-900/95 border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.5)] rounded-2xl p-4 flex items-center gap-4 backdrop-blur-md relative overflow-hidden">
    <!-- Background Glow -->
    <div class="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 via-transparent to-emerald-500/10 pointer-events-none"></div>
    
    <!-- Floating Particles -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      {#each Array(6) as _}
        <Motion
          initial={{ y: 20, x: Math.random() * 200 - 100, opacity: 0, scale: 0 }}
          animate={{ 
            y: -100, 
            opacity: [0, 1, 0], 
            scale: [0, 1.5, 0],
            rotate: [0, 180, 360]
          }}
          transition={{ 
            duration: 2 + Math.random(), 
            repeat: Infinity,
            delay: Math.random() * 2
          }}
          class="absolute bottom-0 left-1/2 text-emerald-400/30 text-xs"
        >
          ✨
        </Motion>
      {/each}
    </div>

    <div class="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center text-3xl shrink-0 relative z-10">
      <Motion
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, -10, 10, 0]
        }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        {categoryIcons[achievement.category]}
      </Motion>
      <!-- Shine effect -->
      <div class="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent rounded-xl"></div>
    </div>
    
    <div class="flex-1 min-w-0 relative z-10">
      <p class="text-[10px] font-black text-emerald-400 uppercase tracking-[0.25em] mb-0.5 drop-shadow-sm">Achievement Unlocked!</p>
      <h3 class="font-bold text-white text-base truncate leading-tight">
        {info?.name || achievement.id}
      </h3>
      <p class="text-[10px] text-slate-400 truncate mt-0.5">
        {info?.desc || ''}
      </p>
    </div>

    <!-- Visual Flair -->
    <div class="absolute -inset-1 bg-gradient-to-r from-emerald-500/30 via-transparent to-emerald-500/30 rounded-2xl -z-10 animate-pulse"></div>
  </div>
</Motion>
