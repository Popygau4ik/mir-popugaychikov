// Cloudflare Worker for the "Мир попугайчиков" assistant.
// Set OPENAI_API_KEY as a Worker secret in the Cloudflare dashboard.
// Optional variable: OPENAI_MODEL (defaults to gpt-6.3-astra).
// Never put API keys in this file or in browser JavaScript.

const ALLOWED_ORIGIN = "https://popygau4ik.github.io";

const INSTRUCTIONS = `Ты — помощник сайта «Мир попугайчиков», энциклопедии о домашних попугаях.
Отвечай по-русски, дружелюбно, понятно и безопасно. Помогай с навигацией,
доступностью страниц, HTML/CSS/JavaScript и материалами о попугаях.
Не утверждай, что видел сайт в реальном времени, проверил браузер или получил
доступ к GitHub, если это не было явно передано в сообщении.
Если пользователь описывает ошибку, помоги определить вероятную причину и
предложи конкретный план исправления или небольшой пример patch/diff.
ВАЖНО: ты не можешь менять файлы, публиковать сайт, открывать GitHub или
применять исправления. Любое изменение должен отдельно проверить и одобрить
владелец сайта. Не проси пароли, API-ключи, токены, cookies или личные данные.
Не проси присылать секреты. Для вопросов о здоровье птиц напоминай, что
диагноз и лечение должен определять ветеринарный врач по птицам.`;

function json(data, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const url = new URL(request.url);
    if (url.pathname === "/api/report") {
      return json({ error: "Приём заявок ещё не настроен. Сообщение не сохранено." }, 503);
    }
    if (url.pathname !== "/api/chat") return json({ error: "Not found" }, 404);
    if (!env.OPENAI_API_KEY) return json({ error: "Сервер ещё не настроен: отсутствует секрет API." }, 503);

    let body;
    try { body = await request.json(); }
    catch { return json({ error: "Некорректный JSON." }, 400); }

    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
      return json({ error: "Отправь от 1 до 12 последних сообщений." }, 400);
    }
    const messages = [];
    for (const item of body.messages) {
      if (!item || !["user", "assistant"].includes(item.role) ||
          typeof item.content !== "string" || !item.content.trim() || item.content.length > 1200) {
        return json({ error: "Сообщение имеет неверный формат или слишком длинное." }, 400);
      }
      messages.push({ role: item.role, content: item.content.trim() });
    }

    try {
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.3-astra",
          instructions: INSTRUCTIONS,
          input: messages,
          max_output_tokens: 700,
          store: false
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        return json({ error: "Сервис ИИ временно не ответил. Попробуй позже." }, 502);
      }
      let reply = typeof result.output_text === "string" ? result.output_text : "";
      if (!reply && Array.isArray(result.output)) {
        for (const item of result.output) {
          if (item.type === "message" && Array.isArray(item.content)) {
            reply += item.content.filter(part => part.type === "output_text").map(part => part.text || "").join("");
          }
        }
      }
      if (!reply.trim()) return json({ error: "ИИ вернул пустой ответ. Попробуй ещё раз." }, 502);
      return json({ reply: reply.trim() });
    } catch {
      return json({ error: "Не удалось связаться с сервисом ИИ. Попробуй позже." }, 502);
    }
  }
};
