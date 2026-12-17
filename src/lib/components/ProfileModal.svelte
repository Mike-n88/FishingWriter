<script lang="ts">
  import Motion from 'motion-svelte';
  import { Pencil, Check, X, Trophy, Fish, Scale, Coins, Zap, Sparkles, Sword, Crown, Ship, Calendar } from 'lucide-svelte';
  import { FISH_COLLECTION, ROD_UPGRADES, ACHIEVEMENTS } from '../../constants/gameData';
  import { translations, type Language } from '../../translations';
  import type { BattleStats, SpeciesStats } from '../../types/game';
  import { updateUserNickname } from '../firebase';
  import type { User } from 'firebase/auth';

  let {
    isOpen,
    onClose,
    user,
    displayName,
    onUpdateDisplayName,
    totalValue,
    totalFish,
    totalWeight,
    currentRodLevel,
    hasBoat,
    caughtSpeciesStats,
    caughtBosses,
    unlockedAchievements,
    maxKPM,
    totalPerfectCatches,
    battleStats,
    lang = 'en'
  }: {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    displayName: string;
    onUpdateDisplayName: (name: string) => void;
    totalValue: number;
    totalFish: number;
    totalWeight: number;
    currentRodLevel: number;
    hasBoat: boolean;
    caughtSpeciesStats: Record<string, SpeciesStats>;
    caughtBosses: string[];
    unlockedAchievements: string[];
    maxKPM: number;
    totalPerfectCatches: number;
    battleStats: BattleStats;
    lang?: Language;
  } = $props();

  const t = $derived(translations[lang]);

  let isEditingName = $state(false);
  let draftName = $state('');
  let isSavingName = $state(false);
  let nameError = $state('');
  let nameSaved = $state(false);

  $effect(() => {
    if (!isOpen) {
      isEditingName = false;
      nameError = '';
      nameSaved = false;
    }
  });

  const effectiveName = $derived(displayName || user?.displayName || user?.email?.split('@')[0] || t.angler);
  const avatarInitials = $derived(
    effectiveName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() || '')
      .join('') || '🎣'
  );

  const memberSince = $derived.by(() => {
    const raw = user?.metadata?.creationTime;
    if (!raw) return null;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  });

  const currentRod = $derived(
    ROD_UPGRADES.find(r => r.level === currentRodLevel) || ROD_UPGRADES[0]
  );
  const currentRodName = $derived(
    t.rods[currentRod.name as keyof typeof t.rods] || currentRod.name
  );

  const bossFishList = FISH_COLLECTION.filter(f => f.isBoss);
  const discoveredSpeciesCount = $derived(
    FISH_COLLECTION.filter(f => (caughtSpeciesStats[f.id]?.count || 0) > 0).length
  );
  const speciesProgress = $derived(
    FISH_COLLECTION.length > 0 ? Math.round((discoveredSpeciesCount / FISH_COLLECTION.length) * 100) : 0
  );
  const bossProgress = $derived(
    bossFishList.length > 0 ? Math.round((caughtBosses.length / bossFishList.length) * 100) : 0
  );
  const achievementProgress = $derived(
    ACHIEVEMENTS.length > 0 ? Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100) : 0
  );
  const perfectRate = $derived(
    totalFish > 0 ? Math.round((totalPerfectCatches / totalFish) * 100) : 0
  );

  const totalBattles = $derived(battleStats.wins + battleStats.losses + battleStats.draws);
  const battleWinRate = $derived(
    totalBattles > 0 ? Math.round((battleStats.wins / totalBattles) * 100) : 0
  );

  const caughtFishEntries = $derived.by(() => {
    return FISH_COLLECTION
      .map(fish => ({ fish, stats: caughtSpeciesStats[fish.id] }))
      .filter((entry): entry is { fish: (typeof FISH_COLLECTION)[number]; stats: SpeciesStats } =>
        !!entry.stats && entry.stats.count > 0
      );
  });

  const heaviestRecord = $derived.by(() => {
    if (caughtFishEntries.length === 0) return null;
    return caughtFishEntries.reduce((best, cur) =>
      cur.stats.maxWeight > best.stats.maxWeight ? cur : best
    );
  });

  const fastestRecord = $derived.by(() => {
    const withKpm = caughtFishEntries.filter(e => e.stats.maxKPM > 0);
    if (withKpm.length === 0) return null;
    return withKpm.reduce((best, cur) =>
      cur.stats.maxKPM > best.stats.maxKPM ? cur : best
    );
  });

  const mostCaughtRecord = $derived.by(() => {
    if (caughtFishEntries.length === 0) return null;
    return caughtFishEntries.reduce((best, cur) =>
      cur.stats.count > best.stats.count ? cur : best
    );
  });

  function getTranslatedFishName(id: string, fallback: string) {
    return t.fish[id as keyof typeof t.fish]?.name || fallback;
  }

  function startEditingName() {
    draftName = displayName || user?.displayName || '';
    nameError = '';
    nameSaved = false;
    isEditingName = true;
  }

  function cancelEditingName() {
    isEditingName = false;
    nameError = '';
  }

  async function saveNickname(e: Event) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed.length < 2 || trimmed.length > 24) {
      nameError = t.nicknameRequired;
      return;
    }

    isSavingName = true;
    nameError = '';
    try {
      const updated = await updateUserNickname(trimmed);
      onUpdateDisplayName(updated);
      isEditingName = false;
      nameSaved = true;
      setTimeout(() => {
        nameSaved = false;
      }, 2500);
    } catch (error: any) {
      console.error('Failed to update nickname:', error);
      nameError = error?.message || 'Failed to update nickname';
    } finally {
      isSavingName = false;
    }
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }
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
      initial={{ scale: 0.95, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.95, y: 20 }}
      class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); }}
      role="none"
    >
      <!-- Header / Player Identity -->
      <div class="p-6 border-b border-slate-700 bg-slate-800/60">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-center gap-4 min-w-0 flex-1">
            {#if user?.photoURL}
              <img
                src={user.photoURL}
                alt={effectiveName}
                class="w-16 h-16 rounded-2xl border-2 border-emerald-500/40 object-cover shrink-0 shadow-lg"
                referrerpolicy="no-referrer"
              />
            {:else}
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 border-2 border-emerald-500/40 flex items-center justify-center text-xl font-black text-emerald-300 shrink-0 shadow-lg">
                {avatarInitials}
              </div>
            {/if}

            <div class="min-w-0 flex-1">
              {#if isEditingName}
                <form onsubmit={saveNickname} class="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    bind:value={draftName}
                    placeholder={t.nicknamePlaceholder}
                    minlength="2"
                    maxlength="24"
                    disabled={isSavingName}
                    class="bg-slate-950/80 border border-emerald-500/50 rounded-lg px-3 py-1.5 text-base font-bold text-white focus:outline-none focus:border-emerald-400 w-52 max-w-full"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSavingName}
                    class="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Check class="w-3.5 h-3.5" />
                    {t.save}
                  </button>
                  <button
                    type="button"
                    onclick={cancelEditingName}
                    disabled={isSavingName}
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold rounded-lg transition-colors"
                  >
                    <X class="w-3.5 h-3.5" />
                    {t.cancel}
                  </button>
                </form>
                {#if nameError}
                  <p class="text-xs text-red-400 mt-1.5">{nameError}</p>
                {/if}
              {:else}
                <div class="flex items-center gap-2 flex-wrap">
                  <h2 class="text-2xl font-black text-white truncate tracking-tight">
                    {effectiveName}
                  </h2>
                  <button
                    onclick={startEditingName}
                    class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-700/70 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
                    title={t.editNickname}
                  >
                    <Pencil class="w-3 h-3" />
                    <span class="hidden sm:inline">{t.editNickname}</span>
                  </button>
                  {#if nameSaved}
                    <span class="text-xs font-semibold text-emerald-400">{t.nicknameSaved}</span>
                  {/if}
                </div>
              {/if}

              <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400">
                {#if user?.email}
                  <span class="truncate">{user.email}</span>
                {/if}
                {#if memberSince}
                  <span class="inline-flex items-center gap-1 text-slate-500">
                    <Calendar class="w-3.5 h-3.5" />
                    {t.memberSince} {memberSince}
                  </span>
                {/if}
              </div>

              <div class="flex flex-wrap items-center gap-2 mt-2.5">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  🎣 {currentRodName} · {t.tier} {currentRodLevel}
                </span>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold {hasBoat ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}">
                  <Ship class="w-3 h-3" />
                  {hasBoat ? t.boatOwned : t.noBoatYet}
                </span>
              </div>
            </div>
          </div>

          <button
            onclick={onClose}
            aria-label={t.close}
            class="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white shrink-0"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Scrollable Stats Body -->
      <div class="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900/50">
        <!-- Overview Stats Grid -->
        <section>
          <h3 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            {t.overviewStats}
          </h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.totalCatches}</span>
                <Fish class="w-4 h-4 text-emerald-400" />
              </div>
              <p class="text-2xl font-black text-white">{totalFish.toLocaleString()}</p>
            </div>

            <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.totalWeight}</span>
                <Scale class="w-4 h-4 text-cyan-400" />
              </div>
              <p class="text-2xl font-black text-white">{totalWeight.toFixed(2)} <span class="text-sm font-bold text-slate-400">{t.unit}</span></p>
            </div>

            <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.balance}</span>
                <Coins class="w-4 h-4 text-yellow-400" />
              </div>
              <p class="text-2xl font-black text-yellow-400">${totalValue.toLocaleString()}</p>
            </div>

            <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.peakSpeed}</span>
                <Zap class="w-4 h-4 text-amber-400" />
              </div>
              <p class="text-2xl font-black text-white">{maxKPM} <span class="text-sm font-bold text-slate-400">{t.kpm}</span></p>
              <p class="text-[11px] text-slate-500 mt-0.5">~{Math.round(maxKPM / 5)} {t.wpm}</p>
            </div>

            <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.perfectCatches}</span>
                <Sparkles class="w-4 h-4 text-purple-400" />
              </div>
              <p class="text-2xl font-black text-white">{totalPerfectCatches.toLocaleString()}</p>
              <p class="text-[11px] text-slate-500 mt-0.5">{perfectRate}% {t.perfectRate}</p>
            </div>

            <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.achievements}</span>
                <Trophy class="w-4 h-4 text-emerald-400" />
              </div>
              <p class="text-2xl font-black text-white">{unlockedAchievements.length} <span class="text-sm font-bold text-slate-400">/ {ACHIEVEMENTS.length}</span></p>
              <p class="text-[11px] text-emerald-400/80 mt-0.5">{achievementProgress}%</p>
            </div>
          </div>
        </section>

        <!-- Collection & Progression -->
        <section class="bg-slate-800/40 border border-slate-700/70 rounded-xl p-5 space-y-4">
          <h3 class="text-xs font-bold uppercase tracking-widest text-slate-400">
            {t.collectionProgress}
          </h3>

          <!-- Species progress -->
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs font-bold">
              <span class="text-slate-300">{t.speciesDiscovered}</span>
              <span class="text-emerald-400">{discoveredSpeciesCount} / {FISH_COLLECTION.length} ({speciesProgress}%)</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-500 transition-all duration-700" style="width: {speciesProgress}%"></div>
            </div>
          </div>

          <!-- Bosses progress -->
          <div class="space-y-2">
            <div class="flex justify-between text-xs font-bold">
              <span class="text-slate-300 flex items-center gap-1.5">
                <Crown class="w-3.5 h-3.5 text-amber-400" />
                {t.bossesDefeated}
              </span>
              <span class="text-amber-400">{caughtBosses.length} / {bossFishList.length} ({bossProgress}%)</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-amber-500 transition-all duration-700" style="width: {bossProgress}%"></div>
            </div>
            <div class="flex flex-wrap gap-2 pt-1">
              {#each bossFishList as boss}
                {@const defeated = caughtBosses.includes(boss.id)}
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border {defeated ? 'bg-amber-500/15 border-amber-500/40 text-amber-200' : 'bg-slate-900/60 border-slate-800 text-slate-500'}">
                  <span>{defeated ? '👑' : '🔒'}</span>
                  {getTranslatedFishName(boss.id, boss.name)}
                </span>
              {/each}
            </div>
          </div>

          <!-- Achievements progress -->
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs font-bold">
              <span class="text-slate-300">{t.achievements}</span>
              <span class="text-purple-400">{unlockedAchievements.length} / {ACHIEVEMENTS.length} ({achievementProgress}%)</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-purple-500 transition-all duration-700" style="width: {achievementProgress}%"></div>
            </div>
          </div>
        </section>

        <!-- Personal Records -->
        <section>
          <h3 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            {t.personalRecords}
          </h3>
          {#if caughtFishEntries.length === 0}
            <div class="bg-slate-800/40 border border-slate-700/70 rounded-xl p-5 text-center text-sm text-slate-400">
              {t.noRecordsYet}
            </div>
          {:else}
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {#if heaviestRecord}
                <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 flex items-center gap-3">
                  {#if heaviestRecord.fish.image}
                    <img
                      src={heaviestRecord.fish.image}
                      alt={getTranslatedFishName(heaviestRecord.fish.id, heaviestRecord.fish.name)}
                      class="w-12 h-12 object-contain shrink-0 rounded-lg bg-slate-900/70 p-1"
                    />
                  {/if}
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">{t.heaviestCatch}</p>
                    <p class="text-sm font-bold text-white truncate">
                      {getTranslatedFishName(heaviestRecord.fish.id, heaviestRecord.fish.name)}
                    </p>
                    <p class="text-xs font-semibold text-slate-300">
                      {heaviestRecord.stats.maxWeight.toFixed(2)} {t.unit}
                    </p>
                  </div>
                </div>
              {/if}

              {#if fastestRecord}
                <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 flex items-center gap-3">
                  {#if fastestRecord.fish.image}
                    <img
                      src={fastestRecord.fish.image}
                      alt={getTranslatedFishName(fastestRecord.fish.id, fastestRecord.fish.name)}
                      class="w-12 h-12 object-contain shrink-0 rounded-lg bg-slate-900/70 p-1"
                    />
                  {/if}
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold uppercase tracking-wider text-amber-400">{t.fastestCatch}</p>
                    <p class="text-sm font-bold text-white truncate">
                      {getTranslatedFishName(fastestRecord.fish.id, fastestRecord.fish.name)}
                    </p>
                    <p class="text-xs font-semibold text-slate-300">
                      {fastestRecord.stats.maxKPM} {t.kpm}
                    </p>
                  </div>
                </div>
              {/if}

              {#if mostCaughtRecord}
                <div class="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 flex items-center gap-3">
                  {#if mostCaughtRecord.fish.image}
                    <img
                      src={mostCaughtRecord.fish.image}
                      alt={getTranslatedFishName(mostCaughtRecord.fish.id, mostCaughtRecord.fish.name)}
                      class="w-12 h-12 object-contain shrink-0 rounded-lg bg-slate-900/70 p-1"
                    />
                  {/if}
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">{t.mostCaught}</p>
                    <p class="text-sm font-bold text-white truncate">
                      {getTranslatedFishName(mostCaughtRecord.fish.id, mostCaughtRecord.fish.name)}
                    </p>
                    <p class="text-xs font-semibold text-slate-300">
                      {mostCaughtRecord.stats.count}× {t.timesCaught}
                    </p>
                  </div>
                </div>
              {/if}
            </div>
          {/if}
        </section>

        <!-- Battle Record -->
        <section class="bg-slate-800/40 border border-slate-700/70 rounded-xl p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Sword class="w-3.5 h-3.5 text-indigo-400" />
              {t.battleRecord}
            </h3>
            <span class="text-xs font-bold text-indigo-300">
              {t.winRate}: {battleWinRate}% ({totalBattles} {t.totalBattles.toLowerCase()})
            </span>
          </div>

          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="bg-emerald-500/10 border border-emerald-500/20 rounded-xl py-3 px-2">
              <p class="text-xl font-black text-emerald-400">{battleStats.wins}</p>
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.wins}</p>
            </div>
            <div class="bg-slate-700/40 border border-slate-600/40 rounded-xl py-3 px-2">
              <p class="text-xl font-black text-slate-200">{battleStats.draws}</p>
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.draws}</p>
            </div>
            <div class="bg-red-500/10 border border-red-500/20 rounded-xl py-3 px-2">
              <p class="text-xl font-black text-red-400">{battleStats.losses}</p>
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.losses}</p>
            </div>
          </div>
        </section>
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
