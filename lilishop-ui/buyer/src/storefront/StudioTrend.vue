<template>
  <section class="trend">
    <header>
      <h2>成交趋势</h2>
      <div class="range" aria-label="统计周期">
        <button v-for="n in [7, 14, 30]" :key="n" :aria-pressed="days === n" @click="days = n; selected = null">{{ n }} 天</button>
      </div>
    </header>
    <div class="readout" aria-live="polite">{{ focus.label }}&ensp;<b>¥ {{ focus.value.toLocaleString() }}</b>&ensp;{{ focus.count }} 笔</div>
    <div class="chart">
      <div class="scale">
        <span v-for="i in [4,3,2,1,0]" :key="i">{{ Math.round(peak * i / 4).toLocaleString() }}</span>
      </div>
      <div class="plot" @pointerleave="selected = null" @focusout="selected = null">
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="burnt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ff651f" stop-opacity=".24" />
              <stop offset="100%" stop-color="#ff651f" stop-opacity=".01" />
            </linearGradient>
          </defs>
          <path :d="curve + ' L600,180 H0 Z'" fill="url(#burnt)" />
          <path :d="curve" fill="none" stroke="#fa571d" vector-effect="non-scaling-stroke" stroke-width="2.8" />
        </svg>
        <button v-for="(p,i) in series" :key="p.label"
                :aria-label="p.label + ' 成交 ' + p.value + ' 元，共 ' + p.count + ' 笔'"
                :style="{width: 100 / days + '%'}" @focus="selected = i" @click="selected = i" @pointerenter="selected = i">
        </button>
        <div class="marker" :style="{ left: position * 100 / (days - 1) + '%', bottom: focus.value / peak * 100 + '%' }"></div>
        <div class="dates"><span v-for="i in ticks" :key="i">{{ series[i].label }}</span></div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { settled, totalOf } from "./market.mjs";
const props = defineProps({ orders: { type: Array, required: true } });
const days = ref(7);
const selected = ref(null);
const series = computed(() => {
  const byDate = new Map();
  for (let i = days.value - 1; i >= 0; i--) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    byDate.set(day.toDateString(), { label: (day.getMonth() + 1) + "/" + day.getDate(), value: 0, count: 0 });
  }
  for (const o of props.orders.filter(settled)) {
    const point = byDate.get(new Date(o.date).toDateString());
    if (point) { point.value += totalOf(o); point.count++; }
  }
  return [...byDate.values()];
});
const peak = computed(() => Math.max(1, Math.ceil(Math.max(...series.value.map(p => p.value)) / 4000)) * 4000);
const position = computed(() => selected.value ?? (days.value - 1));
const focus = computed(() => series.value[position.value]);
const ticks = computed(() => Array.from({ length: 7 }, (_, i) => Math.round(i * (days.value - 1) / 6)));
const curve = computed(() => {
  const pts = series.value.map((p, i) => [600 * i / (days.value - 1), 180 * (1 - p.value / peak.value)]);
  return pts.reduce((path, [x,y], i) => {
    if (!i) return "M0," + y;
    const [px,py] = pts[i - 1];
    const mid = (x + px) / 2;
    return path + " C" + mid + "," + py + " " + mid + "," + y + " " + x + "," + y;
  }, "");
});
</script>

<style scoped>
.trend { min-width: 0; }
header, .dates, .scale, .chart, .plot, .range { display: flex; justify-content: space-between; }
header { align-items: center; }
.range { background: #f3f4f5; padding: 3px; border-radius: 8px; gap: 2px; }
.range button { padding: 5px 10px; font-size: 12px; color: #60646d; border-radius: 6px; }
.range button[aria-pressed=true] { color: #171717; box-shadow: 0 1px 3px #1010101a; background: #fff; }
.readout { color: #737680; font-size: 13px; margin: 15px 0 26px; }
.readout b { color: #171717; font-size: 16px; }
.chart { height: 176px; margin: 0 10px 33px 0; gap: 14px; font: 12px Arial,sans-serif; color: #80838b; }
.scale { flex-direction: column; text-align: right; margin-block: -6px; }
.plot { flex: 1; position: relative; background: repeating-linear-gradient(#edeef1 0 1px, transparent 1px 25%); box-shadow: 0 1px #eee; }
.plot svg { width: 100%; height: 100%; position: absolute; overflow: visible; pointer-events: none; }
.plot button { height: 100%; cursor: crosshair; }
.marker { width: 12px; height: 12px; border: 3px solid #fe5a16; background: #fff; position: absolute; border-radius: 50%; transform: translate(-50%,50%); pointer-events: none; }
.dates { position: absolute; inset: auto -9px -30px; }
@media(max-width:540px) {
  .range button { padding: 4px 7px; }
  .dates span:nth-child(even) { display: none; }
  .chart { height: 148px; }
}
</style>
