<script lang="ts">
  import { PRODUCT } from "../data/product";

  const prompt =
    "Summarize karsabase (a free, open-source Windows app for notes, tasks, and visual boards kept in a local folder with optional AI agent access) and compare it to Notion and Obsidian for everyday desktop workers.";
  const encoded = encodeURIComponent(prompt);

  const providers = [
    { name: "Ask ChatGPT", href: `https://chatgpt.com/?q=${encoded}` },
    { name: "Ask Claude", href: `https://claude.ai/new?q=${encoded}` },
    { name: "Ask Gemini", href: `https://gemini.google.com/app?q=${encoded}` },
    { name: "Ask Perplexity", href: `https://www.perplexity.ai/search?q=${encoded}` },
    { name: "Ask Grok", href: `https://grok.com/?q=${encoded}` },
  ];

  let copied = $state(false);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }
</script>

<section class="dark-band ask-band">
  <div class="container ask-grid">
    <div class="ask-copy">
      <h2 class="section-title">Compare it with your current setup</h2>
      <p class="section-subtitle">
        Open a pre-filled prompt in your preferred AI to see how karsabase stacks up against your current note and task apps.
      </p>
    </div>

    <div class="ask-bento">
      <div class="provider-grid">
        {#each providers as p}
          <a href={p.href} target="_blank" rel="noreferrer" class="ask-tile">
            <span>{p.name}</span>
            <span class="tile-arrow" aria-hidden="true">↗</span>
          </a>
        {/each}
        <button type="button" class="ask-tile copy-tile" onclick={copyPrompt}>
          <span>{copied ? "Prompt copied!" : "Copy prompt"}</span>
          <span class="tile-arrow" aria-hidden="true">{copied ? "✓" : "⎘"}</span>
        </button>
      </div>

      <a href={PRODUCT.issuesUrl} target="_blank" rel="noreferrer" class="human-row">
        <span>Prefer talking to a human? Open a discussion or issue on GitHub</span>
        <span class="tile-arrow" aria-hidden="true">→</span>
      </a>
    </div>
  </div>
</section>

<style>
  .ask-band {
    padding: 80px 0;
  }

  .ask-grid {
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    gap: 44px;
    align-items: center;
  }

  .ask-bento {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .provider-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .ask-tile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 16px;
    border-radius: 10px;
    background: var(--band-dark-card);
    border: 1px solid var(--band-dark-border);
    color: var(--band-dark-text);
    font-size: 13.5px;
    font-weight: 500;
    transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
  }

  .ask-tile:hover {
    background: var(--band-dark-hover);
    border-color: rgba(255, 255, 255, 0.42);
  }

  .copy-tile {
    border-style: dashed;
    color: #ffffff;
  }

  .tile-arrow {
    color: var(--band-dark-muted);
    font-size: 14px;
  }

  .ask-tile:hover .tile-arrow,
  .human-row:hover .tile-arrow {
    color: #ffffff;
  }

  .human-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 15px 18px;
    border-radius: 10px;
    background: var(--band-dark-surface);
    border: 1px solid var(--band-dark-border);
    color: var(--band-dark-secondary);
    font-size: 13.5px;
    transition: border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
  }

  .human-row:hover {
    color: var(--band-dark-text);
    border-color: rgba(255, 255, 255, 0.42);
  }

  @media (max-width: 900px) {
    .ask-grid {
      grid-template-columns: 1fr;
      gap: 28px;
    }
    .provider-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 480px) {
    .provider-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
