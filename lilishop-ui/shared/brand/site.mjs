export const brand = Object.freeze({
  name: "岚集 LANJI",
  logo: "/brand/lanji.svg",
  light: "/brand/lanji-light.svg",
  icon: "/brand/mark.svg",
  motto: "从山野到日常",
});

const seedName = /^(?:lilishop|pickmall)$/i;
const seedAsset = /^(?:https?:)?\/\/(?:cdn\.pickmall\.cn\/cdn\/logo\/logo2\.png|lilishop-pc\.oss-cn-beijing\.aliyuncs\.com\/static\/logo\/logo\.png|lilishop-oss\.oss-cn-beijing\.aliyuncs\.com\/MANAGER\/default\/388d86596b5342c2ba57c76b4f0f6a98\.ico)(?:[?#].*)?$/i;

export function siteTitle(value) {
  const name = value?.trim();
  return !name || seedName.test(name) ? brand.name : name;
}

export function siteAsset(value, fallback = brand.logo) {
  return !value || ["undefined", "null"].includes(value) || seedAsset.test(value) ? fallback : value;
}

// Protect the footer if a client still points to an original demo database.
// Deliberately keep new business information entered by the operator.
export function siteSettings(input = {}) {
  const data = { ...input, siteName: siteTitle(input.siteName) };
  if (seedName.test(input.copyrightOwner?.trim())) data.copyrightOwner = "";
  if (input.icp?.replace(/\s/g, "") === "京ICP备20009696号-1") data.icp = "";
  if (input.companyName?.trim() === "北京宏业汇成科技有限公司") data.companyName = "";
  for (const key of ["companyUrl", "website"]) {
    if (/^https?:\/\/(www\.)?pickmall\.cn\/?$/i.test(input[key])) data[key] = "";
  }
  for (const prefix of ["domain", "buyerSide", "storeSide"]) {
    data[prefix + "Logo"] = siteAsset(input[prefix + "Logo"] || input.domainLogo);
    data[prefix + "Icon"] = siteAsset(input[prefix + "Icon"] || input.domainIcon, brand.icon);
  }
  return data;
}

export function setSiteIcon(value) {
  const href = siteAsset(value, brand.icon);
  const link = document.querySelector("link[rel~='icon']") || document.createElement("link");
  link.rel = "icon";
  link.type = /\.svg(?:$|[?#])/i.test(href) ? "image/svg+xml" : "";
  link.href = href;
  if (!link.isConnected) document.head.appendChild(link);
}
