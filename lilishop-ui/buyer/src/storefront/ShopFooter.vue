<template>
  <footer class="market-foot">
    <div class="market-width">
      <RouterLink class="signature" to="/">
        <img :src="brand.light" :alt="brand.name" width="158" height="34" />
        <span>{{ brand.motto }}</span>
      </RouterLink>
      <nav aria-label="购物导航">
        <RouterLink to="/goodsList">全部商品</RouterLink>
        <RouterLink to="/storeList">精选店铺</RouterLink>
        <RouterLink to="/home/MyOrder">我的订单</RouterLink>
        <RouterLink v-if="isPreview" to="/studio/seller">商家工作台</RouterLink>
        <RouterLink v-if="isPreview" to="/studio/manager">平台运营</RouterLink>
        <RouterLink v-if="!isPreview" to="/shopEntry">商家入驻</RouterLink>
        <RouterLink v-if="!isPreview" to="/article">帮助中心</RouterLink>
      </nav>
      <span v-if="isPreview">本地预览 · 商品及交易均为模拟</span>
      <div v-else class="registration">
        <a v-if="companyName" :href="companyUrl || undefined">{{ companyName }}</a>
        <a v-if="icp" href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">{{ icp }}</a>
        <span>© {{ new Date().getFullYear() }} {{ copyrightOwner }}</span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { isPreview } from "./config";
import { brand } from "../../../shared/brand/site.mjs";
import { useSiteSettings } from "@/composables/useSiteSettings";
const { companyName, companyUrl, icp, copyrightOwner } = isPreview ? {} : useSiteSettings();
</script>

<style scoped>
.market-foot { background: #103e35; color: #ecf3f0; padding: 48px 0; font-size: 13px; }
.market-foot > div, nav { display: flex; align-items: center; flex-wrap: wrap; gap: 18px 30px; }
.market-foot > div { justify-content: space-between; }
.signature { display: grid; gap: 10px; }
.signature span { letter-spacing: .26em; font-size: 12px; }
.signature img { object-fit: contain; }
a:hover { color: white; }
.market-foot span { color: #bed4ca; }
.registration { display: flex; flex-wrap: wrap; gap: 8px 18px; }
@media (max-width: 800px) {
  .market-foot { padding: 32px 0; }
  .market-foot > div { align-items: flex-start; flex-direction: column; gap: 24px; }
  .market-foot nav { gap: 14px 22px; }
}
</style>
