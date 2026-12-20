<script lang="ts">
  import { SC_ICONS, type ScIconName } from "./icons";

  interface Props {
    name: ScIconName;
    size?: number;
    stroke?: number;
    class?: string;
  }

  let { name, size = 16, stroke = 1.7, class: className = "" }: Props = $props();
</script>

<svg
  class={className}
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={stroke}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {@html SC_ICONS[name]}
</svg>

<style>
  svg {
    display: block;
    flex-shrink: 0;
  }
</style>
