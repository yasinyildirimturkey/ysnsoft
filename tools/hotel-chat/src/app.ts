import fs from "node:fs";
import path from "node:path";
import Fastify, { type FastifyInstance } from "fastify";
import { registerAdmin, type AdminDeps } from "./admin/routes.js";
import { registerWebChannel, type WebDeps } from "./channels/web/routes.js";
import { registerWhatsAppChannel, type WhatsAppConfig } from "./channels/whatsapp/routes.js";
import type { Hotel } from "./config/hotel.js";

export interface AppOptions {
  deps: WebDeps;
  publicDir: string;
  trustProxy: boolean;
  /** Verilirse yönetim paneli (/admin) açılır. */
  admin?: Omit<AdminDeps, "hotels" | "store" | "limiter" | "log">;
  /** Verilirse WhatsApp webhook'u (/webhooks/whatsapp) açılır. */
  whatsapp?: { config: WhatsAppConfig; tokenFor: (hotel: Hotel) => string | undefined; fetchFn?: typeof fetch };
}

export function buildApp({ deps, publicDir, trustProxy, admin, whatsapp }: AppOptions): FastifyInstance {
  // Gövde sınırı: en uzun mesaj + JSON zarfı için fazlasıyla yeterli, büyük yükleri reddeder.
  const app = Fastify({ trustProxy, bodyLimit: 64 * 1024, logger: false });

  app.get("/health", async () => ({ ok: true, hotels: [...deps.hotels.keys()] }));

  const serveFile = (route: string, file: string, type: string, headers: Record<string, string>) => {
    app.get(route, async (_req, reply) => {
      const full = path.join(publicDir, file);
      if (!fs.existsSync(full)) return reply.code(404).send({ error: "not_built" });
      return reply.header("Content-Type", type).headers(headers).send(fs.readFileSync(full));
    });
  };
  serveFile("/widget.js", "widget.js", "application/javascript; charset=utf-8", {
    "Cache-Control": "public, max-age=300",
    "Access-Control-Allow-Origin": "*",
  });
  serveFile("/demo", "demo.html", "text/html; charset=utf-8", { "Cache-Control": "no-store" });
  // Ana sayfa: örnek otelin tanıtım sitesi (asistan içine gömülü).
  serveFile("/", "pati-koy.html", "text/html; charset=utf-8", { "Cache-Control": "no-cache" });

  // Arama sonucu ve rezervasyon sayfasının ortak metinleri ve biçimleyicileri.
  serveFile("/stay.js", "stay.js", "application/javascript; charset=utf-8", { "Cache-Control": "no-cache" });
  // Örnek rezervasyon sayfası: gerçek kurulumda bunun yerinde otelin kendi rezervasyon motoru vardır.
  serveFile("/rezervasyon", "rezervasyon.html", "text/html; charset=utf-8", { "Cache-Control": "no-cache" });

  // Otellere yönelik satış sayfası (komisyon hesaplayıcı ve teklif formu).
  serveFile("/oteller-icin", "oteller-icin.html", "text/html; charset=utf-8", { "Cache-Control": "no-cache" });

  // Otel fotoğrafları kendi sunucumuzdan sunulur (üçüncü tarafa istek gitmez). Adlar sıkı
  // denetlenir; klasör dışına çıkan ya da beklenmeyen uzantılı bir yol asla okunmaz.
  app.get<{ Params: { hotel: string; file: string } }>("/img/:hotel/:file", async (req, reply) => {
    const { hotel, file } = req.params;
    if (!/^[a-z0-9-]+$/.test(hotel) || !/^[a-z0-9-]+[.](webp|jpg|png)$/.test(file)) return reply.code(404).send({ error: "not_found" });
    const full = path.join(publicDir, "img", hotel, file);
    if (!fs.existsSync(full)) return reply.code(404).send({ error: "not_found" });
    const type = file.endsWith(".webp") ? "image/webp" : file.endsWith(".png") ? "image/png" : "image/jpeg";
    return reply
      .header("Content-Type", type)
      .header("Cache-Control", "public, max-age=2592000")
      .header("Access-Control-Allow-Origin", "*")
      .send(fs.readFileSync(full));
  });

  registerWebChannel(app, deps);

  if (admin?.adminToken) {
    serveFile("/admin", "admin.html", "text/html; charset=utf-8", {
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    });
    registerAdmin(app, { ...admin, hotels: deps.hotels, store: deps.store, limiter: deps.limiter, log: deps.log });
  }

  if (whatsapp) {
    registerWhatsAppChannel(app, { ...deps, whatsapp: whatsapp.config, tokenFor: whatsapp.tokenFor, fetchFn: whatsapp.fetchFn });
  }
  return app;
}
