const { test, before } = require("node:test");
const assert = require("node:assert/strict");
let m;
before(async () => { m = await import("../src/storefront/market.mjs"); });
const update = (s, type, data) => m.applyCommand(s, { revision: s.revision, type, ...data });
const line = (id, quantity = 1) => {
  const item = m.itemById(id);
  return { id, option: item.options[0], price: item.price, quantity };
};
const checkout = (state, ...lines) => update(state, "checkout", { address: m.addresses[0], lines });

test("同一店铺合单，跨店拆分，每家独立计价", () => {
  const s = m.initialMarket();
  const next = checkout(s, line("1",2), line("8"), line("4"));
  const orders = next.orders.filter(o => !o.example);
  assert.equal(orders.length, 2);
  assert.deepEqual(orders.map(m.totalOf), [2967,1599]);
  assert.equal(next.inventory["1"].stock, s.inventory["1"].stock - 2);
  assert.notEqual(orders[0].id, orders[1].id);
});

test("多规格共用库存，部分商品不足时整单回滚", () => {
  const s = m.initialMarket();
  assert.throws(() => checkout(s, line("4"), line("1", 7), { ...line("1", 2), option: "XL" }), /库存不足/);
  assert.equal(s.inventory["1"].stock, 8);
  assert.equal(s.revision, 0);
  assert.equal(s.orders.some(o => !o.example), false);
});

test("下单核对规格、售价和数量，重复提交被拒绝", () => {
  const s = m.initialMarket();
  for (const patch of [{ price: 0 }, { quantity: -1 }, { quantity: 1.5 }, { option: "000" }]) {
    assert.throws(() => checkout(s, { ...line("1"), ...patch }));
  }
  const next = checkout(s, line("1"));
  assert.throws(() => m.applyCommand(next, { revision: s.revision, type: "checkout" }), /数据已变化/);
});

test("付款、店铺发货、收货与平台退款只回补一次库存", () => {
  let s = checkout(m.initialMarket(), line("1", 3));
  const { id, store } = s.orders[0];
  assert.throws(() => update(s, "ship", { id, store }));
  s = update(s, "pay", { id });
  assert.throws(() => update(s, "ship", { id, store: "other" }));
  s = update(s, "ship", { id, store });
  for (const type of ["receive", "request", "deny", "request", "approve"]) s = update(s, type, { id });
  assert.equal(s.inventory["1"].stock, 8);
  assert.equal(s.orders[0].stage, "refunded");
  assert.equal(m.settled(s.orders[0]), false);
  assert.throws(() => update(s, "approve", { id }));
});

test("调价不改历史订单，取消未支付订单释放库存", () => {
  let s = checkout(m.initialMarket(), line("1"));
  const { id, store } = s.orders[0];
  s = update(s, "edit", { id: "1", store, price: 1199, stock: 7 });
  assert.equal(m.totalOf(s.orders[0]), 1299);
  s = update(s, "cancel", { id });
  assert.equal(s.inventory["1"].stock, 8);
  assert.throws(() => update(s, "pay", { id }));
});

test("下架商品在审核通过前不可购买", () => {
  let s = m.initialMarket();
  const item = { id: "1", store: m.itemById("1").storeName };
  assert.throws(() => update(s, "hide", { ...item, store: "other" }));
  s = update(s, "hide", item);
  assert.throws(() => checkout(s, line("1")));
  s = update(s, "submit", item);
  assert.throws(() => checkout(s, line("1")));
  s = update(s, "publish", item);
  assert.equal(checkout(s, line("1")).orders[0].stage, "unpaid");
});

test("买家下单后，已打开的旧商品表单无法覆盖剩余库存", () => {
  const s = m.initialMarket();
  const draft = { revision: s.revision, type: "edit", id: "1", store: m.itemById("1").storeName, stock: 8, price: 1599 };
  const next = checkout(s, line("1", 2));
  assert.throws(() => m.applyCommand(next, draft), /数据已变化/);
  assert.equal(next.inventory["1"].stock, 6);
});

test("首页只显示有路径的匹配分类，同一主题只占一个入口", async () => {
  const { activeDepartments } = await import("../src/storefront/departments.mjs");
  assert.deepEqual(activeDepartments([]), []);
  const entries = [{ name: "休闲鞋" }, { name: "电脑数码包", path: "3,5" },
    { name: "数码相机", path: "3,8" }, { name: "摄影摄像", path: "3,9" }];
  assert.deepEqual(activeDepartments(entries).map(d => d.id), ["3,5", "3,8"]);
});
