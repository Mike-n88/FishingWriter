<script lang="ts">
  import Motion from 'motion-svelte';

  import { translations, type Language } from '../../translations';

  let { isOpen, onClose, lang = 'en' }: { isOpen: boolean, onClose: () => void, lang?: Language } = $props();

  const t = $derived(translations[lang]);

  const steps = $derived([
    {
      title: t.guideStep1Title,
      content: t.guideStep1Content,
      icon: "🎣"
    },
    {
      title: t.guideStep2Title,
      content: t.guideStep2Content,
      icon: "⌨️"
    },
    {
      title: t.guideStep3Title,
      content: t.guideStep3Content,
      icon: "🐠"
    },
    {
      title: t.guideStep4Title,
      content: t.guideStep4Content,
      icon: "📈"
    },
    {
      title: t.guideStep5Title,
      content: t.guideStep5Content,
      icon: "🌲"
    }
  ]);

  let currentStep = $state(0);

  function next() {
    if (currentStep < steps.length - 1) {
      currentStep++;
    } else {
      onClose();
    }
  }
</script>

{#if isOpen}
  <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm">
    <Motion 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      class="bg-slate-900 border border-emerald-500/30 rounded-3xl p-8 max-w-lg w-full shadow-2xl shadow-emerald-500/10"
    >
      <div class="flex flex-col items-center text-center gap-6">
        <div class="text-6xl mb-2">{steps[currentStep].icon}</div>
        
        <div class="space-y-2">
          <h2 class="text-2xl font-black text-emerald-400 tracking-tight uppercase">
            {steps[currentStep].title}
          </h2>
          <p class="text-slate-300 leading-relaxed">
            {steps[currentStep].content}
          </p>
        </div>

        <!-- Step Indicators -->
        <div class="flex gap-2">
          {#each steps as _, i}
            <div class="w-2 h-2 rounded-full transition-all duration-300 {i === currentStep ? 'bg-emerald-500 w-6' : 'bg-slate-700'}"></div>
          {/each}
        </div>

        <button 
          onclick={next}
          class="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl transition-all uppercase tracking-widest shadow-lg shadow-emerald-500/20"
        >
          {currentStep === steps.length - 1 ? t.startFishing : t.next}
        </button>
      </div>
    </Motion>
  </div>
{/if}
