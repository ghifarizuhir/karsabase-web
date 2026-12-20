<script lang="ts">
  import { parseMarkdownLite, parseInlineLite } from "../../lib/markdownLite";

  interface Props {
    source: string;
    /** Hide a leading `# Title` when the page already renders the title separately. */
    skipLeadingH1?: boolean;
    onToggleTodo?: (line: number) => void;
  }

  let { source, skipLeadingH1 = false, onToggleTodo }: Props = $props();

  let blocks = $derived.by(() => {
    const parsed = parseMarkdownLite(source);
    if (
      skipLeadingH1 &&
      parsed[0]?.type === "heading" &&
      parsed[0]?.level === 1
    ) {
      return parsed.slice(1);
    }
    return parsed;
  });
</script>

{#snippet inline(text: string)}
  {#each parseInlineLite(text) as tok, i (i)}{#if tok.kind === "code"}<code class="md-code">{tok.text}</code>{:else if tok.kind === "bold"}<strong>{tok.text}</strong>{:else if tok.kind === "italic"}<em>{tok.text}</em>{:else}{tok.text}{/if}{/each}
{/snippet}

<div class="note-body">
  {#each blocks as block (block.line)}
    {#if block.type === "heading"}
      <div class="md-heading md-h{block.level ?? 2}">{@render inline(block.text)}</div>
    {:else if block.type === "bullet"}
      <div class="md-li">
        <span class="md-dot" aria-hidden="true"></span>
        <span>{@render inline(block.text)}</span>
      </div>
    {:else if block.type === "numbered"}
      <div class="md-li md-numbered">
        <span class="md-num" aria-hidden="true">{block.order}</span>
        <span>{@render inline(block.text)}</span>
      </div>
    {:else if block.type === "todo"}
      <div class="md-li md-todo">
        <button
          type="button"
          class={{ "md-check": true, done: block.checked }}
          role="checkbox"
          aria-checked={Boolean(block.checked)}
          aria-label={block.text}
          onclick={(event) => {
            event.preventDefault();
            onToggleTodo?.(block.line);
          }}
        >
          {#if block.checked}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>
          {/if}
        </button>
        <span class={{ "md-done": Boolean(block.checked) }}>{@render inline(block.text)}</span>
      </div>
    {:else if block.type === "quote"}
      <blockquote class="md-quote">{@render inline(block.text)}</blockquote>
    {:else if block.type === "code"}
      <pre class="md-pre"><code>{block.text}</code></pre>
    {:else}
      <p class="md-p">{@render inline(block.text)}</p>
    {/if}
  {/each}
</div>

<style>
  .note-body {
    --md-text: var(--sc-text, #17191b);
    --md-soft: var(--sc-text-soft, #343a3f);
    --md-muted: var(--sc-muted, #70777d);
    --md-accent: #6d28d9;
    --md-check: rgba(15, 20, 16, 0.24);
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 14px;
    line-height: 1.62;
    color: var(--md-soft);
  }

  :global([data-theme="dark"]) .note-body {
    --md-accent: #a78bfa;
    --md-check: rgba(255, 255, 255, 0.28);
  }

  .md-heading {
    color: var(--md-text);
    font-weight: 650;
    letter-spacing: -0.015em;
    line-height: 1.3;
    margin-top: 8px;
  }

  .md-heading:first-child {
    margin-top: 0;
  }

  .md-h1 {
    font-size: 21px;
  }

  .md-h2 {
    font-size: 16.5px;
  }

  .md-h3 {
    font-size: 14.5px;
  }

  .md-p {
    margin: 0;
  }

  .md-li {
    display: flex;
    align-items: flex-start;
    gap: 9px;
  }

  .md-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--md-accent);
    flex-shrink: 0;
    margin-top: 9px;
  }

  .md-num {
    flex-shrink: 0;
    min-width: 17px;
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--md-muted);
    margin-top: 2px;
  }

  .md-todo {
    gap: 10px;
    align-items: flex-start;
  }

  .md-check {
    width: 16px;
    height: 16px;
    margin-top: 3px;
    padding: 0;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1.5px solid var(--md-check);
    border-radius: 4px;
    background: transparent;
    color: #ffffff;
    cursor: pointer;
    transition: background 120ms ease, border-color 120ms ease;
  }

  .md-check:hover {
    border-color: var(--md-accent);
  }

  .md-check.done {
    background: var(--md-accent);
    border-color: var(--md-accent);
  }

  .md-check svg {
    width: 11px;
    height: 11px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .md-check:focus-visible {
    outline: 2px solid var(--md-accent);
    outline-offset: 2px;
  }

  .md-done {
    color: var(--md-muted);
    text-decoration: line-through;
    text-decoration-color: var(--md-check);
  }

  .md-quote {
    margin: 2px 0;
    padding: 2px 0 2px 14px;
    border-left: 3px solid var(--md-accent);
    color: var(--md-soft);
    font-style: italic;
  }

  .md-code {
    font-family: var(--font-mono);
    font-size: 0.88em;
    padding: 1px 5px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--md-text) 8%, transparent);
    color: var(--md-text);
    white-space: nowrap;
  }

  .md-pre {
    margin: 2px 0;
    padding: 12px 14px;
    border-radius: 8px;
    background: #141620;
    color: #c8d3f5;
    font-size: 12px;
    line-height: 1.6;
    overflow-x: auto;
  }

  .md-pre code {
    font-family: var(--font-mono);
  }

  .md-p strong,
  .md-li strong {
    color: var(--md-text);
    font-weight: 600;
  }
</style>
