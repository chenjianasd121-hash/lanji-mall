<template>
  <div class="orders">
    <nav class="order-tabs" aria-label="订单状态">
      <button v-for="tab in tabs" :key="tab.name" :aria-pressed="filter === tab.name"
              @click="filter = tab.name">{{ tab.name }} <span>{{ tab.count }}</span></button>
    </nav>
    <p v-if="demo.error" class="problem" role="alert">{{ demo.error }}</p>
    <p v-if="notice" role="status" class="notice">{{ notice }}</p>
    <article v-for="order in filtered" :key="order.id" class="receipt">
      <header>
        <div>
          <h2>{{ order.store }}</h2>
          <small>{{ order.id }}&ensp;·&ensp;{{ new Date(order.date).toLocaleString('zh-CN', { hour12: false }) }}</small>
        </div>
        <strong>{{ labels[order.stage] }}</strong>
      </header>
      <RouterLink v-for="line in order.lines" :key="line.id + line.option" class="ordered-item"
                  :to="detailLink(itemById(line.id))">
        <div class="thumb">
          <ProductImage :index="itemById(line.id).image" :alt="itemById(line.id).goodsName" />
        </div>
        <div>
          <h3>{{ itemById(line.id).goodsName }}</h3>
          <small>{{ line.option }}&ensp;× {{ line.quantity }}</small>
        </div>
        <b>¥{{ (line.price * line.quantity).toLocaleString() }}</b>
      </RouterLink>
      <footer>
        <div>
          <small>{{ order.address }}</small>
          <div>合计&ensp;<b>¥{{ totalOf(order).toLocaleString() }}</b></div>
        </div>
        <div class="actions">
          <button v-if="order.stage === 'unpaid'" @click="execute('cancel',order)" :disabled="demo.busy">取消订单</button>
          <button v-if="action[order.stage]" class="buy-btn" :disabled="demo.busy"
                  @click="execute(action[order.stage][0], order)">{{ action[order.stage][1] }}</button>
          <RouterLink v-else-if="order.stage === 'paid'" :to="{ path: '/studio/seller', query: { shop: order.store, view: 'orders' } }">
            前往商家端模拟发货 →
          </RouterLink>
          <RouterLink v-else-if="order.stage === 'refund'" to="/studio/manager?view=returns">查看平台售后 →</RouterLink>
          <RouterLink v-else :to="detailLink(itemById(order.lines[0].id))">再次选购 →</RouterLink>
        </div>
      </footer>
    </article>
    <div v-if="!filtered.length" class="empty-state">
      <ShopIcon name="bag" :size="36" />
      <p>暂无{{ filter === '全部' ? '' : filter }}订单</p>
      <RouterLink class="buy-btn" to="/goodsList">去逛逛</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { usePreview } from "./preview";
import { itemById, totalOf, labels } from "./market.mjs";
import { detailLink } from "./config";
import ProductImage from "./ProductImage.vue";
import ShopIcon from "./ShopIcon.vue";

const demo = usePreview();
const filter = ref("全部");
const notice = ref("");
const options = { 全部: [], 待付款: ["unpaid"], 待发货: ["paid"], 待收货: ["shipped"], 已完成: ["complete"], 售后: ["refund","refunded"], 已取消: ["cancelled"] };
const action = { unpaid: ["pay", "模拟付款"], shipped: ["receive", "确认收货"], complete: ["request", "申请模拟退款"] };
const messages = { pay: "模拟付款成功，等待商家发货", cancel: "已取消，库存已恢复", receive: "收货成功", request: "已提交模拟退款申请" };
const listFor = name => demo.purchases.filter(order => !options[name].length || options[name].includes(order.stage));
const tabs = computed(() => Object.keys(options).map(name => ({ name, count: listFor(name).length })));
const filtered = computed(() => listFor(filter.value));
async function execute(type, order) {
  notice.value = "";
  if (await demo.run({ type, id: order.id })) {
    notice.value = messages[type] + " · 全程不涉及真实资金";
    filter.value = "全部";
  }
}
</script>

<style scoped>
.orders { max-width: 1040px; margin: auto; }
.order-tabs { display: flex; gap: 24px; overflow-x: auto; white-space: nowrap; margin: 24px 0; border-bottom: 1px solid #eee; }
.order-tabs button { padding: 12px 0; color: #757575; border-bottom: 2px solid transparent; }
.order-tabs button[aria-pressed="true"] { color: #111; font-weight: bold; border-color: #111; }
.order-tabs span { font-size: 12px; margin-left: 4px; }
.receipt { border: 1px solid #e6e6e6; border-radius: 16px; margin: 18px 0; overflow: hidden; }
header, footer, .ordered-item, .actions { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
header, footer { flex-wrap: wrap; padding: 20px 26px; }
header { background: #f7f7f6; }
header strong { color: #be420c; }
h2, h3, b { font-size: 16px; }
.ordered-item { padding: 20px 0; margin: 0 26px; border-bottom: 1px solid #eee; }
.ordered-item div:nth-child(2) { flex: 1; }
.thumb { width: 84px; padding: 7px; background: #f6f6f6; border-radius: 10px; isolation: isolate; }
small { color: #696969; display: block; margin: 4px 0; font-size: 13px; }
.actions .buy-btn { height: 38px; font-size: 14px; padding-inline: 20px; }
.actions a:hover { color: var(--flare); }
.problem { color: #af320c; }
.notice { padding: 12px 20px; background: #eaf6ec; color: #175330; border-radius: 8px; }
@media(max-width:680px) {
  .order-tabs { gap: 16px; }
  .thumb { width: 58px; }
  h3, b { font-size: 14px; }
  .ordered-item { margin: 0 14px; gap: 10px; }
  header, footer { padding: 14px; gap: 10px; }
  small { font-size: 11px; }
}
</style>
