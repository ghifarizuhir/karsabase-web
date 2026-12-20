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

  let activeStep = $derived(CHAPTERS[activeChapter] ?? CHAPTERS[0]);

  function lineProgress(index: number) {
    const chapter = CHAPTERS[index];
    if (!chapter) return 0;
    if (currentTime >= chapter.end) return 1;
    if (currentTime <= chapter.start) return 0;
    return (currentTime - chapter.start) / (chapter.end - chapter.start);
  }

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

    <div class="how-player">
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
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            {:else}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.8 19 12 7 19.2V4.8Z" />
              </svg>
            {/if}
          </button>
        </div>
      </div>

      <div class="how-tracker">
        <div class="progress-row" role="tablist" aria-label="How it works steps">
          {#each CHAPTERS as chapter, index (chapter.num)}
            <button
              type="button"
              role="tab"
              class={{ "progress-seg": true, active: activeChapter === index, done: currentTime >= chapter.end }}
              aria-selected={activeChapter === index}
              aria-label="Step {chapter.num}: {chapter.title}"
              onclick={() => jumpToChapter(index)}
            >
              <span class="seg-num">{chapter.num}</span>
              <span class="seg-track" aria-hidden="true">
                <span class="seg-fill" style="transform: scaleX({lineProgress(index)})"></span>
              </span>
            </button>
          {/each}
        </div>

        {#key activeChapter}
          <div class="caption">
            <h3 class="caption-title">{activeStep.title}</h3>
            <p class="caption-desc">{activeStep.desc}</p>
          </div>
        {/key}
      </div>
    </div>
  </div>
</section>

<style>
  .how-player {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .video-shell {
    width: 100%;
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
    right: 16px;
    bottom: 16px;
    width: 40px;
    height: 40px;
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
    transition:
      opacity var(--dur-fast) var(--ease-out),
      transform var(--dur-fast) var(--ease-out),
      background var(--dur-fast) var(--ease-out);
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

  .how-tracker {
    width: 100%;
  }

  .progress-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }

  .progress-seg {
    display: flex;
    flex-direction: column;
    gap: 9px;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text-primary);
    text-align: left;
    cursor: pointer;
  }

  .seg-num {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    opacity: 0.62;
    transition: opacity var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
  }

  .progress-seg:hover .seg-num,
  .progress-seg.active .seg-num,
  .progress-seg.done .seg-num {
    color: var(--text-primary);
    opacity: 1;
  }

  .seg-track {
    position: relative;
    display: block;
    width: 100%;
    height: 3px;
    border-radius: 999px;
    background: var(--border-subtle);
    overflow: hidden;
    transition: background var(--dur-fast) var(--ease-out);
  }

  .progress-seg:hover .seg-track {
    background: var(--border-strong);
  }

  .seg-fill {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background: var(--text-primary);
    transform-origin: left center;
    transition: transform 180ms linear;
  }

  .progress-seg:focus-visible {
    outline: 2px solid var(--text-primary);
    outline-offset: 4px;
    border-radius: 4px;
  }

  .caption {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.45fr);
    gap: 8px 36px;
    align-items: start;
    margin-top: 16px;
    animation: caption-in 260ms cubic-bezier(0.2, 0, 0, 1) both;
  }

  @keyframes caption-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .caption-title {
    margin: 0;
    font-size: clamp(20px, 2vw, 25px);
    font-weight: 600;
    letter-spacing: -0.025em;
    line-height: 1.25;
    color: var(--text-primary);
  }

  .caption-desc {
    margin: 0;
    max-width: 660px;
    font-size: 15px;
    line-height: 1.65;
    color: var(--text-secondary);
  }

  @media (max-width: 760px) {
    .how-player {
      gap: 16px;
    }

    .video-shell {
      padding: 4px;
      border-radius: 14px;
    }

    .video-screen {
      border-radius: 10px;
    }

    .video-toggle {
      right: 10px;
      bottom: 10px;
      width: 34px;
      height: 34px;
    }

    .progress-row {
      gap: 10px;
    }

    .caption {
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
      margin-top: 12px;
    }

    .caption-desc {
      font-size: 14px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .caption {
      animation: none;
    }

    .seg-fill {
      transition: none;
    }
  }
</style>
