<script lang="ts">
  import BrandMark from "./BrandMark.svelte";
  import { PRODUCT } from "../data/product";
</script>

<footer class="footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <BrandMark size={24} />
      <p>Free, open-source desktop workspace for notes, visual boards, and everyday planning. Built to keep your files on your own computer.</p>
    </div>

    <div class="footer-col">
      <div class="col-title">Product</div>
      <a href="#how-it-works">How it works</a>
      <a href="#showcase">Preview</a>
      <a href="#why">Why karsabase</a>
      <a href="#download">Download</a>
    </div>

    <div class="footer-col">
      <div class="col-title">Guides</div>
      <a href={PRODUCT.localApiDocUrl} target="_blank" rel="noreferrer">Developer setup</a>
      <a href={PRODUCT.securityDocUrl} target="_blank" rel="noreferrer">Safety details</a>
      <a href={PRODUCT.changelogUrl} target="_blank" rel="noreferrer">What's new</a>
    </div>

    <div class="footer-col">
      <div class="col-title">Project</div>
      <a href={PRODUCT.githubUrl} target="_blank" rel="noreferrer">GitHub</a>
      <a href={PRODUCT.issuesUrl} target="_blank" rel="noreferrer">Report an issue</a>
      <a href={PRODUCT.licenseUrl} target="_blank" rel="noreferrer">{PRODUCT.license} License</a>
    </div>
  </div>

  <div class="container footer-bottom">
    <span>{PRODUCT.copyright} · Licensed under {PRODUCT.license}</span>
    <div class="bottom-links">
      <a href={PRODUCT.githubUrl} target="_blank" rel="noreferrer">View source</a>
      <a href="#download" class="bottom-cta">Download →</a>
    </div>
  </div>
</footer>

<style>
  .footer {
    border-top: 1px solid var(--border-subtle);
    padding: 56px 0 32px;
    background: var(--bg-sidebar);
  }

  .footer-grid {
    display: grid;
    grid-template-columns: 1.6fr 1fr 1fr 1fr;
    gap: 32px;
    padding-bottom: 36px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .footer-brand p {
    margin: 12px 0 0;
    font-size: 13.5px;
    line-height: 1.6;
    color: var(--text-secondary);
    max-width: 300px;
  }

  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 13.5px;
    color: var(--text-secondary);
  }

  .col-title {
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 2px;
  }

  .footer-col a:hover {
    color: var(--text-primary);
  }

  .footer-bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 20px;
    font-size: 12.5px;
    color: var(--text-muted);
  }

  .bottom-links {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .bottom-links a:hover {
    color: var(--text-primary);
  }

  .bottom-cta {
    font-weight: 500;
    color: var(--text-primary);
  }

  @media (max-width: 820px) {
    .footer-grid {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (max-width: 520px) {
    .footer-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
