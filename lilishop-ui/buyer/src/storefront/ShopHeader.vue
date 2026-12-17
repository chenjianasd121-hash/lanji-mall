<template>
  <header ref="header" class="shop-head" @keydown.esc="close">
    <div class="market-width head-row">
      <button class="icon-action mobile-menu" aria-label="导航菜单" :aria-expanded="panel === 'menu'" @click="toggle('menu')">
        <ShopIcon :name="panel === 'menu' ? 'close' : 'menu'" />
      </button>
      <RouterLink to="/" :aria-label="app.siteName + '首页'" class="wordmark" @click="close">
        <img :src="app.logoImg" :alt="app.siteName" width="210" height="44" fetchpriority="high" />
      </RouterLink>
      <nav aria-label="主导航" class="desktop-nav">
        <RouterLink to="/" :class="{ current: route.name === 'Index' }" @click="close">首页</RouterLink>
        <button :class="{ current: route.name === 'GoodsList' && !route.query.sort }"
                :aria-expanded="panel === 'category'" @click="toggle('category')">
          全部分类 <ShopIcon name="down" :size="15" />
        </button>
        <RouterLink v-for="nav in navLinks" :key="nav.label" :to="nav.link"
                    :class="{ current: activeLink(nav) }" @click="close">{{ nav.label }}</RouterLink>
      </nav>
      <form class="market-search" role="search" @submit.prevent="search">
        <button type="submit" aria-label="搜索"><ShopIcon name="search" :size="19" /></button>
        <input v-model="term" type="search" placeholder="搜索商品、店铺" aria-label="搜索商品、店铺"
               autocomplete="off" maxlength="80" @focus="panel = 'search'" @click="panel = 'search'" />
      </form>
      <div class="head-actions">
        <button class="icon-action mobile-search" aria-label="打开搜索" @click="openSearch"><ShopIcon name="search" /></button>
        <RouterLink class="icon-action likes" to="/home/Favorites" aria-label="我的收藏" title="我的收藏" @click="close">
          <ShopIcon name="heart" />
        </RouterLink>
        <RouterLink class="icon-action" to="/cart" aria-label="购物袋" title="购物袋" @click="close">
          <ShopIcon name="bag" />
          <span v-if="count" class="bag-count">{{ count > 99 ? '99+' : count }}</span>
        </RouterLink>
        <button class="icon-action" aria-label="个人中心" title="个人中心" :aria-expanded="panel === 'user'" @click="toggle('user')">
          <ShopIcon name="user" />
        </button>
      </div>
    </div>
    <Transition name="reveal">
      <div v-if="panel" class="flyout">
        <div class="market-width">
          <div v-if="panel === 'menu' || panel === 'category'" class="categories-menu">
            <nav v-if="panel === 'menu'" aria-label="手机导航">
              <RouterLink to="/" @click="close">首页</RouterLink>
              <RouterLink v-for="nav in navLinks" :key="nav.label" :to="nav.link" @click="close">{{ nav.label }}</RouterLink>
            </nav>
            <RouterLink class="account-title" to="/goodsList" @click="close">全部商品 <ShopIcon name="arrow" :size="18" /></RouterLink>
            <div class="category-options">
              <RouterLink v-for="cat in menuItems" :key="cat.id || cat.name" :to="categoryLink(cat)" @click="close">
                {{ cat.name }}
              </RouterLink>
            </div>
          </div>
          <div v-else-if="panel === 'search'" class="search-menu">
            <form role="search" class="market-search mobile-form" @submit.prevent="search">
              <ShopIcon name="search" :size="19" />
              <input ref="mobileField" v-model="term" type="search" maxlength="80" placeholder="搜索商品、店铺" aria-label="输入关键词" />
              <button type="submit">搜索</button>
            </form>
            <div class="account-title">
              {{ term.trim() ? '搜索建议' : '热门搜索' }}
              <button class="icon-action" aria-label="关闭搜索" @click="close"><ShopIcon name="close" :size="19" /></button>
            </div>
            <div v-if="term.trim()" class="suggestions">
              <div v-if="suggested.length" class="search-results" aria-label="匹配商品">
                <RouterLink v-for="item in suggested" :key="item.id" :to="detailLink(item)" @click="close">
                  <div class="search-thumb">
                    <ProductImage :index="isPreview ? item.image : undefined" :src="item.thumbnail" alt="" />
                  </div>
                  <div class="result-caption">
                    <strong>{{ item.goodsName }}</strong>
                    <small>{{ item.storeName }}</small>
                  </div>
                  <b>¥{{ $filters.unitPrice($filters.goodsDisplayPrice(item)).replace(/\.00$/, '') }}</b>
                </RouterLink>
              </div>
              <button @click="searchProducts">搜索商品“{{ term.trim() }}” <ShopIcon name="arrow" :size="16" /></button>
              <button @click="findStore">搜索店铺“{{ term.trim() }}” <ShopIcon name="shop" :size="17" /></button>
            </div>
            <div v-else class="queries">
              <RouterLink v-for="q in popular" :key="q" :to="catalogLink({ keyword: q })" @click="close">{{ q }}</RouterLink>
            </div>
          </div>
          <nav v-else class="account-menu" aria-label="我的账户">
            <span v-if="isPreview" class="account-title">访客中心</span>
            <RouterLink v-else class="account-title" :to="signedIn ? '/home' : '/login'" @click="close">
              {{ signedIn ? '个人中心' : '登录 / 注册' }} <ShopIcon name="arrow" :size="17" />
            </RouterLink>
            <RouterLink to="/home/MyOrder" @click="close">我的订单</RouterLink>
            <RouterLink to="/home/Favorites" @click="close">我的收藏</RouterLink>
            <template v-if="isPreview">
              <RouterLink to="/studio/seller" @click="close">商家工作台</RouterLink>
              <RouterLink to="/studio/manager" @click="close">平台运营</RouterLink>
            </template>
            <RouterLink v-if="!isPreview" to="/coupon" @click="close">领券中心</RouterLink>
            <RouterLink v-if="!isPreview" to="/shopEntry" @click="close">商家入驻</RouterLink>
          </nav>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAppStore } from "@/stores/app";
import { getCategory, goodsList } from "@/api/goods";
import { cartCount } from "@/api/cart";
import storage from "@/plugins/storage";
import { catalogLink, categories, categoryLink, detailLink, navLinks, isPreview } from "./config";
import { previewGoods, usePreview } from "./preview";
import ProductImage from "./ProductImage.vue";
import ShopIcon from "./ShopIcon.vue";
import "./market.css";

const route = useRoute();
const router = useRouter();
const emit = defineEmits(["search"]);
const app = useAppStore();
const demo = isPreview ? usePreview() : null;
const signedIn = !isPreview && !!storage.getItem("accessToken");
const count = computed(() => Number(demo?.count ?? app.cartNum));
const menuItems = computed(() => !isPreview && app.category?.length ? app.category : categories);
const panel = ref("");
const header = ref(null);
const mobileField = ref(null);
const term = ref("");
const popular = isPreview ? ["冲锋衣", "运动鞋", "背包", "耳机", "香水", "露营"] : ["运动", "相机", "耳机", "背包", "香水", "咖啡"];
const suggested = ref([]);

watch([term, panel], ([value, active], _, invalidate) => {
  suggested.value = [];
  const keyword = value.trim();
  if (!keyword || active !== "search") return;
  let stale = false;
  const timer = setTimeout(async () => {
    const query = { keyword, pageNumber: 1, pageSize: 4 };
    try {
      const data = isPreview ? previewGoods(query) : await goodsList(query);
      if (!stale && data?.success) suggested.value = data.result?.records || [];
    } catch {
      // Pressing Enter or searching shops still works if suggestions are unavailable.
    }
  }, isPreview ? 0 : 240);
  invalidate(() => { stale = true; clearTimeout(timer); });
});

function activeLink(nav) {
  return route.name === nav.link.name && route.query.sort === nav.link.query?.sort;
}

function toggle(value) {
  panel.value = panel.value === value ? "" : value;
}

function close() {
  panel.value = "";
}

async function openSearch() {
  toggle("search");
  await nextTick();
  mobileField.value?.focus();
}

function search() {
  if (route.name === "StoreList") return findStore();
  searchProducts();
}

function searchProducts() {
  submitSearch("GoodsList");
}

function findStore() {
  submitSearch("StoreList");
}

function submitSearch(name) {
  const keyword = term.value.trim();
  const target = { name, query: keyword ? { keyword } : {} };
  if (router.resolve(target).fullPath === route.fullPath) emit("search", keyword);
  else router.push(target);
  close();
  if (header.value?.contains(document.activeElement)) document.activeElement.blur();
}

function onOutside(event) {
  if (!header.value?.contains(event.target)) close();
}

watch(() => route.fullPath, () => {
  term.value = String(route.query.keyword || "");
  close();
}, { immediate: true });

onMounted(() => {
  document.addEventListener("pointerdown", onOutside);
  document.addEventListener("focusin", onOutside);
  if (isPreview) return;
  getCategory(0).then(res => {
    if (res.success && Array.isArray(res.result)) app.setCategory(res.result);
  }).catch(() => { /* The curated category links remain available. */ });
  if (signedIn) {
    cartCount().then(res => {
      if (res.success) app.setCartNum(res.result);
    }).catch(() => { /* Keep the previous count until the next cart update. */ });
  }
});
onUnmounted(() => {
  document.removeEventListener("pointerdown", onOutside);
  document.removeEventListener("focusin", onOutside);
});
</script>

<style scoped>
.shop-head {
  position: relative;
  z-index: 40;
  background: white;
  color: #151515;
  box-shadow: 0 1px 0 rgba(0,0,0,.055);
}
.head-row, .wordmark, .head-actions, .desktop-nav, .desktop-nav > *, .market-search, .account-title {
  display: flex;
  align-items: center;
}
.head-row { height: clamp(74px, 5.85vw, 94px); gap: clamp(28px, 3.8vw, 72px); }
.wordmark { flex: none; }
.wordmark img { display: block; width: clamp(168px, 13.4vw, 210px); height: 42px; object-fit: contain; object-position: left; }
.desktop-nav { height: 100%; gap: clamp(22px, 2.3vw, 44px); }
.desktop-nav > * {
  position: relative;
  height: 100%;
  flex: none;
  gap: 4px;
  font-size: 15px;
  white-space: nowrap;
  font-weight: 550;
}
.desktop-nav > .current { font-weight: 750; }
.desktop-nav .current::after {
  content: "";
  position: absolute;
  width: 21px;
  height: 3px;
  background: var(--flare);
  border-radius: 2px;
  bottom: calc(50% - 23px);
  left: 50%;
  transform: translateX(-50%);
}
.market-search {
  flex: 0 1 268px;
  min-width: 160px;
  margin-left: auto;
  gap: 9px;
  height: 40px;
  padding: 0 16px;
  background: #f5f5f5;
  border-radius: 24px;
  transition: box-shadow .2s;
}
.market-search:focus-within { box-shadow: 0 0 0 1px #aaa; }
.market-search input {
  min-width: 0;
  flex: 1;
  font: inherit;
  font-size: 13px;
  background: transparent;
  color: #191919;
  outline: none;
  border: 0;
  padding: 0;
}
.market-search input::placeholder { color: #898989; }
.market-search button { display: grid; place-items: center; }
.head-actions { gap: clamp(16px, 1.6vw, 28px); margin-left: -1.55vw; }
.bag-count {
  position: absolute;
  right: -9px;
  top: -5px;
  min-width: 16px;
  height: 16px;
  padding: 0 3px;
  border-radius: 10px;
  background: var(--flare);
  color: white;
  font: bold 10px/16px Arial,sans-serif;
}
.flyout {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 20px 25px -16px #1112;
  max-height: 76vh;
  overflow: auto;
}
.flyout > div > * { padding: 24px 0 30px; }
.account-title { gap: 10px; font-size: 17px; font-weight: 700; }
.category-options { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; margin-top: 22px; }
.search-menu { width: min(460px,100%); margin-left: auto; }
.search-results { border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 6px; }
.search-results a { display: flex; align-items: center; gap: 14px; padding: 8px 0; }
.search-thumb { width: 56px; flex: none; border-radius: 9px; overflow: hidden; background: #f6f6f6; isolation: isolate; }
.search-thumb .catalog-photo { width: 82%; margin: 9%; }
.result-caption { flex: 1; min-width: 0; }
.result-caption > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; }
.result-caption small { font-size: 12px; margin-top: 3px; color: #777; }
.search-results b { font-size: 15px; }
.search-menu .account-title { justify-content: space-between; margin-bottom: 14px; }
.queries, .categories-menu nav { display: flex; flex-wrap: wrap; gap: 10px; }
.queries a { background: #f5f5f5; border-radius: 20px; padding: 8px 16px; }
.account-menu { display: grid; gap: 19px; margin-left: auto; width: 160px; }
.suggestions button { display: flex; gap: 12px; justify-content: space-between; padding: 12px 0; width: 100%; overflow-wrap: anywhere; }
.shop-head a:hover, .shop-head button:hover { color: #de4b15; }
.shop-head .wordmark:hover { color: #111; }
.reveal-enter-active, .reveal-leave-active { transition: opacity .16s, transform .16s; }
.reveal-enter-from, .reveal-leave-to { opacity: 0; transform: translateY(-6px); }
.mobile-menu, .mobile-search, .mobile-form { display: none; }
@media (max-width: 1150px) {
  .head-row { gap: 28px; }
  .head-actions { gap: 12px; margin-left: -8px; }
  .desktop-nav { gap: 20px; }
  .desktop-nav > * { font-size: 14px; }
  .wordmark img { width: 153px; }
}
@media (max-width: 980px) {
  .mobile-menu { display: inline-flex; }
  .desktop-nav { display: none; }
  .head-row { height: 68px; gap: 18px; }
  .head-actions { margin-left: 0; }
  .categories-menu nav { margin-bottom: 24px; justify-content: space-between; font-weight: bold; border-bottom: 1px solid #eee; padding-bottom: 22px; }
}
@media (max-width: 680px) {
  .head-row { height: 60px; gap: 10px; }
  .head-row > .market-search, .head-actions .likes { display: none; }
  .mobile-search, .mobile-form { display: flex; }
  .mobile-form { margin-bottom: 18px; }
  .head-actions { margin-left: auto; gap: 10px; }
  .wordmark img { width: clamp(103px, 34vw, 143px); height: 30px; }
  .category-options { gap: 18px 10px; grid-template-columns: repeat(3, 1fr); }
  .account-menu { width: 100%; }
}
</style>
