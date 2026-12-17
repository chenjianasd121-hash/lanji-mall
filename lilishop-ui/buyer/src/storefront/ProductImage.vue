<template>
  <span v-if="Number.isInteger(index)" class="catalog-photo" role="img"
        :aria-label="alt" :class="{ 'second-sheet': index >= 12 }" :style="position"></span>
  <GoodsThumb v-else :src="src" :alt="alt" />
</template>

<script setup>
import { computed } from "vue";
import GoodsThumb from "@/components/goods/GoodsThumb.vue";

const props = defineProps({
  index: { type: Number, default: undefined },
  src: { type: String, default: "" },
  alt: { type: String, required: true },
});

// Each sheet contains 4 × 3 square packshots.
const position = computed(() => ({
  backgroundPosition: (props.index % 4) * 100 / 3 + "% " + Math.floor((props.index % 12) / 4) * 50 + "%",
}));
</script>

<style scoped>
.catalog-photo {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  background: url("@/assets/storefront/catalog.jpg") no-repeat;
  background-size: 400% 300%;
  mix-blend-mode: multiply;
  filter: brightness(1.012);
}
.second-sheet { background-image: url("@/assets/storefront/catalog-more.jpg"); }
</style>
