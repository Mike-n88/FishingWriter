<script lang="ts">
  let { children } = $props();
  let error = $state<any>(null);

  function resetError() {
    error = null;
    window.location.reload();
  }

  // Svelte 5 doesn't have a built-in ErrorBoundary yet, 
  // but we can use window error listeners or try-catch in logic.
  // For this app, we'll use a simple state-based boundary.
  
  $effect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error("Caught global error:", event.error);
      error = event.error;
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  });
</script>

{#if error}
  <div class="fixed inset-0 z-[1000] bg-slate-950 flex items-center justify-center p-6">
    <div class="max-w-md w-full bg-slate-900 border border-red-500/30 p-8 rounded-3xl shadow-2xl text-center">
      <div class="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-500/30">
        <span class="text-3xl">⚠️</span>
      </div>
      <h2 class="text-2xl font-bold text-white mb-4">Something went wrong</h2>
      <p class="text-slate-400 mb-8 leading-relaxed">
        An unexpected error occurred. This might be due to a connection issue or a temporary problem with the database.
      </p>
      
      {#if typeof error === 'string' && error.includes('{')}
        <div class="bg-black/40 p-4 rounded-xl mb-8 text-left overflow-auto max-h-40">
          <pre class="text-[10px] text-red-400 font-mono whitespace-pre-wrap">{JSON.stringify(JSON.parse(error), null, 2)}</pre>
        </div>
      {/if}

      <button 
        onclick={resetError}
        class="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
      >
        Reload Application
      </button>
    </div>
  </div>
{:else}
  {@render children()}
{/if}
