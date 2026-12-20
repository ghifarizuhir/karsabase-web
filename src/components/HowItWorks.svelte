<script lang="ts">
  const steps = [
    {
      num: "01",
      title: "Choose a folder",
      desc: "Pick any folder on your laptop or desktop. karsabase reads your documents and boards right where they live.",
      uiTitle: "Team Notes",
      uiBadge: "On your PC",
      lines: [
        "Project Plan",
        "Meeting Notes",
        "Workflow Board",
      ],
    },
    {
      num: "02",
      title: "Organize and view your way",
      desc: "Group notes, tasks, and plans with your own labels, then switch between Table, Column Board, List, and Gallery views. Press Ctrl+K anytime to search everything fast.",
      uiTitle: "Views",
      uiBadge: "Instant",
      lines: ["Table · Board · List · Gallery", "Simple flowcharts", "Ctrl+K quick search"],
    },
    {
      num: "03",
      title: "Add AI help only if you want it",
      desc: "AI agent access ships turned off. When you turn it on later, you choose which folder it can view or edit, and karsabase keeps a log of every change.",
      uiTitle: "AI access",
      uiBadge: "Off by default",
      lines: ["Per-folder permissions", "Turn off anytime", "30-day activity log"],
    },
  ] as const;
</script>

<section id="how-it-works" class="section">
  <div class="container">
    <div class="section-header center">
      <h2 class="section-title">Three steps from a messy folder to an organized workspace</h2>
      <p class="section-subtitle">
        Open a folder you already use or start a new one. You stay in control of every file.
      </p>
    </div>

    <div class="steps-grid">
      {#each steps as step}
        <article class="step-card">
          <div class="step-visual">
            <div class="mini-window">
              <div class="mw-head">
                <span class="mw-title">{step.uiTitle}</span>
                <span class="mw-badge">{step.uiBadge}</span>
              </div>
              <div class="mw-lines">
                {#each step.lines as line}
                  <div class="mw-line">{line}</div>
                {/each}
              </div>
            </div>
          </div>

          <div class="step-copy">
            <span class="step-num">{step.num}</span>
            <h3>{step.title}</h3>
            <p>{step.desc}</p>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>

<style>
  .steps-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }

  .step-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-panel);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out);
  }

  .step-card:hover {
    border-color: var(--border-strong);
    transform: translateY(-2px);
  }

  .step-visual {
    padding: 22px 18px 18px;
    background:
      radial-gradient(circle at top right, var(--accent-lime-soft), transparent 62%),
      var(--bg-sidebar);
    border-bottom: 1px solid var(--border-subtle);
  }

  .mini-window {
    background: var(--bg-glass-card);
    backdrop-filter: blur(8px);
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    padding: 12px;
    box-shadow: 0 10px 26px rgba(15, 20, 16, 0.06);
  }

  .mw-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }

  .mw-title {
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 500;
    color: var(--text-primary);
  }

  .mw-badge {
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 999px;
    background: var(--accent-lime-soft);
    color: var(--accent-lime-ink);
  }

  .mw-lines {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .mw-line {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
    padding: 6px 8px;
    border-radius: 6px;
    background: var(--bg-canvas);
    border: 1px solid var(--border-subtle);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .step-copy {
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .step-num {
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 600;
    color: var(--accent-lime-ink);
  }

  h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    color: var(--text-secondary);
  }

  @media (max-width: 900px) {
    .steps-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
