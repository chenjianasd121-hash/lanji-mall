import { readFileSync } from "node:fs";

export function brandAssets() {
  const logo = readFileSync(new URL("./lanji.svg", import.meta.url), "utf8");
  const ridge = logo.match(/<g id="ridge">[\s\S]*?<\/g>/)?.[0];
  if (!ridge) throw new Error("缺少岚集山脊图形");
  const assets = new Map([
    ["/brand/lanji.svg", logo],
    ["/brand/lanji-light.svg", logo.replace("#103e35", "#ffffff")],
    ["/brand/mark.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -5 54 54" fill="#103e35"><rect x="-4" y="-5" width="54" height="54" rx="13" fill="#fff"/>' + ridge + "</svg>"],
  ]);
  // Keep the same public paths on all three origins, including static builds.
  return {
    name: "lanji-brand",
    transformIndexHtml() {
      return [{ tag: "link", attrs: { rel: "icon", type: "image/svg+xml", href: "/brand/mark.svg" }, injectTo: "head" }];
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const svg = assets.get(req.url?.split("?")[0]);
        if (!svg) return next();
        res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        res.end(svg);
      });
    },
    generateBundle() {
      for (const [url, source] of assets) {
        this.emitFile({ type: "asset", fileName: url.slice(1), source });
      }
    },
  };
}
