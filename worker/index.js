const SITE_ORIGIN = "https://popygau4ik.github.io";
const MAX_BODY_BYTES = 8_000;

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Vary": "Origin"
    }
  });
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

async function readJson(request) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_BODY_BYTES) throw new Error("too_large");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) throw new Error("too_large");
  return JSON.parse(raw);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (origin !== SITE_ORIGIN) return new Response("Forbidden", { status: 403 });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") return json({ error: "Метод не поддерживается." }, 405, origin);

    const url = new URL(request.url);
    if (url.pathname !== "/api/report") return json({ error: "Маршрут не найден." }, 404, origin);

    let body;
    try {
      body = await readJson(request);
    } catch {
      return json({ error: "Не удалось прочитать обращение." }, 400, origin);
    }

    // A filled honeypot usually indicates an automated spam submission.
    if (typeof body.website === "string" && body.website.trim()) {
      return json({ ok: true }, 200, origin);
    }

    const description = typeof body.description === "string" ? body.description.trim() : "";
    const contact = typeof body.contact === "string" ? body.contact.trim() : "";
    if (!description || description.length > 2000) {
      return json({ error: "Опиши проблему (до 2000 символов)." }, 400, origin);
    }
    if (contact.length > 254 || (contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))) {
      return json({ error: "Проверь адрес электронной почты." }, 400, origin);
    }

    let page = "";
    try {
      const parsed = new URL(typeof body.page === "string" ? body.page : "");
      if (parsed.origin === SITE_ORIGIN) page = parsed.origin + parsed.pathname;
    } catch {}

    if (!env.RESEND_API_KEY || !env.SUPPORT_EMAIL || !env.SUPPORT_FROM_EMAIL) {
      return json({ error: "Почтовая служба ещё не настроена владельцем сайта." }, 503, origin);
    }

    const lines = [
      "Новое обращение из службы поддержки сайта «Мир попугайчиков».",
      "",
      "Описание:",
      description,
      "",
      "Страница: " + (page || "не указана"),
      "Почта для ответа: " + (contact || "не указана"),
      "",
      "Это письмо отправлено автоматически. Не отвечайте на него, если адрес отправителя не настроен для приёма ответов."
    ];

    try {
      const mail = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: env.SUPPORT_FROM_EMAIL,
          to: [env.SUPPORT_EMAIL],
          subject: "Новое обращение — Мир попугайчиков",
          text: lines.join("\n"),
          ...(contact ? { reply_to: contact } : {})
        })
      });
      if (!mail.ok) {
        return json({ error: "Почтовый сервис не смог принять письмо. Попробуй позже." }, 502, origin);
      }
      return json({ ok: true }, 200, origin);
    } catch {
      return json({ error: "Не удалось связаться с почтовым сервисом." }, 502, origin);
    }
  }
};