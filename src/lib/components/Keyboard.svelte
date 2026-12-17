<script lang="ts">
  import { KEYBOARD_LAYOUT } from '../../constants/gameData';
  let { pressedKey, targetKey }: { pressedKey: string | null; targetKey: string } = $props();
</script>

<div class="flex flex-col gap-2 mt-8 p-4 bg-slate-800/50 rounded-xl">
  {#each KEYBOARD_LAYOUT as row}
    <div class="flex justify-center gap-1">
      {#each row as key}
        <div
          class="flex items-center justify-center rounded-md font-mono text-sm transition-colors
          {key === 'SPACE' ? 'w-64 h-10' : 'w-10 h-10'}
          {(key === 'SPACE' && targetKey === ' ') || key.toLowerCase() === targetKey.toLowerCase() ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300'}
          {(pressedKey === key.toLowerCase() && key.toLowerCase() === targetKey.toLowerCase()) || (pressedKey === ' ' && key === 'SPACE' && targetKey === ' ') ? 'bg-emerald-500' : ''}"
        >
          {key === 'SPACE' ? '' : key}
        </div>
      {/each}
    </div>
  {/each}
</div>
