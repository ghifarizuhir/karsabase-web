<script lang="ts">
  import Navbar from "./components/Navbar.svelte";
  import Hero from "./components/Hero.svelte";
  import TrustMarquee from "./components/TrustMarquee.svelte";
  import HowItWorks from "./components/HowItWorks.svelte";
  import InteractiveShowcase from "./components/InteractiveShowcase.svelte";
  import WhyKarsabase from "./components/WhyKarsabase.svelte";
  import AgentApiSection from "./components/AgentApiSection.svelte";
  import FaqSection from "./components/FaqSection.svelte";
  import AskAiSection from "./components/AskAiSection.svelte";
  import DownloadSection from "./components/DownloadSection.svelte";
  import Footer from "./components/Footer.svelte";

  let theme = $state<"light" | "dark">("light");

  function toggleTheme() {
    theme = theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
  }
</script>

<div class="page">
  <Navbar {theme} onToggleTheme={toggleTheme} />
  <main>
    <Hero />
    <TrustMarquee />
    <HowItWorks />
    <InteractiveShowcase />
    <WhyKarsabase />
    <AgentApiSection />
    <FaqSection />
    <AskAiSection />
    <DownloadSection />
  </main>
  <Footer />
</div>
