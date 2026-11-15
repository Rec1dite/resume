<script lang="ts">
  import Collage, { type CollageItem } from "./Collage.svelte";

  export let content: CollageItem[] = [];
</script>

<div class="w-full max-w-6xl mx-auto px-4 sm:px-6 xl:px-0">
    <Collage
        gap="10px"
        maxColumnWidth={300}
        minColumns={1}
        hoverScale={1.05}
        {content}
    />
</div>
