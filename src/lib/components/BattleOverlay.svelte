<script lang="ts">
  import { onMount, onDestroy, untrack } from 'svelte';
  import Motion from 'motion-svelte';
  import { createTypingEngine } from '../engine/TypingEngine.svelte.ts';
  import { BattleService } from '../services/battleService';
  import { auth } from '../firebase';
  import { playCatchSound, playLoseSound } from '../../utils/audio';
  import type { Battle } from '../../types/game';
  import { translations, type Language } from '../../translations';
  import { Sword, Trophy, Medal, Zap, Target, Clock, Weight, DollarSign } from 'lucide-svelte';
  import { FISH_COLLECTION } from '../../constants/gameData';

  let { 
    lang, 
    battle: initialBattle, 
    onFinish 
  } = $props<{ 
    lang: Language; 
    battle?: Battle;
    onFinish: (winnerId: string | null, weight?: number, value?: number) => void;
  }>();

  const t = $derived(translations[lang]);
  let battle = $state<Battle | undefined>(untrack(() => initialBattle));
  
  // Use a more generous target KPM for battles to ensure players don't run out of time too easily
  const engine = untrack(() => {
    const words = battle?.words && battle.words.length > 0 ? battle.words : ['Waiting', 'for', 'battle', 'data'];
    return createTypingEngine(words, 60, words.length, 1, 0, 0, words);
  });
  let currentWordIndex = $state(0);
  let lastSentProgress = $state(0);
  let isFinished = $state(false);
  let globalFinished = $state(false);
  let winnerId = $state<string | null>(null);
  let unsubscribe: (() => void) | null = null;

  let finalWeight = $state(0);
  let finalValue = $state(0);
  let statsCalculated = $state(false);
  let soundPlayed = $state(false);

  const currentUserId = auth.currentUser?.uid;
  const opponent = $derived(battle.players.find(p => p.uid !== currentUserId));
  const me = $derived(battle.players.find(p => p.uid === currentUserId));
  const battleFish = $derived(FISH_COLLECTION.find(f => f.id === battle.fishId));

  onMount(() => {
    console.log('BattleOverlay mounted with words:', battle?.words);
    unsubscribe = BattleService.subscribeToBattle(battle?.id || '', (updatedBattle) => {
      battle = updatedBattle;
      
      // Always keep winnerId in sync if it exists in the database
      if (updatedBattle.winnerId) {
        winnerId = updatedBattle.winnerId;
      }

      // Track if the battle is globally finished (someone has won)
      if (updatedBattle.status === 'finished') {
        globalFinished = true;
      }

      // If the battle is finished and WE are also finished, handle the transition
      if (updatedBattle.status === 'finished' && isFinished) {
        const finalWinnerId = updatedBattle.winnerId || null;
        console.log('Battle results ready. Winner:', finalWinnerId);
        
        if (!statsCalculated && finalWinnerId === currentUserId) {
          const battleFish = FISH_COLLECTION.find(f => f.id === updatedBattle.fishId);
          if (battleFish) {
            finalWeight = battleFish.weight * (1 + Math.random() * 0.1);
            finalValue = Math.round(battleFish.value * (1 + Math.random() * 0.1));
            statsCalculated = true;
          }
        }

        if (!soundPlayed) {
          if (finalWinnerId === currentUserId) {
            playCatchSound();
          } else if (finalWinnerId !== null) {
            playLoseSound();
          }
          soundPlayed = true;
        }
      }
    });

    window.addEventListener('keydown', handleKeydown);
  });

  onDestroy(() => {
    if (unsubscribe) unsubscribe();
    window.removeEventListener('keydown', handleKeydown);
  });

  function handleKeydown(e: KeyboardEvent) {
    if (isFinished) return;
    
    engine.handleKeyPress(e.key);
    
    const currentProgress = engine.progress * 100;
    const wordFinished = engine.sequenceIndex > currentWordIndex;
    const progressJump = currentProgress - lastSentProgress >= 2;
    
    if (wordFinished || progressJump || engine.isFinished) {
      if (wordFinished) currentWordIndex = engine.sequenceIndex;
      lastSentProgress = currentProgress;
      
      if (engine.isFinished) {
        isFinished = true;
        console.log('Battle finished locally:', {
          typedChars: engine.typedChars,
          totalChars: engine.totalChars,
          duration: engine.duration,
          kpm: engine.kpm,
          words: battle?.words || []
        });
        BattleService.updateProgress(battle?.id || '', 100, true);
      } else {
        BattleService.updateProgress(battle?.id || '', currentProgress, false);
      }
    }
  }

  const myProgress = $derived(me?.progress || 0);
  const opponentProgress = $derived(opponent?.progress || 0);
</script>

<div class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-4 overflow-hidden">
  <!-- Battle Header -->
  <div class="absolute top-8 w-full max-w-4xl px-8 flex items-center justify-between">
    <div class="flex items-center gap-4">
      <div class="h-12 w-12 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
        <Sword class="h-6 w-6 text-indigo-400" />
      </div>
      <div>
        <p class="text-xs text-slate-400 uppercase tracking-widest font-bold">{t.you}</p>
        <p class="text-white font-bold">{me?.displayName}</p>
      </div>
    </div>

    <div class="flex flex-col items-center">
      <div class="px-4 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-400 uppercase tracking-widest">
        {t.fish[battle.fishId as keyof typeof t.fish]?.name || 'Battle'}
      </div>
      <div class="text-3xl font-black text-white mt-2 italic tracking-tighter">VS</div>
    </div>

    <div class="flex items-center gap-4 text-right">
      <button 
        onclick={() => onFinish(winnerId)}
        class="mr-4 px-3 py-1.5 rounded-lg bg-slate-800/50 hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-all text-xs font-bold uppercase tracking-widest border border-slate-700/50 hover:border-red-500/30"
      >
        {t.backToMenu}
      </button>
      <div>
        <p class="text-xs text-slate-400 uppercase tracking-widest font-bold">{t.opponent}</p>
        <p class="text-white font-bold">{opponent?.displayName || '...'}</p>
      </div>
      <div class="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
        <Zap class="h-6 w-6 text-slate-400" />
      </div>
    </div>
  </div>

  <!-- Race Track -->
  <div class="w-full max-w-4xl mb-12 px-4">
    <div class="relative h-32 w-full bg-slate-900/50 rounded-3xl border border-slate-800 p-2 overflow-hidden backdrop-blur-md">
      <!-- Track Background Decoration -->
      <div class="absolute inset-0 flex flex-col justify-around py-8 opacity-10 pointer-events-none">
        <div class="h-px w-full bg-gradient-to-r from-transparent via-slate-500 to-transparent"></div>
        <div class="h-px w-full bg-gradient-to-r from-transparent via-slate-500 to-transparent"></div>
      </div>

      <!-- The Actual Track Area (defines the 0-100% movement zone) -->
      <div class="absolute left-12 right-16 top-4 bottom-4">
        <!-- Finish Line (at the 100% mark of the track area) -->
        <div class="absolute right-0 top-0 bottom-0 w-px bg-indigo-500/40 border-r border-dashed border-indigo-500/60 flex items-center justify-center z-10">
          <div class="absolute -top-2 bg-indigo-600 text-[9px] font-black px-2 py-0.5 rounded-full text-white uppercase tracking-tighter shadow-lg">
            FINISH
          </div>
          <div class="p-2 bg-slate-900 rounded-full border-2 border-indigo-500/50 shadow-[0_0_25px_rgba(99,102,241,0.5)] transform translate-x-1/2">
            {#if battleFish}
              <img src={battleFish.image} alt="Target" class="h-10 w-10 object-contain drop-shadow-lg" />
            {:else}
              <Trophy class="h-8 w-8 text-indigo-400" />
            {/if}
          </div>
        </div>

        <!-- My Lane -->
        <div class="relative h-1/2 w-full flex items-center">
          <Motion 
            animate={{ width: `${myProgress}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
          >
            <div class="h-full flex justify-end items-center relative">
              <div class="absolute right-0 translate-x-1/2 flex flex-col items-center z-20">
                <div class="px-2 py-0.5 bg-indigo-500 rounded-full text-[9px] font-black text-white mb-1 shadow-xl uppercase tracking-tighter whitespace-nowrap border border-indigo-400/50">
                  {t.you} ({Math.round(myProgress)}%)
                </div>
                <div class="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center border-2 border-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.7)]">
                  <Sword class="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          </Motion>
        </div>

        <!-- Opponent Lane -->
        <div class="relative h-1/2 w-full flex items-center">
          <Motion 
            animate={{ width: `${opponentProgress}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
          >
            <div class="h-full flex justify-end items-center relative">
              <div class="absolute right-0 translate-x-1/2 flex flex-col items-center z-20">
                <div class="px-2 py-0.5 bg-slate-700 rounded-full text-[9px] font-black text-slate-300 mb-1 uppercase tracking-tighter whitespace-nowrap border border-slate-600/50">
                  {opponent?.displayName?.split(' ')[0] || 'OPP'} ({Math.round(opponentProgress)}%)
                </div>
                <div class="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center border-2 border-slate-600 shadow-xl">
                  <Zap class="h-5 w-5 text-slate-400" />
                </div>
              </div>
            </div>
          </Motion>
        </div>
      </div>
    </div>
  </div>

  <!-- Typing Area -->
  <div class="relative w-full max-w-4xl bg-slate-900/50 rounded-3xl border border-slate-800 p-12 backdrop-blur-md">
    {#if !isFinished}
      <div class="text-center space-y-8">
        <div class="w-full max-w-md mx-auto h-2 bg-slate-800 rounded-full overflow-hidden flex gap-1 p-0.5 mb-8">
          {#each (battle?.words || []) as _, i}
            <div class="h-full flex-1 rounded-full transition-all duration-500 {i < currentWordIndex ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]' : i === currentWordIndex ? 'bg-white animate-pulse' : 'bg-slate-700/50'}"></div>
          {/each}
        </div>

        <div class="text-4xl md:text-5xl font-mono font-bold tracking-tight leading-relaxed">
          {#each engine.currentWord.split('') as char, i}
            <span class={
              i < engine.charIndex 
                ? 'text-indigo-400' 
                : i === engine.charIndex 
                  ? 'text-white bg-indigo-500/30 rounded px-0.5' 
                  : 'text-slate-600'
            }>
              {char}
            </span>
          {/each}
          {#if engine.sequenceIndex < (battle?.words?.length || 0) - 1}
            <span class={engine.charIndex >= engine.currentWord.length ? 'text-white bg-indigo-500/30 rounded px-0.5' : 'text-slate-600'}>&nbsp;</span>
          {/if}
        </div>

        {#if globalFinished && winnerId !== currentUserId}
          <div class="mt-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold uppercase tracking-widest animate-pulse">
            Opponent has finished! Keep going!
          </div>
        {/if}

        <div class="flex justify-center gap-8 pt-8 border-t border-slate-800/50">
          <div class="flex items-center gap-2 text-slate-400">
            <Zap class="h-4 w-4" />
            <span class="text-sm font-bold uppercase tracking-widest">{engine.kpm} KPM</span>
          </div>
          <div class="flex items-center gap-2 text-slate-400">
            <Target class="h-4 w-4" />
            <span class="text-sm font-bold uppercase tracking-widest">{engine.accuracy}% ACC</span>
          </div>
        </div>
      </div>
    {:else}
      <Motion 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div class="text-center py-8">
          {#if winnerId === currentUserId}
            <div class="inline-flex h-20 w-20 items-center justify-center rounded-full bg-yellow-500/20 text-yellow-500 mb-4 ring-4 ring-yellow-500/10">
              <Trophy class="h-10 w-10" />
            </div>
            <h2 class="text-5xl font-black text-white italic tracking-tighter mb-1">{t.youWin}</h2>
            <p class="text-yellow-500 font-bold uppercase tracking-widest mb-6">
              {t.reeledIn.replace('{fish}', t.fish[battle.fishId as keyof typeof t.fish]?.name || '')}
            </p>

            <!-- Fish Reward Details -->
            {#if battleFish}
              <div class="flex items-center justify-center gap-8 mb-8 p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                <img src={battleFish.image} alt={battleFish.name} class="w-24 h-24 object-contain drop-shadow-2xl" />
                <div class="text-left space-y-2">
                  <div class="flex items-center gap-2 text-slate-400">
                    <Weight class="h-4 w-4" />
                    <span class="text-sm font-bold uppercase tracking-widest">{finalWeight.toFixed(2)} {t.unit}</span>
                  </div>
                  <div class="flex items-center gap-2 text-yellow-500">
                    <DollarSign class="h-4 w-4" />
                    <span class="text-sm font-bold uppercase tracking-widest">${finalValue}</span>
                  </div>
                </div>
              </div>
            {/if}
          {:else if winnerId === null}
            <h2 class="text-5xl font-black text-white italic tracking-tighter mb-8">{t.draw}</h2>
          {:else}
            <div class="inline-flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-slate-400 mb-4">
              <Medal class="h-10 w-10" />
            </div>
            <h2 class="text-5xl font-black text-white italic tracking-tighter mb-1">{t.youLose}</h2>
            <p class="text-slate-400 font-bold uppercase tracking-widest mb-8">{t.lostDesc}</p>
          {/if}

          <!-- Typing Stats -->
          <div class="grid grid-cols-3 gap-4 max-w-md mx-auto mb-10">
            <div class="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
              <div class="flex items-center justify-center gap-2 text-blue-400 mb-1">
                <Zap class="h-4 w-4" />
                <span class="text-[10px] font-bold uppercase tracking-widest">{t.kpm}</span>
              </div>
              <div class="text-xl font-black text-white">{engine.kpm}</div>
            </div>
            <div class="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
              <div class="flex items-center justify-center gap-2 text-purple-400 mb-1">
                <Target class="h-4 w-4" />
                <span class="text-[10px] font-bold uppercase tracking-widest">{t.accuracy}</span>
              </div>
              <div class="text-xl font-black text-white">{engine.accuracy}%</div>
            </div>
            <div class="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
              <div class="flex items-center justify-center gap-2 text-emerald-400 mb-1">
                <Clock class="h-4 w-4" />
                <span class="text-[10px] font-bold uppercase tracking-widest">{t.time}</span>
              </div>
              <div class="text-xl font-black text-white">{engine.duration.toFixed(1)}s</div>
            </div>
          </div>

          <button 
            class="px-10 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95"
            onclick={() => onFinish(winnerId, finalWeight, finalValue)}
          >
            {t.back}
          </button>
        </div>
      </Motion>
    {/if}
  </div>

  <!-- Background Effects -->
  <div class="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/5 rounded-full blur-[120px]"></div>
    <div class="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px]"></div>
    <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px]"></div>
  </div>
</div>

<style>
  :global(body) {
    overflow: hidden;
  }
</style>
