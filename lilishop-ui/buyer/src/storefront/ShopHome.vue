<template>
  <div class="market">
    <ShopHeader />
    <main>
      <section class="campaign" aria-roledescription="轮播图" aria-label="本季专题"
               @touchstart.passive="startTouch" @touchend.passive="endTouch"
               @keydown.left.prevent="change(-1)" @keydown.right.prevent="change(1)">
        <Transition name="picture">
          <picture :key="slide.image" class="campaign-image">
            <source v-if="slide.mobile" media="(max-width: 680px)" :srcset="slide.mobile" />
            <img :src="slide.image" alt="" fetchpriority="high" />
          </picture>
        </Transition>
        <div class="market-width campaign-inner">
          <div class="campaign-content" :key="slide.title" aria-live="polite">
            <span class="eyebrow">{{ slide.english }}</span>
            <h1>{{ slide.title }}</h1>
            <p>{{ slide.description }}</p>
            <RouterLink class="buy-btn light" :to="catalogLink({ keyword: slide.keyword })">
              探索系列 <ShopIcon name="arrow" :size="19" />
            </RouterLink>
          </div>
          <div class="campaign-controls">
            <div class="progress">
              <span>0{{ current + 1 }}</span>
              <div class="segments">
                <button v-for="(entry, index) in slides" :key="entry.title"
                        :class="{ selected: current === index }" :aria-pressed="current === index"
                        :aria-label="'查看' + entry.title" @click="current = index"></button>
              </div>
              <span>0{{ slides.length }}</span>
            </div>
            <div class="arrows">
              <button aria-label="上一张" @click="change(-1)"><ShopIcon name="left" :size="19" /></button>
              <button aria-label="下一张" @click="change(1)"><ShopIcon name="right" :size="19" /></button>
            </div>
          </div>
        </div>
      </section>
      <div class="market-width">
        <section v-if="departments.length" class="departments" aria-labelledby="category-heading">
          <div class="section-head">
            <h2 id="category-heading">热门分类 <small>CATEGORIES</small></h2>
            <RouterLink class="all-link" to="/goodsList">查看全部 <ShopIcon name="arrow" :size="17" /></RouterLink>
          </div>
          <div class="department-grid">
            <RouterLink v-for="cat in departments" :key="cat.name" class="department" :to="categoryLink(cat)">
              <ProductImage :index="cat.image" alt="" />
              <span>{{ cat.name }}</span>
            </RouterLink>
          </div>
        </section>
        <section class="featured" aria-labelledby="featured-heading">
          <div class="section-head">
            <h2 id="featured-heading">岚集精选 <small>OUR PICKS</small></h2>
            <div class="picks-tabs">
              <button v-for="option in sorts" :key="option.sort" :aria-pressed="sort === option.sort"
                      @click="sort = option.sort">{{ option.label }}</button>
            </div>
          </div>
          <div v-if="loading && !items.length" class="placeholders" aria-label="正在加载商品" role="status">
            <span v-for="n in 4" :key="n"></span>
          </div>
          <div v-else-if="failed" class="empty-state">
            <p>商品加载失败</p><button class="buy-btn" @click="load">重新加载</button>
          </div>
          <div v-else-if="!loading && !items.length" class="empty-state">暂无上架商品</div>
          <ProductGrid v-else :items="items" :aria-busy="loading" />
          <RouterLink v-if="items.length" :to="catalogLink(sort ? { sort } : {})" class="all-products">
            浏览更多商品 <ShopIcon name="arrow" :size="17" />
          </RouterLink>
        </section>
      </div>
    </main>
    <ShopFooter />
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import alpine from "@/assets/storefront/alpine.jpg";
import mobileAlpine from "@/assets/storefront/alpine-mobile.jpg";
import audio from "@/assets/storefront/audio.jpg";
import camp from "@/assets/storefront/camp.jpg";
import { storefrontPicks, storefrontCategories } from "@/api/goods";
import { activeDepartments } from "./departments.mjs";
import { catalogLink, categories, categoryLink, isPreview } from "./config";
import { previewGoods, usePreview } from "./preview";
import ProductGrid from "./ProductGrid.vue";
import ProductImage from "./ProductImage.vue";
import ShopIcon from "./ShopIcon.vue";
import ShopHeader from "./ShopHeader.vue";
import ShopFooter from "./ShopFooter.vue";

const departments = ref(isPreview ? categories : []);
if (!isPreview) {
  storefrontCategories().then(res => {
    if (res?.success && Array.isArray(res.result)) departments.value = activeDepartments(res.result);
  }).catch(() => { /* 分类不可用时仍可使用导航栏和商品列表。 */ });
}
const slides = [
  { title: "向野而行", english: "LANJI  /  OUTDOOR", description: isPreview ? "新季冲锋衣与徒步装备精选" : "运动腕表与相机，记录每一次出发", image: alpine, mobile: mobileAlpine, keyword: isPreview ? "户外" : "运动" },
  { title: "沉浸原声", english: "LANJI  /  SOUND", description: "从耳机到音箱，随时进入聆听状态", image: audio, keyword: isPreview ? "数码影音" : "耳机" },
  { title: "林间小驻", english: "LANJI  /  CAMPING", description: isPreview ? "选好帐篷和营地桌椅，把周末搬进森林" : "带上随行杯，把咖啡时间搬到树下", image: camp, keyword: isPreview ? "露营" : "杯" },
];
const current = ref(0);
const slide = computed(() => slides[current.value]);
let touch;
function change(delta) {
  current.value = (current.value + delta + slides.length) % slides.length;
}
function startTouch(event) {
  touch = event.touches[0];
}
function endTouch(event) {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) change(dx < 0 ? 1 : -1);
  touch = null;
}

const sorts = [
  { label: "推荐", sort: "" },
  { label: "热销", sort: "buyCount" },
  { label: "最新", sort: "releaseTime" },
];
const sort = ref("");
const items = ref([]);
const loading = ref(false);
const failed = ref(false);
let sequence = 0;
async function load() {
  const id = ++sequence;
  loading.value = true;
  failed.value = false;
  const query = { pageNumber: 1, pageSize: 8 };
  if (sort.value) Object.assign(query, { sort: sort.value, order: "desc" });
  try {
    const response = isPreview ? previewGoods(query) : await storefrontPicks(sort.value);
    if (id !== sequence) return;
    if (!response?.success) throw new Error("商品加载失败");
    items.value = isPreview ? response.result.records : response.result || [];
  } catch {
    if (id === sequence) failed.value = true;
  } finally {
    if (id === sequence) loading.value = false;
  }
}
const demo = isPreview ? usePreview() : null;
watch([sort, () => demo?.market.revision], load, { immediate: true });
</script>

<style scoped>
.campaign {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: #243e51;
  color: white;
  height: clamp(424px, 34vw, 680px);
}
.campaign-image, .campaign::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
}
.campaign-image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: 65% center;
}
.campaign::after {
  content: "";
  z-index: -1;
  background: linear-gradient(90deg, rgba(6,17,29,.36), rgba(8,20,32,.16) 35%, transparent 62%);
}
.campaign-inner { position: relative; height: 100%; display: flex; align-items: center; }
.campaign-content { margin: 0 0 1.25% 3.3%; animation: lift .55s ease both; }
.eyebrow {
  font: 600 clamp(12px,.89vw,16px)/1.4 Arial,sans-serif;
  display: flex;
  align-items: center;
  gap: 12px;
  letter-spacing: .18em;
}
.eyebrow::before {
  content: ""; width: 28px; height: 13px;
  background: var(--flare); clip-path: polygon(0 100%,28% 0,51% 82%,72% 7%,100% 100%,0 100%);
}
.campaign h1 {
  font-size: clamp(67px,5.6vw,114px);
  letter-spacing: .025em;
  font-weight: 900;
  line-height: 1.18;
  margin: 16px 0 13px -.045em;
  -webkit-text-stroke: .025em;
}
.campaign p { font-size: clamp(17px,1.26vw,23px); letter-spacing: .07em; font-weight: 400; }
.campaign .buy-btn { margin-top: clamp(26px,2.1vw,42px); gap: 20px; padding: 0 26px; }
.campaign .buy-btn svg { transition: transform .2s; }
.campaign .buy-btn:hover svg, .all-products:hover svg { transform: translateX(4px); }
.campaign-controls {
  position: absolute;
  bottom: clamp(24px,2vw,38px);
  left: 3.3%;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.progress, .segments, .arrows { display: flex; align-items: center; }
.progress { gap: 12px; font: bold 14px/1 Arial, sans-serif; letter-spacing: 1px; }
.progress span:last-child { opacity: .7; font-weight: 400; }
.segments button { width: 32px; height: 32px; display: grid; align-items: center; }
.segments button::after { content: ""; height: 3px; background: #ffffff65; }
.segments .selected::after { background: var(--flare); }
.arrows { gap: 12px; }
.arrows button {
  height: 42px;
  width: 42px;
  border-radius: 50%;
  background: rgba(0,0,0,.07);
  border: 1px solid #ffffffb0;
  color: white;
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  transition: color .2s, background .2s;
}
.arrows button:hover { background: white; color: #151515; }
.picture-enter-active, .picture-leave-active { transition: opacity .48s; }
.picture-enter-from, .picture-leave-to { opacity: 0; }
@keyframes lift { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.departments { padding: clamp(30px,2.65vw,54px) 0 0; }
.department-grid { display: grid; grid-template-columns: repeat(8, minmax(0,1fr)); gap: clamp(12px,1.05vw,22px); }
.department {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  isolation: isolate;
  border-radius: 12px;
  aspect-ratio: .96;
  overflow: hidden;
  gap: clamp(7px,.6vw,14px);
  transition: background .24s;
}
.department .catalog-photo { width: 65%; transition: transform .35s cubic-bezier(.2,.55,.4,1); }
.department:nth-child(2) .catalog-photo, .department:nth-child(5) .catalog-photo { width: 70%; margin-block: -2.5%; }
.department > span:last-child { font-size: clamp(14px,1.02vw,18px); font-weight: 550; }
.department:hover { background: #eee; }
.department:hover .catalog-photo { transform: translateY(-3px) scale(1.07); }
.featured { padding: clamp(40px,3.6vw,72px) 0 72px; }
.placeholders { display: grid; gap: 20px; grid-template-columns: repeat(4,1fr); }
.placeholders span { background: #f5f5f5; border-radius: 12px; aspect-ratio: 1; }
@media(max-width:680px) { .placeholders { grid-template-columns: repeat(2,1fr); gap: 12px; } }
.picks-tabs { display: flex; gap: 8px; }
.picks-tabs button { padding: 7px 18px; border-radius: 24px; color: #555; }
.picks-tabs [aria-pressed="true"] { background: #103e35; color: #fff; }
.all-products {
  display: flex;
  gap: 14px;
  align-items: center;
  margin: 38px auto 0;
  width: fit-content;
  border: 1px solid #ccc;
  border-radius: 25px;
  padding: 12px 24px;
}
.all-products svg { transition: transform .2s; }
@media (max-width: 1020px) {
  .department-grid { grid-template-columns: repeat(4, minmax(0,1fr)); }
  .department { aspect-ratio: 1.16; }
  .department .catalog-photo { width: 56%; }
  .department:nth-child(2) .catalog-photo, .department:nth-child(5) .catalog-photo { width: 61%; }
  .campaign-image img { object-position: 72% 45%; }
  .campaign h1 { font-size: 60px; }
}
@media (max-width: 680px) {
  .campaign { height: clamp(402px,107vw,490px); }
  .campaign-image img { object-position: 79% center; }
  .campaign-image source + img { object-position: 73% 32%; }
  .campaign::after {
    background: linear-gradient(0deg, #09121ea6, #0d182520 55%, transparent 73%), linear-gradient(90deg,#0b18235c,transparent 82%);
  }
  .campaign-content { margin: auto 0 77px 4px; }
  .campaign h1 { font-size: clamp(43px,12vw,60px); margin: 10px 0 9px; }
  .eyebrow { font-size: 10px; letter-spacing: .15em; gap: 8px; }
  .eyebrow::before { width: 20px; height: 10px; }
  .campaign p { font-size: 14px; letter-spacing: .015em; }
  .campaign .buy-btn { margin-top: 20px; height: 40px; padding-inline: 20px; font-size: 13px; gap: 12px; }
  .campaign-controls { left: 4px; bottom: 16px; }
  .progress { font-size: 12px; gap: 9px; }
  .segments button { width: 23px; }
  .arrows { gap: 9px; }
  .arrows button { height: 34px; width: 34px; }
  .departments { padding-top: 24px; }
  .department-grid { gap: 9px; }
  .department { aspect-ratio: .81; border-radius: 9px; gap: 5px; }
  .department .catalog-photo { width: 76%; }
  .department:nth-child(2) .catalog-photo, .department:nth-child(5) .catalog-photo { width: 81%; }
  .department > span:last-child { font-size: clamp(11px,3.1vw,14px); }
  .featured { padding: 32px 0 42px; }
  .featured h2 small { display: none; }
  .picks-tabs { gap: 1px; }
  .picks-tabs button { padding: 5px 12px; font-size: 13px; }
}
</style>
