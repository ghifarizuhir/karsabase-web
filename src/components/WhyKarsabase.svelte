<section id="why" class="section why-section">
  <div class="container">
    <div class="section-header">
      <h2 class="section-title">Your work stays yours even if you close the app.</h2>
      <p class="section-subtitle">
        Because everything lives as ordinary files in your own folder, you can back it up with the tools you already trust or open your documents anywhere else.
      </p>
    </div>

    <div class="compare-grid">
      <article class="compare-card">
        <div class="compare-visual">
          <div class="cmp-row good">
            <span class="cmp-mark">✓</span>
            <span class="cmp-text">Documents saved as ordinary readable files</span>
            <span class="cmp-pill lime">Yours</span>
          </div>
          <div class="cmp-row good">
            <span class="cmp-mark">✓</span>
            <span class="cmp-text">Works with USB drives, Dropbox, or copy-paste</span>
            <span class="cmp-pill lime">Easy backup</span>
          </div>
          <div class="cmp-row muted-row">
            <span class="cmp-mark dim">×</span>
            <span class="cmp-text">Locked inside a cloud company's servers</span>
            <span class="cmp-pill">Avoided</span>
          </div>
        </div>
        <div class="compare-copy">
          <h3>Easy to back up and share</h3>
          <p>
            Copy your folder to a USB drive, Dropbox, or any sync tool you like. Edit a note in another app and karsabase picks up the change automatically.
          </p>
        </div>
      </article>

      <article class="compare-card">
        <div class="compare-visual">
          <div class="cmp-status">
            <span class="status-dot"></span>
            <span>LOCAL SAFETY CHECKS</span>
          </div>
          <div class="cmp-row good">
            <span class="cmp-mark">✓</span>
            <span class="cmp-text">Checks for outside edits before saving</span>
            <span class="cmp-pill lime">Protected</span>
          </div>
          <div class="cmp-row good">
            <span class="cmp-mark">✓</span>
            <span class="cmp-text">Deleted items go to your Recycle Bin</span>
            <span class="cmp-pill lime">Recoverable</span>
          </div>
          <div class="cmp-row muted-row">
            <span class="cmp-mark dim">×</span>
            <span class="cmp-text">Unapproved AI edits to your files</span>
            <span class="cmp-pill">Blocked</span>
          </div>
        </div>
        <div class="compare-copy">
          <h3>Built-in protection for your files</h3>
          <p>
            Before saving, karsabase checks if a file changed somewhere else so edits never get wiped out silently. It stays inside the folder you chose, and anything you delete goes safely to your Recycle Bin.
          </p>
        </div>
      </article>
    </div>
  </div>
</section>

<style>
  .why-section {
    border-top: 1px solid var(--border-subtle);
  }

  .why-section :global(.section-title) {
    font-weight: 400;
  }

  .compare-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .compare-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-panel);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .compare-visual {
    padding: 22px;
    background: var(--bg-sidebar);
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 9px;
    min-height: 176px;
    justify-content: center;
  }

  .cmp-status {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: var(--accent-lime-ink);
    margin-bottom: 2px;
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-lime);
  }

  .cmp-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    background: var(--bg-canvas);
    border: 1px solid var(--border-subtle);
    font-size: 12.5px;
  }

  .muted-row {
    opacity: 0.62;
  }

  .cmp-mark {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--accent-lime-soft);
    color: var(--accent-lime-ink);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .cmp-mark.dim {
    background: var(--bg-surface);
    color: var(--text-muted);
  }

  .cmp-text {
    flex: 1;
    min-width: 0;
  }

  .cmp-text code {
    font-size: 11.5px;
    color: var(--inline-code-color);
  }

  .cmp-pill {
    font-size: 10.5px;
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--bg-surface);
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .cmp-pill.lime {
    background: var(--accent-lime-soft);
    color: var(--accent-lime-ink);
  }

  .compare-copy {
    padding: 24px;
  }

  h3 {
    margin: 0 0 8px;
    font-size: 19px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    font-size: 14.5px;
    color: var(--text-secondary);
    line-height: 1.65;
  }

  @media (max-width: 820px) {
    .compare-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
