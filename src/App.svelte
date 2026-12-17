<script lang="ts">
  import { createTypingEngine } from './lib/engine/TypingEngine.svelte.ts';
  import TypingOverlay from './lib/components/TypingOverlay.svelte';
  import StartScreen from './lib/components/StartScreen.svelte';
  import ScreenUI from './lib/components/ScreenUI.svelte';
  import SpeciesModal from './lib/components/SpeciesModal.svelte';
  import ShopModal from './lib/components/ShopModal.svelte';
  import InventoryModal from './lib/components/InventoryModal.svelte';
  import BoatModal from './lib/components/BoatModal.svelte';
  import BattleModal from './lib/components/BattleModal.svelte';
  import BattleOverlay from './lib/components/BattleOverlay.svelte';
  import AchievementsModal from './lib/components/AchievementsModal.svelte';
  import AchievementToast from './lib/components/AchievementToast.svelte';
  import ProfileModal from './lib/components/ProfileModal.svelte';
  import GuideModal from './lib/components/GuideModal.svelte';
  import LoginScreen from './lib/components/LoginScreen.svelte';
  import ErrorBoundary from './lib/components/ErrorBoundary.svelte';
  import { FISH_COLLECTION, WOODCUTTING_RESOURCES, LOCATIONS, ACHIEVEMENTS } from './constants/gameData';
  import { translations, type Language } from './translations';
  import type { Location, SpeciesStats, RodUpgrade, InventoryItem, Battle, BattleStats } from './types/game';

  import { auth, db, logout, onAuthStateChanged, doc, getDoc, setDoc, handleFirestoreError, OperationType } from './lib/firebase';
  import type { User } from 'firebase/auth';
  import { playStrikeSound, playAchievementSound } from './utils/audio';

  let user = $state<User | null>(null);
  let displayName = $state('');
  let isAuthReady = $state(false);
  let isInitialLoad = $state(true);

  let selectedLocation: Location | null = $state(null);
  let engine: ReturnType<typeof createTypingEngine> | null = $state(null);
  let baseFish: any = $state(null);
  let fishWeight: string = $state('');
  let fishValue: number = $state(0);

  let totalValue = $state(0);
  let totalFish = $state(0);
  let totalWeight = $state(0);
  let level = $state(1);

  let caughtSpeciesStats = $state<Record<string, SpeciesStats>>({});
  let isSpeciesModalOpen = $state(false);
  let isShopModalOpen = $state(false);
  let isInventoryModalOpen = $state(false);
  let isBoatModalOpen = $state(false);
  let isAchievementsModalOpen = $state(false);
  let isProfileModalOpen = $state(false);
  let isBattleModalOpen = $state(false);
  let isBattleActive = $state(false);
  let currentBattle = $state<Battle | null>(null);
  let battleStats = $state<BattleStats>({ wins: 0, losses: 0, draws: 0 });

  function handleOpenAchievements() {
    handleBack();
    isAchievementsModalOpen = true;
    seenAchievements = [...unlockedAchievements];
  }

  function handleStartBattle(battle: Battle) {
    currentBattle = battle;
    isBattleModalOpen = false;
    isBattleActive = true;
  }

  function handleFinishBattle(winnerId: string | null, weight?: number, value?: number) {
    if (user && currentBattle) {
      if (winnerId === user.uid) {
        battleStats.wins += 1;
        
        // Award the battle fish
        const battleFish = FISH_COLLECTION.find(f => f.id === currentBattle!.fishId);
        if (battleFish) {
          const finalWeight = weight || (battleFish.weight * (1 + Math.random() * 0.1));
          const finalValue = value || Math.round(battleFish.value * (1 + Math.random() * 0.1));
          
          totalFish += 1;
          totalWeight += finalWeight;
          totalValue += finalValue;
          
          const currentStats = caughtSpeciesStats[battleFish.id] || { count: 0, maxWeight: 0, maxKPM: 0 };
          caughtSpeciesStats[battleFish.id] = {
            count: currentStats.count + 1,
            maxWeight: Math.max(currentStats.maxWeight, finalWeight),
            maxKPM: Math.max(currentStats.maxKPM, 0)
          };
          caughtSpeciesStats = { ...caughtSpeciesStats };
        }
      } else if (winnerId === null) {
        battleStats.draws += 1;
      } else {
        battleStats.losses += 1;
      }
      battleStats = { ...battleStats };
      checkAchievements();
    }
    isBattleActive = false;
    currentBattle = null;
  }
  let currentRodLevel = $state(1);
  let hasBoat = $state(false);
  let hasSeenGuide = $state(false);
  let inventory = $state<InventoryItem[]>([]);
  let caughtBosses = $state<string[]>([]);
  let unlockedAchievements = $state<string[]>([]);
  let seenAchievements = $state<string[]>([]);
  let achievementQueue = $state<string[]>([]);
  let currentAchievementToast = $state<string | null>(null);
  let maxKPM = $state(0);
  let totalPerfectCatches = $state(0);
  let lang = $state<Language>('en');

  let valueBreakdown = $state({
    base: 0,
    random: 1,
    difficulty: 1
  });

  function resetGameState() {
    totalValue = 0;
    totalFish = 0;
    totalWeight = 0;
    currentRodLevel = 1;
    hasBoat = false;
    hasSeenGuide = false;
    inventory = [];
    caughtSpeciesStats = {};
    caughtBosses = [];
    unlockedAchievements = [];
    battleStats = { wins: 0, losses: 0, draws: 0 };
    maxKPM = 0;
    totalPerfectCatches = 0;
    level = 1;
    selectedLocation = null;
    engine = null;
    baseFish = null;
    isProfileModalOpen = false;
    isInitialLoad = true;
  }

  // Auth and Data Sync
  $effect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        displayName = '';
        resetGameState();
      }
      
      user = u;
      if (u?.displayName) {
        displayName = u.displayName;
      }
      isAuthReady = true;

      if (u) {
        // Load data from Firestore
        const path = `users/${u.uid}`;
        try {
          const userDoc = await getDoc(doc(db, 'users', u.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            totalValue = data.totalValue;
            totalFish = data.totalFish;
            totalWeight = data.totalWeight;
            currentRodLevel = data.currentRodLevel;
            hasBoat = data.hasBoat || false;
            hasSeenGuide = data.hasSeenGuide || false;
            inventory = data.inventory || [];
            caughtSpeciesStats = data.caughtSpeciesStats || {};
            caughtBosses = data.caughtBosses || [];
            unlockedAchievements = data.unlockedAchievements || [];
            seenAchievements = data.seenAchievements || data.unlockedAchievements || [];
            maxKPM = data.maxKPM || 0;
            totalPerfectCatches = data.totalPerfectCatches || 0;
            battleStats = data.battleStats || { wins: 0, losses: 0, draws: 0 };
          } else {
            // Initialize new user data
            // Reset state first to ensure we don't save previous user's data
            resetGameState();
            // We need to set isInitialLoad to false AFTER reset but BEFORE save if we want auto-save to work,
            // but here we call saveGameData manually.
            await saveGameData(u.uid);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, path);
        }
        isInitialLoad = false;
      }
    });

    return unsubscribe;
  });

  async function saveGameData(uid: string) {
    if (!uid) return;
    const path = `users/${uid}`;
    try {
      await setDoc(doc(db, 'users', uid), {
        totalValue,
        totalFish,
        totalWeight,
        currentRodLevel,
        hasBoat,
        hasSeenGuide,
        inventory,
        caughtSpeciesStats,
        caughtBosses,
        unlockedAchievements,
        seenAchievements,
        maxKPM,
        totalPerfectCatches,
        battleStats,
        lastUpdated: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // Auto-save on important changes
  $effect(() => {
    if (user && !isInitialLoad) {
      saveGameData(user.uid);
    }
  });

  function handleGlobalKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      isSpeciesModalOpen = false;
      isShopModalOpen = false;
      isInventoryModalOpen = false;
      isBoatModalOpen = false;
      isAchievementsModalOpen = false;
      isProfileModalOpen = false;
      
      if (!hasSeenGuide && !isInitialLoad) {
        hasSeenGuide = true;
        if (user) saveGameData(user.uid);
      }
    }
  }

  function toggleLanguage() {
    lang = lang === 'en' ? 'nl' : 'en';
  }

  function handleLocationSelect(location: Location) {
    selectedLocation = location;
    startNewGame();
  }

  function startNewGame() {
    if (!selectedLocation) return;
    
    // Check if we should spawn a boss fish
    let randomFishId: string;
    const hasCaughtBoss = caughtBosses.includes(selectedLocation.bossFishId || '');
    
    let canSpawnBoss = false;
    if (selectedLocation.bossFishId && !hasCaughtBoss) {
      // 1. Check if user has rod for the next location
      // Find the next location in the progression
      const progression = ['creek', 'lake', 'beach', 'ocean', 'abyss'];
      const currentIndex = progression.indexOf(selectedLocation.id);
      const nextLocationId = currentIndex !== -1 && currentIndex < progression.length - 1 ? progression[currentIndex + 1] : null;
      const nextLocation = nextLocationId ? LOCATIONS.find(l => l.id === nextLocationId) : null;
      
      const hasNextRod = nextLocation ? currentRodLevel >= nextLocation.minTier : currentRodLevel >= 5; // For Abyss, require max rod
      
      // 2. Check for minimum 20 catches in current location
      const locationCatches = selectedLocation.fishPool.reduce((total, fishId) => {
        return total + (caughtSpeciesStats[fishId]?.count || 0);
      }, 0);
      
      if (hasNextRod && locationCatches >= 20) {
        canSpawnBoss = true;
      }
    }

    if (canSpawnBoss && Math.random() < 0.15) {
      randomFishId = selectedLocation.bossFishId!;
    } else {
      const pool = selectedLocation.fishPool || [];
      if (pool.length > 0) {
        randomFishId = pool[Math.floor(Math.random() * pool.length)];
      } else {
        randomFishId = 'roach'; // Fallback
      }
    }

    const collection = selectedLocation.id === 'forest' ? WOODCUTTING_RESOURCES : FISH_COLLECTION;
    baseFish = collection.find(f => f.id === randomFishId) || collection[0];
    
    const randomFactor = 1 + Math.random() * 0.1; // 0 to 10%
    const difficultyMultiplier = 1 + (level * 0.02); // 2% per level
    
    valueBreakdown = {
      base: baseFish.value,
      random: randomFactor,
      difficulty: difficultyMultiplier
    };

    fishWeight = (baseFish.weight * randomFactor).toFixed(2);
    fishValue = Math.round(baseFish.value * randomFactor * difficultyMultiplier);

    // Initialize the engine with level 1 words and target KPM
    const targetKPM = 80 + (level - 1) * 20;
    const langKey = lang as keyof typeof translations;
    const translation = translations[langKey] || translations.en;
    const woodLevels = translation.woodcuttingLevels || translations.en.woodcuttingLevels;
    const typingLevels = translation.typingLevels || translations.en.typingLevels;
    
    const words = selectedLocation.id === 'forest' 
      ? (woodLevels[selectedLocation.minTier as keyof typeof woodLevels] || woodLevels[1]) 
      : (typingLevels[selectedLocation.minTier as keyof typeof typingLevels] || typingLevels[1]);
    const wordCount = 1 + (baseFish.extraWords || 0) + (selectedLocation.wordCount || 0);
    engine = createTypingEngine(words, targetKPM, wordCount, level, baseFish.difficulty, baseFish.minAccuracy || 0);
    playStrikeSound();
  }

  function handleCatch(weight: number, value: number, kpm: number, accuracy: number) {
    if (selectedLocation?.id === 'forest') {
      // Add to inventory instead of selling automatically
      const existingItem = inventory.find(item => item.id === baseFish.id);
      if (existingItem) {
        existingItem.count += 1;
        // Trigger reactivity for array
        inventory = [...inventory];
      } else {
        inventory = [...inventory, {
          id: baseFish.id,
          name: baseFish.name,
          count: 1,
          value: value, // Use the calculated value (with difficulty bonus)
          image: baseFish.image,
          description: baseFish.description
        }];
      }
    } else {
      totalFish += 1;
      totalWeight += weight;
      totalValue += value;
    }
    
    if (baseFish) {
      if (baseFish.isBoss && !caughtBosses.includes(baseFish.id)) {
        caughtBosses = [...caughtBosses, baseFish.id];
      }

      const currentStats = caughtSpeciesStats[baseFish.id] || { count: 0, maxWeight: 0, maxKPM: 0 };
      caughtSpeciesStats[baseFish.id] = {
        count: currentStats.count + 1,
        maxWeight: Math.max(currentStats.maxWeight, weight),
        maxKPM: Math.max(currentStats.maxKPM, kpm)
      };
      // Trigger reactivity for Record
      caughtSpeciesStats = { ...caughtSpeciesStats };
    }

    // Achievement stats
    if (accuracy === 100) {
      totalPerfectCatches += 1;
    }
    if (kpm > maxKPM) {
      maxKPM = kpm;
    }

    checkAchievements();
  }

  function checkAchievements() {
    const newlyUnlocked: string[] = [];

    ACHIEVEMENTS.forEach(achievement => {
      if (unlockedAchievements.includes(achievement.id)) return;

      let isUnlocked = false;

      switch (achievement.category) {
        case 'CATCHES':
          if (totalFish >= (achievement.threshold || 0)) isUnlocked = true;
          break;
        case 'KPM':
          if (maxKPM >= (achievement.threshold || 0)) isUnlocked = true;
          break;
        case 'PERFECT':
          if (totalPerfectCatches >= (achievement.threshold || 0)) isUnlocked = true;
          break;
        case 'BOSS':
          if (caughtBosses.includes(achievement.bossId || '')) isUnlocked = true;
          break;
        case 'TIER': {
          const tierFish = FISH_COLLECTION.filter(f => f.tier === achievement.tier && !f.isBoss);
          const caughtTierFish = tierFish.every(f => (caughtSpeciesStats[f.id]?.count || 0) > 0);
          if (caughtTierFish) isUnlocked = true;
          break;
        }
        case 'COLLECTION': {
          const allFish = FISH_COLLECTION.filter(f => !f.isBoss);
          const caughtAllFish = allFish.every(f => (caughtSpeciesStats[f.id]?.count || 0) > 0);
          if (caughtAllFish) isUnlocked = true;
          break;
        }
        case 'BATTLE_WINS':
          if (battleStats.wins >= (achievement.threshold || 0)) isUnlocked = true;
          break;
      }

      if (isUnlocked) {
        newlyUnlocked.push(achievement.id);
      }
    });

    if (newlyUnlocked.length > 0) {
      unlockedAchievements = [...unlockedAchievements, ...newlyUnlocked];
      achievementQueue = [...achievementQueue, ...newlyUnlocked];
    }
  }

  $effect(() => {
    if (!currentAchievementToast && achievementQueue.length > 0) {
      currentAchievementToast = achievementQueue[0];
      achievementQueue = achievementQueue.slice(1);
      playAchievementSound();
    }
  });

  function handleAchievementToastComplete() {
    currentAchievementToast = null;
  }

  function handleBuyRod(rod: RodUpgrade) {
    if (totalValue >= rod.cost) {
      totalValue -= rod.cost;
      currentRodLevel = rod.level;
    }
  }

  function handleSellItem(id: string) {
    const itemIndex = inventory.findIndex(item => item.id === id);
    if (itemIndex > -1) {
      const item = inventory[itemIndex];
      totalValue += item.value * item.count;
      inventory = inventory.filter(i => i.id !== id);
    }
  }

  function handleCraft(type: 'plank' | 'rope', amount: number, consumedItems: { id: string, count: number }[]) {
    // Consume items
    consumedItems.forEach(consumed => {
      const item = inventory.find(i => i.id === consumed.id);
      if (item) {
        item.count -= consumed.count;
      }
    });

    // Add crafted item
    const existingItem = inventory.find(item => item.id === type);
    if (existingItem) {
      existingItem.count += amount;
    } else {
      inventory = [...inventory, {
        id: type,
        name: type === 'plank' ? 'Plank' : 'Rope',
        count: amount,
        value: type === 'plank' ? 25 : 40,
        description: type === 'plank' ? 'A sturdy wooden plank.' : 'A strong rope made of vines.',
        image: `/images/${type}.png`
      }];
    }

    // Trigger reactivity
    inventory = [...inventory.filter(i => i.count > 0)];
  }

  function handleBuildBoat() {
    const plankItem = inventory.find(i => i.id === 'plank');
    const ropeItem = inventory.find(i => i.id === 'rope');
    const sapItem = inventory.find(i => i.id === 'tree_sap');
    
    if (
      plankItem && plankItem.count >= 50 && 
      ropeItem && ropeItem.count >= 20 && 
      sapItem && sapItem.count >= 50
    ) {
      plankItem.count -= 50;
      ropeItem.count -= 20;
      sapItem.count -= 50;
      hasBoat = true;
      inventory = [...inventory.filter(i => i.count > 0)];
    }
  }

  function handleBack() {
    selectedLocation = null;
    engine = null;
    baseFish = null;
  }
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

<ErrorBoundary>
  {#if !isAuthReady}
    <div class="fixed inset-0 bg-slate-950 flex items-center justify-center">
      <div class="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
    </div>
  {:else if !user}
    <LoginScreen onNicknameSet={(name) => { displayName = name; }} />
  {:else}
    <ScreenUI 
      {totalValue} 
      {totalFish} 
      {totalWeight} 
      locationName={selectedLocation ? translations[lang].locations[selectedLocation.id as keyof typeof translations.en.locations] : translations[lang].mainMenu} 
      onBack={handleBack} 
      showBack={!!selectedLocation}
      level={level}
      setLevel={(newLevel) => level = newLevel}
      onOpenSpecies={() => { handleBack(); isSpeciesModalOpen = true; }}
      onOpenShop={() => { handleBack(); isShopModalOpen = true; }}
      onOpenInventory={() => { handleBack(); isInventoryModalOpen = true; }}
      onOpenBoat={() => { handleBack(); isBoatModalOpen = true; }}
      onOpenAchievements={handleOpenAchievements}
      onOpenBattle={() => { handleBack(); isBattleModalOpen = true; }}
      onOpenProfile={() => { handleBack(); isProfileModalOpen = true; }}
      hasNewAchievements={unlockedAchievements.length > seenAchievements.length}
      isForest={selectedLocation?.id === 'forest'}
      user={user}
      displayName={displayName || user?.displayName || ''}
      onLogout={logout}
      {lang}
      onToggleLanguage={toggleLanguage}
    />

    <SpeciesModal 
      isOpen={isSpeciesModalOpen} 
      onClose={() => isSpeciesModalOpen = false} 
      {caughtSpeciesStats} 
      {lang}
    />

    <ShopModal 
      isOpen={isShopModalOpen} 
      onClose={() => isShopModalOpen = false} 
      {totalValue}
      {currentRodLevel}
      onBuyRod={handleBuyRod}
      {lang}
    />

    <InventoryModal 
      isOpen={isInventoryModalOpen} 
      onClose={() => isInventoryModalOpen = false} 
      {inventory}
      onSellItem={handleSellItem}
      {lang}
    />

    <BoatModal 
      isOpen={isBoatModalOpen} 
      onClose={() => isBoatModalOpen = false} 
      {inventory}
      {hasBoat}
      onCraft={handleCraft}
      onBuildBoat={handleBuildBoat}
      {lang}
    />

    <AchievementsModal 
      isOpen={isAchievementsModalOpen} 
      onClose={() => isAchievementsModalOpen = false} 
      {unlockedAchievements}
      {lang}
    />

    <ProfileModal
      isOpen={isProfileModalOpen}
      onClose={() => isProfileModalOpen = false}
      {user}
      displayName={displayName || user?.displayName || ''}
      onUpdateDisplayName={(name) => { displayName = name; }}
      {totalValue}
      {totalFish}
      {totalWeight}
      {currentRodLevel}
      {hasBoat}
      {caughtSpeciesStats}
      {caughtBosses}
      {unlockedAchievements}
      {maxKPM}
      {totalPerfectCatches}
      {battleStats}
      {lang}
    />

    {#if isBattleModalOpen}
      <BattleModal 
        {lang}
        displayName={displayName || user?.displayName || user?.email?.split('@')[0] || 'Anonymous'}
        onStart={handleStartBattle}
        onClose={() => isBattleModalOpen = false}
      />
    {/if}

    {#if isBattleActive && currentBattle}
      <BattleOverlay 
        {lang}
        battle={currentBattle}
        onFinish={handleFinishBattle}
      />
    {/if}

    {#if currentAchievementToast}
      {@const achievement = ACHIEVEMENTS.find(a => a.id === currentAchievementToast)}
      {#if achievement}
        <AchievementToast 
          {achievement} 
          {lang} 
          onComplete={handleAchievementToastComplete} 
        />
      {/if}
    {/if}

    <GuideModal 
      isOpen={!hasSeenGuide && !isInitialLoad} 
      onClose={() => {
        hasSeenGuide = true;
        if (user) saveGameData(user.uid);
      }} 
      {lang}
    />

    {#if !selectedLocation || !engine || !baseFish}
      <StartScreen onSelect={handleLocationSelect} {currentRodLevel} {caughtBosses} {hasBoat} {lang} />
    {:else}
      <TypingOverlay
        {engine}
        background={selectedLocation.background}
        fishName={translations[lang].fish[baseFish.id as keyof typeof translations.en.fish]?.name || baseFish.name}
        fishImage={baseFish.image || ''}
        fishWeight={fishWeight}
        fishValue={fishValue}
        {valueBreakdown}
        fishDescription={translations[lang].fish[baseFish.id as keyof typeof translations.en.fish]?.desc || baseFish.description}
        labelWater={translations[lang].locations[selectedLocation.id as keyof typeof translations.en.locations] || selectedLocation.name}
        statWeight={true}
        statValue={true}
        statKPM={true}
        statAccuracy={true}
        isForest={selectedLocation.id === 'forest'}
        isBoss={baseFish.isBoss}
        minAccuracy={baseFish.minAccuracy}
        onCatch={handleCatch}
        onReset={startNewGame}
        onBack={handleBack}
        {lang}
      />
    {/if}
  {/if}
</ErrorBoundary>
