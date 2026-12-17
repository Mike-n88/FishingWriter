<script lang="ts">
  import { loginWithGoogle, loginWithEmail, registerWithEmail } from '../firebase';
  import Motion from 'motion-svelte';

  let {
    onNicknameSet
  }: {
    onNicknameSet?: (nickname: string) => void;
  } = $props();

  let isLoading = $state(false);
  let isSignUp = $state(false);
  let nickname = $state('');
  let email = $state('');
  let password = $state('');
  let errorMessage = $state('');

  async function handleGoogleLogin() {
    isLoading = true;
    errorMessage = '';
    try {
      await loginWithGoogle();
    } catch (error: any) {
      console.error("Google Login failed:", error);
      errorMessage = error.message || "Google Login failed";
    } finally {
      isLoading = false;
    }
  }

  async function handleEmailAuth(e: Event) {
    e.preventDefault();
    const trimmedNickname = nickname.trim();
    if (!email || !password) {
      errorMessage = "Please fill in all fields";
      return;
    }
    if (isSignUp && (trimmedNickname.length < 2 || trimmedNickname.length > 24)) {
      errorMessage = "Please enter a nickname (2–24 characters)";
      return;
    }
    
    isLoading = true;
    errorMessage = '';
    try {
      if (isSignUp) {
        await registerWithEmail(email, password, trimmedNickname);
        onNicknameSet?.(trimmedNickname);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (error: any) {
      console.error("Email Auth failed:", error);
      errorMessage = error.message || "Authentication failed";
    } finally {
      isLoading = false;
    }
  }
</script>

<div class="fixed inset-0 bg-slate-950 flex items-center justify-center p-4 overflow-y-auto">
  <!-- Background Effects -->
  <div class="absolute inset-0 overflow-hidden pointer-events-none">
    <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full"></div>
    <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full"></div>
  </div>

  <Motion 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    class="max-w-sm w-[92%] bg-slate-900/50 border border-slate-800 p-8 rounded-3xl backdrop-blur-xl shadow-2xl text-center relative z-10 my-8 transition-all duration-500"
  >
    <div class="mb-8">
      <div class="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
        <span class="text-3xl">🎣</span>
      </div>
      <h1 class="text-3xl font-black text-white mb-2 tracking-tight">Fishing Writer</h1>
      <p class="text-slate-400 text-sm leading-relaxed">
        Cast your line, battle legendary fish, and build your collection.
      </p>
    </div>

    <form onsubmit={handleEmailAuth} class="space-y-4 mb-6">
      {#if isSignUp}
        <div class="text-left">
          <label for="nickname" class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Nickname</label>
          <input 
            type="text" 
            id="nickname"
            bind:value={nickname}
            placeholder="CaptainHook"
            minlength="2"
            maxlength="24"
            class="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
            required
          />
        </div>
      {/if}

      <div class="text-left">
        <label for="email" class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
        <input 
          type="email" 
          id="email"
          bind:value={email}
          placeholder="name@example.com"
          class="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
          required
        />
      </div>

      <div class="text-left">
        <label for="password" class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password</label>
        <input 
          type="password" 
          id="password"
          bind:value={password}
          placeholder="••••••••"
          class="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
          required
        />
      </div>

      {#if errorMessage}
        <p class="text-red-400 text-xs font-medium bg-red-400/10 py-2 px-3 rounded-lg border border-red-400/20">
          {errorMessage}
        </p>
      {/if}

      <button 
        type="submit"
        disabled={isLoading}
        class="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/10"
      >
        {#if isLoading}
          <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
        {:else}
          {isSignUp ? 'Create Account' : 'Sign In'}
        {/if}
      </button>
    </form>

    <div class="relative flex items-center gap-4 mb-6">
      <div class="flex-1 h-[1px] bg-slate-800"></div>
      <span class="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Or continue with</span>
      <div class="flex-1 h-[1px] bg-slate-800"></div>
    </div>

    <button 
      onclick={handleGoogleLogin}
      disabled={isLoading}
      class="w-full py-3.5 px-6 bg-slate-950/50 hover:bg-slate-950 border border-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
      </svg>
      <span>Google</span>
    </button>

    <div class="mt-8 pt-6 border-t border-slate-800/50">
      <button 
        onclick={() => { isSignUp = !isSignUp; errorMessage = ''; }}
        class="text-xs text-slate-500 hover:text-emerald-400 transition-colors font-medium"
      >
        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
      </button>
    </div>
  </Motion>
</div>
