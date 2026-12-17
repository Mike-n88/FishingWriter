<script lang="ts">
  import { translations, type Language } from '../../translations';

  let { 
    totalValue, 
    totalFish, 
    totalWeight, 
    locationName, 
    onBack,
    showBack = true,
    level,
    setLevel,
    onOpenSpecies,
    onOpenShop,
    onOpenInventory,
    onOpenBoat,
    isForest,
    user,
    displayName = '',
    onOpenProfile,
    onLogout,
    lang,
    onToggleLanguage,
    onOpenAchievements,
    onOpenBattle,
    hasNewAchievements = false
  }: { 
    totalValue: number; 
    totalFish: number; 
    totalWeight: number; 
    locationName: string; 
    onBack: () => void;
    showBack?: boolean;
    level: number;
    setLevel: (level: number) => void;
    onOpenSpecies: () => void;
    onOpenShop: () => void;
    onOpenInventory: () => void;
    onOpenBoat: () => void;
    onOpenAchievements: () => void;
    onOpenBattle: () => void;
    onOpenProfile: () => void;
    hasNewAchievements?: boolean;
    isForest?: boolean;
    user: any;
    displayName?: string;
    onLogout: () => void;
    lang: Language;
    onToggleLanguage: () => void;
  } = $props();

  let showDifficulty = $state(false);
  const t = $derived(translations[lang]);
  const effectiveName = $derived(displayName || user?.displayName || user?.email?.split('@')[0] || t.angler);
  const avatarInitials = $derived(
    effectiveName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part[0]?.toUpperCase() || '')
      .join('') || '🎣'
  );
</script>

<div class="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-slate-800/90 backdrop-blur-md border-t border-slate-700 text-white shadow-xl">
  <div class="flex items-center gap-4">
    <!-- User Profile & Logout -->
    <div class="flex items-center gap-2 pr-4 border-r border-slate-700">
      <button
        onclick={onOpenProfile}
        class="flex items-center gap-2.5 px-2 py-1 hover:bg-slate-700/70 rounded-xl transition-all border border-transparent hover:border-slate-600 text-left group cursor-pointer"
        title={t.profile}
      >
        {#if user?.photoURL}
          <img 
            src={user.photoURL} 
            alt={effectiveName} 
            class="w-8 h-8 rounded-full border border-slate-600 group-hover:border-emerald-400 transition-colors object-cover"
            referrerpolicy="no-referrer"
          />
        {:else}
          <div class="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 group-hover:border-emerald-400 flex items-center justify-center text-xs font-black text-emerald-300 transition-colors">
            {avatarInitials}
          </div>
        {/if}
        <div class="hidden md:block">
          <p class="text-[10px] font-bold text-slate-400 group-hover:text-emerald-400 uppercase tracking-tighter leading-none mb-1 transition-colors">{t.profile}</p>
          <p class="text-xs font-bold truncate max-w-[110px] text-white">{effectiveName}</p>
        </div>
      </button>
      <button 
        onclick={onLogout}
        class="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-all text-slate-400"
        title="Logout"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </button>

      <!-- Language Toggle -->
      <button 
        onclick={onToggleLanguage}
        class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-700 rounded-lg transition-all border border-transparent hover:border-slate-600 group"
        title="Switch Language"
      >
        <span class="text-lg group-hover:scale-110 transition-transform">
          {lang === 'en' ? '🇺🇸' : '🇳🇱'}
        </span>
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {lang === 'en' ? 'ENG' : 'NL'}
        </span>
      </button>
    </div>

    <div class="text-sm font-bold text-slate-400 uppercase tracking-widest">{locationName}</div>
    
    <div class="relative">
      <button 
        onclick={() => showDifficulty = !showDifficulty}
        class="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-bold transition-colors"
      >
        {t.difficulty}: {level}
      </button>
      
      {#if showDifficulty}
        <div class="absolute bottom-full left-0 mb-2 p-4 bg-slate-800 border border-slate-700 rounded-lg shadow-xl flex flex-col gap-3 w-72">
          <div class="text-xs leading-relaxed text-slate-300">
            <p class="font-bold text-sm text-white mb-2">{t.difficultyInfo.title.replace('{level}', level.toString())}</p>
            <ul class="list-disc pl-4 space-y-2">
              <li>{t.difficultyInfo.kpm}</li>
              <li>
                {t.difficultyInfo.bonus
                  .replace('{bonus}', (level * 2).toString())
                  .replace('{target}', isForest ? t.difficultyInfo.resources : t.difficultyInfo.fish)}
              </li>
              <li>
                {t.difficultyInfo.time.replace('{action}', isForest ? t.difficultyInfo.chopping : t.difficultyInfo.catch)}
              </li>
            </ul>
          </div>
          <div class="flex items-center gap-3 border-t border-slate-700 pt-3">
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={level} 
              oninput={(e) => setLevel(parseInt((e.target as HTMLInputElement).value))}
              class="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <span class="text-sm font-bold w-4 text-center">{level}</span>
          </div>
        </div>
      {/if}
    </div>

    <button 
      onclick={onOpenSpecies}
      class="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
    >
      <span>🐟</span> {t.fish_label}
    </button>

    <button 
      onclick={onOpenShop}
      class="px-4 py-2 bg-yellow-700 hover:bg-yellow-600 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
    >
      <span>🛒</span> {t.shop}
    </button>

    <button 
      onclick={onOpenBattle}
      class="px-4 py-2 bg-indigo-700 hover:bg-indigo-600 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
    >
      <span>⚔️</span> {t.battle}
    </button>

    <button 
      onclick={onOpenInventory}
      class="px-4 py-2 bg-amber-700 hover:bg-amber-600 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
    >
      <span>🎒</span> {t.inventory}
    </button>

    <button 
      onclick={onOpenBoat}
      class="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
    >
      <span>⛵</span> {t.boatWorkshop}
    </button>

    <button 
      onclick={onOpenAchievements}
      class="px-4 py-2 bg-purple-700 hover:bg-purple-600 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 relative"
    >
      <span>🏆</span> {t.achievements}
      {#if hasNewAchievements}
        <span class="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-slate-800 rounded-full animate-ping"></span>
        <span class="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-slate-800 rounded-full"></span>
      {/if}
    </button>
  </div>
  
  <div class="flex items-center gap-8">
    <div class="flex gap-8">
      <div class="flex flex-col items-end">
        <span class="text-xs text-slate-400 uppercase">{isForest ? t.difficultyInfo.resources : t.fish_label}</span>
        <span class="text-lg font-bold">{totalFish}</span>
      </div>
      <div class="flex flex-col items-end">
        <span class="text-xs text-slate-400 uppercase">{t.weight}</span>
        <span class="text-lg font-bold">{totalWeight.toFixed(2)}{t.unit}</span>
      </div>
      <div class="flex flex-col items-end">
        <span class="text-xs text-slate-400 uppercase">{t.value}</span>
        <span class="text-lg font-bold text-yellow-400">${totalValue}</span>
      </div>
    </div>

    {#if showBack}
      <button 
        onclick={onBack}
        class="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-bold transition-colors whitespace-nowrap"
      >
        {t.mainMenu}
      </button>
    {:else}
      <div class="w-[100px]"></div> <!-- Spacer to maintain alignment -->
    {/if}
  </div>
</div>
