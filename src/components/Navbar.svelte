<script lang="ts">
  import BrandMark from "./BrandMark.svelte";
  import { PRODUCT } from "../data/product";

  interface Props {
    theme: "light" | "dark";
    onToggleTheme: () => void;
  }

  let { theme, onToggleTheme }: Props = $props();
  let mobileOpen = $state(false);

  function closeMobile() {
    mobileOpen = false;
  }
</script>

<header class="navbar">
  <div class="nav-inner">
    <a href="#top" class="nav-logo" aria-label="karsabase home">
      <BrandMark size={26} />
    </a>

    <nav class="nav-links" aria-label="Primary navigation">
      <a href="#how-it-works">How it works</a>
      <a href="#showcase">Preview</a>
      <a href="#why">Why karsabase</a>
      <a href="#agents">AI Access</a>
      <a href="#faq">FAQ</a>
    </nav>

    <div class="nav-actions">
      <button
        type="button"
        class="icon-btn"
        onclick={onToggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={theme === "dark" ? "Light mode" : "Dark mode"}
      >
        {#if theme === "dark"}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        {:else}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        {/if}
      </button>

      <a href={PRODUCT.githubUrl} target="_blank" rel="noreferrer" class="github-link">GitHub</a>
      <a href="#download" class="btn btn-primary nav-cta">Download</a>

      <button
        type="button"
        class="icon-btn mobile-toggle"
        onclick={() => (mobileOpen = !mobileOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={mobileOpen}
      >
        {#if mobileOpen}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        {:else}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        {/if}
      </button>
    </div>
  </div>

  {#if mobileOpen}
    <div class="mobile-menu">
      <div class="container mobile-links">
        <a href="#how-it-works" onclick={closeMobile}>How it works</a>
        <a href="#showcase" onclick={closeMobile}>Preview</a>
        <a href="#why" onclick={closeMobile}>Why karsabase</a>
        <a href="#agents" onclick={closeMobile}>AI Access</a>
        <a href="#faq" onclick={closeMobile}>FAQ</a>
        <a href={PRODUCT.githubUrl} target="_blank" rel="noreferrer" onclick={closeMobile}>GitHub</a>
        <a href="#download" class="btn btn-primary" onclick={closeMobile}>Download</a>
      </div>
    </div>
  {/if}
</header>

<style>
  .navbar {
    position: sticky;
    top: 0;
    z-index: 40;
    background: var(--bg-glass);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border-subtle);
  }

  .nav-inner {
    position: relative;
    width: min(1280px, calc(100% - 64px));
    margin-inline: auto;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
  }

  .nav-logo {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .nav-links {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 36px;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-secondary);
    white-space: nowrap;
  }

  .nav-links a,
  .github-link {
    transition: color var(--dur-fast) var(--ease-out);
  }

  .nav-links a:hover,
  .github-link:hover {
    color: var(--text-primary);
  }

  .github-link {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-secondary);
    padding: 0 2px;
  }

  .nav-actions {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .nav-cta {
    height: 36px;
    padding: 0 16px;
    font-size: 13.5px;
    border-radius: 6px;
  }

  .icon-btn {
    width: 34px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    background: transparent;
    border: 1px solid transparent;
    color: var(--text-secondary);
    transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
  }

  .icon-btn:hover {
    background: var(--bg-surface);
    color: var(--text-primary);
    border-color: var(--border-subtle);
  }

  .mobile-toggle {
    display: none;
  }

  .mobile-menu {
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-frame);
    padding: 16px 0 20px;
  }

  .mobile-links {
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-size: 15px;
    color: var(--text-secondary);
  }

  .mobile-links a:hover {
    color: var(--text-primary);
  }

  @media (max-width: 1024px) {
    .nav-links {
      gap: 24px;
    }
  }

  @media (max-width: 900px) {
    .nav-inner {
      width: calc(100% - 32px);
    }
    .nav-links,
    .github-link,
    .nav-cta {
      display: none;
    }
    .mobile-toggle {
      display: inline-flex;
    }
  }
</style>
