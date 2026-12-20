<script lang="ts">
  const pillars = [
    {
      badge: "Storage",
      accent: "blue",
      title: "Linked Folder Spaces",
      desc: "Point karsabase at any local folder. Documents are plain Markdown (.md) and boards are Git-friendly JSON (.kboard.json). SQLite (WAL + FTS5) is purely a fast, rebuildable local cache.",
      points: [
        "Frontmatter preserved verbatim on save",
        "SHA-256 conflict guard & atomic writes",
        "OS recycle bin deletes & path-jail validation",
      ],
    },
    {
      badge: "Structure",
      accent: "violet",
      title: "Structured Objects & Views",
      desc: "Define custom Object Types with default properties, folders, icons, covers, and backlinks — then flip seamlessly between views without migrating data.",
      points: [
        "Table, Kanban, List, and Gallery views",
        "Instant full-text search via FTS5 (Ctrl+K)",
        "Live filesystem watcher syncs external edits",
      ],
    },
    {
      badge: "Canvas",
      accent: "blue",
      title: "Docs, Mermaid & Boards",
      desc: "Write in a block-based Markdown editor with / slash commands, @ mentions, and 16-language code highlighting — right beside Mermaid v13 diagrams and infinite freehand boards.",
      points: [
        "Mermaid Code / Split / Preview + DOMPurify",
        "Freehand strokes (perfect-freehand) & minimap",
        "Viewport stays in SQLite for clean Git diffs",
      ],
    },
    {
      badge: "AI Agents",
      accent: "green",
      title: "Safe AI Agent Access",
      desc: "Connect local coding agents through the loopback HTTP API (127.0.0.1:31019) or MCP stdio server via karsabase-cli — disabled by default until you turn it on.",
      points: [
        "Pairing approval & scoped per-space krt_ keys",
        "Auth-failure rate limiting & revocation",
        "Persistent audit log with JSON/CSV export",
      ],
    },
  ] as const;
</script>

<section id="features" class="section">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        Core Value Pillars
      </div>
      <h2 class="section-title">Everything you need. Nothing locked in a cloud.</h2>
      <p class="section-subtitle">
        Designed for developers, technical writers, researchers, and indie builders who want structured knowledge and visual thinking with real file ownership.
      </p>
    </div>

    <div class="pillars-grid">
      {#each pillars as pillar}
        <article class="pillar-card">
          <div class="pillar-top">
            <span class="badge badge-{pillar.accent}">{pillar.badge}</span>
          </div>
          <h3>{pillar.title}</h3>
          <p>{pillar.desc}</p>
          <ul>
            {#each pillar.points as pt}
              <li>{pt}</li>
            {/each}
          </ul>
        </article>
      {/each}
    </div>
  </div>
</section>

<style>
  .pillars-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .pillar-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-panel);
    padding: 26px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out);
  }

  .pillar-card:hover {
    border-color: var(--border-strong);
    transform: translateY(-2px);
  }

  .pillar-top {
    margin-bottom: 2px;
  }

  h3 {
    margin: 0;
    font-size: 19px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    font-size: 14.5px;
    color: var(--text-secondary);
    line-height: 1.6;
  }

  ul {
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border-top: 1px solid var(--border-subtle);
    padding-top: 14px;
  }

  li {
    font-size: 13px;
    color: var(--text-secondary);
    padding-left: 16px;
    position: relative;
  }

  li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 8px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--border-strong);
  }

  @media (max-width: 780px) {
    .pillars-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
