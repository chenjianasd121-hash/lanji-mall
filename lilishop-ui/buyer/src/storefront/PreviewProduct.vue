<template>
  <div class="market">
    <ShopHeader />
    <main v-if="item" class="market-width inner-page">
      <nav class="crumb" aria-label="面包屑">
        <RouterLink to="/">首页</RouterLink>
        <ShopIcon name="right" :size="14" />
        <RouterLink :to="catalogLink({ keyword: item.category })">{{ item.category }}</RouterLink>
        <ShopIcon name="right" :size="14" />
        <span>{{ item.goodsName }}</span>
      </nav>
      <div class="product-detail">
        <div class="showcase">
          <ProductImage :index="item.image" :alt="item.goodsName" />
        </div>
        <div class="details">
          <RouterLink class="all-link" :to="catalogLink({ keyword: item.storeName })">
            <ShopIcon name="shop" :size="17" /> {{ item.storeName }} <ShopIcon name="right" :size="14" />
          </RouterLink>
          <h1>{{ item.goodsName }}</h1>
          <strong class="price">¥ {{ $filters.unitPrice(item.price).replace(/\.00$/, '') }}</strong>
          <p>{{ item.description }}</p>
          <div class="options">
            <h2>选择规格</h2>
            <div class="sizes">
              <button v-for="opt in item.options" :key="opt" :aria-pressed="option === opt"
                      @click="option = opt; added = false">{{ opt }}</button>
            </div>
          </div>
          <div class="quantity">
            <h2>数量</h2>
            <QuantityField :value="quantity" :max="item.stock" @change="quantity = $event; added = false; warning = ''" />
            <small>库存 {{ item.stock }} 件</small>
          </div>
          <div class="purchase">
            <button class="buy-btn" :disabled="!item.stock" @click="add">
              <ShopIcon :name="added ? 'check' : 'bag'" :size="19" />
              {{ !item.stock ? "暂时售罄" : added ? "已加入购物袋" : "加入购物袋" }}
            </button>
            <button class="icon-action" aria-label="收藏商品" :aria-pressed="demo.likes.includes(item.id)" @click="demo.toggleLike(item.id)">
              <ShopIcon name="heart" />
            </button>
          </div>
          <div v-if="warning" class="added" role="alert">{{ warning }}</div>
          <div v-if="added" class="added" role="status">
            <span>购物袋中共 {{ demo.count }} 件商品</span>
            <RouterLink to="/cart" class="all-link">查看购物袋 <ShopIcon name="arrow" :size="17" /></RouterLink>
          </div>
        </div>
      </div>
      <section>
        <div class="section-head"><h2>你可能喜欢 <small>MORE PICKS</small></h2></div>
        <ProductGrid :items="related" />
      </section>
    </main>
    <div v-else class="empty-state">
      <p>未找到这件商品</p>
      <RouterLink class="buy-btn" to="/goodsList">查看全部商品</RouterLink>
    </div>
    <ShopFooter />
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import ShopHeader from "./ShopHeader.vue";
import ShopFooter from "./ShopFooter.vue";
import ProductImage from "./ProductImage.vue";
import ShopIcon from "./ShopIcon.vue";
import ProductGrid from "./ProductGrid.vue";
import QuantityField from "./QuantityField.vue";
import { catalogLink } from "./config";
import { usePreview } from "./preview";

const demo = usePreview();
const route = useRoute();
const quantity = ref(1);
const added = ref(false);
const option = ref("");
const warning = ref("");
const item = computed(() => demo.available.find(p => p.id === route.query.skuId));
const related = computed(() => {
  const rest = demo.available.filter(p => p !== item.value);
  const sameCategory = p => p.category === item.value.category;
  return [...rest.filter(sameCategory), ...rest.filter(p => !sameCategory(p))].slice(0,4);
});

watch(() => item.value?.id, () => {
  const current = item.value;
  warning.value = "";
  option.value = current?.options[0];
  quantity.value = 1;
  added.value = false;
  if (current) document.title = current.goodsName + " · 岚集 LANJI";
}, { immediate: true });

function add() {
  added.value = demo.add(item.value.id, option.value, quantity.value);
  warning.value = added.value ? "" : "已超过可购买数量，请检查购物袋。";
}
</script>

<style scoped>
.crumb, .purchase, .quantity, .added, .sizes { display: flex; align-items: center; gap: 12px; }
.crumb { font-size: 13px; color: #777; margin-bottom: 26px; flex-wrap: wrap; }
.crumb a:hover { color: black; }
.product-detail {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  align-items: center;
  gap: 7%;
  margin: 0 auto 72px;
  max-width: 1320px;
}
.showcase { background: #f6f6f6; border-radius: 16px; padding: 11%; isolation: isolate; }
.details { max-width: 540px; }
h1 { font-size: clamp(24px, 2.25vw, 40px); line-height: 1.35; font-weight: 750; margin: 16px 0 12px; }
.price { font-size: clamp(24px,1.9vw,36px); }
.details p { font-size: 15px; color: #666; margin: 18px 0 27px; line-height: 1.9; }
h2 { font-size: 15px; font-weight: 600; }
.options { border-top: 1px solid #eee; padding-top: 24px; }
.sizes { margin-top: 14px; gap: 9px; flex-wrap: wrap; }
.sizes button { padding: 9px 16px; min-width: 50px; border-radius: 7px; border: 1px solid #ddd; }
.sizes button[aria-pressed="true"] { border-color: #111; background: #161616; color: white; }
.quantity { margin: 28px 0 36px; gap: 24px; }
.purchase .buy-btn { height: 52px; flex: 1; gap: 10px; }
.purchase .buy-btn:disabled { background: #999; cursor: default; }
.quantity small { color: #666; }
.purchase .icon-action { border-radius: 50%; border: 1px solid #ddd; width: 52px; height: 52px; }
.added { justify-content: space-between; margin-top: 18px; font-size: 13px; color: #555; }
@media (max-width: 780px) {
  .product-detail { grid-template-columns: 1fr; gap: 24px; margin-bottom: 48px; }
  .details { max-width: none; }
  .crumb { gap: 6px; font-size: 12px; margin-bottom: 16px; }
  .crumb span { max-width: 50%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .showcase { padding: 8%; }
  h1 { margin: 10px 0; }
  .quantity { margin: 20px 0 26px; }
}
</style>
