<script lang="ts">
  import { PRODUCT } from "../data/product";
</script>

<section id="top" class="hero">
  <div class="hero-copy-col">
    <div class="hero-copy">
      <div class="hero-eyebrow">Free open-source workspace for Windows</div>
      <h1 class="hero-title">
        Work with your AI agent on notes and boards kept safely on your computer.
      </h1>

      <p class="hero-subtitle">
        {PRODUCT.subtitle}
      </p>

      <div class="hero-actions">
        <a href="#download" class="btn btn-primary hero-cta">
          Download for Windows (under 5 MB)
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </a>
        <a href={PRODUCT.githubUrl} target="_blank" rel="noreferrer" class="hero-link">
          View on GitHub ↗
        </a>
      </div>

      <div class="hero-trust">
        <span class="trust-pill">
          <span class="trust-icon" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          Free to use. AI access stays off until you turn it on.
        </span>
      </div>
    </div>
  </div>

  <div class="hero-stage" aria-label="karsabase workspace preview">
    <div class="stage-bg" aria-hidden="true">
      <div class="stage-orb"></div>
      <div class="stage-grid"></div>
    </div>

    <div class="stage-cluster">
      <!-- Floating narrower overlapping trigger card -->
      <div class="glass-shell card-top">
        <div class="glass-card-inner">
          <div class="gc-head">
            <span class="gc-label">YOUR FOLDER</span>
            <span class="gc-live"><span class="live-dot"></span> Auto-updating</span>
          </div>
          <div class="gc-input-row">
            <span class="gc-path">Documents / Team Notes</span>
            <span class="gc-btn">Synced</span>
          </div>
          <div class="gc-tags">
            <span>Notes</span>
            <span>Visual boards</span>
            <span>Safe saves</span>
          </div>
        </div>
      </div>

      <!-- Anchored wider layered card underneath -->
      <div class="glass-shell card-bottom">
        <div class="glass-card-inner bottom-inner">
          <div class="gc-head bottom-head">
            <div>
              <div class="gc-title">Inside your workspace</div>
              <div class="gc-sub">Stored offline on your computer</div>
            </div>
            <span class="gc-pill-outline">AI access: Off</span>
          </div>

          <div class="gc-rows">
            <div class="gc-row">
              <span class="row-dot dot-solid"></span>
              <span class="row-name">Q3 Project Plan</span>
              <span class="row-tag tag-filled">Approved</span>
            </div>
            <div class="gc-row">
              <span class="row-dot dot-hollow"></span>
              <span class="row-name">Team Workflow Board</span>
              <span class="row-tag tag-outline">Board</span>
            </div>
            <div class="gc-row">
              <span class="row-dot dot-solid"></span>
              <span class="row-name">Meeting Notes &amp; Tasks</span>
              <span class="row-tag tag-filled">Synced</span>
            </div>
            <div class="gc-row">
              <span class="row-dot dot-hollow"></span>
              <span class="row-name">Product Launch Checklist</span>
              <span class="row-tag tag-outline">List</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .hero {
    min-height: calc(100vh - 64px);
    max-height: 920px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-bottom: 1px solid var(--border-subtle);
  }

  .hero-copy-col {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 64px 56px 72px 40px;
    border-right: 1px solid var(--border-subtle);
    background: var(--bg-frame);
  }

  .hero-copy {
    width: 100%;
    max-width: 560px;
  }

  .hero-eyebrow {
    margin: 0 0 16px;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.01em;
    color: var(--text-secondary);
  }

  .hero-title {
    margin: 0 0 24px;
    font-family: var(--font-serif);
    font-size: clamp(40px, 4.3vw, 62px);
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.07;
    color: var(--text-primary);
    max-width: 540px;
  }

  .hero-subtitle {
    margin: 0 0 38px;
    max-width: 500px;
    font-size: clamp(18px, 1.45vw, 20px);
    font-weight: 300;
    line-height: 1.625;
    color: var(--text-secondary);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 20px;
    margin-bottom: 26px;
  }

  .hero-cta {
    height: 58px;
    padding: 0 30px;
    font-size: 17px;
    font-weight: 500;
    border-radius: 6px;
  }

  .hero-link {
    font-size: 14.5px;
    font-weight: 500;
    color: var(--text-secondary);
    transition: color var(--dur-fast) var(--ease-out);
  }

  .hero-link:hover {
    color: var(--text-primary);
  }

  .hero-trust {
    display: flex;
    flex-wrap: wrap;
    gap: 22px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .trust-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .trust-icon {
    width: 20px;
    height: 20px;
    border-radius: 999px;
    background: var(--accent-lime-soft);
    border: 1px solid var(--border-subtle);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-primary);
    flex-shrink: 0;
  }

  /* Full-bleed edge-to-edge architectural right stage */
  .hero-stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding: 56px 56px 56px 64px;
    background: var(--bg-sidebar);
    overflow: hidden;
  }

  .stage-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .stage-orb {
    position: absolute;
    inset: -15% -15% auto auto;
    width: 520px;
    height: 520px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(10, 10, 10, 0.065), rgba(10, 10, 10, 0.015) 50%, transparent 74%);
  }

  .stage-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
      linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
    background-size: 36px 36px;
    mask-image: radial-gradient(ellipse at center, black 42%, transparent 94%);
  }

  /* Overlapping Z-layered cluster */
  .stage-cluster {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 540px;
    padding-top: 132px;
  }

  /* Double-bezel translucent glass frame */
  .glass-shell {
    padding: 6px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.45);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.72);
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.09), 0 0 0 1px var(--border-subtle);
  }

  :global([data-theme="dark"]) .glass-shell {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow: 0 30px 64px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.06);
  }

  .glass-card-inner {
    background: var(--bg-canvas);
    border: 1px solid var(--border-subtle);
    border-radius: 11px;
    padding: 18px;
  }

  .card-top {
    position: absolute;
    top: 0;
    left: -24px;
    z-index: 2;
    width: 320px;
  }

  .card-bottom {
    position: relative;
    z-index: 1;
    width: 100%;
    margin-left: 28px;
  }

  .bottom-inner {
    padding: 44px 20px 20px;
  }

  .gc-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 12px;
  }

  .bottom-head {
    margin-bottom: 14px;
  }

  .gc-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  .gc-live {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 10.5px;
    font-weight: 500;
    color: var(--text-primary);
  }

  .live-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--text-primary);
    box-shadow: 0 0 0 3px var(--accent-lime-soft);
  }

  .gc-input-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--bg-frame);
    border: 1px solid var(--border-subtle);
    margin-bottom: 10px;
  }

  .gc-path {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .gc-btn {
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 5px;
    background: var(--text-primary);
    color: var(--bg-frame);
    flex-shrink: 0;
  }

  .gc-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .gc-tags span {
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 2px 7px;
    border-radius: 5px;
    background: var(--bg-surface);
    color: var(--text-secondary);
  }

  .gc-title {
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: -0.015em;
    color: var(--text-primary);
  }

  .gc-sub {
    font-size: 11.5px;
    color: var(--text-muted);
  }

  .gc-pill-outline {
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 500;
    padding: 3px 9px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    color: var(--text-muted);
    background: transparent;
    flex-shrink: 0;
  }

  .gc-rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .gc-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    background: var(--bg-frame);
    border: 1px solid var(--border-subtle);
    font-size: 12.5px;
  }

  .row-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .dot-solid {
    background: var(--text-primary);
  }

  .dot-hollow {
    background: transparent;
    border: 1.5px solid var(--text-muted);
  }

  .row-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
  }

  .row-tag {
    font-size: 11px;
    font-weight: 500;
    padding: 2px 9px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  .tag-filled {
    background: var(--bg-surface);
    color: var(--text-primary);
    border: 1px solid transparent;
  }

  .tag-outline {
    background: transparent;
    color: var(--text-muted);
    border: 1px solid var(--border-subtle);
  }

  @media (max-width: 1060px) {
    .hero {
      min-height: auto;
      max-height: none;
      grid-template-columns: 1fr;
    }
    .hero-copy-col {
      justify-content: flex-start;
      padding: 52px 24px 44px;
      border-right: none;
      border-bottom: 1px solid var(--border-subtle);
    }
    .hero-stage {
      padding: 40px 24px 48px;
      justify-content: center;
    }
    .stage-cluster {
      padding-top: 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .card-top {
      position: static;
      width: 100%;
    }
    .card-bottom {
      margin-left: 0;
    }
    .bottom-inner {
      padding: 18px;
    }
  }
</style>
