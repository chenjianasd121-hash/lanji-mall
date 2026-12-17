// Development has a local catalog so the storefront can run without the Java services.
export const isPreview = import.meta.env.VITE_STOREFRONT_DEMO === "true" ||
  (import.meta.env.DEV && import.meta.env.VITE_STOREFRONT_DEMO !== "false");

export { categories } from "./catalog.mjs";

export function catalogLink(query = {}) {
  return { name: "GoodsList", query };
}

export function categoryLink(category) {
  if (category.id) return catalogLink({ categoryId: category.id });
  return catalogLink({ keyword: isPreview ? category.name : category.keyword });
}

export const navLinks = [
  { label: "新品首发", link: catalogLink({ sort: "releaseTime" }) },
  { label: "人气榜单", link: catalogLink({ sort: "buyCount" }) },
  { label: "精选店铺", link: { name: "StoreList" } },
];

export function detailLink(item) {
  return { name: "GoodsDetail", query: { skuId: item.id, goodsId: item.goodsId } };
}
