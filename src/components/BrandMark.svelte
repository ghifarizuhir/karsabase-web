<script lang="ts">
  interface Props {
    size?: number;
    showWordmark?: boolean;
  }

  let { size = 26, showWordmark = true }: Props = $props();
</script>

<span class="brand-mark">
  <svg
    viewBox="0 0 100 100"
    width={size}
    height={size}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="kb-bg-nav" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0C0C0E" />
        <stop offset="100%" stop-color="#000000" />
      </linearGradient>
      <linearGradient id="kb-rim-nav" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22" />
        <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.06" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.04" />
      </linearGradient>
      <linearGradient id="kb-face-nav" x1="20" y1="18" x2="80" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="55%" stop-color="#E4E4E7" />
        <stop offset="100%" stop-color="#9F9FA8" />
      </linearGradient>
      <linearGradient id="kb-top-nav" x1="0" y1="20" x2="0" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="98" height="98" rx="23" fill="url(#kb-bg-nav)" />
    <rect x="1.5" y="1.5" width="97" height="97" rx="22.5" fill="none" stroke="url(#kb-rim-nav)" stroke-width="1.5" />
    <path
      d="M25.5 22 L35.5 22 C32 40 32 60 35.5 78 L25.5 78 C24.6 78 24 77.4 24 76.5 L24 23.5 C24 22.6 24.6 22 25.5 22 Z"
      fill="url(#kb-face-nav)"
    />
    <path
      d="M46.5 22 L72 22 C74.2 22 76 23.8 76 26 L76 35.8 C76 37.3 75.2 38.6 73.9 39.3 L57 48.3 C55.6 49 55.6 51 57 51.7 L73.9 60.7 C75.2 61.4 76 62.7 76 64.2 L76 74 C76 76.2 74.2 78 72 78 L46.5 78 C45.4 78 44.4 77.2 44.1 76.1 C40.5 59 40.5 41 44.1 23.9 C44.4 22.8 45.4 22 46.5 22 Z"
      fill="url(#kb-face-nav)"
    />
    <path
      d="M25.5 22 L35.5 22 C32 40 32 60 35.5 78 L25.5 78 C24.6 78 24 77.4 24 76.5 L24 23.5 C24 22.6 24.6 22 25.5 22 Z"
      fill="none"
      stroke="url(#kb-top-nav)"
      stroke-width="1"
    />
    <path
      d="M46.5 22 L72 22 C74.2 22 76 23.8 76 26 L76 35.8 C76 37.3 75.2 38.6 73.9 39.3 L57 48.3 C55.6 49 55.6 51 57 51.7 L73.9 60.7 C75.2 61.4 76 62.7 76 64.2 L76 74 C76 76.2 74.2 78 72 78 L46.5 78 C45.4 78 44.4 77.2 44.1 76.1 C40.5 59 40.5 41 44.1 23.9 C44.4 22.8 45.4 22 46.5 22 Z"
      fill="none"
      stroke="url(#kb-top-nav)"
      stroke-width="1"
    />
  </svg>
  {#if showWordmark}
    <span class="wordmark">karsabase</span>
  {/if}
</span>

<style>
  .brand-mark {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .wordmark {
    font-size: 16px;
    font-weight: 600;
    letter-spacing: -0.025em;
    color: var(--text-primary);
  }
</style>
