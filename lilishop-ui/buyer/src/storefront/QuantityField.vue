<template>
  <div class="stepper" role="group" aria-label="购买数量">
    <button :disabled="value <= 1" aria-label="减少数量" @click="$emit('change', value - 1)"><ShopIcon name="minus" :size="15" /></button>
    <span aria-live="polite">{{ value }}</span>
    <button :disabled="value >= Math.min(max, 99)" aria-label="增加数量" @click="$emit('change', value + 1)"><ShopIcon name="plus" :size="15" /></button>
  </div>
</template>

<script setup>
import ShopIcon from "./ShopIcon.vue";
defineProps({ value: { type: Number, required: true }, max: { type: Number, default: 99 } });
defineEmits(["change"]);
</script>

<style scoped>
.stepper { display: inline-flex; align-items: center; border: 1px solid #ddd; border-radius: 8px; }
.stepper span { text-align: center; width: 35px; font-weight: 600; }
.stepper button { display: grid; place-items: center; width: 35px; height: 35px; }
.stepper button:disabled { color: #aaa; cursor: default; }
</style>
