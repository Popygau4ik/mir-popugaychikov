(() => {
  const API_BASE = window.PARROT_ASSISTANT_API || "";
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "assistant.css";
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "parrot-assistant";
  root.innerHTML = `<button class="pa-launch" type="button" aria-label="Открыть помощника" aria-expanded="false">🦜 <span>Помощник</span></button>
  <section class="pa-panel" aria-label="Помощник сайта" hidden>
    <header class="pa-head"><div><strong>Попугайчик AI</strong><small>Помощник энциклопедии</small></div><button class="pa-close" type="button" aria-label="Закрыть">×</button></header>
    <div class="pa-tabs"><button type="button" class="active" data-tab="chat">Задать вопрос</button><button type="button" data-tab="report">Сообщить о проблеме</button></div>
    <div class="pa-chat" data-view="chat"><div class="pa-messages" aria-live="polite"><p class="pa-message bot">Привет! Я помощник сайта «Мир попугайчиков». После подключения защищённого сервера смогу отвечать на вопросы и помогать разбирать ошибки. Самостоятельно менять сайт я не могу.</p></div>
    <form class="pa-chat-form"><label class="pa-sr" for="pa-question">Твой вопрос</label><input id="pa-question" maxlength="1200" placeholder="Напиши вопрос..." required><button type="submit" aria-label="Отправить">➤</button></form><p class="pa-note" role="status">Сервер ИИ ещё не подключён.</p></div>
    <div class="pa-report" data-view="report" hidden><p>Опиши неполадку. Будут отправлены только описание и адрес страницы. Не добавляй пароли, личные данные или секретные ключи.</p>
    <form class="pa-report-form"><label for="pa-problem">Что случилось?</label><textarea id="pa-problem" maxlength="2000" rows="4" placeholder="Например: не открывается страница «Питание»..." required></textarea><label class="pa-consent"><input type="checkbox" required> Я согласен отправить это сообщение владельцу сайта.</label><button type="submit">Отправить заявку</button></form><p class="pa-status" role="status"></p><p class="pa-note">Приём заявок пока не настроен. До подключения сервера сообщение не сохраняется.</p></div>
  </section>`;
  document.body.appendChild(root);

  const launch = root.querySelector(".pa-launch");
  const panel = root.querySelector(".pa-panel");
  launch.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    launch.setAttribute("aria-expanded", String(!panel.hidden));
  });
  root.querySelector(".pa-close").addEventListener("click", () => {
    panel.hidden = true;
    launch.setAttribute("aria-expanded", "false");
  });
  root.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => {
    root.querySelectorAll("[data-tab]").forEach(item => item.classList.toggle("active", item === button));
    root.querySelectorAll("[data-view]").forEach(view => view.hidden = view.dataset.view !== button.dataset.tab);
  }));

  const messagesBox = root.querySelector(".pa-messages");
  const chatForm = root.querySelector(".pa-chat-form");
  const questionInput = root.querySelector("#pa-question");
  const chatStatus = root.querySelector(".pa-chat .pa-note");
  const history = [];

  function addMessage(role, value) {
    const element = document.createElement("p");
    element.className = "pa-message " + (role === "user" ? "user" : "bot");
    element.textContent = value;
    messagesBox.appendChild(element);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  chatForm.addEventListener("submit", async event => {
    event.preventDefault();
    const value = questionInput.value.trim();
    if (!value) return;
    addMessage("user", value);
    history.push({ role: "user", content: value });
    questionInput.value = "";
    const sendButton = chatForm.querySelector("button");
    sendButton.disabled = true;
    questionInput.disabled = true;
    chatStatus.textContent = "Отправляю вопрос...";
    if (!API_BASE) {
      addMessage("assistant", "Сервер ещё не подключён. Вопрос пока не отправлен. После настройки адреса Worker и его секретного ключа здесь появятся ответы ИИ.");
      chatStatus.textContent = "Сервер ИИ ещё не подключён.";
      history.pop();
      sendButton.disabled = false;
      questionInput.disabled = false;
      questionInput.focus();
      return;
    }
    try {
      const response = await fetch(API_BASE.replace(/\\/$/, "") + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Сервис временно недоступен.");
      const reply = String(data.reply || "").trim();
      if (!reply) throw new Error("Получен пустой ответ.");
      history.push({ role: "assistant", content: reply });
      addMessage("assistant", reply);
      chatStatus.textContent = "Ответ получен.";
    } catch (error) {
      history.pop();
      addMessage("assistant", "Не получилось получить ответ: " + (error.message || "ошибка соединения"));
      chatStatus.textContent = "Не удалось связаться с сервером.";
    } finally {
      sendButton.disabled = false;
      questionInput.disabled = false;
      questionInput.focus();
    }
  });

  root.querySelector(".pa-report-form").addEventListener("submit", async event => {
    event.preventDefault();
    const status = root.querySelector(".pa-status");
    const description = root.querySelector("#pa-problem").value.trim();
    if (!description) return;
    if (!API_BASE) {
      status.textContent = "Сервер заявок ещё не подключён. Сообщение не отправлено и нигде не сохранено.";
      return;
    }
    const button = event.currentTarget.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Отправляю заявку...";
    try {
      const response = await fetch(API_BASE.replace(/\\/$/, "") + "/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, page: location.origin + location.pathname })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Сервер не принял заявку.");
      status.textContent = "Заявка отправлена.";
      event.currentTarget.reset();
    } catch (error) {
      status.textContent = error.message || "Заявка не отправлена.";
    } finally {
      button.disabled = false;
    }
  });
})();