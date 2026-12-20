<script lang="ts">
  import { onMount } from "svelte";

  const CHAPTERS = [
    {
      start: 0,
      end: 7,
      num: "01",
      title: "Choose a folder",
      desc: "Pick any folder on your laptop or desktop. karsabase reads your documents and boards right where they live.",
    },
    {
      start: 7,
      end: 14,
      num: "02",
      title: "Organize and view your way",
      desc: "Group notes, tasks, and plans with your own labels, then switch between Table, Kanban, List, and Gallery views. Press Ctrl+K to search everything fast.",
    },
    {
      start: 14,
      end: 21,
      num: "03",
      title: "Add AI help only if you want it",
      desc: "AI agent access ships turned off. When you turn it on, you choose which folder it can view or edit, and karsabase logs every change.",
    },
  ] as const;

  let wrapEl = $state<HTMLDivElement | null>(null);
  let videoEl = $state<HTMLVideoElement | null>(null);
  let activeChapter = $state(0);
  let currentTime = $state(0);
  let isPlaying = $state(false);
  let userPaused = $state(false);
  let inView = $state(false);
  let reducedMotion = $state(false);

  let pendingSeek: number | null = null;

  let chapterProgress = $derived.by(() => {
    const chapter = CHAPTERS[activeChapter] ?? CHAPTERS[0];
    const span = chapter.end - chapter.start;
    if (span <= 0) return 0;
    return Math.min(1, Math.max(0, (currentTime - chapter.start) / span));
  });

  function handleTimeUpdate() {
    const video = videoEl;
    if (!video) return;
    currentTime = video.currentTime;
    const index = CHAPTERS.findIndex((chapter) => currentTime >= chapter.start && currentTime < chapter.end);
    activeChapter = index === -1 ? CHAPTERS.length - 1 : index;
  }

  function handleLoadedMetadata() {
    const video = videoEl;
    if (!video) return;
    if (pendingSeek !== null) {
      try {
        video.currentTime = pendingSeek;
      } catch {
        // Ignore seek errors; the clip will simply start from the beginning.
      }
      pendingSeek = null;
    }
    handleTimeUpdate();
  }

  function syncPlayback() {
    const video = videoEl;
    if (!video) return;
    if (inView && !userPaused && !reducedMotion && !document.hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  function playVideo() {
    const video = videoEl;
    if (!video) return;
    userPaused = false;
    video.play().catch(() => {});
  }

  function pauseVideo() {
    const video = videoEl;
    if (!video) return;
    userPaused = true;
    video.pause();
  }

  function togglePlayback() {
    const video = videoEl;
    if (!video) return;
    if (video.paused) playVideo();
    else pauseVideo();
  }

  function jumpToChapter(index: number) {
    const chapter = CHAPTERS[index];
    const video = videoEl;
    if (!chapter) return;
    activeChapter = index;
    currentTime = chapter.start;
    userPaused = false;
    if (!video) return;

    if (video.readyState >= 1) {
      try {
        video.currentTime = chapter.start;
      } catch {
        // Ignore seek errors; playback still resumes from the current position.
      }
    } else {
      pendingSeek = chapter.start;
    }
    video.play().catch(() => {});
  }

  onMount(() => {
    const video = videoEl;
    const wrap = wrapEl;
    if (!video || !wrap) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = motionQuery.matches;

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      syncPlayback();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        syncPlayback();
      },
      { threshold: 0.35 }
    );
    observer.observe(wrap);

    const onVisibilityChange = () => syncPlayback();
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  });
</script>

<section id="how-it-works" class="section how-section">
  <div class="container">
    <div class="section-header center">
      <h2 class="section-title">Three steps from a messy folder to an organized workspace</h2>
      <p class="section-subtitle">
        Open a folder you already use or start a new one. You stay in control of every file.
      </p>
    </div>

    <div class="how-layout">
      <div class="video-shell" bind:this={wrapEl}>
        <div class="video-screen">
          <video
            bind:this={videoEl}
            class="demo-video"
            muted
            loop
            playsinline
            preload="none"
            poster="./videos/how-it-works-poster.jpg"
            aria-label="karsabase motion demo: choose a folder, switch between views, and add optional AI access"
            onplay={() => (isPlaying = true)}
            onpause={() => (isPlaying = false)}
            ontimeupdate={handleTimeUpdate}
            onloadedmetadata={handleLoadedMetadata}
          >
            <source src="./videos/how-it-works-av1.mp4" type='video/mp4; codecs="av01.0.05M.08"' />
            <source src="./videos/how-it-works-h264.mp4" type='video/mp4; codecs="avc1.640028"' />
          </video>

          <button
            type="button"
            class="video-toggle"
            onclick={togglePlayback}
            aria-label={isPlaying ? "Pause motion demo" : "Play motion demo"}
            title={isPlaying ? "Pause demo" : "Play demo"}
          >
            {#if isPlaying}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            {:else}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.8 19 12 7 19.2V4.8Z" />
              </svg>
            {/if}
          </button>
        </div>
      </div>

      <div class="step-list">
        {#each CHAPTERS as chapter, index (chapter.num)}
          <button
            type="button"
            class={{ "step-card": true, active: activeChapter === index }}
            onclick={() => jumpToChapter(index)}
            aria-current={activeChapter === index ? "step" : undefined}
          >
            <span class="step-top">
              <span class="step-num">{chapter.num}</span>
              <span class="step-title">{chapter.title}</span>
            </span>
            <span class="step-desc">{chapter.desc}</span>
            {#if activeChapter === index}
              <span class="step-progress" aria-hidden="true">
                <span style="transform: scaleX({chapterProgress})"></span>
              </span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  </div>
</section>

<style>
  .how-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.85fr);
    gap: 26px;
    align-items: stretch;
  }

  .video-shell {
    align-self: center;
    padding: 6px;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.78);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    box-shadow:
      0 2px 4px rgba(15, 20, 16, 0.05),
      0 24px 50px -18px rgba(15, 20, 16, 0.2),
      0 0 0 1px var(--border-subtle);
  }

  :global([data-theme="dark"]) .video-shell {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow:
      0 24px 54px rgba(0, 0, 0, 0.5),
      0 0 0 1px rgba(255, 255, 255, 0.06);
  }

  .video-screen {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: 13px;
    overflow: hidden;
    background: #eef0ec;
    border: 1px solid var(--border-subtle);
  }

  .demo-video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: #eef0ec;
  }

  .video-toggle {
    position: absolute;
    right: 12px;
    bottom: 12px;
    width: 34px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.32);
    background: rgba(15, 20, 16, 0.62);
    color: #ffffff;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
    opacity: 0.86;
    transition: opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
  }

  .video-toggle:hover {
    opacity: 1;
    background: rgba(15, 20, 16, 0.85);
  }

  .video-toggle:active {
    transform: scale(0.95);
  }

  .video-toggle:focus-visible {
    outline: 2px solid var(--accent-lime-ink);
    outline-offset: 2px;
  }

  .step-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .step-card {
    position: relative;
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px 18px 18px;
    border-radius: var(--radius-panel);
    border: 1px solid var(--border-subtle);
    background: var(--bg-card);
    color: var(--text-primary);
    text-align: left;
    overflow: hidden;
    opacity: 0.68;
    transition:
      border-color var(--dur-med) var(--ease-out),
      box-shadow var(--dur-med) var(--ease-out),
      opacity var(--dur-med) var(--ease-out),
      transform var(--dur-med) var(--ease-out);
  }

  .step-card:hover {
    opacity: 1;
    border-color: var(--border-strong);
  }

  .step-card.active {
    opacity: 1;
    border-color: var(--border-strong);
    box-shadow: var(--shadow-card);
  }

  .step-top {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }

  .step-num {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--accent-lime-ink);
    opacity: 0.62;
    flex-shrink: 0;
  }

  .step-card.active .step-num {
    opacity: 1;
  }

  .step-title {
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.3;
  }

  .step-desc {
    display: block;
    margin: 0;
    font-size: 13.5px;
    line-height: 1.58;
    color: var(--text-secondary);
  }

  .step-progress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--border-subtle);
    overflow: hidden;
  }

  .step-progress span {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--text-primary);
    transform-origin: left center;
    transition: transform 200ms linear;
  }

  @media (max-width: 960px) {
    .how-layout {
      grid-template-columns: minmax(0, 1fr);
      gap: 18px;
    }

    .step-list {
      gap: 10px;
    }

    .step-card {
      flex: none;
      padding: 15px 16px 17px;
    }
  }
</style>
