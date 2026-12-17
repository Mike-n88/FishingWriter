<script lang="ts">
  import { createTypingEngine } from '../engine/TypingEngine.svelte.ts';
  import Keyboard from './Keyboard.svelte';

  import { playCatchSound, playLoseSound } from '../../utils/audio';

  import { translations, type Language } from '../../translations';

  type TypingEngine = ReturnType<typeof createTypingEngine>;

  let {
    engine,
    background,
    fishName,
    fishImage,
    fishWeight,
    fishValue,
    valueBreakdown,
    labelWater,
    statWeight,
    statValue,
    statKPM,
    statAccuracy,
    isBoss,
    minAccuracy,
    isForest,
    fishDescription,
    onCatch,
    onReset,
    onBack,
    lang = 'en'
  }: {
    engine: TypingEngine;
    background: string;
    fishName: string;
    fishImage: string;
    fishWeight: string;
    fishValue: number;
    valueBreakdown?: { base: number; random: number; difficulty: number };
    fishDescription: string;
    labelWater: string;
    statWeight: boolean;
    statValue: boolean;
    statKPM: boolean;
    statAccuracy: boolean;
    isBoss?: boolean;
    minAccuracy?: number;
    isForest?: boolean;
    onCatch: (weight: number, value: number, kpm: number, accuracy: number) => void;
    onReset: () => void;
    onBack: () => void;
    lang?: Language;
  } = $props();

  const t = $derived(translations[lang]);

  let pressedKey: string | null = $state(null);
  let catchProcessed = $state(false);
  let soundPlayed = $state(false);

  // Keydown listener
  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onBack();
      return;
    }
    if (engine.isFinished) {
      if (e.key === ' ') {
        engine.reset();
        onReset();
        soundPlayed = false;
      }
      return;
    }
    if (e.key.length === 1) {
      if (e.key === ' ') e.preventDefault();
      pressedKey = e.key.toLowerCase();
      engine.handleKeyPress(e.key);
      
      // Reset pressed key after a short delay
      setTimeout(() => {
        if (pressedKey === e.key.toLowerCase()) pressedKey = null;
      }, 150);
    }
  }

  $effect(() => {
    if (engine.isFinished && !soundPlayed) {
      soundPlayed = true;
      if (engine.isFailed) {
        playLoseSound();
      } else {
        playCatchSound();
      }
    }

    if (engine.isFinished && !engine.isFailed && !catchProcessed) {
      catchProcessed = true;
      onCatch(parseFloat(fishWeight), fishValue, engine.kpm, engine.accuracy);
    }
    if (!engine.isFinished) {
      catchProcessed = false;
      soundPlayed = false;
    }
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<div id="typing-overlay-container" class="relative w-full h-screen overflow-hidden bg-slate-900 text-white flex flex-col items-center justify-center">
  <!-- Background -->
  <div id="background-layer" class="absolute inset-0 z-0 opacity-30 bg-cover bg-center" style="background-image: url({background})"></div>

  <!-- Main Content -->
  <div id="main-content-wrapper" class="relative z-10 flex flex-col items-center gap-4 p-5 bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700 shadow-2xl max-w-2xl w-[92%] max-h-[90vh] overflow-y-auto transition-all duration-500">
    
    <!-- Header -->
    <div id="header-container" class="flex justify-between w-full text-sm font-bold text-slate-400 uppercase tracking-widest">
      <div class="flex items-center gap-2">
        <span>{labelWater}</span>
        {#if isBoss}
          <span class="px-2 py-0.5 bg-red-500 text-white text-[10px] rounded animate-pulse">BOSS</span>
        {/if}
      </div>
      {#if !engine.isFinished}
        <span class="text-2xl text-white font-mono">{Math.ceil(engine.timeLeft)}s</span>
      {/if}
    </div>

    <!-- Main Image -->
    <div id="image-description-container" class="flex items-center gap-4 w-full">
      <div class="p-3 bg-slate-900/50 rounded-2xl border border-slate-700">
        <img 
          src={fishImage} 
          alt={fishName} 
          class="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-lg transition-all duration-300" 
          style="filter: {engine.isFinished && !engine.isFailed ? `blur(0px)` : `brightness(0) blur(${(1 - engine.progress) * 20}px)`}"
        />
      </div>
      
      <div class="flex flex-col gap-2">
        {#if engine.isFinished && !engine.isFailed}
          {#if engine.mistakes === 0 && engine.typedChars > 0}
            <div class="px-3 py-1 bg-yellow-500 text-slate-900 font-bold rounded-full text-sm w-fit">
              {isForest ? t.perfectlyChopped : t.perfectCatch}
            </div>
          {/if}
          <h2 class="text-3xl font-bold text-white">{fishName}</h2>
          <p class="text-slate-300 text-sm max-w-xs">{fishDescription}</p>
        {/if}
        {#if engine.isFailed}
          <h2 class="text-3xl font-bold text-slate-500">
            {#if isBoss && engine.accuracy < (minAccuracy || 0) * 100 && engine.timeLeft > 0}
              {t.accuracyTooLow}
            {:else}
              {isForest ? t.lostWoodcutting : t.lost}
            {/if}
          </h2>
          <p class="text-slate-400 text-sm italic">
            {#if isBoss && engine.accuracy < (minAccuracy || 0) * 100 && engine.timeLeft > 0}
              {t.bossAccuracyRequired.replace('{percent}', ((minAccuracy || 0) * 100).toString()).replace('{accuracy}', t.accuracy)}
            {:else}
              {isForest ? t.lostWoodcuttingDesc : t.lostDesc}
            {/if}
          </p>
        {/if}
        {#if !engine.isFinished && isBoss && minAccuracy}
          <div class="text-[10px] text-red-400 font-bold uppercase tracking-widest">
            {t.accuracyRequired.replace('{accuracy}', t.accuracy).replace('{percent}', (minAccuracy * 100).toString())}
          </div>
        {/if}
      </div>
    </div>

    <!-- Progress Bar -->
    <div id="progress-bar-container" class="w-full max-w-md h-12 flex items-end gap-[1px] bg-slate-700 rounded-lg overflow-visible p-1">
      {#each engine.kpmHistory as kpm, i}
        {@const height = Math.min(100, (kpm / 400) * 100)}
        {@const colorClass = kpm < 100 ? 'bg-red-500' : kpm < 200 ? 'bg-orange-500' : kpm < 300 ? 'bg-yellow-500' : 'bg-emerald-500'}
        <div 
          class="flex-1 {colorClass} hover:opacity-80 transition-all duration-300 relative group cursor-help" 
          style="height: {height}%"
        >
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-[10px] font-mono rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-20 border border-slate-700 shadow-xl transition-opacity">
            {((i + 1) * engine.recordingInterval / 1000).toFixed(1)}s: {kpm} KPM
          </div>
        </div>
      {/each}
      {#if engine.kpmHistory.length === 0}
        <div class="h-full bg-emerald-500 transition-all duration-300" style="width: {engine.progress * 100}%"></div>
      {/if}
    </div>

    <!-- Catch Progress Bar -->
    {#if !engine.isFinished}
      <div id="catch-progress-container" class="w-full max-w-md space-y-1 mb-2">
        <div class="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <span>{t.progress}</span>
          <span>{Math.round(engine.progress * 100)}%</span>
        </div>
        <div class="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700 p-0.5">
          <div 
            class="h-full bg-emerald-500 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
            style="width: {engine.progress * 100}%"
          ></div>
        </div>
      </div>
    {/if}

    <!-- Typing Area -->
    {#if !engine.isFinished}
      <div id="typing-area-wrapper" class="w-full flex flex-col items-center min-h-[120px] justify-center gap-2">
        <div id="typing-area" class="text-2xl md:text-3xl font-mono text-center leading-relaxed flex flex-wrap justify-center gap-x-4 gap-y-1 max-h-[5.5rem] md:max-h-[6.5rem] overflow-hidden relative transition-all duration-300">
          {#each engine.currentSequence.slice(engine.sequenceIndex, engine.sequenceIndex + 15) as word, i}
            {@const wIdx = engine.sequenceIndex + i}
            <span class="inline-block whitespace-nowrap">
              {#each word.split('') as char, cIdx}
                <span 
                  class:text-emerald-400={wIdx === engine.sequenceIndex && cIdx < engine.charIndex} 
                  class:text-white={!(wIdx === engine.sequenceIndex && cIdx < engine.charIndex)} 
                  class:underline={wIdx === engine.sequenceIndex && cIdx === engine.charIndex} 
                  class:decoration-emerald-500={wIdx === engine.sequenceIndex && cIdx === engine.charIndex} 
                  class:decoration-4={wIdx === engine.sequenceIndex && cIdx === engine.charIndex} 
                  class:underline-offset-4={wIdx === engine.sequenceIndex && cIdx === engine.charIndex}>
                  {char}
                </span>
              {/each}
              {#if wIdx < engine.currentSequence.length - 1}
                <span 
                  class:text-white={true} 
                  class:underline={wIdx === engine.sequenceIndex && engine.charIndex === word.length} 
                  class:decoration-emerald-500={wIdx === engine.sequenceIndex && engine.charIndex === word.length} 
                  class:decoration-4={wIdx === engine.sequenceIndex && engine.charIndex === word.length} 
                  class:underline-offset-4={wIdx === engine.sequenceIndex && engine.charIndex === word.length}>
                  &nbsp;
                </span>
              {/if}
            </span>
          {/each}
        </div>
        
        {#if engine.sequenceIndex + 15 < engine.currentSequence.length}
          <div class="text-white/50 font-black animate-pulse text-xl tracking-[0.3em] mt-2">.....</div>
        {/if}
      </div>
    {:else}
      {#if engine.isFailed}
        <div class="text-2xl font-bold text-red-500">
          {isForest ? t.lostWoodcutting : t.lost}
        </div>
      {:else}
        <div class="text-2xl font-bold text-emerald-400">
          {isForest ? t.obtained : t.caught}: {fishName}
        </div>
      {/if}
      <div class="flex gap-4">
        <button onclick={() => { engine.reset(); onReset(); }} class="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl transition-colors">
          {isForest ? t.chopAgain : t.fishAgain} (Space)
        </button>
        <button onclick={onBack} class="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition-colors">
          {t.back}
        </button>
      </div>
    {/if}

    <!-- Stats -->
    <div id="stats-container" class="grid grid-cols-4 gap-3 w-full mt-2">
      {#if statWeight && engine.isFinished}
        <div class="flex flex-col items-center bg-slate-900/50 p-2 rounded-xl">
          <span class="text-[10px] text-slate-400 uppercase">{t.weight}</span>
          <span class="text-base font-bold">{fishWeight}{t.unit}</span>
        </div>
      {/if}
      {#if statValue && engine.isFinished}
        <div class="flex flex-col items-center bg-slate-900/50 p-2 rounded-xl relative group cursor-help">
          <span class="text-[10px] text-slate-400 uppercase">{t.value}</span>
          <span class="text-base font-bold text-yellow-400">${fishValue}</span>

          <!-- Tooltip -->
          {#if valueBreakdown}
            <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-slate-950 border border-slate-700 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 text-[10px] leading-relaxed text-slate-300">
              <p class="font-bold text-white mb-1">{t.valueBreakdown}</p>
              <div class="space-y-1 font-mono">
                <div class="flex justify-between">
                  <span>{t.base}:</span>
                  <span class="text-white">${valueBreakdown.base}</span>
                </div>
                <div class="flex justify-between">
                  <span>{t.sizeQuality}:</span>
                  <span class="text-emerald-400">x{valueBreakdown.random.toFixed(2)}</span>
                </div>
                <div class="flex justify-between">
                  <span>{t.difficulty}:</span>
                  <span class="text-yellow-400">x{valueBreakdown.difficulty.toFixed(2)}</span>
                </div>
                <div class="border-t border-slate-700 pt-1 mt-1 flex justify-between font-bold">
                  <span>{t.total}:</span>
                  <span class="text-white">${fishValue}</span>
                </div>
              </div>
            </div>
          {/if}
        </div>
      {/if}
      {#if statKPM && engine.isFinished}
        <div class="flex flex-col items-center bg-slate-900/50 p-2 rounded-xl">
          <span class="text-[10px] text-slate-400 uppercase">{t.kpm}</span>
          <span class="text-base font-bold text-blue-400">{engine.kpm}</span>
        </div>
      {/if}
      {#if statAccuracy && engine.isFinished}
        <div class="flex flex-col items-center bg-slate-900/50 p-2 rounded-xl">
          <span class="text-[10px] text-slate-400 uppercase">{t.accuracy}</span>
          <span class="text-base font-bold text-purple-400">{engine.accuracy}%</span>
        </div>
      {/if}
    </div>
  </div>

  <!-- Keyboard -->
  {#if !engine.isFinished}
    <div id="keyboard-container" class="mt-8 scale-90">
      <Keyboard pressedKey={pressedKey} targetKey={engine.nextChar.toLowerCase()} />
    </div>
  {/if}
</div>
