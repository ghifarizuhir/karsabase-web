<script lang="ts">
  const faqs = [
    {
      q: "How is karsabase different from cloud note apps?",
      a: "Cloud apps keep your notes on their servers. karsabase stores your documents and visual boards inside a regular folder on your laptop or desktop, so you always have a copy.",
    },
    {
      q: "Do I need an account or an internet connection?",
      a: "You need neither. Install the app, pick a folder, and start working offline. karsabase sends no tracking data.",
    },
    {
      q: "What can I create inside karsabase?",
      a: "Write structured notes with checklists and code snippets, draw simple flowcharts, sketch on open visual boards, and view the same set of items as a table, column board, list, or gallery.",
    },
    {
      q: "What happens if I delete something by mistake?",
      a: "Deleted items go to your computer's Recycle Bin, so you can restore them just like any other file.",
    },
    {
      q: "Can I back up my work with Dropbox or another sync app?",
      a: "Yes. Since everything sits in a regular folder on your computer, any backup or sync tool you already use works with it.",
    },
    {
      q: "Does it share my files with AI tools automatically?",
      a: "It ships with AI agent access turned off. You can enable it in Settings only when you want to connect an assistant, limit it to one folder, and revoke access anytime.",
    },
    {
      q: "Why does Windows show a warning when I install it?",
      a: "This early release is still new and has not been digitally signed yet, and it updates manually instead of automatically. You can review the full source code on GitHub before installing.",
    },
    {
      q: "Is it really free?",
      a: "Yes. karsabase is free and open source under the Apache-2.0 license.",
    },
  ] as const;

  let openIndex = $state<number | null>(0);

  function toggle(i: number) {
    openIndex = openIndex === i ? null : i;
  }
</script>

<section id="faq" class="section faq-section">
  <div class="container faq-layout">
    <div class="faq-header">
      <h2 class="section-title">Common questions</h2>
      <p class="section-subtitle">
        Straight answers about where your files live, AI agent privacy, and what to expect in this early release.
      </p>
    </div>

    <div class="faq-list">
      {#each faqs as item, i}
        <div class={["faq-item", { open: openIndex === i }]}>
          <button
            type="button"
            class="faq-trigger"
            aria-expanded={openIndex === i}
            onclick={() => toggle(i)}
          >
            <span>{item.q}</span>
            <span class="faq-icon" aria-hidden="true">{openIndex === i ? "−" : "+"}</span>
          </button>
          {#if openIndex === i}
            <div class="faq-answer">
              <p>{item.a}</p>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .faq-section {
    border-top: 1px solid var(--border-subtle);
  }

  .faq-layout {
    display: grid;
    grid-template-columns: 0.78fr 1.22fr;
    gap: 56px;
    align-items: start;
  }

  .faq-header {
    position: sticky;
    top: 86px;
  }

  .faq-list {
    border-top: 1px solid var(--border-subtle);
  }

  .faq-item {
    border-bottom: 1px solid var(--border-subtle);
  }

  .faq-trigger {
    width: 100%;
    padding: 20px 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: transparent;
    border: none;
    text-align: left;
    font-size: 15.5px;
    font-weight: 500;
    color: var(--text-primary);
    transition: color var(--dur-fast) var(--ease-out);
  }

  .faq-trigger:hover {
    color: var(--accent-lime-ink);
  }

  .faq-icon {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1px solid var(--border-subtle);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .faq-item.open .faq-icon {
    background: var(--accent-lime-soft);
    border-color: var(--accent-lime-border);
    color: var(--accent-lime-ink);
  }

  .faq-answer {
    padding: 0 36px 20px 4px;
  }

  .faq-answer p {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.65;
    color: var(--text-secondary);
  }

  @media (max-width: 880px) {
    .faq-layout {
      grid-template-columns: 1fr;
      gap: 28px;
    }
    .faq-header {
      position: static;
    }
  }
</style>
