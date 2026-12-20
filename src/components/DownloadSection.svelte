<script lang="ts">
  import { PRODUCT } from "../data/product";
</script>

<section id="download" class="section">
  <div class="container">
    <div class="download-box">
      <div class="dl-left">
        <span class="badge badge-lime">Free and open source</span>
        <h2>Download karsabase for Windows</h2>
        <p>
          Install the standalone app on Windows 10 or 11. It takes under 5 MB and keeps your files right on your computer.
        </p>

        <div class="dl-actions">
          <a href={PRODUCT.releasesUrl} target="_blank" rel="noreferrer" class="btn btn-primary btn-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            Download for Windows
          </a>
          <a href={PRODUCT.changelogUrl} target="_blank" rel="noreferrer" class="btn btn-secondary btn-lg">
            See what's new
          </a>
        </div>

        <div class="dl-meta">
          <span>Windows 10/11 (64-bit)</span>
          <span>·</span>
          <span>4.7 MB</span>
          <span>·</span>
          <span>Free &amp; open source</span>
        </div>
      </div>

      <div class="dl-right">
        <div class="summary-card">
          <div class="summary-title">Good to know before you install</div>
          <ul class="summary-list">
            <li>Works offline right after setup</li>
            <li>No account or sign-up needed</li>
            <li>AI agent access stays off until you enable it</li>
          </ul>
        </div>

        <div class="disclosure">
          <strong>Heads up for early users:</strong> This early release is not yet digitally signed and does not auto-update. Windows may show an "unrecognized app" prompt the first time you open it.
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .download-box {
    position: relative;
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 32px;
    padding: 40px;
    border-radius: var(--radius-panel);
    background: var(--bg-card);
    border: 1px solid var(--border-strong);
    border-top: 4px solid var(--accent-lime);
    box-shadow: var(--shadow-card);
  }

  .dl-left {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  h2 {
    margin: 2px 0 0;
    font-family: var(--font-serif);
    font-size: clamp(28px, 3.4vw, 40px);
    font-weight: 500;
    letter-spacing: -0.025em;
    line-height: 1.1;
  }

  p {
    margin: 0;
    font-size: 15px;
    color: var(--text-secondary);
    line-height: 1.6;
  }

  .dl-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 6px;
  }

  .dl-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12.5px;
    color: var(--text-muted);
    margin-top: 4px;
  }

  .dl-right {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 14px;
  }

  .summary-card {
    padding: 16px 18px;
    border-radius: var(--radius-md);
    background: var(--bg-sidebar);
    border: 1px solid var(--border-subtle);
  }

  .summary-title {
    margin-bottom: 10px;
    font-size: 12.5px;
    color: var(--text-primary);
    font-weight: 600;
  }

  .summary-list {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--text-secondary);
  }

  .disclosure {
    padding: 13px 15px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-strong);
    background: var(--bg-frame);
    font-size: 12.5px;
    line-height: 1.55;
    color: var(--text-secondary);
  }

  @media (max-width: 880px) {
    .download-box {
      grid-template-columns: 1fr;
      padding: 26px;
    }
  }
</style>
