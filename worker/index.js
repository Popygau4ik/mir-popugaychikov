const SITE_ORIGIN = "https://popygau4ik.github.io";
const MAX_BODY_BYTES = 16_000;
const MAX_MESSAGES = 12;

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

function allowedOrigin(request) {
  return request.headers.get("Origin") === SITE_ORIGIN ? SITE_ORIGIN : null;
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
  if (declared > MAX_BODY_BYTES) throw new Error("Слишком большой запрос.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    throw new Error("Слишком большой запрос.");
  }
  return JSON.parse(raw);
}

function extractText(response) {
  const parts = [];
  for (const item of response.output || []) {
    if (item.type !== "message") continue;
    for (const content of item.content || []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        parts.push(content.text);
      }
    }
  }
  return parts.join("\n").trim();
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request);
    if (!origin) return new Response("Forbidden", { status: 403 });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") return json({ error: "Метод не поддерживается." }, 405, origin);

    const url = new URL(request.url);
    let body;
    try {
      body = await readJson(request);
    } catch {
      return json({ error: "Не удалось прочитать запрос." }, 400, origin);
    }

    if (url.pathname === "/api/chat") {
      if (!env.OPENAI_API_KEY || !env.OPENAI_MODEL) {
        return json({ error: "Сервер ИИ ещё не настроен владельцем сайта." }, 503, origin);
      }
      if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > MAX_MESSAGES) {
        return json({ error: "Проверь количество сообщений." }, 400, origin);
      }

      const input = [];
      for (const message of body.messages) {
        if (!message || !["user", "assistant"].includes(message.role) ||
            typeof message.content !== "string" || message.content.length > 1200) {
          return json({ error: "Некорректное сообщение." }, 400, origin);
        }
        input.push({ role: message.role, content: message.content });
      }

      try {
        const upstream = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: env.OPENAI_MODEL,
            store: false,
            instructions: "Ты — помощник сайта «Мир попугайчиков». Отвечай по-русски, дружелюбно и понятно. Помогай с содержанием энциклопедии, объясняй ошибки сайта и предлагай безопасные варианты исправлений. Ты не имеешь доступа к репозиторию и не можешь менять сайт. Никогда не утверждай, что исправил или опубликовал код. Любые изменения может просмотреть и одобрить только владелец сайта. Не проси пароли, ключи или личные данные.",
            input
          })
        });
        const data = await upstream.json().catch(() => ({}));
        if (!upstream.ok) {
          return json({ error: "Сервис ИИ временно не смог обработать запрос." }, 502, origin);
        }
        const reply = extractText(data);
        if (!reply) return json({ error: "ИИ вернул пустой ответ." }, 502, origin);
        return json({ reply }, 200, origin);
      } catch {
        return json({ error: "Не удалось связаться с сервисом ИИ." }, 502, origin);
      }
    }

    if (url.pathname === "/api/report") {
      if (!env.REPORTS) return json({ error: "Хранилище заявок ещё не настроено." }, 503, origin);
      const description = typeof body.description === "string" ? body.description.trim() : "";
      const page = typeof body.page === "string" ? body.page : "";
      if (!description || description.length > 2000) {
        return json({ error: "Опиши проблему (до 2000 символов)." }, 400, origin);
      }
      let safePage = "";
      try {
        const parsed = new URL(page);
        if (parsed.origin === SITE_ORIGIN) safePage = parsed.origin + parsed.pathname;
      } catch {}
      try {
        const id = crypto.randomUUID();
        await env.REPORTS.prepare(
          "INSERT INTO reports (id, description, page, status, created_at) VALUES (?, ?, ?, 'pending', ?)"
        ).bind(id, description, safePage, new Date().toISOString()).run();
        return json({ ok: true, message: "Заявка сохранена и ожидает проверки владельцем." }, 201, origin);
      } catch {
        return json({ error: "Не удалось сохранить заявку. Попробуй позже." }, 500, origin);
      }
    }

    return json({ error: "Маршрут не найден." }, 404, origin);
  }
};
