<script lang="ts">
  import { PRODUCT } from "../data/product";
</script>

<section id="agents" class="section dark-band agent-section">
  <div class="container">
    <div class="section-header center">
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        Optional AI agent access
      </div>
      <h2 class="section-title">Let AI agents help on your terms.</h2>
      <p class="section-subtitle">
        AI access stays off by default. When you turn it on in Settings, it only works on your own computer and only inside the folders you approve.
      </p>
    </div>

    <div class="agent-grid">
      <div class="agent-card">
        <div class="card-head">
          <div>
            <h3>Clear permissions per folder</h3>
            <p class="card-desc">Decide whether an AI agent can just read a folder or help you edit notes and boards inside it.</p>
          </div>
          <span class="badge badge-lime">Off by default</span>
        </div>

        <div class="cli-list">
          <div class="cli-row">
            <code>Read only</code>
            <span>Search and read notes for answers or summaries</span>
          </div>
          <div class="cli-row">
            <code>Read &amp; edit</code>
            <span>Create and update notes, lists, and visual boards</span>
          </div>
          <div class="cli-row">
            <code>One-click off</code>
            <span>Remove access for any agent anytime in Settings</span>
          </div>
        </div>

        <div class="audit-note">
          <strong>Local only:</strong> AI agent access stays on your laptop or desktop. Outside websites are blocked from reaching your notes.
        </div>
      </div>

      <div class="agent-card">
        <div class="card-head">
          <div>
            <h3>A full record of changes</h3>
            <p class="card-desc">See what an AI agent read or changed so nothing happens behind your back.</p>
          </div>
          <span class="dark-pill">On your PC</span>
        </div>

        <div class="cli-list">
          <div class="cli-row">
            <code>Approval first</code>
            <span>Every connection asks for your approval before starting</span>
          </div>
          <div class="cli-row">
            <code>Activity log</code>
            <span>Keeps the past 30 days (up to 5,000 entries)</span>
          </div>
          <div class="cli-row">
            <code>Export anytime</code>
            <span>Save a copy of the log if you want to review it later</span>
          </div>
        </div>

        <div class="audit-note">
          <strong>For developers:</strong> Technical setup guides for connecting local tools are available on <a href={PRODUCT.localApiDocUrl} target="_blank" rel="noreferrer" style="color: inherit; text-decoration: underline;">GitHub</a>.
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .agent-section {
    position: relative;
    overflow: hidden;
  }

  .agent-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .agent-card {
    background: var(--band-dark-card);
    border: 1px solid var(--band-dark-border);
    border-radius: var(--radius-panel);
    padding: 26px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--band-dark-text);
  }

  .card-desc {
    margin: 0;
    font-size: 13.5px;
    color: var(--band-dark-secondary);
  }

  .dark-pill {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    padding: 3px 9px;
    border-radius: 999px;
    background: var(--band-dark-surface);
    border: 1px solid var(--band-dark-border);
    color: var(--band-dark-secondary);
    white-space: nowrap;
  }

  .code-block {
    border-radius: var(--radius-md);
    border: 1px solid var(--band-dark-border);
    background: #060806;
    overflow: hidden;
  }

  .code-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    border-bottom: 1px solid var(--band-dark-border-subtle);
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--band-dark-muted);
  }

  .copy-btn {
    background: var(--band-dark-surface);
    border: 1px solid var(--band-dark-border);
    border-radius: 5px;
    padding: 3px 9px;
    font-size: 11.5px;
    color: var(--band-dark-text);
  }

  .copy-btn:hover {
    background: var(--band-dark-hover);
    border-color: rgba(255, 255, 255, 0.4);
  }

  pre {
    margin: 0;
    padding: 14px;
    font-size: 12.5px;
    line-height: 1.55;
    color: #e6ebe7;
    overflow-x: auto;
  }

  .mini-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--band-dark-muted);
    margin-bottom: 8px;
  }

  .tool-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .tool-pill {
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 3px 8px;
    border-radius: 5px;
    background: var(--band-dark-surface);
    border: 1px solid var(--band-dark-border);
    color: #f3f5f3;
  }

  .cli-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .cli-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    padding: 9px 12px;
    border-radius: var(--radius-sm);
    background: var(--band-dark-surface);
    border: 1px solid var(--band-dark-border-subtle);
    font-size: 12.5px;
  }

  .cli-row code {
    color: var(--band-dark-text);
    font-weight: 500;
  }

  .cli-row span {
    color: var(--band-dark-secondary);
  }

  .audit-note {
    font-size: 12.5px;
    line-height: 1.55;
    color: var(--band-dark-secondary);
    padding: 12px;
    border-radius: var(--radius-sm);
    background: #060806;
    border: 1px solid var(--band-dark-border-subtle);
  }

  @media (max-width: 860px) {
    .agent-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
