import { defineStore } from "pinia";
import storage from "@/plugins/storage.js";
import { siteAsset, siteTitle } from "../../../shared/brand/site.mjs";

export const useAppStore = defineStore("app", {
  state: () => ({
    navList: [],
    cartNum: storage.getItem("cartNum") || 0,
    unreadMsg: 0,
    logoImg: siteAsset(storage.getItem("logoImg")),
    siteName: siteTitle(storage.getItem("siteName")),
    hotWordsList: storage.getItem("hotWordsList"),
    category: (() => {
      try {
        const raw = localStorage.getItem("category");
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })(),
  }),
  actions: {
    setCategory(data) {
      this.category = data;
    },
    setNavList(data) {
      this.navList = data;
    },
    setCartNum(data) {
      this.cartNum = data;
    },
    setUnreadMsg(data) {
      this.unreadMsg = Number(data) || 0;
    },
    setHotWords(data) {
      this.hotWordsList = data;
    },
    setLogoImg(data) {
      this.logoImg = data;
    },
    setSiteName(data) {
      this.siteName = data;
    },
  },
});
