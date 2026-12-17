<template>
  <div class="product-grid">
    <article v-for="item in items" :key="item.id" class="product-card">
      <RouterLink :to="detailLink(item)" :aria-label="item.goodsName">
        <div class="photo">
          <ProductImage :index="isPreview ? item.image : undefined" :src="item.thumbnail" :alt="item.goodsName" />
        </div>
        <h3 :title="item.goodsName">{{ item.goodsName }}</h3>
      </RouterLink>
      <button v-if="demo" class="icon-action favorite" :aria-label="(demo.likes.includes(item.id) ? '取消收藏' : '收藏') + item.goodsName"
              :aria-pressed="demo.likes.includes(item.id)" @click="demo.toggleLike(item.id)">
        <ShopIcon name="heart" :size="20" />
      </button>
      <div class="meta">
        <strong><small>¥</small>{{ $filters.unitPrice(item.displayPrice ?? $filters.goodsDisplayPrice(item)).replace(/\.00$/, '') }}</strong>
        <RouterLink v-if="item.storeName" :to="isPreview ? catalogLink({ keyword: item.storeName }) : { name: 'Merchant', query: { id: item.storeId } }">
          {{ item.storeName }}
        </RouterLink>
      </div>
    </article>
  </div>
</template>

<script setup>
import { catalogLink, detailLink, isPreview } from "./config";
import { usePreview } from "./preview";
import ShopIcon from "./ShopIcon.vue";
import ProductImage from "./ProductImage.vue";
defineProps({ items: { type: Array, required: true } });
const demo = isPreview ? usePreview() : null;
</script>

<style scoped>
.product-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 34px 20px; }
.product-card { position: relative; min-width: 0; }
.photo {
  display: grid;
  place-items: center;
  background: #f6f6f6;
  aspect-ratio: 1.04;
  border-radius: 12px;
  overflow: hidden;
  isolation: isolate;
}
.photo > * { transition: transform .45s; }
.photo :deep(.catalog-photo) { width: 77%; }
.product-card > a:hover .photo > * { transform: scale(1.055); }
.product-card h3 {
  margin: 16px 0 6px;
  font-weight: 600;
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.meta a { font-size: 12px; color: #787878; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.meta strong { font-size: 19px; }
.meta strong small { font-size: 14px; margin-right: 3px; }
.product-card .favorite { position: absolute; right: 14px; top: 10px; }
.favorite:hover, .meta a:hover { color: var(--flare); }
@media (max-width: 980px) {
  .product-grid { grid-template-columns: repeat(3,minmax(0,1fr)); }
}
@media (max-width: 680px) {
  .product-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 22px 12px; }
  .product-card h3 {
    font-size: 14px;
    margin: 10px 0 4px;
    display: -webkit-box;
    white-space: normal;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    min-height: 3em;
  }
  .product-card .favorite { top: 2px; right: 5px; }
  .favorite svg { width: 17px; }
  .meta { flex-direction: column; align-items: flex-start; gap: 1px; }
  .meta strong { font-size: 17px; }
  .meta a { max-width: 100%; }
}
</style>
