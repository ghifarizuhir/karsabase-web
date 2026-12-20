<script lang="ts">
  const badges = [
    "Free and open source",
    "Works offline",
    "No account needed",
    "No usage tracking",
    "Instant search",
    "Recycle Bin recovery",
    "AI access off by default",
  ];
</script>

<section class="dark-band marquee-band" aria-label="Built for everyday desktop work">
  <div class="container marquee-head">
    <span class="marquee-label">BUILT FOR EVERYDAY DESKTOP WORK</span>
  </div>
  <div class="marquee-viewport">
    <div class="marquee-track">
      {#each [...badges, ...badges] as item}
        <div class="marquee-item">
          <span class="item-dot"></span>
          <span>{item}</span>
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .marquee-band {
    padding: 30px 0;
    overflow: hidden;
  }

  .marquee-head {
    text-align: center;
    margin-bottom: 18px;
  }

  .marquee-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: var(--band-dark-muted);
  }

  .marquee-viewport {
    position: relative;
    overflow: hidden;
    mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  }

  .marquee-track {
    display: flex;
    gap: 12px;
    width: max-content;
    animation: scroll-left 32s linear infinite;
  }

  .marquee-viewport:hover .marquee-track {
    animation-play-state: paused;
  }

  .marquee-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 16px;
    border-radius: 999px;
    background: var(--band-dark-card);
    border: 1px solid var(--band-dark-border);
    color: var(--band-dark-text);
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
  }

  .item-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ffffff;
  }

  @keyframes scroll-left {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-50%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .marquee-track {
      animation: none;
      flex-wrap: wrap;
      justify-content: center;
      width: 100%;
    }
  }
</style>
