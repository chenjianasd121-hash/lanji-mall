<template>
  <div class="market">
    <ShopHeader />
    <main class="market-width inner-page">
      <div class="section-head">
        <h1 class="page-title">{{ reviewing ? "核对订单" : title }}</h1>
        <RouterLink class="all-link" to="/goodsList">继续选购 <ShopIcon name="arrow" :size="17" /></RouterLink>
      </div>
      <PreviewOrders v-if="route.name === 'PreviewOrders'" />
      <section v-else-if="route.name === 'StoreList' && stores.length" class="stores">
        <RouterLink v-for="store in stores" :key="store.name" :to="catalogLink({ keyword: store.name })">
          <div class="assortment">
            <ProductImage v-for="item in store.items.slice(0, 3)" :key="item.id" :index="item.image" :alt="item.goodsName" />
          </div>
          <h2>{{ store.name }} <ShopIcon name="arrow" /></h2>
        </RouterLink>
      </section>
      <ProductGrid v-else-if="route.name === 'PreviewFavorites' && demo.favorites.length" :items="demo.favorites" />
      <div v-else-if="isBag && demo.bag.length" class="bag-layout">
        <div>
          <fieldset v-if="reviewing">
            <legend>选择模拟自提地点</legend>
            <label v-for="location in addresses" :key="location">
              <input type="radio" name="pickup" v-model="address" :value="location" />
              {{ location }}
            </label>
          </fieldset>
          <div v-for="(line, index) in lines" :key="line.item.id + line.option" class="bag-line">
            <RouterLink :to="detailLink(line.item)" class="thumb">
              <ProductImage :index="line.item.image" :alt="line.item.goodsName" />
            </RouterLink>
            <div class="line-info">
              <small>{{ line.item.storeName }}</small>
              <RouterLink :to="detailLink(line.item)"><h2>{{ line.item.goodsName }}</h2></RouterLink>
              <p>{{ line.option }} · ¥{{ line.item.price }}</p>
              <QuantityField v-if="!reviewing" :value="line.quantity" @change="demo.setQuantity(index, $event)" />
              <span v-else>× {{ line.quantity }}</span>
            </div>
            <div class="line-actions">
              <strong>¥{{ line.item.price * line.quantity }}</strong>
              <button v-if="!reviewing" @click="demo.setQuantity(index, 0)">移除</button>
            </div>
          </div>
        </div>
        <aside>
          <h2>订单明细</h2>
          <div><span>商品数量</span>{{ demo.count }} 件</div>
          <div><span>运费</span>免运费</div>
          <div class="total"><span>合计</span>¥ {{ $filters.unitPrice(total) }}</div>
          <p v-if="storeCount > 1">按店铺拆为 {{ storeCount }} 笔订单，分别付款和发货。</p>
          <p>仅供本地体验，不会扣款或真实发货。</p>
          <p v-if="issue || demo.error" class="issue" role="alert">{{ issue || demo.error }}</p>
          <button v-if="!reviewing" class="buy-btn" @click="reviewing = true" :disabled="!!issue">去结算 <ShopIcon name="arrow" :size="18" /></button>
          <template v-else>
            <button class="buy-btn" @click="submit" :disabled="demo.busy || !!issue">确认模拟订单</button>
            <button class="back" @click="reviewing = false">返回购物袋</button>
          </template>
        </aside>
      </div>
      <div v-else class="empty-state">
        <ShopIcon :name="empty.icon" :size="40" />
        <p>{{ empty.label }}</p>
        <RouterLink class="buy-btn" :to="route.name === 'StoreList' ? '/storeList' : '/goodsList'">
          {{ route.name === 'StoreList' ? '全部店铺' : '去逛逛' }}
        </RouterLink>
      </div>
      <details v-if="route.name === 'PreviewOrders' && demo.orders.length" class="orders">
        <summary>早期模拟订单（{{ demo.orders.length }}）</summary>
        <article v-for="order in demo.orders" :key="order.date">
          <header>模拟订单 · {{ new Date(order.date).toLocaleString("zh-CN") }}</header>
          <RouterLink v-for="line in resolveItems(order.lines)" :key="line.item.id + line.option"
                      :to="detailLink(line.item)" class="bag-line">
            <div class="thumb"><ProductImage :index="line.item.image" :alt="line.item.goodsName" /></div>
            <div class="line-info">
              <small>{{ line.item.storeName }}</small>
              <h2>{{ line.item.goodsName }}</h2>
              <p>{{ line.option }} × {{ line.quantity }}</p>
            </div>
            <strong>¥{{ line.item.price * line.quantity }}</strong>
          </RouterLink>
        </article>
      </details>
    </main>
    <ShopFooter />
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ShopHeader from "./ShopHeader.vue";
import ShopFooter from "./ShopFooter.vue";
import ShopIcon from "./ShopIcon.vue";
import ProductGrid from "./ProductGrid.vue";
import ProductImage from "./ProductImage.vue";
import QuantityField from "./QuantityField.vue";
import { catalogLink, detailLink } from "./config";
import { usePreview } from "./preview";
import { addresses } from "./market.mjs";
import PreviewOrders from "./PreviewOrders.vue";

const demo = usePreview();
const route = useRoute();
const router = useRouter();
const isBag = computed(() => route.name === "Cart");
const title = computed(() => ({ StoreList: "精选店铺", Cart: "购物袋" }[route.name] || route.meta.title));
const reviewing = ref(false);
const address = ref(addresses[0]);
watch(() => route.name, () => { reviewing.value = false; });
const empty = computed(() => ({
  StoreList: { icon: "shop", label: "没有找到符合条件的店铺" },
  PreviewOrders: { icon: "bag", label: "暂时没有订单" },
  PreviewFavorites: { icon: "heart", label: "还没有收藏的商品" },
  Cart: { icon: "bag", label: "购物袋还是空的" },
}[route.name]));

const stores = computed(() => {
  const keyword = String(route.query.keyword || "").toLowerCase();
  const products = demo.available;
  const names = [...new Set(products.map(item => item.storeName))];
  return names.filter(name => name.toLowerCase().includes(keyword))
    .map(name => ({ name, items: products.filter(item => item.storeName === name) }));
});

function resolveItems(bag) {
  return bag.map(line => ({ ...line, item: demo.catalog.find(p => p.id === line.id) }));
}
const lines = computed(() => resolveItems(demo.bag));
const total = computed(() => lines.value.reduce((sum, line) => sum + line.item.price * line.quantity, 0));

const storeCount = computed(() => new Set(lines.value.map(line => line.item.storeName)).size);
const issue = computed(() => {
  const counts = {};
  for (const line of lines.value) {
    if (line.item.status !== "online") return line.item.goodsName + "已下架，请移除";
    counts[line.id] = (counts[line.id] || 0) + line.quantity;
    if (counts[line.id] > line.item.stock) return line.item.goodsName + "库存不足，剩余 " + line.item.stock + " 件";
  }
  return "";
});
async function submit() {
  if (await demo.checkout(address.value)) router.push("/home/MyOrder");
}
</script>

<style scoped>
.stores { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 32px 20px; }
.stores h2 { display: flex; justify-content: space-between; align-items: center; }
.stores a:hover { color: var(--flare); }
.assortment {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  align-content: center;
  padding: 6%;
  background: #f6f6f6;
  border-radius: 14px;
  aspect-ratio: 2;
  isolation: isolate;
  margin-bottom: 14px;
}
.bag-layout { display: grid; grid-template-columns: 1fr min(32%,410px); gap: 5%; }
.bag-line { padding: 24px 0; display: flex; gap: 24px; border-top: 1px solid #eaeaea; align-items: center; }
.thumb { flex: none; width: clamp(95px,11vw,155px); background: #f6f6f6; border-radius: 12px; padding: 12px; isolation: isolate; }
.line-info { flex: 1; }
small, p, .line-actions button { font-size: 13px; color: #747474; }
h2 { font-size: 18px; font-weight: 650; }
.line-info h2 { margin: 5px 0; }
p { margin: 6px 0 16px; }
.line-actions { text-align: right; }
.line-actions button { display: block; text-decoration: underline; margin: 18px 0 0 auto; }
strong { font-size: 18px; }
aside { background: #f6f6f6; border-radius: 16px; padding: 27px; align-self: start; }
aside > div { margin-top: 22px; display: flex; justify-content: space-between; }
.total { border-top: 1px solid #ddd; font-size: 20px; font-weight: bold; padding: 18px 0 10px; }
aside .buy-btn, aside .back { width: 100%; }
.back { margin-top: 16px; }
fieldset { border: 0; padding: 0; margin: 0 0 26px; }
legend { font-weight: 700; font-size: 17px; margin-bottom: 12px; }
label { display: flex; padding: 13px 16px; gap: 10px; border-radius: 10px; border: 1px solid #eee; margin-top: 8px; align-items: center; cursor: pointer; }
label:has(:checked) { border-color: #171717; }
input { accent-color: #171717; }
.issue { color: #b42a0c; }
.buy-btn:disabled { background: #999; cursor: default; }
summary { cursor: pointer; padding: 20px 0; }
.orders header { padding: 14px; background: #f5f5f5; font-weight: bold; }
.orders .thumb { max-width: 100px; }
@media(max-width: 940px) {
  .stores { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .bag-layout { grid-template-columns: 1fr; gap: 28px; }
}
@media(max-width: 680px) {
  .stores { grid-template-columns: 1fr; }
  .bag-line { gap: 12px; }
  h2, strong { font-size: 15px; }
  .line-info small { font-size: 11px; }
  .thumb { width: 24%; padding: 6px; }
}
</style>
