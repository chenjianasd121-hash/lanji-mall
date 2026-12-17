import { test } from "node:test";
import assert from "node:assert/strict";
import { brand, siteSettings, siteAsset, siteTitle } from "../../shared/brand/site.mjs";
import { brandAssets } from "../../shared/brand/assets.mjs";

test("旧站点数据不能将默认公司、备案或图标带回页面", () => {
  const input = {
    siteName: "lilishop", icp: "京ICP备20009696号-1", companyName: "北京宏业汇成科技有限公司",
    website: "https://pickmall.cn", companyUrl: "https://pickmall.cn/", copyrightOwner: "Lilishop",
    buyerSideLogo: "https://cdn.pickmall.cn/cdn/logo/logo2.png",
    storeSideIcon: "https://lilishop-oss.oss-cn-beijing.aliyuncs.com/MANAGER/default/388d86596b5342c2ba57c76b4f0f6a98.ico",
  };
  const current = siteSettings(input);
  assert.equal(current.siteName, brand.name);
  assert.equal(siteAsset(input.buyerSideLogo), brand.logo);
  assert.equal(siteTitle("LILISHOP"), brand.name);
  assert.equal(current.storeSideIcon, brand.icon);
  for (const key of ["icp", "companyName", "website", "companyUrl", "copyrightOwner"]) assert.equal(current[key], "");
  assert.notEqual(input.icp, "");
});

test("保留运营者后续配置的主体和品牌", () => {
  const custom = { siteName: "自有商城", icp: "本站备案", companyName: "自有主体", domainLogo: "/custom/logo.svg",
    buyerSideLogo: "/shop.svg", website: "https://example.org", copyrightOwner: "本站" };
  const current = siteSettings(custom);
  for (const key of Object.keys(custom)) assert.equal(current[key], custom[key]);
  assert.equal(current.storeSideLogo, custom.domainLogo);
  assert.deepEqual(siteSettings(current), current);
});

test("静态构建输出三种矢量标识，与本地接口字段对应", () => {
  const assets = new Map();
  brandAssets().generateBundle.call({ emitFile({ fileName, source }) { assets.set("/" + fileName, source); } });
  for (const key of [brand.logo, brand.light, brand.icon]) {
    assert.match(assets.get(key), /^<svg /);
    assert.match(assets.get(key), /id="ridge"/);
  }
  assert.match(assets.get(brand.light), /fill="#ffffff"/);
  assert.doesNotMatch(assets.get(brand.icon), /id="lanji"/);
});
