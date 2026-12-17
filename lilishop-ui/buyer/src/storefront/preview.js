import { defineStore } from "pinia";
import { markRaw } from "vue";
import { applyCommand, catalogFor, initialMarket } from "./market.mjs";

export function previewGoods({ keyword = "", sort, order, pageNumber, pageSize }) {
  const terms = keyword.toLowerCase().split(/\s+/);
  const filtered = usePreview().available.filter(item => {
    const text = [item.goodsName, item.storeName, item.category, item.description].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });
  if (["price", "buyCount", "commentNum"].includes(sort)) {
    filtered.sort((a, b) => (a[sort] - b[sort]) * (order === "asc" ? 1 : -1));
  } else if (sort === "releaseTime") {
    filtered.sort((a, b) => b.image - a.image);
  }
  const start = (pageNumber - 1) * pageSize;
  return {
    success: true,
    result: { records: filtered.slice(start, start + pageSize), total: filtered.length },
  };
}

const key = "lilishop:storefront-preview:v1";
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved?.bag) && Array.isArray(saved?.likes) && Array.isArray(saved?.orders)) return saved;
  } catch {
    // Ignore stale or unavailable browser storage.
  }
  return { bag: [], likes: [], orders: [] };
}

const endpoint = "/__lili/market";
const marketKey = "lilishop:demo-catalog:v1";

function startMarket() {
  if (!import.meta.env.DEV) {
    try {
      const cached = JSON.parse(localStorage.getItem(marketKey));
      if (cached?.inventory && Array.isArray(cached.orders)) return cached;
    } catch { /* Use fresh examples when the browser disables local storage. */ }
  }
  return initialMarket();
}

export const usePreview = defineStore("storefrontPreview", {
  state: () => ({ ...restore(), market: markRaw(startMarket()), busy: false, error: "" }),
  getters: {
    catalog: state => catalogFor(state.market),
    available() { return this.catalog.filter(p => p.status === "online"); },
    count: state => state.bag.reduce((sum, line) => sum + line.quantity, 0),
    favorites() { return this.available.filter(item => this.likes.includes(item.id)); },
    purchases: state => state.market.orders.filter(order => !order.example),
  },
  actions: {
    async refresh() {
      if (!import.meta.env.DEV || this.busy) return;
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !data.inventory) throw new Error();
        if (data.revision >= this.market.revision && !this.busy) this.market = markRaw(data);
        if (!this.busy) this.error = "";
      } catch { this.error = "本地演示服务暂时不可用，请刷新后重试"; }
    },
    async run(command) {
      if (this.busy) return false;
      this.busy = true;
      this.error = "";
      try {
        const body = { revision: this.market.revision, ...command };
        if (import.meta.env.DEV) {
          const response = await fetch(endpoint, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
          });
          const data = await response.json();
          if (!response.ok) {
            if (data.current) this.market = markRaw(data.current);
            this.error = data.error || "操作失败，请重试";
            return false;
          }
          this.market = markRaw(data);
        } else {
          const updated = applyCommand(this.market, body);
          localStorage.setItem(marketKey, JSON.stringify(updated));
          this.market = markRaw(updated);
        }
        try {
          localStorage.setItem("lilishop:demo-revision", String(this.market.revision));
        } catch { /* The server has already saved the transaction. */ }
        return true;
      } catch (err) {
        this.error = import.meta.env.DEV ? "操作未确认，请刷新后核对" : err.message;
        return false;
      } finally {
        this.busy = false;
      }
    },
    save() {
      try {
        const { bag, likes, orders } = this;
        localStorage.setItem(key, JSON.stringify({ bag, likes, orders }));
      } catch { /* Current tab stays usable in private browsing. */ }
    },
    restoreBag() {
      this.$patch(restore());
    },
    toggleLike(id) {
      if (this.likes.includes(id)) this.likes = this.likes.filter(value => value !== id);
      else this.likes.push(id);
      this.save();
    },
    add(id, option, quantity) {
      const item = this.available.find(p => p.id === id);
      const taken = this.bag.filter(line => line.id === id).reduce((n, line) => n + line.quantity, 0);
      if (!item || taken + quantity > item.stock) return false;
      const line = this.bag.find(item => item.id === id && item.option === option);
      if (line && line.quantity + quantity > 99) return false;
      if (line) line.quantity += quantity;
      else this.bag.push({ id, option, quantity });
      this.save();
      return true;
    },
    setQuantity(index, quantity) {
      if (quantity === 0) this.bag.splice(index, 1);
      else this.bag[index].quantity = quantity;
      this.save();
    },
    async checkout(address) {
      const lines = this.bag.map(line => ({ ...line, price: this.market.inventory[line.id].price }));
      if (!await this.run({ type: "checkout", address, lines })) return false;
      this.bag = [];
      this.save();
      return true;
    },
  },
});

export async function connectPreview() {
  const demo = usePreview();
  await demo.refresh();
  window.addEventListener("storage", event => {
    if (event.key === key) demo.restoreBag();
    if (event.key === marketKey && !import.meta.env.DEV) demo.market = markRaw(startMarket());
    if (event.key === "lilishop:demo-revision") demo.refresh();
  });
  window.addEventListener("focus", () => demo.refresh());
}
