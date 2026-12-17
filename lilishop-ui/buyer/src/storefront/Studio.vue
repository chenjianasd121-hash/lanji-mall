<template>
  <div class="market studio">
    <aside>
      <RouterLink class="studio-logo" to="/"><img :src="brand.logo" :alt="brand.name + '首页'" /></RouterLink>
      <div class="identity">
        <ShopIcon :name="manager ? 'grid' : 'shop'" :size="19" />
        <span>{{ manager ? '平台运营' : '商家工作台' }}</span>
      </div>
      <nav aria-label="工作台导航">
        <button v-for="entry in sections" :key="entry.key" :aria-current="view === entry.key ? 'page' : null" @click="go(entry.key)">
          <ShopIcon :name="entry.icon" :size="19" />{{ entry.title }}
          <b v-if="entry.count">{{ entry.count }}</b>
        </button>
      </nav>
      <div class="studio-links">
        <RouterLink :to="manager ? '/studio/seller' : '/studio/manager'"><ShopIcon name="swap" :size="18" />{{ manager ? '切换至商家' : '切换至平台' }}</RouterLink>
        <RouterLink to="/home/MyOrder"><ShopIcon name="bag" :size="18" />买家订单</RouterLink>
        <RouterLink to="/"><ShopIcon name="left" :size="18" />返回商城</RouterLink>
      </div>
    </aside>
    <main>
      <header class="mast">
        <div><span>{{ manager ? "平台运营" : "商家工作台" }}</span><ShopIcon name="right" :size="15" />{{ current.title }}</div>
        <div class="links-mobile">
          <RouterLink :to="manager ? '/studio/seller' : '/studio/manager'">{{ manager ? '商家端' : '运营端' }}</RouterLink>
          <RouterLink to="/home/MyOrder">买家订单</RouterLink>
        </div>
        <div><span class="status-dot"></span>本地演示 <span class="avatar">{{ manager ? '运' : shop[0] }}</span></div>
      </header>
      <div class="workspace">
        <div class="title-row">
          <div>
            <h1>{{ current.title }}</h1>
            <p>{{ manager ? '全平台 · ' + shops.length + ' 家店铺' : shop }}&ensp;/&ensp;{{ today }}</p>
          </div>
          <label class="shop-select" v-if="!manager">
            <ShopIcon name="shop" :size="18" />
            <select :value="shop" aria-label="切换演示店铺" @change="go(view, $event.target.value)">
              <option v-for="s in shops" :key="s">{{ s }}</option>
            </select>
          </label>
          <button v-else-if="view === 'home'" class="dark-action" @click="go('items')">商品审核 <ShopIcon name="arrow" :size="17" /></button>
        </div>
        <div v-if="demo.error || notice" :class="['flash', { error: demo.error }]" role="status">
          {{ demo.error || notice }}
          <button aria-label="关闭提示" @click="demo.error = notice = ''"><ShopIcon name="close" :size="16" /></button>
        </div>
        <template v-if="view === 'home'">
          <div class="stats">
            <button v-for="stat in stats" :key="stat.title" class="panel stat" @click="go(stat.target, shop, stat.filter)">
              <div><span>{{ stat.title }}</span><ShopIcon :name="stat.icon" :size="19" /></div>
              <strong>{{ stat.value }}</strong>
              <small>{{ stat.hint }}</small>
            </button>
          </div>
          <div class="analytics">
            <StudioTrend class="panel" :orders="orders" />
            <section class="panel ranking">
              <header><h2>热销商品</h2><small>近 7 天</small></header>
              <RouterLink v-for="(p,i) in best" :key="p.id" :to="detailLink(p)">
                <span>{{ i + 1 }}</span>
                <div class="photo"><ProductImage :index="p.image" :alt="p.goodsName" /></div>
                <div class="info"><b>{{ p.goodsName }}</b><small>售出 {{ p.units }} 件</small></div>
                <b>{{ money(p.revenue) }}</b>
              </RouterLink>
              <p v-if="!best.length">暂无在售商品成交</p>
            </section>
          </div>
        </template>
        <section class="panel listing">
          <header>
            <h2>{{ view === "home" ? "最近订单" : current.title }}<small v-if="view !== 'home'">{{ rows.length }}</small></h2>
            <button class="see-all" v-if="view === 'home'" @click="go('orders')">查看全部 <ShopIcon name="arrow" :size="16" /></button>
            <div class="filters" v-else>
              <div class="search-field"><ShopIcon name="search" :size="17" />
                <input type="search" v-model.trim="term" :placeholder="placeholder" :aria-label="placeholder" maxlength="80" />
              </div>
              <select v-if="view !== 'shops'" aria-label="筛选状态" v-model="filter">
                <option value="">全部状态</option>
                <option v-for="(label, key) in filters" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>
          </header>
          <div class="table-wrap">
            <table>
              <thead><tr><th v-for="col in columns" :key="col">{{ col }}</th></tr></thead>
              <tbody v-if="view === 'items'">
                <tr v-for="p in pageRows" :key="p.id">
                  <td><div class="item-name">
                    <div class="photo"><ProductImage :index="p.image" :alt="p.goodsName" /></div>
                    <div><b>{{ p.goodsName }}</b><small>{{ manager ? p.storeName : p.category }}</small></div>
                  </div></td>
                  <td>{{ money(p.price) }}</td><td>{{ p.stock }}</td>
                  <td><span :class="['tag',p.status]">{{ visibility[p.status] }}</span></td>
                  <td>
                    <button v-if="!manager" @click="edit(p)">编辑</button>
                    <button v-if="!manager && p.status === 'hidden'" @click="run('submit', p)">提交审核</button>
                    <button v-if="p.status === 'online'" @click="run('hide',p)">下架</button>
                    <template v-if="manager && p.status === 'pending'">
                      <button @click="run('publish',p)">通过上架</button>
                      <button @click="run('reject',p)">驳回</button>
                    </template>
                    <span v-if="manager && p.status === 'hidden'">待商家提交</span>
                  </td>
                </tr>
              </tbody>
              <tbody v-else-if="view === 'shops'">
                <tr v-for="s in pageRows" :key="s.name">
                  <td><b>{{ s.name }}</b></td><td>{{ s.online }}</td><td>{{ s.pending }}</td>
                  <td>{{ money(s.volume) }}</td>
                  <td><RouterLink :to="{ path: '/studio/seller', query: { shop: s.name } }">查看商家工作台 →</RouterLink></td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr v-for="o in pageRows" :key="o.id">
                  <td><b>{{ o.id }}</b><small>{{ fmt(o.date) }}</small></td>
                  <td><div class="item-name">
                    <div class="photo"><ProductImage :index="itemById(o.lines[0].id).image" alt="" /></div>
                    <div><b>{{ itemById(o.lines[0].id).goodsName }}</b><small>{{ manager ? o.store : o.lines[0].option }} · 共 {{ units(o) }} 件</small></div>
                  </div></td>
                  <td><b>{{ money(totalOf(o)) }}</b></td>
                  <td><span :class="['tag',o.stage]">{{ labels[o.stage] }}</span></td>
                  <td>
                    <button v-if="!manager && o.stage === 'paid'" @click="run('ship', o)">模拟发货</button>
                    <button v-if="manager && o.stage === 'refund'" @click="run('approve',o)">同意退款</button>
                    <button v-if="manager && o.stage === 'refund'" @click="run('deny',o)">驳回</button>
                    <button @click="selected = o">详情</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="!rows.length" class="empty">暂无匹配记录</div>
          <footer v-if="pages > 1 && view !== 'home'">
            <button aria-label="上一页" :disabled="page === 1" @click="page--"><ShopIcon name="left" :size="17" /></button>
            {{ page }} / {{ pages }}
            <button aria-label="下一页" :disabled="page === pages" @click="page++"><ShopIcon name="right" :size="17" /></button>
          </footer>
        </section>
        <p class="footnote">模拟经营数据 · EX 为历史样例，LS 为本机体验订单。所有操作仅在演示环境生效。</p>
      </div>
    </main>
    <el-dialog v-model="open" :title="draft ? '编辑商品' : '订单详情'" width="min(92vw, 470px)" destroy-on-close>
      <form v-if="draft" class="edit" @submit.prevent="run('edit', draft)">
        <h3>{{ draft.goodsName }}</h3>
        <label>售价（元）<input type="number" v-model.number="draft.price" min="1" max="999999" required /></label>
        <label>可售库存（件）<input type="number" v-model.number="draft.stock" min="0" max="99999" required /></label>
        <template v-if="draft.revision !== demo.market.revision">
          <p role="alert">店铺数据有更新，请重新载入商品并核对库存后再保存。</p>
          <button type="button" class="dark-action" @click="edit(demo.catalog.find(p => p.id === draft.id))">重新载入商品</button>
        </template>
        <template v-else>
          <p v-if="demo.error" role="alert">{{ demo.error }}</p>
          <button class="dark-action" :disabled="demo.busy">保存修改</button>
        </template>
      </form>
      <div v-if="selected" class="order-detail">
        <h3>{{ selected.store }}</h3>
        <p>{{ selected.id }}&ensp;{{ labels[selected.stage] }}</p>
        <p>{{ selected.address }}</p>
        <p v-for="line in selected.lines" :key="line.id + line.option">{{ itemById(line.id).goodsName }} · {{ line.option }} × {{ line.quantity }}</p>
        <h3>合计 {{ money(totalOf(selected)) }}</h3>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { usePreview } from "./preview";
import { totalOf, labels, shops, itemById, settled, visibility } from "./market.mjs";
import { detailLink } from "./config";
import ShopIcon from "./ShopIcon.vue";
import ProductImage from "./ProductImage.vue";
import StudioTrend from "./StudioTrend.vue";
import { brand } from "../../../shared/brand/site.mjs";
import "./market.css";

const demo = usePreview();
const route = useRoute();
const router = useRouter();
const manager = computed(() => route.name === "ManagerStudio");
const shop = computed(() => shops.includes(route.query.shop) ? route.query.shop : shops[0]);
const today = new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long" });
const term = ref("");
const filter = ref("");
const page = ref(1);
const selected = ref(null);
const draft = ref(null);
const notice = ref("");
const open = computed({
  get: () => !!(draft.value || selected.value),
  set: () => { draft.value = null; selected.value = null; },
});
const money = value => "¥" + value.toLocaleString("zh-CN");
const units = o => o.lines.reduce((n,l) => n + l.quantity, 0);
const fmt = date => new Date(date).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
const orders = computed(() => demo.market.orders.filter(o => manager.value || o.store === shop.value));
const items = computed(() => demo.catalog.filter(p => manager.value || p.storeName === shop.value));
const pending = computed(() => orders.value.filter(o => o.stage === "paid").length);
const returns = computed(() => orders.value.filter(o => o.stage === "refund").length);
const checks = computed(() => items.value.filter(p => p.status === "pending").length);
const sections = computed(() => [
  { key: "home", title: "经营概览", icon: "grid" },
  { key: "orders", title: "订单管理", icon: "orders", count: manager.value ? 0 : pending.value },
  { key: "items", title: manager.value ? "商品审核" : "商品管理", icon: "box", count: checks.value },
  ...(manager.value ? [{ key: "shops", title: "店铺管理", icon: "shop" }] : []),
  { key: "returns", title: "售后管理", icon: "returns", count: returns.value },
]);
const current = computed(() => sections.value.find(s => s.key === route.query.view) || sections.value[0]);
const view = computed(() => current.value.key);
const filters = computed(() => {
  if (view.value === "items") return visibility;
  if (view.value === "returns") return { refund: "售后中", refunded: "已退款" };
  return labels;
});
const placeholder = computed(() => view.value === "shops" ? "搜索店铺" : view.value === "items" ? "搜索商品、店铺" : "搜索订单、商品或店铺");
function go(key, name = shop.value, status) {
  const query = {};
  if (key !== "home") query.view = key;
  if (!manager.value) query.shop = name;
  if (status) query.status = status;
  router.push({ name: route.name, query });
}
watch(() => route.fullPath, () => {
  term.value = notice.value = "";
  filter.value = Object.hasOwn(filters.value, route.query.status) ? route.query.status : "";
  open.value = false;
  page.value = 1;
}, { immediate: true });
watch([term,filter], () => { page.value = 1; });
const billed = orders => orders.filter(settled).reduce((sum,o) => sum + totalOf(o), 0);
const week = computed(() => {
  const start = new Date();
  start.setHours(0,0,0,0);
  start.setDate(start.getDate() - 6);
  return orders.value.filter(o => o.date >= +start && settled(o));
});
const stats = computed(() => {
  const volume = billed(week.value);
  const count = week.value.length;
  return [
    { title: "近 7 天成交额", value: money(volume), hint: "已付款 · 扣除已退款", icon: "graph", target: "orders" },
    { title: "近 7 天成交订单", value: count, hint: "客单价 " + money(Math.round(volume / (count || 1))), icon: "orders", target: "orders" },
    { title: "待发货", value: pending.value, hint: "查看待处理订单 →", icon: "box", target: "orders", filter: "paid" },
    manager.value ? { title: "待审核商品", value: checks.value, hint: "进入商品审核 →", icon: "shop", target: "items", filter: "pending" }
      : { title: "在售商品", value: items.value.filter(p => p.status === "online").length, hint: "可售库存 " + items.value.filter(p => p.status === "online").reduce((n,p) => n + p.stock,0) + " 件", icon: "shop", target: "items", filter: "online" },
  ];
});
const best = computed(() => {
  const result = items.value.filter(p => p.status === "online").map(p => ({ ...p, revenue: 0, units: 0 }));
  week.value.forEach(o => o.lines.forEach(line => {
    const p = result.find(i => i.id === line.id);
    if (p) { p.units += line.quantity; p.revenue += line.price * line.quantity; }
  }));
  return result.filter(p => p.units).sort((a,b) => b.units - a.units || b.revenue - a.revenue).slice(0,4);
});
const columns = computed(() => {
  if (view.value === "items") return ["商品","单价","库存","状态","操作"];
  if (view.value === "shops") return ["店铺名称","在售商品","待发货","累计成交额","操作"];
  return ["订单编号","商品信息","订单金额","订单状态","操作"];
});
const rows = computed(() => {
  const matches = value => value.toLowerCase().includes(term.value.toLowerCase());
  const status = key => !filter.value || key === filter.value;
  if (view.value === "items") {
    return items.value.filter(p => status(p.status) && matches(p.goodsName + p.storeName))
      .sort((a,b) => Number(b.status === "pending") - Number(a.status === "pending"));
  }
  if (view.value === "shops") {
    return shops.filter(matches).map(name => {
      const ordersFor = orders.value.filter(o => o.store === name);
      return {
        name, online: items.value.filter(p => p.storeName === name && p.status === "online").length,
        pending: ordersFor.filter(o => o.stage === "paid").length, volume: billed(ordersFor),
      };
    }).sort((a,b) => b.volume - a.volume);
  }
  return orders.value.filter(o => Object.hasOwn(filters.value,o.stage) && status(o.stage)
    && matches(o.id + o.store + o.lines.map(l => itemById(l.id).goodsName).join(" ")));
});
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / 10)));
watch(pages, max => { page.value = Math.min(page.value, max); });
const pageRows = computed(() => view.value === "home" ? rows.value.slice(0,5) : rows.value.slice((page.value - 1)*10,page.value*10));

function edit(product) {
  draft.value = { ...product, revision: demo.market.revision };
  demo.error = "";
}
async function run(type, record) {
  const messages = {
    hide: "商品已下架", submit: "已提交平台审核", publish: "审核通过，商品已上架", reject: "已驳回申请",
    approve: "已模拟退款并恢复库存", deny: "已驳回退款申请", edit: "商品信息已更新", ship: "已发货，买家可确认收货",
  };
  const cmd = { type, id: record.id, store: record.storeName || shop.value };
  if (type === "edit") Object.assign(cmd, { price: record.price, stock: record.stock, revision: record.revision });
  if (await demo.run(cmd)) {
    open.value = false;
    notice.value = messages[type];
  }
}
</script>

<style scoped src="./studio.css"></style>
