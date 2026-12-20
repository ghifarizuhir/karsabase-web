<script lang="ts">
  import { PRODUCT } from "../data/product";

  const items = [
    { title: "Plain Files on Disk", detail: ".md + .kboard.json — zero vendor lock-in" },
    { title: "SQLite FTS5 Index", detail: "Fast, rebuildable local cache (WAL mode)" },
    { title: "Default-Off Local API", detail: "Binds to 127.0.0.1 only, rejects Origin" },
    { title: "Audit Log", detail: "Every agent mutation tracked & exportable" },
    { title: "Strict CSP", detail: "script-src 'self', no unsafe-eval, DOMPurify" },
    { title: "Apache-2.0", detail: "No cloud account required · No telemetry" },
  ] as const;
</script>

<section id="security" class="trust-strip">
  <div class="container">
    <div class="trust-head">
      <span class="badge badge-green">Security &amp; Local-First Guarantees</span>
      <a href={PRODUCT.securityDocUrl} target="_blank" rel="noreferrer" class="trust-link">
        Read SECURITY.md →
      </a>
    </div>

    <div class="trust-grid">
      {#each items as item}
        <div class="trust-item">
          <div class="trust-title">{item.title}</div>
          <div class="trust-detail">{item.detail}</div>
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .trust-strip {
    padding: 56px 0;
    border-top: 1px solid var(--border-subtle);
    border-bottom: 1px solid var(--border-subtle);
    background: var(--bg-sidebar);
  }

  .trust-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 24px;
  }

  .trust-link {
    font-size: 13px;
    color: var(--text-secondary);
    transition: color var(--dur-fast) var(--ease-out);
  }

  .trust-link:hover {
    color: var(--text-primary);
  }

  .trust-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .trust-item {
    padding: 16px 18px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-card);
  }

  .trust-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 3px;
  }

  .trust-detail {
    font-size: 12.5px;
    color: var(--text-secondary);
  }

  @media (max-width: 820px) {
    .trust-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 520px) {
    .trust-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
