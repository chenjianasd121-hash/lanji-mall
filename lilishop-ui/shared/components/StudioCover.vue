<template>
  <aside class="studio-cover" :class="{ merchant }">
    <div class="lockup">
      <img v-if="logo && logo !== brand.logo && !failed" :src="logo" :alt="name" class="brand-image" @error="failed = true" />
      <img v-else :src="brand.light" :alt="brand.name" class="lanji-logo" width="210" height="44" />
    </div>
    <div class="caption">
      <span>{{ merchant ? "SELLER CENTER" : "OPERATIONS" }}</span>
      <h1>{{ merchant ? "商家工作台" : "平台运营中心" }}</h1>
      <p>{{ merchant ? "管理商品、处理订单，掌握店铺表现。" : "从入驻审核到售后，跟进每一笔交易。" }}</p>
    </div>
  </aside>
</template>
<script setup>
import { ref } from "vue";
import { brand } from "../brand/site.mjs";
defineProps({ merchant: Boolean, logo: { type: String, default: "" }, name: { type: String, default: "" } });
const failed = ref(false);
</script>
<style scoped>
.studio-cover {
  background: linear-gradient(180deg,#082e2970 0%,transparent 38%,#071f1dec 100%),url("../../buyer/src/assets/storefront/alpine-mobile.jpg") 68% center/cover;
  color: white; padding: clamp(38px,4.5vw,90px); display: flex; flex-direction: column; justify-content: space-between;
}
.studio-cover.merchant {
  background: linear-gradient(180deg,#10131980 0%,transparent 38%,#071f1de3 100%),url("../../buyer/src/assets/storefront/camp.jpg") 70% center/cover;
}
.lockup { display: flex; align-items: center; }
.lanji-logo { display: block; width: clamp(180px,15.5vw,250px); height: auto; }
.lockup .brand-image { width: auto; max-height: 65px; max-width: 200px; background: #ffffffed; border-radius: 9px; padding: 8px 14px; object-fit: contain; }
.caption span { font: 600 13px Arial; letter-spacing: .16em; display: flex; align-items: center; gap: 13px; }
.caption span::before { content: ""; width: 32px; height: 3px; background: #ff6733; }
h1 { color: white; font-size: clamp(36px,3.5vw,66px); font-weight: bold; line-height: 1.2; margin: 20px 0 15px; }
p { color: white; font-size: 16px; margin: 0; }
@media(max-width:850px) {
  .studio-cover, .studio-cover.merchant { padding: 24px; background-position: center 22%; }
  .caption { display: none; }
  .lanji-logo { width: 151px; }
}
</style>
