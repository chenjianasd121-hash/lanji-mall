<template>
  <div>
    <el-row class="header">
      <img alt="平台 Logo" class="logo" :src="storeSideLogo" />
    </el-row>
  </div>
</template>

<script setup>
import { brand, setSiteIcon } from "../../../../shared/brand/site.mjs";
import { onMounted, ref } from "vue";
import { loadSiteSettings } from "@/composables/useSiteSettings";

const storeSideLogo = ref(brand.logo);

function init() {
  getSite();
}
function getSite() {
  loadSiteSettings()
    .then((data) => {
      if (data) {
        const logo = data.storeSideLogo || data.domainLogo || "";
        const icon = data.storeSideIcon || data.domainIcon || "";
        const expirationTime = new Date().setHours(new Date().getHours() + 1);
        localStorage.setItem("seller_expiration_time", expirationTime);
        localStorage.setItem("sellersiteName", data.siteName || "");
        if (logo) localStorage.setItem("sellerlogoImg", logo);
        if (icon) localStorage.setItem("sellerIconImg", icon);
        localStorage.setItem("sellerCompanyName", data.companyName || "");
        localStorage.setItem("sellerCompanyUrl", data.companyUrl || "");
        storeSideLogo.value = logo || storeSideLogo.value;
        if (data.siteName) window.document.title = data.siteName;
        setSiteIcon(icon);
      }
    })
    .catch(() => {});
}

onMounted(() => {
  init();
});
</script>

<style lang="scss" scoped>
.header {
  margin-bottom: 0;
  align-items: center;
  display: flex;
  justify-content: center !important;
}
.logo {
  width: 168px;
  height: auto;
}
</style>
