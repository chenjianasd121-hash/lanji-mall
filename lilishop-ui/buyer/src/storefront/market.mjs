import { products } from "./catalog.mjs";

export const shops = [...new Set(products.map(item => item.storeName))];
export const addresses = ["上海 · 徐汇区 · 体验店自提", "杭州 · 西湖区 · 体验店自提", "成都 · 锦江区 · 体验店自提"];
export const labels = {
  unpaid: "待付款", paid: "待发货", shipped: "待收货", complete: "已完成",
  cancelled: "已取消", refund: "售后中", refunded: "已退款",
};
export const visibility = { online: "在售", hidden: "已下架", pending: "待审核" };
export const totalOf = order => order.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
export const settled = order => ["paid", "shipped", "complete", "refund"].includes(order.stage);
export const catalogFor = state => products.map(item => ({ ...item, ...state.inventory[item.id] }));
export const itemById = id => products.find(item => item.id === id);

export function initialMarket(now = Date.now()) {
  const inventory = Object.fromEntries(products.map((p, i) => [p.id, {
    stock: 8 + (i * 31) % 100, price: p.price, status: "online",
  }]));
  const orders = [];
  // Historical examples are separate from orders placed in the current preview.
  for (let day = 0; day < 30; day++) {
    const date = new Date(now);
    date.setDate(date.getDate() - day);
    date.setHours(0, 0, 0, 0);
    const length = 12 + ((day * 23 + 11) % 17);
    for (let i = 0; i < length; i++) {
      const p = products[(day * 7 + i * 5) % products.length];
      const time = date.getTime() + Math.round((length - i) / (length + 1) * (day ? 86400000 : now - date.getTime()));
      orders.push({
        id: "EX" + String(90368 - orders.length), date: time, example: true, store: p.storeName,
        stage: day === 0 && i < 9 ? "paid" : day <= 1 ? "shipped" : "complete",
        address: addresses[i % addresses.length],
        lines: [{ id: p.id, quantity: (day + i) % 3 === 0 ? 2 : 1, option: p.options[0], price: p.price }],
      });
    }
  }
  return { revision: 0, orders, inventory };
}

function check(valid, message) {
  if (!valid) throw new Error(message);
}

function placeOrder(state, cmd, now) {
  check(addresses.includes(cmd.address), "请选择自提门店");
  check(Array.isArray(cmd.lines) && cmd.lines.length && cmd.lines.length <= 120, "请检查购物袋");
  const parts = new Map();
  for (const line of cmd.lines) {
    const item = itemById(line.id);
    check(item && item.options.includes(line.option), "商品或规格不存在");
    const offer = state.inventory[item.id];
    check(offer.status === "online", item.goodsName + "已下架");
    check(offer.price === line.price, "商品价格已更新，请重新确认");
    check(Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99, "商品数量不正确");
    check(offer.stock >= line.quantity, item.goodsName + "库存不足");
    offer.stock -= line.quantity;
    if (!parts.has(item.storeName)) parts.set(item.storeName, []);
    parts.get(item.storeName).push({ id: item.id, option: line.option, quantity: line.quantity, price: offer.price });
  }
  const orders = Array.from(parts, ([store, lines], i) => ({
    id: "LS" + now + "-" + state.revision + (i + 1), store, lines, date: now, stage: "unpaid", address: cmd.address,
  }));
  state.orders.unshift(...orders);
}

const steps = {
  pay: ["unpaid", "paid"], cancel: ["unpaid", "cancelled"], ship: ["paid", "shipped"],
  receive: ["shipped", "complete"], request: ["complete", "refund"],
  approve: ["refund", "refunded"], deny: ["refund", "complete"],
};
const publication = {
  hide: ["online", "hidden"], submit: ["hidden", "pending"],
  publish: ["pending", "online"], reject: ["pending", "hidden"],
};

// One mutation per revision. Work on a copy so a failed split checkout cannot reserve partial stock.
export function applyCommand(current, cmd, now = Date.now()) {
  check(cmd && cmd.revision === current.revision, "数据已变化，请核对后重试");
  const next = globalThis.structuredClone(current);
  if (cmd.type === "checkout") {
    placeOrder(next, cmd, now);
  } else if (cmd.type === "edit" || Object.hasOwn(publication, cmd.type)) {
    const item = itemById(cmd.id);
    check(item && item.storeName === cmd.store, "请检查店铺和商品");
    const offer = next.inventory[item.id];
    if (cmd.type === "edit") {
      check(Number.isInteger(cmd.price) && cmd.price >= 1 && cmd.price <= 999999, "售价须为 1 到 999999 的整数");
      check(Number.isInteger(cmd.stock) && cmd.stock >= 0 && cmd.stock <= 99999, "库存须为 0 到 99999 的整数");
      Object.assign(offer, { stock: cmd.stock, price: cmd.price });
    } else {
      const [before, after] = publication[cmd.type];
      check(offer.status === before, "商品状态已变更");
      offer.status = after;
    }
  } else {
    check(Object.hasOwn(steps, cmd.type), "操作不存在");
    const order = next.orders.find(o => o.id === cmd.id);
    const [before, after] = steps[cmd.type];
    check(order && order.stage === before, "订单状态已变更");
    if (cmd.type === "ship") check(cmd.store === order.store, "订单不属于所选店铺");
    if (after === "cancelled" || after === "refunded") {
      for (const line of order.lines) next.inventory[line.id].stock += line.quantity;
    }
    order.stage = after;
    order.updated = now;
  }
  next.revision++;
  return next;
}
