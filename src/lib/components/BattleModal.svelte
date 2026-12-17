<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import Motion from 'motion-svelte';
  import { BattleService } from '../services/battleService';
  import type { Battle, BattleStatus } from '../../types/game';
  import { translations, type Language } from '../../translations';
  import { Sword, Users, Timer, X } from 'lucide-svelte';

  let { 
    lang, 
    displayName, 
    onStart, 
    onClose 
  } = $props<{ 
    lang: Language; 
    displayName: string;
    onStart: (battle: Battle) => void;
    onClose: () => void;
  }>();

  const t = $derived(translations[lang]);

  let battleId = $state<string | null>(null);
  let battle = $state<Battle | null>(null);
  let status = $state<BattleStatus>('waiting');
  let countdown = $state(5);
  let matchmakingTime = $state(0);
  let unsubscribe: (() => void) | null = null;
  let matchmakingInterval: any;
  let countdownInterval: any;

  async function startMatchmaking() {
    try {
      battleId = await BattleService.findOrCreateBattle(displayName);
      if (battleId) {
        unsubscribe = BattleService.subscribeToBattle(battleId, (updatedBattle) => {
          battle = updatedBattle;
          status = updatedBattle.status;

          if (status === 'starting' && !countdownInterval) {
            startCountdown();
          }

          if (status === 'active') {
            onStart(battle!);
          }
        });
      }
    } catch (error) {
      console.error('Matchmaking error:', error);
      onClose();
    }
  }

  function startCountdown() {
    countdown = 5;
    countdownInterval = setInterval(() => {
      countdown--;
      if (countdown <= 0) {
        clearInterval(countdownInterval);
        // The first player to see countdown 0 can update status to active
        // But we'll let the service handle it or just trigger onStart
        if (battleId) {
           // We don't necessarily need to update status to 'active' in DB yet,
           // each client can start when their local countdown hits 0.
           // But for consistency, let's just trigger onStart.
           onStart(battle!);
        }
      }
    }, 1000);
  }

  onMount(() => {
    startMatchmaking();
    matchmakingInterval = setInterval(() => {
      matchmakingTime++;
      if (matchmakingTime >= 60 && status === 'waiting') {
        handleCancel();
      }
    }, 1000);
  });

  onDestroy(() => {
    if (unsubscribe) unsubscribe();
    if (matchmakingInterval) clearInterval(matchmakingInterval);
    if (countdownInterval) clearInterval(countdownInterval);
  });

  function handleCancel() {
    if (battleId && status === 'waiting') {
      BattleService.cancelBattle(battleId);
    }
    onClose();
  }
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
  <Motion 
    initial={{ opacity: 0, scale: 0.9, y: 20 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
  >
    <div class="relative w-full max-w-md overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
      <!-- Header -->
      <div class="p-6 text-center border-b border-slate-800/50 bg-slate-900/50">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30">
          <Sword class="h-8 w-8" />
        </div>
        <h2 class="text-2xl font-bold text-white tracking-tight">{t.battle}</h2>
        <p class="mt-1 text-slate-400 text-sm">{t.battleDesc}</p>
      </div>

      <!-- Content -->
      <div class="p-8">
      {#if status === 'waiting'}
        <div class="flex flex-col items-center space-y-6">
          <div class="relative">
            <div class="h-20 w-20 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
            <Users class="absolute inset-0 m-auto h-8 w-8 text-indigo-400" />
          </div>
          
          <div class="text-center">
            <p class="text-lg font-medium text-white">{t.searchingForOpponent}</p>
            <div class="mt-2 flex items-center justify-center gap-2 text-slate-400">
              <Timer class="h-4 w-4" />
              <span class="font-mono">{60 - matchmakingTime}s</span>
            </div>
          </div>

          <button 
            onclick={handleCancel}
            class="w-full rounded-xl bg-slate-800 py-3 font-semibold text-white transition-all hover:bg-slate-700 active:scale-95"
          >
            {t.cancelSearch}
          </button>
        </div>
      {:else if status === 'starting'}
        <div class="flex flex-col items-center space-y-8">
          <div class="text-center">
            <p class="text-indigo-400 font-semibold uppercase tracking-widest text-sm mb-2">{t.opponentFound}</p>
            <div class="flex items-center justify-center gap-4">
              <div class="text-center">
                <div class="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center mb-2 border border-slate-700">
                  <Users class="h-6 w-6 text-slate-400" />
                </div>
                <p class="text-xs text-slate-400 truncate w-20">{battle?.players[0].displayName}</p>
              </div>
              <div class="text-2xl font-bold text-white">VS</div>
              <div class="text-center">
                <div class="h-12 w-12 rounded-full bg-indigo-500/20 flex items-center justify-center mb-2 border border-indigo-500/30">
                  <Users class="h-6 w-6 text-indigo-400" />
                </div>
                <p class="text-xs text-indigo-400 truncate w-20">{battle?.players[1]?.displayName || '...'}</p>
              </div>
            </div>
          </div>

          <div class="text-center">
            <p class="text-slate-400 mb-4">{t.battleStarting}</p>
            <Motion 
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <div class="text-7xl font-black text-white">
                {countdown}
              </div>
            </Motion>
          </div>
        </div>
      {:else if status === 'cancelled'}
        <div class="text-center space-y-6">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-400">
            <X class="h-8 w-8" />
          </div>
          <p class="text-white font-medium">{t.matchmakingTimeout}</p>
          <button 
            onclick={onClose}
            class="w-full rounded-xl bg-slate-800 py-3 font-semibold text-white transition-all hover:bg-slate-700"
          >
            {t.close}
          </button>
        </div>
      {/if}
      </div>
    </div>
  </Motion>
</div>
