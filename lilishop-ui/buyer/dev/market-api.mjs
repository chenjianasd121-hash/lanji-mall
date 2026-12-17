import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { applyCommand, initialMarket } from "../src/storefront/market.mjs";

// Local-only sample transactions. Neither the middleware nor its storage ships in dist.
export function marketApi(root) {
  return {
    name: "lilishop-local-market",
    apply: "serve",
    configureServer(server) {
      const dir = join(root, "node_modules", ".lili-preview");
      const file = join(dir, "market-v1.json");
      let state;
      server.middlewares.use("/__lili/market", async (req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        const send = (status, data) => {
          res.statusCode = status;
          res.end(JSON.stringify(data));
        };
        const host = req.headers.host || "";
        const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
        if (!local || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
            (req.headers.origin && req.headers.origin !== "http://" + host && req.headers.origin !== "https://" + host)) {
          return send(403, { error: "仅供本机预览" });
        }
        try {
          state ??= existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : initialMarket();
          if (req.method === "GET") return send(200, state);
          if (req.method !== "POST" || req.headers["content-type"] !== "application/json" || !req.headers.origin) {
            return send(405, { error: "不支持此操作" });
          }
          let body = "";
          req.setEncoding("utf8");
          for await (const chunk of req) {
            body += chunk;
            if (body.length > 32768) return send(413, { error: "订单过大" });
          }
          let next;
          try {
            next = applyCommand(state, JSON.parse(body));
          } catch (error) {
            return send(409, { error: error.message, current: state });
          }
          mkdirSync(dir, { recursive: true });
          writeFileSync(file + ".tmp", JSON.stringify(next));
          renameSync(file + ".tmp", file);
          state = next;
          return send(200, state);
        } catch {
          return send(500, { error: "本地演示数据读写失败，请重试" });
        }
      });
    },
  };
}
