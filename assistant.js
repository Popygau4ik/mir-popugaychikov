(() => {
  const API_BASE = window.PARROT_ASSISTANT_API || "";
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "assistant.css?v=3";
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "parrot-assistant";
  root.innerHTML = `<button class="pa-launch" type="button" aria-label="Открыть поддержку" aria-expanded="false">🦜 <span>Поддержка</span></button>
  <section class="pa-panel" aria-label="Служба поддержки сайта" hidden>
    <header class="pa-head"><div><strong>Служба поддержки</strong><small>Мир попугайчиков</small></div><button class="pa-close" type="button" aria-label="Закрыть">×</button></header>
    <div class="pa-report">
      <p>Нашёл ошибку или хочешь сообщить о проблеме? Напиши об этом в форме ниже. Обращение будет отправлено владельцу сайта.</p>
      <form class="pa-report-form">
        <label for="pa-problem">Описание проблемы</label>
        <textarea id="pa-problem" name="description" maxlength="2000" rows="5" placeholder="Например: не открывается страница «Питание»..." required></textarea>
        <label for="pa-contact">Твоя электронная почта (необязательно)</label>
        <input id="pa-contact" name="contact" type="email" maxlength="254" placeholder="Чтобы владелец мог ответить">
        <div class="pa-honey" aria-hidden="true"><label for="pa-website">Не заполняй это поле</label><input id="pa-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
        <label class="pa-consent"><input name="consent" type="checkbox" required> Я согласен отправить это сообщение владельцу сайта.</label>
        <button type="submit">Отправить обращение</button>
      </form>
      <p class="pa-status" role="status" aria-live="polite"></p>
      <p class="pa-note">Не указывай пароли, адреса, номера телефонов и другие личные данные.</p>
    </div>
  </section>`;
  const footer = document.querySelector("footer .wrap") || document.querySelector("footer") || document.body;
  footer.appendChild(root);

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

  root.querySelector(".pa-report-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = root.querySelector(".pa-status");
    const description = form.elements.description.value.trim();
    const contact = form.elements.contact.value.trim();
    const website = form.elements.website.value;
    if (!description) return;
    if (!API_BASE) {
      status.textContent = "Приём обращений ещё настраивается. Сообщение пока не отправлено.";
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Отправляю обращение...";
    try {
      const response = await fetch(API_BASE.replace(/\/$/, "") + "/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          contact,
          website,
          page: location.origin + location.pathname
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Сервер не принял обращение.");
      status.textContent = "Обращение отправлено. Спасибо за помощь!";
      form.reset();
    } catch (error) {
      status.textContent = error.message || "Не удалось отправить обращение. Попробуй позже.";
    } finally {
      button.disabled = false;
    }
  });
})();